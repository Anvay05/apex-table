const experienceDialog = $('#experience');
const experienceContent = $('#experience-content');
const experienceNames = {blend:'Cold blends',bowl:'Build a bowl',parfait:'Layer a parfait'};
const experiences = {};
let endExperience;

$$('[data-experience]').forEach(button => button.addEventListener('click',() => {
  endExperience?.();
  endExperience = null;
  const name = button.dataset.experience;
  $('#experience-name').textContent = experienceNames[name];
  experienceContent.replaceChildren();
  experienceDialog.showModal();
  experiences[name](experienceContent);
  experienceDialog.scrollTop = 0;
}));
experienceDialog.addEventListener('close',() => {
  if (experienceDialog.open) return;
  endExperience?.();
  endExperience = null;
  experienceContent.replaceChildren();
});

const smoothieFlavours = [
  {name:'Berry',color:'#C2B0DC',bottle:[518,138,372],
    crops:[[233,60,598,917],[1209,272,569,573],[265,1230,579,572],[1192,1192,626,641]],
    fruit:[[2,383,178,104,0],[3,960,232,118,0],[1,295,478,129,-8],[1,1247,455,123,15],[2,968,590,110,30],[1,-15,590,255,0],[3,1282,40,200,0]]},
  {name:'Kiwi',color:'#B4D58A',bottle:[504,135,403],
    crops:[[217,90,610,874],[1204,257,619,601],[250,1197,619,522],[1200,1186,633,650]],
    fruit:[[2,376,170,144,-150,true],[3,960,228,152,0],[1,303,460,168,0],[2,1187,462,148,-25],[2,946,606,150,10,true],[1,-10,575,260,0],[3,1285,30,200,0]]},
  {name:'Banana',color:'#F3DA8A',bottle:[512,135,383],
    crops:[[194,76,579,873],[1205,228,596,597],[230,1181,624,648],[1193,1182,646,659]],
    fruit:[[1,387,147,123,0],[2,970,223,136,-10,true],[3,298,483,132,15],[2,1245,462,150,20],[3,950,582,130,-12],[3,0,585,235,0],[1,1280,30,190,0]]},
  {name:'Strawberry',color:'#F2AFC0',bottle:[512,135,386],
    crops:[[226,88,594,887],[1190,216,561,653],[257,1168,604,662],[1240,1169,632,686]],
    fruit:[[1,372,142,128,0],[2,955,225,117,20],[3,290,455,140,-10],[3,1250,432,135,15],[2,962,558,146,-15],[1,-10,555,245,0],[1,1285,35,200,20]]}
];
function smoothieSprite(flavour,item) {
  const [x,y,width,height] = smoothieFlavours[flavour].crops[item];
  return sprite(media.smoothies[flavour],[x,y,x+width,y+height],2048,2048);
}
$('#menu-blend-image').append(smoothieSprite(0,0));
$('#menu-bowl-image').append(sprite(media.bowl.bw,[1110,247,1866,1143]));
const preview = $('#menu-parfait-video');
const previewTile = preview.closest('.menu-art');
function markMediaPending(tile,ready) {
  const timer = setTimeout(() => tile.classList.add('media-pending'),150);
  ready.finally(() => {
    clearTimeout(timer);
    tile.classList.remove('media-pending');
  });
}
markMediaPending($('.bowl-art'),loadImage(media.bowl.bw));
markMediaPending($('.blend-art'),loadImage(media.smoothies[0]));
markMediaPending(previewTile,new Promise(resolve => {
  preview.addEventListener('seeked',resolve,{once:true});
  preview.addEventListener('error',resolve,{once:true});
  preview.addEventListener('loadedmetadata',() => { preview.currentTime = Math.min(4,preview.duration); },{once:true});
}));
preview.src = media.parfait[6];

