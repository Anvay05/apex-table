const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const money = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:0}).format;
const media = globalThis.apexMedia;

function revealText(elements, {delay = 0, stagger = 65, distance = 14} = {}) {
  if (reducedMotion.matches) return;
  elements.forEach((element,index) => {
    if (element.matches(':focus-within')) return;
    element.animate([
      {opacity:0,translate:`0 ${distance}px`},
      {opacity:1,translate:'0 0'}
    ],{duration:540,delay:delay+index*stagger,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  });
}

function revealOnView(entries) {
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(changes => {
    changes.forEach(({target,isIntersecting}) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      const {elements,options} = entries.get(target);
      revealText(elements,options);
    });
  },{rootMargin:'0px 0px -24px',threshold:0});
  entries.forEach((_,target) => observer.observe(target));
}

const imageLoads = new Map();
function loadImage(url) {
  if (!imageLoads.has(url)) {
    const image = new Image();
    image.src = url;
    imageLoads.set(url,image.decode().catch(() => {}));
  }
  return imageLoads.get(url);
}

function mediaIndicator(region,label) {
  const status = document.createElement('p');
  status.className = 'media-indicator';
  status.setAttribute('role','status');
  status.hidden = true;
  status.textContent = label;
  status.prepend(document.createElement('i'));
  region.append(status);
  let waiting = false;
  let timer;
  return visible => {
    if (visible===waiting) return;
    waiting = visible;
    clearTimeout(timer);
    if (visible) timer = setTimeout(() => { status.hidden = false; },180);
    else status.hidden = true;
  };
}

function sprite(sheet, box, sheetWidth = 2048, sheetHeight = 1360) {
  const node = document.createElement('span');
  const [x, y, right, bottom] = box;
  const width = right - x;
  const height = bottom - y;
  node.className = 'sprite';
  node.style.setProperty('--sheet', `url("${sheet}")`);
  node.style.setProperty('--ratio', width / height);
  node.style.setProperty('--size', `${sheetWidth / width * 100}% ${sheetHeight / height * 100}%`);
  node.style.setProperty('--position', `${x / (sheetWidth - width) * 100}% ${y / (sheetHeight - height) * 100}%`);
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function countTo(node, from, to, duration = 650) {
  cancelAnimationFrame(node.countFrame);
  const start = performance.now();
  function tick(now) {
    const t = reducedMotion.matches ? 1 : clamp((now - start) / duration, 0, 1);
    node.textContent = money(from + (to - from) * (1 - (1 - t) ** 3));
    if (t < 1) node.countFrame = requestAnimationFrame(tick);
  }
  node.countFrame = requestAnimationFrame(tick);
}

const mobileNav = $('.nav-toggle');
function closeNav() { mobileNav.setAttribute('aria-expanded', 'false'); }
mobileNav.addEventListener('click', () => mobileNav.setAttribute('aria-expanded', mobileNav.getAttribute('aria-expanded') === 'false'));
$$('#site-nav a').forEach(link => link.addEventListener('click', closeNav));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNav(); });
$$('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-close]') || event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault();
      dialog.close();
    }
  });
});

const form = $('#table-form');
const tableTime = form.elements.time;
for (let minute = 720; minute <= 1260; minute += 30) {
  const hour = Math.floor(minute / 60);
  const minutes = String(minute % 60).padStart(2, '0');
  tableTime.add(new Option(`${hour % 12 || 12}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`, `${String(hour).padStart(2,'0')}:${minutes}`));
}
for (let size = 1; size <= 8; size++) form.elements.size.add(new Option(`${size} guest${size === 1 ? '' : 's'}`, size));

function kolkataNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).formatToParts();
  const now = Object.fromEntries(parts.map(({type,value}) => [type,value]));
  return {date:`${now.year}-${now.month}-${now.day}`, time:`${now.hour}:${now.minute}`};
}
form.elements.date.min = kolkataNow().date;
const checks = {
  name: field => field.value.trim().length < 2 ? 'Enter at least two characters.' : '',
  email: field => !field.value.trim() || !field.validity.valid ? 'Enter a valid email address.' : '',
  date: field => {
    if (!field.value) return 'Choose a date.';
    if (field.value < kolkataNow().date) return 'Choose today or a future date.';
    return new Date(`${field.value}T12:00:00+05:30`).getUTCDay() === 1 ? 'We’re closed on Mondays.' : '';
  },
  time: field => {
    const now = kolkataNow();
    if (!field.value) return 'Choose an available time.';
    return form.elements.date.value === now.date && field.value <= now.time ? 'Choose a future time today.' : '';
  },
  size: field => !field.value ? 'Choose a party size.' : ''
};
function showFieldError(name) {
  const field = form.elements[name];
  const error = checks[name](field);
  document.getElementById(`${name}-error`).textContent = error;
  if (error) field.setAttribute('aria-invalid','true');
  else field.removeAttribute('aria-invalid');
  return error;
}
let triedEnquiry = false;
form.addEventListener('input', event => {
  $('#form-result').hidden = true;
  if (!triedEnquiry || !Object.hasOwn(checks,event.target.name)) return;
  showFieldError(event.target.name);
  if (event.target.name === 'date') showFieldError('time');
});
form.addEventListener('submit', event => {
  event.preventDefault();
  triedEnquiry = true;
  const invalid = Object.keys(checks).filter(showFieldError);
  const result = $('#form-result');
  if (invalid.length) {
    result.hidden = true;
    form.elements[invalid[0]].focus();
    return;
  }
  const date = new Intl.DateTimeFormat('en-IN',{dateStyle:'long',timeZone:'Asia/Kolkata'}).format(new Date(`${form.elements.date.value}T12:00:00+05:30`));
  result.textContent = `Demo enquiry received for ${form.elements.size.value} at ${tableTime.selectedOptions[0].text} IST on ${date}.`;
  result.hidden = false;
  form.reset();
  triedEnquiry = false;
});

const archive = [
  ['Salmon Poke','#c66139','Salmon, avocado, edamame and cucumber over sushi rice.'],
  ['Tuna Poke','#a34856','Tuna with crisp radishes, edamame and a sesame finish.'],
  ['Avocado Bowl','#6c7b49','Sliced avocado, edamame and crunchy vegetables.'],
  ['Mango Bowl','#c08922','Ripe mango and crisp cucumber over sushi rice.'],
  ['Gyoza','#a26835','Pan-seared dumplings with scallions.'],
  ['Miso Soup','#a36a4c','A warm miso broth with tofu, scallions and seaweed.'],
  ['Prawn Crackers','#b58b5e','Light, crisp crackers to serve alongside your bowl.'],
  ['Spicy Salmon','#b14d29','Salmon poke finished with a generous drizzle of spicy mayo.'],
  ['Berry Blend','#913e76','A cold blend of blueberries, blackberries and raspberries.'],
  ['Kiwi Blend','#687e39','Kiwi, apple and lime with a little green tea.'],
  ['Banana Blend','#ad7a36','A creamy banana smoothie with a toasted oat finish.'],
  ['Strawberry Blend','#b84e68','A cold strawberry smoothie finished with fresh berries.'],
  ['Berry Parfait','#aa4958','Greek yogurt, berry compote and granola layered in a jar.'],
  ['Honey Parfait','#af762c','Greek yogurt layered with toasted granola and wildflower honey.']
].map(([name,color,description],index) => ({name,color,description,url:media.cards[index]}));

const vortex = $('.vortex');
const stage = $('.vortex-stage');
const pin = $('.hero-pin');
const listDialog = $('#archive-index');
const caseDialog = $('#archive-case');
const fallback = $('#vortex-fallback');
const activeTitle = $('#archive-title');
const wrap = value => (value + archive.length) % archive.length;
const pad = value => String(value).padStart(2,'0');
const scrollRange = () => Math.max(1,vortex.offsetHeight - pin.offsetHeight);
const archiveState = {target:0,active:0,open:-1,light:true,reduced:reducedMotion.matches,visible:true};
let scene;
let snapTimer;

