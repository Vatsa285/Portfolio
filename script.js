const computer = document.querySelector('.computer');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const links = [...document.querySelectorAll('nav a, .talk')];
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector('header');

if ('IntersectionObserver' in window && motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -5%' });

  document.querySelectorAll('h2, .project, .skills-group > div, .timeline-item, .contacts').forEach(item => {
    item.classList.add('reveal');
    observer.observe(item);
  });
}

let pending = false;
let current = links[0];
function refresh() {
  pending = false;
  const marker = Math.max(header.offsetHeight + 24, innerHeight * .35);
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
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
    computer.style.setProperty('--shift', Math.min(scrollY * .08, 40) + 'px');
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
