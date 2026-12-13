const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const menu = $('.menu');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.onclick = () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
const navigation = $$('nav a');
const anchors = navigation.map(link => $(link.hash));
function highlightSection() {
  const index = anchors.findLastIndex(node => node.getBoundingClientRect().top <= innerHeight * .32);
  navigation.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive:true});
highlightSection();

// Each source video already contains a synchronized pair.
const movies = $$('.movie');
const selectors = $$('.picker button');
movies.forEach((movie, index) => {
  const video = movie.querySelector('video');
  const play = movie.querySelector('.play');
  play.onclick = () => video.play().catch(() => { play.hidden = true; });
  video.onplay = () => { play.hidden = true; };
  selectors[index].onclick = () => {
    const resume = movies.some(item => !item.querySelector('video').paused);
    movies.forEach((item, i) => {
      selectors[i].setAttribute('aria-pressed', String(i === index));
      item.hidden = i !== index;
      if (item.hidden) item.querySelector('video').pause();
    });
    if (resume) video.play().catch(() => { play.hidden = false; });
  };
});

const viewer = $('dialog');
const expanded = viewer.querySelector('img');
for (const link of $$('main a:has(img)')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    expanded.src = link.href;
    expanded.alt = link.querySelector('img').alt;
    expanded.classList.remove('full');
    viewer.showModal();
  });
}
viewer.onclick = event => {
  if (event.target !== expanded) {
    viewer.close();
    return;
  }
  const x = event.offsetX / expanded.width;
  const y = event.offsetY / expanded.height;
  const viewport = expanded.parentElement;
  expanded.classList.toggle('full');
  viewport.scrollTo(x * expanded.width - viewport.clientWidth / 2, y * expanded.height - viewport.clientHeight / 2);
};

