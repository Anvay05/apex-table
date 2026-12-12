const parfaitSteps = [
  {name:'Granola',label:'Granola',spec:'House-made granola · 60 g',price:60,word:'the base',color:'#b07a4a',dot:'#c9935a',y:77.1,level:72,icon:'M3 16l3-5 4 3 3-5 4 3 4-4M7 7l1-2m8 2 2-2M7 19l2-1m6 1 4-2'},
  {name:'Greek yogurt',label:'Yogurt',spec:'Greek yogurt · 100 g',price:70,word:'greek yogurt',color:'#c79aa8',dot:'#fff',y:66.7,level:61,icon:'M3 12h18c-1 5-4 7-9 7s-8-2-9-7Zm4 8h10M8 10l8-6'},
  {name:'Berry compote',label:'Compote',spec:'Strawberry-raspberry compote · 80 g',price:55,word:'berry swirl',color:'#b8405f',dot:'#b0244a',y:53.5,level:47.5,icon:'M12 12c-3-2-5 3-1 4 7 2 9-8 2-10C4 3 1 16 8 20'},
  {name:'Honey',label:'Honey',spec:'Raw wildflower honey · 15 g',price:30,word:'honey',color:'#c99545',dot:'#d6a24a',y:45,level:42,icon:'M12 3c-2 4-7 8-7 12a7 7 0 0 0 14 0c0-4-5-8-7-12Zm-3 13c0 1 1 2 2 2'},
  {name:'Yogurt cloud',label:'Cloud',spec:'Whipped Greek yogurt · 100 g',price:60,word:'cloud',color:'#c79aa8',dot:'#fff',y:35.6,level:34,icon:'M5 17a4 4 0 1 1 1-8 6 6 0 0 1 11-1 5 5 0 0 1 2 9Z'},
  {name:'Fresh berries',label:'Berries',spec:'Raspberries + strawberries · 30 g',price:40,word:'fresh berries',color:'#c2405e',dot:'#e2557c',y:28.5,level:24,icon:'M12 7C5 3 2 9 6 15l6 6 6-6c4-6 1-12-6-8Zm0 0 2-4m-2 4L8 3m0 8 1 1m6-1 1 1m-5 3 1 1'},
  {name:'The crunch',label:'Finish',spec:'Granola crumble + pistachio · 8 g',price:35,word:'the crunch',color:'#b9894f',dot:'#9aae5a',y:19.4,level:19,icon:'M12 2l1.8 6 6.2 1.4-5 3.6.6 6-3.6-4-3.6 4 .6-6-5-3.6L10.2 8 12 2ZM5 22h14'}
];
function parfaitIcon(path) {
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

experiences.parfait = mount => {
  mount.innerHTML = `<div class="parfait-track"><div class="parfait">
    <header class="parfait-head"><strong>Apex Parfait Bar</strong><span class="parfait-tag fx">● REAL FRUIT / GREEK YOGURT</span><div class="parfait-bars fx"></div><div class="parfait-head-right"><span class="parfait-count fx">01/07</span><span class="parfait-price">₹175</span><button class="parfait-reset" type="button" aria-label="Reset parfait">↻</button></div></header>
    <div class="parfait-stage">
      <div class="parfait-videos"></div><div class="parfait-word" aria-hidden="true"></div>
      <p class="parfait-preview fx" aria-live="polite">PREVIEW · EMPTY JAR</p>
      <div class="parfait-scale fx" aria-hidden="true"><span>350 ml</span><span>300</span><span>200</span><span>100</span><i></i></div>
      <div class="parfait-anatomy fx"></div>
    </div>
    <div class="parfait-arc fx" aria-label="Recipe steps"><span class="parfait-circle" aria-hidden="true"></span></div>
    <div class="parfait-active fx"><h3></h3><p></p><button class="parfait-skip" type="button" hidden>Finish without crunch →</button></div>
    <div class="parfait-receipt" hidden></div>
    <div class="parfait-scroll-controls">
      <label for="parfait-progress">Scroll to layer your parfait <span aria-hidden="true">↓</span></label>
      <input id="parfait-progress" type="range" min="0" max="700" value="0">
    </div>
    <p class="parfait-message" role="status" hidden></p>
  </div></div>`;
  const root = $('.parfait',mount);
  const showPourLoading = mediaIndicator(root,'Loading the pour');
  const stage = $('.parfait-stage',root);
  const word = $('.parfait-word',root);
  const itemCard = $('.parfait-active',root);
  const preview = $('.parfait-preview',root);
  const anatomy = $('.parfait-anatomy',root);
  const receipt = $('.parfait-receipt',root);
  const slider = $('#parfait-progress',root);
  const track = $('.parfait-track',mount);
  const skip = $('.parfait-skip',root);
  const message = $('.parfait-message',root);
  const priceNode = $('.parfait-price',root);
  const videos = media.parfait.map((url,index) => {
    const clip = document.createElement('video');
    clip.muted = true;
    clip.playsInline = true;
    clip.preload = 'auto';
    clip.src = url;
    clip.classList.toggle('visible',index===0);
    $('.parfait-videos',root).append(clip);
    return clip;
  });
  const arc = $('.parfait-arc',root);
  const markers = parfaitSteps.map((item,index) => {
    const bar = document.createElement('span');
    bar.textContent = `${pad(index+1)} ${item.label}`;
    $('.parfait-bars',root).append(bar);
    const step = document.createElement('span');
    step.className = 'parfait-step';
    step.innerHTML = `<span>${parfaitIcon(item.icon)}</span><small>${item.name}</small>`;
    arc.append(step);
    return {bar,step};
  });

  const mask = document.createElement('canvas');
  mask.width = 1280;
  mask.height = 720;
  const maskCtx = mask.getContext('2d');
  maskCtx.fillStyle = '#fff';
  maskCtx.fillRect(0,0,1280,720);
  maskCtx.globalCompositeOperation = 'destination-out';
  maskCtx.filter = 'blur(3px)';
  maskCtx.beginPath();
  maskCtx.moveTo(526,188);
  maskCtx.lineTo(741,188);
  maskCtx.lineTo(741,230);
  maskCtx.quadraticCurveTo(760,243,760,268);
  maskCtx.lineTo(760,599);
  maskCtx.quadraticCurveTo(633,617,507,599);
  maskCtx.lineTo(507,268);
  maskCtx.quadraticCurveTo(507,243,526,230);
  maskCtx.closePath();
  maskCtx.fill();
  maskCtx.beginPath();
  maskCtx.ellipse(633,170,118,62,0,0,Math.PI*2);
  maskCtx.fill();
  word.style.maskImage = `url(${mask.toDataURL()})`;

  const stepCount = parfaitSteps.length;
  const basePrice = 175;
  let state = 0, finished = false, serving = false, skipCrunch = false;
  let price = basePrice, portrait = false, frame = 0, pushTimer;
  let desiredFrame = {index:0,time:0};
  let visibleIndex = 0;
  const maxScroll = () => track.offsetHeight-root.offsetHeight;
  function layout() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    portrait = width/height < 1;
    const u = Math.min(width*.01,height*.016);
    let sw = Math.max(width,height*16/9,width/(2*.4945));
    let sh = sw*9/16;
    const fade = !portrait && sh>1.12*height;
    if (fade) { sh=1.12*height; sw=sh*16/9; }
    if (portrait) { sh=Math.min(.66*height,1.2*width); sw=sh*16/9; }
    const sx = width/2-sw*.4945;
    const sy = portrait ? .47*height-.57*sh : Math.max((height-sh)/2,Math.max(60,.075*height)-.085*sh);
    root.classList.toggle('portrait',portrait);
    root.classList.toggle('parfait-edge-fade',fade);
    root.style.setProperty('--u',`${u}px`);
    stage.style.cssText = `--sw:${sw}px;--sh:${sh}px;--sx:${sx}px;--sy:${sy}px`;
    const cx = width/2, cy = sy+sh*.57;
    const radius = Math.max(50,Math.min(sw*(.4945-.396)*3.3,cx-Math.max(104,9*u)));
    const circle = $('.parfait-circle',arc);
    Object.assign(circle.style,{left:`${cx-radius}px`,top:`${cy-radius}px`,width:`${radius*2}px`,height:`${radius*2}px`});
    markers.forEach(({step},i) => {
      const offset = i-state;
      const angle=(155+offset*18)*Math.PI/180;
      const x = portrait ? cx+offset*Math.min(50,width*.125) : cx+radius*Math.cos(angle);
      const y = portrait ? sy+sh*.93 : cy-radius*Math.sin(angle);
      step.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      step.style.visibility = offset< -2 || offset>3 || (!portrait && y<84) ? 'hidden' : 'visible';
      if (offset===0) {
        itemCard.style.left = portrait ? '5%' : `${x+Math.max(27,2.2*u)+Math.max(10,1.6*u)}px`;
        itemCard.style.top = `${portrait ? y+27 : y}px`;
      }
    });
  }
  const resize = new ResizeObserver(() => {
    layout();
    scheduleScroll();
  });
  resize.observe(root);

  function paint() {
    const step = parfaitSteps[state];
    $('.parfait-count',root).textContent = `${pad(Math.min(state+1,7))}/07`;
    $('.parfait-scale i',root).style.height = `${(83.3-(state ? parfaitSteps[state-1].level : 83.3))/67.3*100}%`;
    markers.forEach(({bar,step:button},index) => {
      bar.classList.toggle('done',index<state);
      bar.classList.toggle('active',index===state && !finished);
      button.classList.toggle('done',index<state);
      button.classList.toggle('active',index===state && !finished);
      if(index===state && !finished) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    while (anatomy.children.length>state) anatomy.lastElementChild.remove();
    while (anatomy.children.length<state) {
      const entry = parfaitSteps[anatomy.children.length];
      const row = document.createElement('div');
      row.style.cssText = `top:${entry.y}%;--dot:${entry.dot}`;
      row.innerHTML = `<i></i><span><strong>${entry.name}</strong><small>${entry.spec}</small></span>`;
      anatomy.append(row);
    }
    root.classList.toggle('finished',finished);
    arc.hidden = itemCard.hidden = finished;
    if (step) {
      $('h3',itemCard).innerHTML = `${step.name}${state===6 ? ' <small>OPTIONAL</small>' : ''}`;
      $('p',itemCard).textContent = step.spec;
      skip.hidden = state!==6;

    }
    layout();
  }
  function showReceipt() {
    receipt.hidden = false;
    receipt.innerHTML = `<p class="parfait-label">ORDER SUMMARY</p><h3>Your parfait.</h3><ul><li><span>Mason jar</span><span>350 ml</span></li><li><span>Base</span><span>₹175</span></li>
      ${parfaitSteps.slice(0,state).map(item => `<li><span>${item.name}</span><span>+ ${money(item.price)}</span></li>`).join('')}</ul>
      <div class="parfait-total"><span>TOTAL</span><strong>${money(price)}</strong></div><button class="parfait-order" type="button">Place demo order →</button>`;
    $('.parfait-order',receipt).addEventListener('click',serve);
    revealText($$(':scope > *',receipt),{delay:110,stagger:55,distance:8});
  }
  function showClip(index) {
    if (index===visibleIndex) return;
    const previous = videos[visibleIndex];
    videos.forEach(clip => {
      clip.classList.toggle('visible',clip===previous || clip===videos[index]);
      clip.style.zIndex = clip===videos[index] ? '2' : '';
    });
    visibleIndex = index;
  }
  function syncVideo() {
    const {index,time} = desiredFrame;
    const clip = videos[index];
    if (clip.error) {
      showPourLoading(false);
      message.textContent = 'This pour clip could not load. You can keep scrolling.';
      message.hidden = false;
      return;
    }
    showPourLoading(clip.readyState<2 && !clip.seeking);
    if (clip.readyState<2 || clip.seeking) return;
    const end = Math.min(4,clip.duration);
    const desired = Math.min(time,end);
    if (Math.abs(clip.currentTime-desired)>=.038) {
      clip.currentTime = desired;
      return;
    }
    showClip(index);
    message.hidden = true;
  }
  videos.forEach(clip => ['loadeddata','seeked','error'].forEach(event => clip.addEventListener(event,syncVideo)));

  function updateScroll() {
    frame = 0;
    if (serving) return;
    const progress = maxScroll()>0 ? clamp(experienceDialog.scrollTop/maxScroll()*stepCount,0,stepCount) : 0;
    if (progress<stepCount-.1) skipCrunch = false;
    slider.value = Math.round(progress*100);
    const nextFinished = progress>=stepCount-.015;
    const completed = nextFinished ? stepCount-Number(skipCrunch) : Math.floor(progress);
    const currentStep = parfaitSteps[Math.min(completed,stepCount-1)];
    const phase = progress-Math.floor(progress);
    const showPour = !reducedMotion.matches && !nextFinished && phase>.06 && phase<.94;
    let label = completed ? `AFTER ${parfaitSteps[completed-1].name.toUpperCase()}` : 'EMPTY JAR';
    if (showPour) label = `LAYERING · ${currentStep.name.toUpperCase()}`;
    if (nextFinished) label = 'READY TO SERVE';
    if (preview.textContent!==label) preview.textContent = label;
    root.classList.toggle('scrubbing',showPour);
    if (showPour) {
      word.textContent = currentStep.word;
      word.style.color = currentStep.color;
    }

    if (state!==completed || finished!==nextFinished) {
      const previousPrice = price;
      state = completed;
      finished = nextFinished;
      price = basePrice+parfaitSteps.slice(0,state).reduce((sum,step) => sum+step.price,0);
      if (price!==previousPrice) countTo(priceNode,previousPrice,price,320);
      slider.setAttribute('aria-valuetext',finished ? 'Parfait complete' : `${state} of ${stepCount} layers · ${currentStep.name} next`);
      paint();
      if (finished) showReceipt();
      else {
        receipt.hidden = true;
        revealText($$('h3, p',itemCard),{stagger:40,distance:7});
      }
    }

    if (finished || (completed>0 && (reducedMotion.matches || phase<.025))) {
      desiredFrame = {index:completed-1,time:4};
    } else if (reducedMotion.matches) {
      desiredFrame = {index:0,time:0};
    } else {
      desiredFrame = {index:completed,time:4*phase};
    }
    syncVideo();
  }
  function scheduleScroll() {
    if (!frame) frame = requestAnimationFrame(updateScroll);
  }
  function scrollToProgress(progress) {
    experienceDialog.scrollTo({top:maxScroll()*progress/stepCount,behavior:'instant'});
    scheduleScroll();
  }
  function serve() {
    serving = true;
    word.textContent = 'enjoy';
    word.style.color = '#c47a90';
    root.classList.add('serving');
    receipt.innerHTML = '<p class="parfait-label">DEMO ORDER #0427</p><h3>Serving…</h3><p>Your parfait is being layered at the counter, just as you built it.</p><div class="serving-meter" aria-hidden="true"><i></i></div><button class="parfait-order" type="button">Build another ↻</button>';
    const another = $('button',receipt);
    another.addEventListener('click',() => reset());
    another.focus({preventScroll:true});
    pushTimer = setTimeout(() => root.classList.add('push-in'),reducedMotion.matches ? 0 : 350);
  }

  function reset() {
    clearTimeout(pushTimer);
    const wasServing = serving;
    serving = false;
    skipCrunch = false;
    root.classList.remove('push-in','serving','scrubbing');
    root.classList.toggle('push-reverse',wasServing);
    scrollToProgress(0);
    slider.focus({preventScroll:true});
  }

  experienceDialog.addEventListener('scroll',scheduleScroll,{passive:true});
  slider.addEventListener('input',() => scrollToProgress(Number(slider.value)/100));
  skip.addEventListener('click',() => {
    skipCrunch = true;
    scrollToProgress(stepCount);
  });
  $('.parfait-reset',root).addEventListener('click',reset);
  reducedMotion.addEventListener('change',scheduleScroll);
  slider.setAttribute('aria-valuetext','0 of 7 layers · Granola next');
  paint();
  revealText($$('.parfait-scroll-controls > *',root),{delay:330,distance:7});
  scheduleScroll();
  endExperience = () => {
    showPourLoading(false);
    clearTimeout(pushTimer);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(priceNode.countFrame);
    experienceDialog.removeEventListener('scroll',scheduleScroll);
    reducedMotion.removeEventListener('change',scheduleScroll);
    resize.disconnect();
    videos.forEach(clip => {
      ['loadeddata','seeked','error'].forEach(event => clip.removeEventListener(event,syncVideo));
      clip.removeAttribute('src');
      clip.load();
    });
  };
};
