const bowlItems = {
  rice:{name:'Sushi rice',price:399,icon:'🍚',pan:[1539,687,2020,1204]},
  salmon:{name:'Salmon',price:150,icon:'🐟',pan:[51,149,511,638],part:[48,185,490,647]},
  tuna:{name:'Tuna',price:150,icon:'🐟',pan:[542,146,1009,632],part:[564,187,1006,641]},
  avocado:{name:'Avocado',price:50,icon:'🥑',pan:[1043,150,1535,629],part:[1075,197,1501,656]},
  edamame:{name:'Edamame',price:40,icon:'🫛',pan:[1536,149,1998,631],part:[1548,193,1982,646]},
  cucumber:{name:'Cucumber',price:40,icon:'🥒',pan:[33,687,508,1203],part:[45,740,497,1214]},
  mango:{name:'Mango',price:50,icon:'🥭',pan:[535,689,1009,1201],part:[557,744,992,1214]},
  seaweed:{name:'Seaweed salad',price:40,icon:'🌿',pan:[1044,687,1519,1198],part:[1057,740,1501,1217]},
  shoyu:{name:'Shoyu',price:0,bottle:[302,104,691,1222],color:'#3a1c0e'},
  mayo:{name:'Spicy mayo',price:0,bottle:[826,102,1222,1221],color:'#ee8a3a'},
  ponzu:{name:'Ponzu',price:0,bottle:[1354,107,1746,1218],color:'#e9dcae'},
  miso:{name:'Miso soup',price:125,side:[26,323,619,1033]},
  gyoza:{name:'Gyoza',price:200,side:[628,447,1458,1037]},
  crackers:{name:'Prawn crackers',price:175,side:[1457,304,2036,1048]}
};
const glovePaths = {
  open:'M21 54C14 49 7 42 6 36c-1-5 4-7 8-3l6 5-8-20c-2-6 4-8 7-3l6 13-2-18c0-6 7-7 8-1l2 17 4-17c1-5 7-4 7 1l-2 19 6-11c3-5 9-2 6 3l-6 17c0 8-4 15-10 19z',
  point:'M18 54C13 48 8 43 8 37c0-5 6-6 9-2l5 5-3-28c-1-6 7-7 8-1l3 17c3-5 9-3 10 1 3-3 9-1 9 3 5-1 7 2 6 7-1 8-5 14-11 18z',
  grab:'M16 54C12 50 8 43 8 38c-1-5 2-8 7-6-2-8 5-13 11-9 3-5 9-5 12-1 5-2 10 0 10 6 6 1 8 6 6 12-2 9-8 15-14 17z'
};