function jump(index, behavior = reducedMotion.matches ? 'instant' : 'smooth') {
  index = clamp(index,0,archive.length - 1);
  window.scrollTo({top:vortex.offsetTop + scrollRange() * index / (archive.length - 1),behavior});
}
function updateArchive() {
  archiveState.target = clamp(-vortex.getBoundingClientRect().top / scrollRange(),0,1) * (archive.length - 1);
  const index = Math.round(archiveState.target);
  $('#hero-meter').style.setProperty('--progress',Math.max(.035,archiveState.target / 13));
  if (index === archiveState.active) return;
  archiveState.active = index;
  activeTitle.textContent = archive[index].name;
  activeTitle.getAnimations().forEach(animation => { animation.currentTime = 0; animation.play(); });
  $('#archive-number').textContent = `${pad(index + 1)} / 14`;
  layoutFallback();
}
window.addEventListener('scroll', () => {
  updateArchive();
  clearTimeout(snapTimer);
  const position = -vortex.getBoundingClientRect().top;
  if (position > 0 && position < scrollRange() && !caseDialog.open && !listDialog.open && !location.hash.match(/^#(?:menu|enquiry)$/)) {
    snapTimer = setTimeout(() => {
      if (Math.abs(archiveState.target - archiveState.active) > .01) jump(archiveState.active);
    },170);
  }
},{passive:true});
function showCase(index) {
  if (listDialog.open) listDialog.close();
  if (!caseDialog.open) jump(index,'instant');
  archiveState.open = index;
  const item = archive[index];
  $('#case-counter').textContent = `ON THE MENU · ${pad(index + 1)} / 14`;
  $('#case-title').textContent = item.name;
  $('#case-description').textContent = item.description;
  $('#case-image').src = item.url;
  $('#case-image').alt = item.name;
  if (!caseDialog.open) caseDialog.showModal();
}
caseDialog.addEventListener('close', () => { if (!caseDialog.open) archiveState.open = -1; });
caseDialog.addEventListener('keydown', event => {
  const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  if (direction) { event.preventDefault(); showCase(wrap(archiveState.open + direction)); }
});
$('#archive-button').addEventListener('click', () => listDialog.showModal());
$('#archive-active').addEventListener('click', () => showCase(archiveState.active));
$('#archive-prev').addEventListener('click', () => jump(archiveState.active - 1));
$('#archive-next').addEventListener('click', () => jump(archiveState.active + 1));
$('#case-prev').addEventListener('click', () => showCase(wrap(archiveState.open - 1)));
$('#case-next').addEventListener('click', () => showCase(wrap(archiveState.open + 1)));

archive.forEach((item,index) => {
  const row = document.createElement('button');
  row.type = 'button';
  row.style.setProperty('--index',index);
  row.innerHTML = `<em>${pad(index + 1)}</em><i style="background:${item.color}"></i><strong>${item.name}</strong><span aria-hidden="true">↗</span>`;
  row.addEventListener('click', () => showCase(index));
  row.addEventListener('pointerenter', () => jump(index,'instant'));
  row.addEventListener('focus', () => { if (row.matches(':focus-visible')) jump(index,'instant'); });
  $('#archive-list').append(row);
  const card = document.createElement('button');
  card.type = 'button';
  card.tabIndex = -1;
  card.style.setProperty('--card',item.color);
  card.innerHTML = `<img alt="" src="${item.url}"><span>${item.name}</span>`;
  card.addEventListener('click', () => showCase(index));
  fallback.append(card);
});
function layoutFallback() {
  [...fallback.children].forEach((card,index) => {
    const slot = wrap(index - archiveState.active);
    const a = 2.75 - .8 * slot;
    const depth = 1 + slot * .29;
    const wide = innerWidth > 690;
    card.style.setProperty('--x',`${(wide ? 72 : 55) + Math.cos(a) * (wide ? 9 : 28) / depth}%`);
    card.style.setProperty('--y',`${(wide ? 51 : 35) - Math.sin(a) * 22 / depth}%`);
    card.style.setProperty('--w',`${(wide ? 34 : 54) / depth}%`);
    card.style.setProperty('--angle',`${Math.cos(a) * 12}deg`);
    card.style.setProperty('--opacity',slot > 10 ? 0 : 1 - slot * .077);
    card.style.zIndex = 15 - slot;
    card.style.pointerEvents = slot > 10 ? 'none' : '';
  });
}
layoutFallback();
window.addEventListener('resize',layoutFallback);
stage.addEventListener('keydown', event => {
  if (event.target !== stage) return;
  const next = {ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1};
  if (Object.hasOwn(next,event.key)) jump(archiveState.active + next[event.key]);
  else if (event.key === 'Home') jump(0);
  else if (event.key === 'End') jump(13);
  else if (event.key === 'Enter' || event.key === ' ') showCase(archiveState.active);
  else return;
  event.preventDefault();
});
let drag;
stage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' && event.button === 0) drag = {x:event.clientX,y:event.clientY,moved:false};
});
window.addEventListener('pointermove', event => {
  if (!drag || !event.buttons) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (drag.moved || Math.hypot(dx,dy) > 5) {
    drag = {x:event.clientX,y:event.clientY,moved:true};
    window.scrollBy({top:-(dy * 2.2 + dx * 1.4),behavior:'instant'});
  }
});
window.addEventListener('pointerup', () => setTimeout(() => { drag = null; },0));
stage.addEventListener('click', event => {
  if (drag?.moved) { event.stopImmediatePropagation(); return; }
  if (scene) showCase(scene.hit(event) ?? archiveState.active);
},true);
function setTheme(light) {
  archiveState.light = light;
  document.body.classList.toggle('light',light);
  vortex.classList.toggle('light',light);
  const button = $('#theme');
  button.textContent = light ? '☀' : '◐';
  button.setAttribute('aria-pressed',light);
  button.setAttribute('aria-label',light ? 'Switch to dark theme' : 'Switch to light theme');
  $('meta[name=theme-color]').content = light ? '#f8f5ea' : '#101010';
}
try { setTheme(localStorage.getItem('apex-color-mode') !== 'dark'); } catch {}
$('#theme').addEventListener('click', () => {
  setTheme(!archiveState.light);
  try { localStorage.setItem('apex-color-mode',archiveState.light ? 'light' : 'dark'); } catch {}
});
function syncReduced() {
  archiveState.reduced = reducedMotion.matches;
  vortex.classList.toggle('reduced',archiveState.reduced);
}
syncReduced();
reducedMotion.addEventListener('change',syncReduced);