// Use the same two photographs that appear in the multi-view results.
const canvas = $('.demo canvas');
const context = canvas.getContext('2d');
const range = $('.demo input');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const W = canvas.width;
const H = canvas.height;
function layer() {
  const sheet = document.createElement('canvas');
  sheet.width = W;
  sheet.height = H;
  return sheet.getContext('2d');
}
// Contours are in the source image's native coordinates.
const outlines = [
  'M0 146 Q35 84 130 33 Q189 0 260 8 C350 18 390 40 461 54 Q524 36 568 59 Q621 90 650 87 Q693 86 737 116 L749 138 L783 151 Q823 136 824 161 L821 175 L828 181 L822 193 L785 216 L783 237 Q798 255 775 257 L642 257 Q617 255 569 273 L565 362 L561 396 Q637 399 623 441 Q552 467 501 453 L484 444 L479 408 Q407 395 393 378 L383 302 Q340 308 290 302 L281 324 Q295 346 334 354 Q344 358 340 382 Q240 387 217 369 L211 328 Q120 357 80 379 Q95 399 125 401 Q141 407 137 434 Q114 453 0 455 Z',
  'M0 168 Q15 96 52 87 L64 85 Q90 72 138 78 Q149 68 160 52 Q210 6 304 29 Q411 58 467 58 C510 57 545 49 583 77 L620 89 Q684 82 742 123 L772 154 Q782 161 818 167 Q834 177 822 193 L813 221 Q807 232 794 239 L798 256 Q780 279 703 266 Q659 274 614 266 C610 289 572 285 566 306 L563 331 Q579 383 601 417 Q637 411 649 429 L651 440 L647 447 L647 458 L638 460 Q640 470 627 474 L558 474 Q535 473 533 450 L479 397 Q464 417 407 394 Q391 387 394 361 L384 312 Q342 315 294 307 L293 332 Q349 340 342 376 Q338 401 222 396 Q186 393 198 360 L198 346 Q147 363 100 375 L112 393 Q164 402 168 445 Q157 481 66 469 L22 462 L0 452 Z M439 341 L427 366 L455 370 Z'
];
let seed = 908;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const spread = () => random() + random() + random() - 1.5;
const palette = ['#79ffe0','#c1fff9','#52c9ff','#668bff','#72e8ea','#e5fbff'];
function dot(ctx, x, y, size) {
  ctx.fillRect(x,y,size,size);
}
function coloredDot(ctx, x, y, size, opacity) {
  ctx.fillStyle = palette[Math.floor(random()*palette.length)];
  ctx.globalAlpha = opacity;
  dot(ctx,x,y,size);
}
function bear(photo, index) {
  const silhouette = new Path2D(outlines[index]);
  const ctx = layer();
  ctx.save();
  ctx.translate(228,148);
  ctx.scale(1.25,1.25);
  ctx.clip(silhouette,'evenodd');
  ctx.drawImage(photo,0,0);
  if (!index) {
    ctx.globalCompositeOperation = 'multiply';
    const tint = ctx.createLinearGradient(160,0,610,0);
    tint.addColorStop(0,'#73ffef');
    tint.addColorStop(1,'#ffffff');
    ctx.fillStyle = tint;
    ctx.fillRect(0,0,840,480);
  }
  ctx.restore();
  // Feather the back of the sculpture into reconstructed points.
  const fade = ctx.createLinearGradient(224,0,780,0);
  fade.addColorStop(0,'transparent');
  fade.addColorStop(.18,'#0001');
  fade.addColorStop(.47,'#0009');
  fade.addColorStop(1,'black');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade;
  ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation = 'source-over';
  for (let i=0; i<42000; i++) {
    const x = random()*490;
    const y = random()*480;
    if (!ctx.isPointInPath(silhouette,x,y,'evenodd')) continue;
    const tail = 1-x/490;
    const drift = Math.pow(tail,3)*random();
    const px = 228+1.25*x + spread()*drift*310;
    const py = 148+1.25*y + spread()*drift*210 + drift*70*Math.sin(y*.035);
    const size = 1+random()*3.4;
    const alpha = (.15+random()*.82) * Math.min(1,x/90,tail*1.9);
    if (random() < .42) coloredDot(ctx,px,py,size,alpha*.86);
    else {
      ctx.globalAlpha = alpha;
      ctx.drawImage(photo,x,y,2,2,px,py,size,size);
    }
  }
  return ctx.canvas;
}
const atmosphere = layer();
function buildAtmosphere() {
  const ctx = atmosphere;
  const pool = ctx.createRadialGradient(0,0,20,0,0,540);
  pool.addColorStop(0,'#03151c');
  pool.addColorStop(.53,'#0b353e89');
  pool.addColorStop(1,'#08263900');
  ctx.save();
  ctx.translate(786,716);
  ctx.scale(1,.19);
  ctx.fillStyle = pool;
  ctx.fillRect(-550,-550,1100,1100);
  ctx.restore();
  for (let i=0;i<7300;i++) {
    const a=random()*Math.PI*2;
    const radius = 120+random()*510;
    const x = 726+Math.cos(a)*radius;
    const y = 720+Math.sin(a)*radius*.186+spread()*12;
    coloredDot(ctx,x,y,random()*2.2+.4,random()*.6);
  }
  for (let i=0;i<7200;i++) {
    const x = random()*W;
    const y = 435+spread()*345;
    const intensity = Math.max(0,1-Math.abs(y-435)/410)*Math.min(1,x/300,(W-x)/350);
    coloredDot(ctx,x,y,.55+random()*1.9,random()*.56*intensity);
  }
  // Follow the ground plane with a few fine bands of points.
  for (let i=0;i<6800;i++) {
    const t = random();
    const phase = random();
    const x = 55 + t*1430;
    const y = 675 + (phase-.5)*125 + Math.sin(t*6.5 + phase*1.2)*125 + spread()*15;
    coloredDot(ctx,x,y,random()*1.9+.5,Math.sin(t*Math.PI)*random()*.5);
  }
  ctx.globalAlpha = 1;
}
const particles = Array.from({length:600}, () => ({
  x:random()*W, y:100+random()*700, phase:random()*6.28, size:random()*3+.7, speed:.35+random()*.8
}));
const still = layer();
let photos;
function compose() {
  if (!photos) return;
  const amount = Number(range.value);
  const offset = 230 + 1033 * amount/100;
  still.clearRect(0,0,W,H);
  still.drawImage(atmosphere.canvas,0,0);
  if (amount === 0 || amount === 100) {
    still.drawImage(amount === 100 ? photos[0] : photos[1],0,0);
  } else {
    still.drawImage(photos[0],0,0,offset,H,0,0,offset,H);
    still.drawImage(photos[1],offset,0,W-offset,H,offset,0,W-offset,H);
  }
  render(performance.now());
}
function render(now) {
  context.clearRect(0,0,W,H);
  context.globalAlpha = 1;
  context.drawImage(still.canvas,0,0);
  for (const p of particles) {
    const t = now*.00055*p.speed+p.phase;
    const x = p.x+Math.sin(t)*14;
    const y = p.y+Math.cos(t)*18;
    const intensity = Math.min(1,p.x/310,(W-p.x)/300) * (p.x>620 && p.x<1250 && p.y>180 && p.y<710 ? .15 : 1);
    context.globalAlpha = (.46+.43*Math.sin(2*t))*intensity;
    context.fillStyle = p.size>2 ? '#98ffed':'#a1c5ff';
    dot(context,x,y,p.size);
  }
}
let visible = false;
let frame = 0;
let last = 0;
function tick(now) {
  if (now-last>=40) {
    render(now);
    last=now;
  }
  frame = requestAnimationFrame(tick);
}
function animate() {
  cancelAnimationFrame(frame);
  if (visible && !motion.matches && photos) frame=requestAnimationFrame(tick);
}
function update() {
  $('.splitter').style.setProperty('--amount',range.value+'%');
  range.setAttribute('aria-valuetext',range.value+'% original, '+(100-range.value)+'% edited');
  compose();
}
range.oninput = update;
for (const button of $$('.legend button')) button.onclick = () => {
  range.value = button.dataset.value;
  update();
};
motion.addEventListener('change',animate);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  animate();
}).observe(canvas);
const pair = $$('#images .result-case:last-child img').slice(0,2);
Promise.all(pair.map(async img => {
  const photo = new Image();
  photo.src = img.src;
  await photo.decode();
  return photo;
})).then(images => {
  buildAtmosphere();
  photos = images.map(bear);
  update();
  animate();
});
