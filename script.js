const computer = document.querySelector('.computer');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));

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
function refresh() {
  pending = false;
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .35);
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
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
motion.addEventListener('change', scheduleRefresh);
refresh();