experiences.blend = mount => {
  mount.innerHTML = `<div class="blend" role="region" aria-roledescription="carousel" aria-label="Smoothie flavours" tabindex="0">
    <div class="blend-slides" aria-hidden="true"></div>
    <div class="blend-header"><strong>Apex Blends</strong><button class="blend-play" type="button" aria-label="Pause autoplay" aria-pressed="false">Ⅱ</button>
      <div class="blend-tabs" aria-label="Choose a flavour"></div></div>
    <div class="blend-controls"><button class="blend-prev" type="button" aria-label="Previous flavour">←</button><button class="blend-choose" type="button">Choose Berry · ₹249 ↗</button><button class="blend-next" type="button" aria-label="Next flavour">→</button></div>
    <p class="blend-message" role="status"></p>
  </div>`;
  const root = $('.blend',mount);
  const slideList = $('.blend-slides',root);
  const tabs = $('.blend-tabs',root);
  const play = $('.blend-play',root);
  const choose = $('.blend-choose',root);
  const message = $('.blend-message',root);
  const factors = [.40,.30,.15,.55,.75];
  const showBlendLoading = mediaIndicator(root,'Loading the flavour');
  const flavourMedia = media.smoothies.map(loadImage);
  function showLoadingFor(index) {
    showBlendLoading(true);
    flavourMedia[index].then(() => {
      if (dialogOpen && target===index) showBlendLoading(false);
    });
  }
  const ruler = document.createElement('canvas').getContext('2d');
  let current = 0, target = 0, lastAction = performance.now();
  let transition = [], intro = [], queued;
  let playing = !reducedMotion.matches;
  let dialogOpen = true, activePointer;
  const put = (node,x,y,width) => Object.assign(node.style,{left:`${x/14.4}%`,top:`${y/9}%`,width:`${width/14.4}%`});
  const slides = smoothieFlavours.map((flavour,index) => {
    const slide = document.createElement('div');
    slide.className = 'blend-slide';
    slide.style.backgroundColor = flavour.color;
    slide.hidden = index!==0;
    slide.innerHTML = '<div class="blend-frame"><div class="blend-layer"></div><div class="blend-layer"></div><div class="blend-layer"></div><div class="blend-layer"></div><div class="blend-layer"></div></div>';
    const layers = $$('.blend-layer',slide);
    const word = document.createElement('span');
    word.className = 'blend-word';
    word.textContent = flavour.name;
    layers[0].append(word);
    [[345,650,170,24],[720,708,320,30],[1318,638,160,22],[1045,760,150,22]].forEach(([cx,cy,width,height]) => {
      const shade = document.createElement('span');
      shade.className = 'blend-shadow';
      put(shade,cx-width/2,cy-height/2,width);
      shade.style.height = `${height/9}%`;
      layers[1].append(shade);
    });
    const bottle = smoothieSprite(index,0);
    put(bottle,...flavour.bottle);
    layers[2].append(bottle);
    flavour.fruit.forEach(([item,x,y,width,rotation,mirror],piece) => {
      const outer = document.createElement('span');
      outer.className = 'blend-fruit';
      put(outer,x,y,width);
      if(mirror) outer.style.scale = '-1 1';
      const image = smoothieSprite(index,item);
      image.style.setProperty('--turn',`${rotation}deg`);
      image.style.setProperty('--duration',`${3.2+Math.random()*1.8}s`);
      image.style.setProperty('--delay',`${-Math.random()*4}s`);
      outer.append(image);
      layers[piece<5 ? 3 : 4].append(outer);
    });
    slideList.append(slide);
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = flavour.name;
    tab.setAttribute('aria-pressed',index===0);
    tab.addEventListener('click',() => go(index,index>target ? 1 : -1,true));
    tabs.append(tab);
    return {slide,layers,word,tab};
  });
  function layout() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    const mobile = width <= 820 && width / height < 1.35;
    const unit = Math.min(width/(mobile ? 640 : 1440),Math.max(1,height-(mobile ? 200 : 0))/(mobile ? 620 : 900));
    root.classList.toggle('blend-mobile',mobile);
    root.style.setProperty('--unit',unit);
    root.style.setProperty('--n',Math.min(1.3,Math.max(.5,Math.min(width/1440,height/900))));
    ruler.font = '700 100px Poppins';
    slides.forEach(({word}) => {
      const dimensions = ruler.measureText(word.textContent);
      const ink = (dimensions.actualBoundingBoxLeft+dimensions.actualBoundingBoxRight)/100;
      const available = mobile ? Math.min(1440,width/unit)*.92 : 1400;
      const tight = (ink+.005*word.textContent.length)*445 > (mobile ? available : 1330);
      const size = Math.min(445,available/(ink+(tight ? -.035 : .005)*word.textContent.length));
      word.style.fontSize = `${size*unit}px`;
      word.style.letterSpacing = tight ? '-.035em' : '.005em';
      word.style.top = `${(403.5-.501*size)/9}%`;
    });
  }
  function go(index,direction,user = false) {
    if (user) lastAction = performance.now();
    if (!dialogOpen) return;
    if (transition.length) {
      if (user) queued = index===target ? undefined : {index,direction};
      return;
    }
    if (index===target) return;
    intro.forEach(animation => animation.cancel());
    intro = [];
    target = index;
    showLoadingFor(index);
    message.textContent = '';
    const outgoing = slides[current];
    const incoming = slides[index];
    incoming.slide.hidden = false;
    incoming.slide.style.zIndex = '1';
    outgoing.slide.style.zIndex = '2';
    slides.forEach(({tab},i) => tab.setAttribute('aria-pressed',i===index));
    choose.textContent = `Choose ${smoothieFlavours[index].name} · ₹249 ↗`;

    function complete() {
      outgoing.slide.hidden = true;
      incoming.slide.style.zIndex = '2';
      transition.forEach(animation => animation.cancel());
      transition = [];
      current = index;
      if (!queued) return;
      const next = queued;
      queued = undefined;
      go(next.index,next.direction);
    }

    if (reducedMotion.matches) { complete(); return; }
    const wipe = {duration:760,easing:'cubic-bezier(.55,.06,.26,1)',fill:'both'};
    const closes = direction>0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    transition = [
      outgoing.slide.animate([{clipPath:'inset(0)'},{clipPath:closes}],wipe),
      ...outgoing.layers.map(layer => layer.animate([
        {transform:'translate3d(0,0,0)'},{transform:`translate3d(${-14*direction}%,0,0)`}
      ],wipe)),
      ...incoming.layers.map((layer,i) => layer.animate([
        {transform:`translate3d(${29*direction*factors[i]}%,0,0)`},{transform:'translate3d(0,0,0)'}
      ],{duration:720,delay:40,easing:'cubic-bezier(.19,.72,.28,1)',fill:'both'}))
    ];
    Promise.all(transition.map(animation => animation.finished)).then(() => {
      if (dialogOpen) complete();
    },() => {});
  }
  function move(direction) {
    const index = queued?.index ?? target;
    const next = (index+direction+slides.length)%slides.length;
    if (next===target && transition.length) {
      queued = undefined;
      lastAction = performance.now();
      return;
    }
    go(next,direction,true);
  }
  function updatePlay() {
    play.textContent = playing ? 'Ⅱ' : '▶';
    play.setAttribute('aria-label',playing ? 'Pause autoplay' : 'Start autoplay');
    play.setAttribute('aria-pressed',!playing);
  }
  updatePlay();
  play.addEventListener('click',() => { playing = !playing; lastAction = performance.now(); updatePlay(); });
  $('.blend-prev',root).addEventListener('click',() => move(-1));
  $('.blend-next',root).addEventListener('click',() => move(1));
  choose.addEventListener('click',() => {
    lastAction = performance.now();
    if (!transition.length) message.textContent = `${smoothieFlavours[current].name} selected · ₹249 · demo only.`;
  });
  root.addEventListener('keydown',event => {
    if (event.key==='ArrowRight' || event.key==='ArrowLeft') { event.preventDefault(); move(event.key==='ArrowRight' ? 1 : -1); }
  });
  slideList.addEventListener('pointerdown',event => { activePointer = [event.pointerId,event.clientX,event.clientY]; slideList.setPointerCapture(event.pointerId); lastAction = performance.now(); });
  slideList.addEventListener('pointercancel',() => { activePointer = undefined; });
  slideList.addEventListener('pointerup',event => {
    if (activePointer?.[0]!==event.pointerId) return;
    const dx=event.clientX-activePointer[1], dy=event.clientY-activePointer[2];
    activePointer = undefined;
    if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) move(dx<0 ? 1 : -1);
  });
  const timer = setInterval(() => { if(playing && !document.hidden && performance.now()-lastAction>6000) go((current+1)%4,1); },2600);
  const resize = new ResizeObserver(layout);
  resize.observe(root);
  layout();
  showLoadingFor(0);
  document.fonts.ready.then(() => {
    if (!dialogOpen) return;
    layout();
    if (reducedMotion.matches || current!==0 || transition.length) return;
    intro = slides[0].layers.map((layer,index) => layer.animate([{translate:`${factors[index]*100}% 0`},{translate:'0 0'}],{duration:900,easing:'cubic-bezier(.22,.8,.3,1)'}));
    [$('.blend-header strong',root),tabs,play,$('.blend-prev',root),choose,$('.blend-next',root)].forEach((node,index) =>
      node.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:1000,delay:250+index*80,fill:'backwards',easing:'cubic-bezier(.22,.8,.3,1)'}));
  });
  endExperience = () => { dialogOpen=false; showBlendLoading(false); clearInterval(timer); [...transition,...intro].forEach(animation => animation.cancel()); resize.disconnect(); };
};