vortex.classList.add('no-webgl');
const showGalleryLoading = mediaIndicator(pin,'Loading the menu gallery');
showGalleryLoading(true);
const galleryReady = import('./vortex.mjs?v=2.0').then(({createVortex}) => {
  scene = createVortex(stage,$('#vortex-render'),$('#case-slot'),archive,archiveState);
  fallback.hidden = true;
  vortex.classList.remove('no-webgl');
}).catch(error => console.info('Using the archive’s CSS fallback.',error.message));
updateArchive();

Promise.allSettled([galleryReady,loadImage(archive[0].url)]).then(() => showGalleryLoading(false));

const entries = new Map();
function queueReveal(section,contents,options) {
  const target = $(section);
  entries.set(target,{elements:$$(contents,target),options});
}
queueReveal('.site-header','.wordmark, nav a, .nav-toggle',{distance:9,stagger:45});
const heroCopy = $('.hero-copy');
entries.set(heroCopy,{
  elements:[$('.hero-kicker',heroCopy),...$$('.hero-line',heroCopy),$('.hero-description',heroCopy),$('.pill',heroCopy)],
  options:{delay:65,stagger:95,distance:21}
});
queueReveal('.archive-tools','button',{delay:180,distance:8});
queueReveal('.hero-bottom','button, .scroll-hint',{delay:220,distance:8,stagger:45});
queueReveal('.section-heading','.eyebrow, h2, :scope > p',{stagger:85});
$$('.menu-card').forEach((card,index) => entries.set(card,{
  elements:$$('.menu-art, h3, .menu-info p, .menu-info > span',card),
  options:{delay:index*55,stagger:45,distance:17}
}));
queueReveal('.enquiry-copy','.eyebrow, h2, :scope > p, dl > div',{stagger:70});
queueReveal('#table-form','.field, .form-submit, .form-note',{stagger:38,distance:11});
queueReveal('.site-footer',':scope > *',{distance:9});
revealOnView(entries);
