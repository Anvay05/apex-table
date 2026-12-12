import * as THREE from './vendor/three.module.min.js';

const limit = (value, low, high) => Math.min(high, Math.max(low,value));
const ease = (rate,dt) => 1 - Math.exp(-rate * dt);
const smooth = (a,b,x) => { const t = limit((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const camera = new THREE.PerspectiveCamera(50,1,.05,120);
const scene = new THREE.Scene();
const up = new THREE.Vector3();
const right = new THREE.Vector3();
const normal = new THREE.Vector3();
const target = new THREE.Vector3();
const matrix = new THREE.Matrix4();
const orientation = new THREE.Quaternion();
const viewTilt = new THREE.Quaternion();
const euler = new THREE.Euler();
const ray = new THREE.Raycaster();

const cardVertex = `
varying vec2 coord;
varying vec3 n;
varying vec3 view;
uniform float bend;
void main(){
  coord=uv;
  vec3 p=position;
  if (bend>.0001) {
    float angle=p.x*bend;
    p.x=sin(angle)/bend;
    p.z=(1.-cos(angle))/bend;
  }
  n=normalize(normalMatrix*vec3(-sin(position.x*bend),0.,cos(position.x*bend)));
  vec4 positionInView=modelViewMatrix*vec4(p,1.);
  view=-positionInView.xyz;
  gl_Position=projectionMatrix*positionInView;
}`;
const cardFragment = `
varying vec2 coord;
varying vec3 n;
varying vec3 view;
uniform sampler2D art;
uniform vec3 backColor;
uniform vec3 stageColor;
uniform float alpha;
uniform float fog;
uniform float glint;
uniform float hover;
void main(){
  vec2 q=abs((coord-.5)*vec2(2.5,1.5625))-vec2(1.165,.69625);
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.085;
  float coverage=1.-smoothstep(-fwidth(d),fwidth(d),d);
  if(coverage<.002) discard;
  float facing=clamp(abs(dot(normalize(n),normalize(view))),0.,1.);
  vec3 color=gl_FrontFacing?texture2D(art,coord).rgb:backColor*.58;
  float edge=smoothstep(-.05,0.,d);
  float band=coord.x*.85+coord.y*.4-glint;
  color=color*(.84+.16*facing)+vec3(1.,.96,.95)*(edge*.18+pow(1.-facing,3.)*.14+exp(-60.*band*band)*.2+hover*.035);
  gl_FragColor=vec4(mix(color,stageColor,fog),coverage*alpha);
}`;
const backdropFragment = `
varying vec2 coord;
uniform vec2 corePoint;
uniform float aspect;
uniform float travel;
uniform float drift;
uniform float opened;
uniform vec3 accent;
uniform vec3 stageColor;
uniform float light;
uniform float clock;
void main(){
  vec2 p=(coord-corePoint)*vec2(aspect,1.);
  float r=length(p);
  float a=atan(p.y,p.x);
  float v=1.-smoothstep(.15,1.3,length((coord-.5)*vec2(aspect,1.)));
  float rays=pow((.5+.5*sin(9.*a+2.*drift))*(.5+.5*sin(23.*a-3.*drift+1.7)),3.)*exp(-2.4*r)*smoothstep(0.,.14,r);
  float rings=pow(1.-abs(fract(log(r+.001)*2.4-travel)-.5)*2.,22.)*smoothstep(.06,.35,r)*exp(-1.1*r);
  float halo=exp(-5.2*r);
  float core=exp(-260.*r*r);
  vec3 tint=mix(vec3(1.,.96,.95),accent,.5);
  vec3 dark=(stageColor*mix(.5,1.,v)+tint*(halo*.26+rays*.15)+rings*.04+vec3(1.,.97,.96)*core*.72)*(1.-opened*.6);
  vec3 bright=mix(stageColor*mix(.9,1.,v),mix(vec3(1.),accent,.2),halo*.3)+rays*.09+core*.3-rings*.025;
  bright=mix(bright,vec3(.955,.95,.94),opened*.55);
  float noise=fract(sin(dot(gl_FragCoord.xy+clock,vec2(12.9898,78.233)))*43758.5453)-.5;
  gl_FragColor=vec4(mix(dark,bright,light)+noise*mix(.04,.028,light),1.);
}`;

export function createVortex(stage, mount, slot, archive, state) {
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  mount.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden','true');
  const stageColor = new THREE.Color();
  const core = new THREE.Vector3();
  const accent = new THREE.Color();
  const accentTarget = new THREE.Color();
  const background = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:backdropFragment, depthTest:false, depthWrite:false,
    uniforms:{corePoint:{value:new THREE.Vector2()},aspect:{value:1},travel:{value:0},drift:{value:0},opened:{value:0},accent:{value:accent},stageColor:{value:stageColor},light:{value:0},clock:{value:0}}
  }));
  background.frustumCulled = false;
  background.renderOrder = -100;
  scene.add(background);
  const geometry = new THREE.PlaneGeometry(2.5,1.5625,40,1);
  const cards = archive.map((item,index) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    const context = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const photo = new Image();
    photo.crossOrigin = 'anonymous';
    const draw = () => {
      context.fillStyle = item.color;
      context.fillRect(0,0,1024,640);
      if (photo.complete && photo.naturalWidth) {
        const ratio = Math.max(1024/photo.naturalWidth,640/photo.naturalHeight);
        const width = photo.naturalWidth * ratio;
        const height = photo.naturalHeight * ratio;
        context.drawImage(photo,(1024-width)/2,(640-height)/2,width,height);
      }
      const shade = context.createLinearGradient(0,300,0,640);
      shade.addColorStop(0,'#20171100');
      shade.addColorStop(1,'#201711ad');
      context.fillStyle = shade;
      context.fillRect(0,300,1024,340);
      context.fillStyle = '#fff2ea';
      context.font = '500 23px "DM Mono", monospace';
      context.fillText(`APEX TABLE / ${String(index+1).padStart(2,'0')}`,52,62);
      context.font = '800 104px "Barlow Condensed", sans-serif';
      context.fillText(item.name.toUpperCase(),48,573,928);
      texture.needsUpdate = true;
    };
    draw();
    photo.onload = draw;
    photo.src = item.url;
    document.fonts.load('800 100px "Barlow Condensed"').then(draw);
    const material = new THREE.ShaderMaterial({
      vertexShader:cardVertex,fragmentShader:cardFragment,transparent:true,side:THREE.DoubleSide,depthWrite:false,
      uniforms:{art:{value:texture},alpha:{value:1},bend:{value:.42},backColor:{value:new THREE.Color(item.color)},stageColor:{value:stageColor},glint:{value:3},hover:{value:0},fog:{value:0}}
    });
    const mesh = new THREE.Mesh(geometry,material);
    mesh.userData.index = index;
    scene.add(mesh);
    return {mesh,material,hover:0,glint:3,flight:0};
  });
  const meshes = cards.map(card => card.mesh);
  const pointer = new THREE.Vector2();
  const look = new THREE.Vector2();
  const follow = document.querySelector('#follow');
  let pointerEvent;
  let followX = 0;
  let followY = 0;
  let hovered = -1;
  let width, height, rig, lastSlot;
  let displayed = state.reduced ? state.target : state.target - 5.5;
  let opened = 0, warp = 0, spin = 0, elapsed = 0, previous = 0, frame = 0, visible = true;
  const wideRig = {x:3.82,y:-.45,r:2.8,step:.8,dz:1.35,z:-5.4,tilt:.86,angle:2.75,fov:50};
  const tallRig = {x:1.02,y:.29,r:2.45,step:.82,dz:1.4,z:-6.4,tilt:.95,angle:1.95,fov:64};

  function resize() {
    width = Math.max(1,stage.clientWidth);
    height = Math.max(1,stage.clientHeight);
    rig = width / height < .85 ? tallRig : wideRig;
    camera.aspect = width / height;
    camera.fov = rig.fov;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
  }
  resize();
  new ResizeObserver(resize).observe(stage);
  function hit(event) {
    const rect = stage.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/width*2-1,1-(event.clientY-rect.top)/height*2),camera);
    const hits = ray.intersectObjects(meshes,false);
    return hits.find(({object}) => object.visible && object.material.uniforms.alpha.value > .35)?.object.userData.index;
  }
  stage.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse') return;
    pointerEvent = event;
    const rect = stage.getBoundingClientRect();
    pointer.set((event.clientX-rect.left)/width*2-1,1-(event.clientY-rect.top)/height*2);
  });
  stage.addEventListener('pointerleave',() => { pointerEvent = null; pointer.set(0,0); });
  function drawFrame(now) {
    frame = 0;
    const dt = previous ? Math.min(.05,(now-previous)/1000) : .016;
    previous = now;
    const old = displayed;
    displayed += (state.target-displayed)*ease(state.reduced ? 40 : 6,dt);
    warp += ((state.reduced ? 0 : Math.min(1.3,Math.abs(displayed-old)/dt*.32))-warp)*ease(5,dt);
    opened += ((state.open >= 0 ? 1 : 0)-opened)*ease(5,dt);
    if (!state.reduced) { spin += dt*.03*(1-opened*.7); elapsed += dt; }
    look.lerp(pointer,ease(3,dt));
    camera.rotation.set(state.reduced ? 0 : look.y*.035,state.reduced ? 0 : -look.x*.05,0);
    camera.updateMatrixWorld();
    core.set(rig.x,rig.y,rig.z-rig.dz*12).project(camera);
    const uniforms = background.material.uniforms;
    uniforms.corePoint.value.set(.5+core.x*.5,.5+core.y*.5);
    uniforms.aspect.value = camera.aspect;
    uniforms.travel.value = displayed*.5+elapsed*.04;
    uniforms.drift.value = spin*2+displayed*.15;
    uniforms.opened.value = opened;
    uniforms.light.value = Number(state.light);
    uniforms.clock.value = elapsed;
    accentTarget.set(archive[state.open >= 0 ? state.open : limit(Math.round(displayed),0,13)].color);
    accent.lerp(accentTarget,ease(3,dt));
    stageColor.setRGB(...(state.light ? [.972,.957,.914] : [.062,.047,.052]));

    const nextHover = pointerEvent && state.open < 0 ? (hit(pointerEvent) ?? -1) : -1;
    if (nextHover !== hovered && nextHover >= 0) cards[nextHover].glint = -.4;
    hovered = nextHover;
    if (hovered >= 0 && pointerEvent && !state.reduced) {
      followX += (pointerEvent.clientX+18-followX)*.22;
      followY += (pointerEvent.clientY+18-followY)*.22;
      follow.style.transform = `translate3d(${followX}px,${followY}px,0)`;
      follow.textContent = `${archive[hovered].name} · View`;
      follow.classList.add('visible');
    } else {
      follow.classList.remove('visible');
      if(pointerEvent) { followX = pointerEvent.clientX + 18; followY = pointerEvent.clientY + 18; }
    }
    const currentSlot = slot.getBoundingClientRect();
    if (currentSlot.width > 0) lastSlot = currentSlot;
    const rect = lastSlot ?? currentSlot;
    const stageRect = stage.getBoundingClientRect();
    const fit = Math.max(40,Math.min(rect.width,rect.height*1.6));
    const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    const distance = 2.5*height/(2*fit*tangent);
    const centerX = (rect.left-stageRect.left+rect.width/2)/width*2-1;
    const centerY = 1-(rect.top-stageRect.top+rect.height/2)/height*2;
    cards.forEach((card,index) => {
      const {mesh,material} = card;
      const selected = state.open === index && !state.reduced;
      card.flight = limit(card.flight + dt*(selected ? 1/.95 : -1/.85),0,1);
      const f = card.flight < .5 ? 4*card.flight**3 : 1-(-2*card.flight+2)**3/2;
      card.hover += ((hovered === index ? 1 : 0)-card.hover)*ease(9,dt);
      card.glint += dt*2.2;
      let x = ((index-displayed)%14+14)%14;
      if (x>11.5) x-=14;
      const angle = rig.angle - x*rig.step*(1-warp*.06) + spin;
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const radius = rig.r-.32*card.hover;
      mesh.position.set(rig.x+radius*cos,rig.y+radius*sin,rig.z-x*rig.dz*(1+warp*.2)+.3*card.hover);
      normal.set(-cos,-sin,rig.tilt*(1+.35*card.hover)).normalize();
      up.set(0,1,0).addScaledVector(normal,-normal.y).normalize();
      right.crossVectors(up,normal);
      mesh.quaternion.setFromRotationMatrix(matrix.makeBasis(right,up,normal));
      if (f>0) {
        target.set(centerX*distance*tangent*camera.aspect,centerY*distance*tangent,-distance+Math.sin(Math.PI*f)*.7).applyQuaternion(camera.quaternion);
        mesh.position.lerp(target,f);
        viewTilt.setFromEuler(euler.set(pointer.y*.1,-pointer.x*.14,Math.sin(Math.PI*f)*.22*(index%2 ? 1 : -1)));
        orientation.copy(camera.quaternion).multiply(viewTilt);
        mesh.quaternion.slerp(orientation,f);
      }
      const back = smooth(1.5,11,x);
      const opacity = smooth(-.95,-.25,x)*(1-back*.9)*(1-smooth(9.5,11.3,x));
      material.uniforms.alpha.value = (opacity+(1-opacity)*f)*(1-opened*(1-f)*.6);
      material.uniforms.fog.value = Math.min(1,back*.35*(1-f)+opened*(1-f)*.6);
      material.uniforms.bend.value = .42*(1+warp*.9)*(1-card.hover*.25)*(1-smooth(.12,.85,f));
      material.uniforms.glint.value = state.reduced ? 3 : card.glint;
      material.uniforms.hover.value = card.hover;
      material.depthTest = f<=.02;
      mesh.scale.setScalar(1+card.hover*.035*(1-f));
      mesh.visible = material.uniforms.alpha.value > .002;
      mesh.renderOrder = f>0 ? 30+f : 15-x;
    });
    renderer.render(scene,camera);
    start();
  }
  function start() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(drawFrame);
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }).observe(stage);
  document.addEventListener('visibilitychange',start);
  start();
  return {hit};
}