experiences.bowl = mount => {
  mount.innerHTML = `<div class="bowl-station">
    <div class="station-band"><span>Apex Kitchen</span><button class="station-help" type="button" aria-expanded="false">How it works ⓘ</button></div>
    <div class="station-intro"><div><p class="eyebrow">THE BOWL COUNTER</p><h3>Good things<br>come in bowls.</h3><p>Drag ingredients into the bento to build your bowl.</p></div><button class="intro-box" type="button" aria-label="Open the bento box"></button><button class="station-start" type="button">Open the box ↗</button></div>
    <div class="station-guide" hidden><ol><li>Drag rice or a topping into the bento. Your first topping includes the sushi rice base.</li><li>Add toppings, then use a bottle to draw sauce.</li><li>Drop a side into the tray and top it off.</li></ol></div>
    <div class="station-work" hidden>
      <div class="station-pans" aria-label="Ingredients"></div>
      <div class="station-center">
        <div class="station-bottles" aria-label="Sauces"></div>
        <div class="station-bento">
          <span class="station-box-art"></span>
          <div class="station-bowl" role="group" aria-label="Bowl">
            <button class="bowl-target" type="button" aria-label="Drop selected ingredient or sauce into bowl"></button>
            <span class="empty-bowl"></span><span class="rice-bowl"></span>
            <div class="station-piles"></div><canvas class="sauce-canvas" aria-hidden="true"></canvas><div class="station-garnish" aria-hidden="true"></div>
          </div>
          <button class="station-compartment" type="button" aria-label="Drop selected side into tray"></button>
        </div>
      </div>
      <div class="station-sides" aria-label="Sides"></div>
    </div>
    <div class="station-drop-prompt" hidden><span role="status"></span><button type="button" class="station-place"></button></div>
    <div class="station-bottom" hidden><span class="station-step">01 · Drag to add</span><button class="bowl-undo" type="button">↶ Undo</button><strong class="bowl-total">₹0</strong><button class="bowl-top" type="button">Top it off ↗</button></div>
    <p class="bowl-toast" role="status"></p>
    <div class="bowl-receipt" hidden></div>
    <div class="bowl-checkout" hidden></div>
    <div class="bowl-held" aria-hidden="true"></div>
    <svg class="bowl-glove" viewBox="0 0 62 64" aria-hidden="true"><path/></svg>
  </div>`;
  const root = $('.bowl-station',mount);
  const showBowlLoading = mediaIndicator(root,'Loading the bowl station');
  showBowlLoading(true);
  Promise.all(Object.values(media.bowl).map(loadImage)).then(() => showBowlLoading(false));
  revealText($$('.station-intro h3, .station-intro p, .intro-box, .station-start',root),{delay:80,stagger:70});
  const work = $('.station-work',root);
  const bottom = $('.station-bottom',root);
  const bowl = $('.station-bowl',root);
  const sideSpot = $('.station-compartment',root);
  const bento = $('.station-bento',root);
  const dropPrompt = $('.station-drop-prompt',root);
  const placeButton = $('.station-place',root);
  const piles = $('.station-piles',root);
  const garnish = $('.station-garnish',root);
  const canvas = $('.sauce-canvas',root);
  const ctx = canvas.getContext('2d');
  const receipt = $('.bowl-receipt',root);
  const checkout = $('.bowl-checkout',root);
  const holdVisual = $('.bowl-held',root);
  const glove = $('.bowl-glove',root);
  const totalNode = $('.bowl-total',root);
  const toastNode = $('.bowl-toast',root);
  const startButton = $('.station-start',root);
  root.style.setProperty('--steel',`url("${media.bowl.bg}")`);
  const box = $('.intro-box',root);
  box.append(sprite(media.bowl.bxc,[247,136,1901,1261]));
  $('.station-box-art',root).append(sprite(media.bowl.bxo,[259,141,1879,1216]));
  $('.empty-bowl',root).append(sprite(media.bowl.bw,[168,245,930,1140]));
  $('.rice-bowl',root).append(sprite(media.bowl.bw,[1110,247,1866,1143]));
  const initialState = () => ({rice:false,piles:[],strokes:[],side:'',topped:false});
  let state = initialState();
  let history = [], held, gesture, stroke, toastTimer, receiptTimer, total = 0, activeMode = 'pickup', checkoutOpener;
  let serial = 0;
  const itemButtons = {};
  const itemSprite = (id,kind) => sprite(media.bowl[{pan:'tr',part:'pl',bottle:'bt',side:'sd'}[kind]],bowlItems[id][kind]);
  Object.entries(bowlItems).forEach(([id,item],index) => {
    const kind = item.pan ? 'pan' : item.bottle ? 'bottle' : 'side';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'station-item';
    button.dataset.item = id;
    button.setAttribute('aria-pressed','false');
    button.style.setProperty('--item-index',index);
    button.append(itemSprite(id,kind));
    const label = document.createElement('span');
    label.className = 'station-tag';
    label.textContent = `${item.icon ? item.icon+' ' : ''}${item.name} ${item.price ? money(item.price) : '· On us'}`;
    button.append(label);
    itemButtons[id] = button;
    $(`.station-${kind}s`,root).append(button);
  });
  const help = $('.station-help',root);
  help.addEventListener('click',() => {
    const guide = $('.station-guide',root);
    guide.hidden = !guide.hidden;
    help.setAttribute('aria-expanded',!guide.hidden);
  });
  function toast(text) {
    toastNode.textContent = text;
    toastNode.classList.remove('shown');
    toastNode.getAnimations().forEach(animation => animation.cancel());
    if (!reducedMotion.matches) toastNode.animate([{scale:.8,opacity:0},{scale:1,opacity:1}],{duration:250,easing:'cubic-bezier(.34,1.36,.64,1)'});
    toastNode.classList.add('shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastNode.classList.remove('shown'),1600);
  }
  function start() {
    if(!work.hidden) return;
    root.classList.add('builder-open');
    work.hidden = false;
    bottom.hidden = false;
    const intro = $('.station-intro',root);
    intro.inert = true;
    if (reducedMotion.matches) intro.hidden = true;
    else {
      const hideIntro = event => {
        if (event.target!==intro) return;
        intro.hidden = true;
        intro.removeEventListener('animationend',hideIntro);
      };
      intro.addEventListener('animationend',hideIntro);
    }
    itemButtons.rice.focus({preventScroll:true});
    toast('Drag an ingredient into the bento.');
    drawSauce();
  }
  startButton.addEventListener('click',start);
  box.addEventListener('click',start);
  const save = () => history.push(structuredClone(state));
  function undo() {
    if (!history.length) return;
    state = history.pop();
    release();
    render();
    toast('Last change undone.');
  }
  $('.bowl-undo',root).addEventListener('click',undo);
  function price() {
    return (state.rice ? bowlItems.rice.price : 0) + state.piles.reduce((sum,{id}) => sum+bowlItems[id].price,0) + (state.side ? bowlItems[state.side].price : 0);
  }
  function drawSauce() {
    const width = bowl.clientWidth;
    const height = bowl.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio,2);
    canvas.width = width*dpr;
    canvas.height = height*dpr;
    ctx.scale(dpr,dpr);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(width*.5,height*.375,width*.43,height*.31,0,0,Math.PI*2);
    ctx.clip();
    [...state.strokes,...(stroke ? [stroke] : [])].forEach(mark => {
      const line = (color,weight,offset = 0) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width*weight;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        mark.points.forEach(([x,y],index) => {
          const method = index ? 'lineTo' : 'moveTo';
          ctx[method](x*width+offset,y*height+offset);
        });
        ctx.stroke();
      };
      line('#1f0d11a0',.052,1.2);
      line(bowlItems[mark.id].color,.042);
      line('#fff6db77',.009,-1.1);
    });
    ctx.restore();
  }
  const observer = new ResizeObserver(drawSauce);
  observer.observe(bowl);
  function render() {
    const old = total;
    total = price();
    if (old!==total) countTo(totalNode,old,total,450);
    bowl.classList.toggle('has-rice',state.rice);
    $('.station-step',root).textContent = state.topped ? '04 · Your bowl' : state.strokes.length || state.side ? '03 · Finish' : state.rice ? '02 · Add toppings' : '01 · Drag to add';
    $('.bowl-undo',root).disabled = !history.length;
    $('.bowl-top',root).disabled = state.topped;
    Object.entries(itemButtons).forEach(([id,button]) => {
      const used = (id==='rice' && state.rice) || state.piles.some(item => item.id===id) || state.strokes.some(item => item.id===id) || state.side===id;
      button.classList.toggle('is-used',used);
      button.classList.toggle('side-used',state.side===id);
    });
    const current = new Set(state.piles.map(pile => pile.key));
    [...piles.children].forEach(node => { if (!current.has(Number(node.dataset.pile))) node.remove(); });
    state.piles.forEach(({key,id,x,y}) => {
      if ($(`[data-pile="${key}"]`,piles)) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.pile = key;
      button.setAttribute('aria-label',`Remove ${bowlItems[id].name}`);
      button.style.cssText = `left:${x*100}%;top:${y*100}%;z-index:${Math.round(y*100)}`;
      button.append(itemSprite(id,'part'));
      button.addEventListener('click',() => {
        if (held || state.topped) return;
        save();
        state.piles = state.piles.filter(pile => pile.key!==key);
        flyHome(button.firstElementChild,id,button.getBoundingClientRect());
        render();
        toast(`${bowlItems[id].name} removed.`);
      });
      piles.append(button);
    });
    if (sideSpot.dataset.current!==state.side) {
      sideSpot.dataset.current = state.side;
      sideSpot.replaceChildren();
      if (state.side) sideSpot.append(itemSprite(state.side,'side'));
      else sideSpot.innerHTML = '<span>Side spot<br><small>Drop a side here</small></span>';
    }
    if (!state.topped) {
      clearTimeout(receiptTimer);
      receipt.hidden = true;
      checkout.hidden = true;
      garnish.replaceChildren();
      work.inert = false;
    }
    drawSauce();
  }
  function release() {
    if (held) {
      itemButtons[held].classList.remove('in-hand');
      itemButtons[held].setAttribute('aria-pressed','false');
    }
    dropPrompt.hidden = true;
    delete work.dataset.selected;
    held = undefined;
    holdVisual.replaceChildren();
    holdVisual.classList.remove('holding','pouring');
    bowl.classList.remove('drop-glow');
    sideSpot.classList.remove('drop-glow');
    glove.querySelector('path').setAttribute('d',glovePaths.open);
  }
  function flyHome(image,id,source) {
    if (!image || reducedMotion.matches) return;
    const destination = itemButtons[id].getBoundingClientRect();
    const clone = image.cloneNode(true);
    Object.assign(clone.style,{position:'fixed',zIndex:31,left:`${source.left}px`,top:`${source.top}px`,width:`${source.width}px`,pointerEvents:'none'});
    root.append(clone);
    const dx = destination.left+destination.width/2-source.left-source.width/2;
    const dy = destination.top+destination.height/2-source.top-source.height/2;
    const animation = clone.animate([{transform:'rotate(-15deg)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(0deg) scale(.35)`,opacity:.3}],{duration:420,easing:'cubic-bezier(.34,1.36,.64,1)'});
    animation.finished.finally(() => clone.remove());
  }
  function pick(id) {
    if (state.topped) return;
    release();
    held = id;
    const item = bowlItems[id];
    const kind = item.bottle ? 'bottle' : item.side ? 'side' : item.part ? 'part' : 'pan';
    holdVisual.append(itemSprite(id,kind));
    holdVisual.classList.add('holding');
    holdVisual.dataset.kind = kind;
    itemButtons[id].classList.add('in-hand');
    itemButtons[id].setAttribute('aria-pressed','true');
    work.dataset.selected = item.side ? 'side' : 'bowl';
    dropPrompt.hidden = false;
    $('span',dropPrompt).textContent = 'Drop it anywhere on the bento, or use the button.';
    placeButton.textContent = `Add ${item.name.toLowerCase()}`;
    glove.querySelector('path').setAttribute('d',glovePaths.grab);
  }
  function local(x,y) {
    const rect = bowl.getBoundingClientRect();
    return [(x-rect.left)/rect.width,(y-rect.top)/rect.height];
  }
  function snapTopping(x,y) {
    const rx=.43, ry=.31, minGap=.38;
    const project = (a,b) => {
      const ratio = Math.max(1,Math.hypot(a,b)/.62);
      return [a/ratio,b/ratio];
    };
    const [startX,startY] = project((x-.5)/rx,(y-.375)/ry);
    let best = [startX,startY];
    let distance = Infinity;
    for (let i=0;i<=80;i++) {
      const angle = i*2.399963;
      const radius = .62*Math.sqrt(i/80);
      const candidate = i===0 ? best : [radius*Math.cos(angle),radius*Math.sin(angle)];
      const [a,b] = candidate;
      if (state.piles.some(pile => Math.hypot(a-(pile.x-.5)/rx,b-(pile.y-.375)/ry)<minGap)) continue;
      const score = Math.hypot(a-startX,b-startY);
      if (score<distance) { best=candidate; distance=score; }
    }
    return [.5+best[0]*rx,.375+best[1]*ry];
  }
  function returnHeld(text) {
    flyHome(holdVisual.firstElementChild,held,holdVisual.getBoundingClientRect());
    release();
    if (text) toast(text);
  }
  function drop(destination,x,y) {
    if (!held || state.topped) return;
    const id = held;
    const item = bowlItems[id];
    if (!destination) { returnHeld('Drop it onto the bento box.'); return; }
    if (id==='rice' && state.rice) { returnHeld('Rice is already in the bowl.'); return; }
    if (item.part && state.piles.length>=8) {
      returnHeld('The bowl is full. Remove a topping to add another.');
      return;
    }

    save();
    const addsRice = !item.side && !state.rice;
    if (addsRice) state.rice = true;
    const [rawX,rawY] = destination==='bowl' ? local(x,y) : [.5,.375];
    const riceNote = addsRice && id!=='rice' ? ' with sushi rice' : '';

    if (item.side) {
      state.side = id;
      toast(`${item.name} on the side.`);
    } else if (item.bottle) {
      const centerX = clamp(rawX,.29,.71);
      const centerY = clamp(rawY,.23,.52);
      state.strokes.push(stroke?.points.length>=4 ? stroke : {
        id,
        points:Array.from({length:16},(_,i) => [centerX+(i-7.5)*.023,centerY+Math.sin(i/1.5)*.05])
      });
      stroke = undefined;
      toast(`${item.name} added${riceNote}.`);
    } else if (id==='rice') {
      toast('Sushi rice added.');
    } else {
      const [px,py] = snapTopping(rawX,rawY);
      state.piles.push({id,x:px,y:py,key:++serial});
      toast(`${item.name} added${riceNote}.`);
    }

    if (item.bottle) returnHeld();
    else release();
    render();
    if (addsRice && !reducedMotion.matches) {
      bowl.animate([{scale:1},{scale:'1.08 .92'},{scale:1}],{duration:390,easing:'cubic-bezier(.34,1.36,.64,1)'});
    }
  }
  function where(x,y) {
    const containsPoint = element => {
      const rect = element.getBoundingClientRect();
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    };
    if (containsPoint(sideSpot)) return 'side';
    if (containsPoint(bowl)) return 'bowl';
    return containsPoint(bento) ? 'tray' : '';
  }
  function placeSelected() {
    if (!held) return;
    const destination = bowlItems[held].side ? 'side' : 'bowl';
    const rect = bowl.getBoundingClientRect();
    drop(destination,rect.left+rect.width*.5,rect.top+rect.height*.375);
  }
  placeButton.addEventListener('click',placeSelected);
  work.addEventListener('dragstart',event => event.preventDefault());
  function point(event) {
    const {clientX:x,clientY:y} = event;
    holdVisual.style.transform = `translate3d(${x}px,${y}px,0)`;
    glove.style.transform = `translate3d(${x-21}px,${y-17}px,0)`;
    glove.classList.toggle('show-glove',event.pointerType==='mouse' && !work.hidden);
    const dest = where(x,y);
    glove.querySelector('path').setAttribute('d',glovePaths[held ? 'grab' : event.target.closest('button') ? 'point' : 'open']);
    bowl.classList.toggle('drop-glow',Boolean(held && !bowlItems[held].side && dest));
    sideSpot.classList.toggle('drop-glow',Boolean(held && bowlItems[held].side && dest));
    return dest;
  }
  work.addEventListener('pointerdown',event => {
    if(!event.isPrimary || event.button!==0 || state.topped || gesture) return;
    const id = event.target.closest('[data-item]')?.dataset.item;
    if(!id && !held) return;
    if(id) pick(id);
    event.preventDefault();
    gesture = {id:event.pointerId,x:event.clientX,y:event.clientY,source:Boolean(id),moved:false};
    point(event);
    work.setPointerCapture(event.pointerId);
    if (held && bowlItems[held].bottle && where(event.clientX,event.clientY)==='bowl') {
      stroke = {id:held,points:[local(event.clientX,event.clientY)]};
      holdVisual.classList.add('pouring');
    }
  });
  root.addEventListener('pointermove',event => {
    const dest = point(event);
    if (gesture?.id!==event.pointerId) return;
    if (Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>7) gesture.moved = true;
    if (held && bowlItems[held].bottle && dest==='bowl') {
      stroke ??= {id:held,points:[]};
      stroke.points.push(local(event.clientX,event.clientY));
      holdVisual.classList.add('pouring');
      if (state.rice) drawSauce();
    }
  });
  work.addEventListener('pointerup',event => {
    if (gesture?.id!==event.pointerId) return;
    const dest = where(event.clientX,event.clientY);
    const travelled = Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>7;
    if (stroke?.points.length>=4) drop('bowl',event.clientX,event.clientY);
    else if (!gesture.source || gesture.moved || travelled || dest) drop(dest,event.clientX,event.clientY);
    stroke = undefined;
    gesture = undefined;
    drawSauce();
  });
  function cancelGesture(event) {
    if (gesture?.id !== event.pointerId) return;
    gesture = undefined;
    stroke = undefined;
    holdVisual.classList.remove('pouring');
    drawSauce();
  }
  work.addEventListener('pointercancel',cancelGesture);
  work.addEventListener('lostpointercapture',cancelGesture);
  root.addEventListener('pointerleave',() => glove.classList.remove('show-glove'));
  work.addEventListener('click',event => {
    if(event.detail!==0) return;
    const id = event.target.closest('[data-item]')?.dataset.item;
    if(id) { pick(id); placeButton.focus({preventScroll:true}); return; }
    const destination = event.target===sideSpot ? 'side' : event.target.closest('.bowl-target') ? 'bowl' : '';
    if(!destination) return;
    const rect = bowl.getBoundingClientRect();
    drop(destination,rect.left+rect.width*.5,rect.top+rect.height*.375);
  });
  function printReceipt() {
    activeMode = 'pickup';
    work.inert = true;
    receipt.hidden = false;
    const line = (name,value) => `<li><span>${name}</span><span>${value}</span></li>`;
    const items = [
      line('Sushi rice',money(bowlItems.rice.price)),
      ...state.piles.map(({id}) => line(bowlItems[id].name,money(bowlItems[id].price))),
      ...[...new Set(state.strokes.map(({id}) => id))].map(id => line(bowlItems[id].name,'ON US')),
      ...(state.side ? [line(bowlItems[state.side].name,money(bowlItems[state.side].price))] : [])
    ];
    receipt.innerHTML = `<h3>APEX TABLE</h3><p>ONE VERY GOOD BOWL</p><ul>${items.join('')}</ul>
      <div class="receipt-total"><span>TOTAL</span><strong>₹0</strong></div>
      <fieldset><legend>Order method</legend><label><input type="radio" name="bowl-mode" value="pickup" checked> Pick up</label><label><input type="radio" name="bowl-mode" value="delivery"> Delivery +₹80</label></fieldset>
      <button class="receipt-checkout" type="button">Checkout ↗</button><button class="receipt-back" type="button">← Back to building</button>`;
    $$('li',receipt).forEach((item,i) => item.style.setProperty('--print',`${i*110}ms`));
    const receiptTotal = $('.receipt-total strong',receipt);
    countTo(receiptTotal,0,price(),700);
    receipt.onchange = event => {
      if(event.target.name!=='bowl-mode') return;
      const oldPrice = price()+(activeMode==='delivery' ? 80 : 0);
      activeMode = event.target.value;
      countTo(receiptTotal,oldPrice,price()+(activeMode==='delivery' ? 80 : 0));
    };
    $('.receipt-back',receipt).addEventListener('click',() => { undo(); $('.bowl-top',root).focus(); });
    checkoutOpener = $('.receipt-checkout',receipt);
    checkoutOpener.addEventListener('click',openCheckout);
    checkoutOpener.focus();
  }
  function openCheckout() {
    const delivery = activeMode==='delivery';
    const finalTotal = price()+(delivery ? 80 : 0);
    checkout.hidden = false;
    receipt.inert = true;
    bottom.inert = true;
    checkout.innerHTML = `<form class="checkout-card"><button class="checkout-close" type="button" aria-label="Close checkout">×</button><h3>Good food.<br>Coming your way.</h3>
      <label>Your name <input name="name" maxlength="80" minlength="2" required autocomplete="name"></label>
      <label>Phone <input name="phone" type="tel" inputmode="tel" pattern="[+]?[0-9 ]{7,20}" required autocomplete="tel"></label>
      <label>${delivery ? 'Deliver to' : 'Pick up at'} <select name="location" required><option value="">Select a location</option>
      <option>${delivery ? '14 Sample Avenue' : 'Apex Table · Indiranagar'}</option><option>${delivery ? '29 Demo Crescent' : 'Apex Table · Koramangala'}</option></select></label>
      <p>Total <strong>${money(finalTotal)}</strong></p><button class="receipt-checkout" type="submit">Place demo order ↗</button></form>`;
    $('.checkout-close',checkout).addEventListener('click',closeCheckout);
    $('input',checkout).focus();
    $('form',checkout).addEventListener('submit',event => {
      event.preventDefault();
      checkout.innerHTML = '<div class="checkout-card confirmation"><span aria-hidden="true">✓</span><h3>Order #AT-2481</h3><p>Your demo bowl is ready.</p><button class="receipt-checkout" type="button">Build another bowl</button></div>';
      $('button',checkout).focus();
      $('button',checkout).addEventListener('click',() => {
        closeCheckout();
        state=initialState();
        history=[];
        render();
        itemButtons.rice.focus();
        toast('Drag an ingredient into the bento.');
      });
    });
  }
  function closeCheckout() {
    checkout.hidden = true;
    receipt.inert = false;
    bottom.inert = false;
    checkoutOpener?.focus();
  }
  $('.bowl-top',root).addEventListener('click',() => {
    if(!state.rice) { toast('Start with sushi rice!'); return; }
    if(state.topped) return;
    release();
    save();
    state.topped=true;
    const confetti = document.createDocumentFragment();
    for(let i=0;i<90;i++) {
      const seed = document.createElement('i');
      const angle = Math.random()*Math.PI*2;
      const r = Math.sqrt(Math.random())*.93;
      seed.style.cssText = `left:${50+Math.cos(angle)*40*r}%;top:${37.5+Math.sin(angle)*27*r}%;--fall:${Math.random()*430}ms;--twist:${Math.random()*360}deg`;
      confetti.append(seed);
    }
    garnish.append(confetti);
    render();
    toast('One very good bowl.');
    receiptTimer = setTimeout(printReceipt,reducedMotion.matches ? 0 : 650);
  });
  const session = new AbortController();
  root.addEventListener('keydown',event => {
    if(event.key==='Escape' && (!checkout.hidden || held)) {
      event.preventDefault();
      if(!checkout.hidden) closeCheckout();
      else { stroke=undefined; returnHeld(); drawSauce(); }
    }
    if((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='z' && checkout.hidden) {
      event.preventDefault();
      undo();
    }
  },{signal:session.signal});
  render();
  endExperience = () => { showBowlLoading(false); session.abort(); observer.disconnect(); clearTimeout(toastTimer); clearTimeout(receiptTimer); };
};
