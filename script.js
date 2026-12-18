const computer = document.querySelector('.computer');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const links = [...document.querySelectorAll('nav a, .talk')];
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector('header');

const timeline = document.querySelector('.timeline');
const gallery = document.querySelector('#gallery');
const cards = [...gallery.children];
const controls = document.querySelector('.gallery-controls');
const [previous, next] = controls.querySelectorAll('button');
const counter = controls.querySelector('.counter');
const track = document.querySelector('.track');

if ('IntersectionObserver' in window && motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -5%' });

  document.querySelectorAll('h2, .stats > div, .skills-group > div, .timeline-item, .contacts').forEach(item => {
    const order = [...item.parentElement.children].indexOf(item);
    item.style.setProperty('--delay', order * 75 + 'ms');
    item.classList.add('reveal');
    observer.observe(item);
  });
}

let pending = false;
let current = links[0];
function refresh() {
  pending = false;
  const marker = Math.max(header.offsetHeight + 24, innerHeight * .35);
  const distance = document.documentElement.scrollHeight - innerHeight;
  const atEnd = scrollY >= distance - 1;
  let index = sections.length - 1;
  while (!atEnd && index > 0 && sections[index].getBoundingClientRect().top > marker) {
    index--;
  }
  if (current !== links[index]) {
    current.removeAttribute('aria-current');
    current = links[index];
    current.setAttribute('aria-current', 'location');
  }
  if (motion.matches) {
    const bounds = timeline.getBoundingClientRect();
    const draw = (innerHeight * .85 - bounds.top) / bounds.height;
    timeline.style.setProperty('--draw', Math.min(1, Math.max(0, draw)));
    header.style.setProperty('--progress', Math.max(0, Math.min(1, scrollY / Math.max(1, distance))));
    computer.style.setProperty('--shift', Math.min(scrollY * .08, 40) + 'px');
  } else {
    timeline.style.removeProperty('--draw');
    header.style.removeProperty('--progress');
  }
}

function scheduleRefresh() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(refresh);
}

window.addEventListener('scroll', scheduleRefresh, { passive: true });
window.addEventListener('resize', scheduleRefresh);
motion.addEventListener?.('change', scheduleRefresh);
refresh();

computer.addEventListener('pointermove', event => {
  if (!motion.matches || event.pointerType !== 'mouse') return;
  const bounds = computer.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  computer.style.setProperty('--pitch', -y * 12 + 'deg');
  computer.style.setProperty('--yaw', x * 16 + 'deg');
});

function resetTilt() {
  computer.style.removeProperty('--pitch');
  computer.style.removeProperty('--yaw');
}
computer.addEventListener('pointerleave', resetTilt);
motion.addEventListener?.('change', resetTilt);


// Keep native touch scrolling and snap to each card's center.
let active = -1;
let frame = 0;
function stride() {
  return cards[1].offsetLeft - cards[0].offsetLeft;
}

function paintGallery() {
  frame = 0;
  const last = cards.length - 1;
  const width = gallery.scrollWidth - gallery.clientWidth;
  const position = width ? Math.max(0, Math.min(last, gallery.scrollLeft / width * last)) : 0;
  const index = Math.round(position);
  if (index !== active) {
    active = index;
    previous.disabled = index === 0;
    next.disabled = index === last;
    counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
  }
  track.style.setProperty('--position', position * 100 + '%');
  cards.forEach((card, i) => {
    const delta = Math.max(-1, Math.min(1, i - position));
    const amount = Math.abs(delta);
    card.style.setProperty('--angle', -delta * 10 + 'deg');
    card.style.setProperty('--pan', -delta * 8 + '%');
    card.style.setProperty('--scale', 1 - amount * .08);
    card.style.setProperty('--fade', 1 - amount * .4);
  });
}
function queueGallery() {
  if (!frame) frame = requestAnimationFrame(paintGallery);
}
function goTo(index) {
  const target = Math.max(0, Math.min(cards.length - 1, index));
  gallery.scrollTo({left:target * stride(), behavior:motion.matches ? 'smooth' : 'instant'});
}

previous.addEventListener('click', () => goTo(active - 1));
next.addEventListener('click', () => goTo(active + 1));
gallery.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const targets = {ArrowLeft:active - 1, ArrowRight:active + 1, Home:0, End:cards.length - 1};
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  gallery.focus({preventScroll:true});
  goTo(targets[event.key]);
});
gallery.addEventListener('focusin', event => {
  const card = event.target.closest('.project');
  if (card) goTo(cards.indexOf(card));
});

let drag;
gallery.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a')) return;
  gallery.setPointerCapture(event.pointerId);
  drag = {x:event.clientX, left:gallery.scrollLeft, index:active};
  gallery.classList.add('dragging');
});
gallery.addEventListener('pointermove', event => {
  if (drag) gallery.scrollLeft = drag.left + drag.x - event.clientX;
});
gallery.addEventListener('lostpointercapture', () => {
  if (!drag) return;
  const distance = gallery.scrollLeft - drag.left;
  const steps = Math.abs(distance) > 40 ? Math.sign(distance) * Math.max(1, Math.round(Math.abs(distance) / stride())) : 0;
  gallery.classList.remove('dragging');
  goTo(drag.index + steps);
  drag = null;
});

// Replay each miniature scene as its card enters the viewport.
if ('IntersectionObserver' in window) {
  const scenes = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.closest('.project').classList.toggle('visible', entry.intersectionRatio >= .45);
    }
  }, {threshold:.45});
  cards.forEach(card => scenes.observe(card.querySelector('.preview')));
}
gallery.addEventListener('scroll', queueGallery, {passive:true});
window.addEventListener('resize', queueGallery);
controls.hidden = false;
gallery.classList.add('ready');
paintGallery();
