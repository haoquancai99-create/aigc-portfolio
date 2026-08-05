const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll reveal with subtle stagger while preserving all original content.
const revealItems = [...document.querySelectorAll('.reveal')];
revealItems.forEach((el, index) => el.dataset.delay = String(index % 4));
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
revealItems.forEach((el) => observer.observe(el));

// Premium UI layers: progress bar and cursor glow.
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.innerHTML = '<span></span>';
document.body.appendChild(progress);
const progressBar = progress.firstElementChild;

const glow = document.createElement('div');
glow.className = 'pointer-glow';
document.body.appendChild(glow);

const header = document.querySelector('.site-header');
const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = navLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    header?.classList.toggle('is-scrolled', window.scrollY > 24);

    let active = '';
    sections.forEach((section) => {
      if (window.scrollY >= section.offsetTop - 180) active = `#${section.id}`;
    });
    navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === active));
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', (event) => {
    glow.style.opacity = '1';
    glow.style.transform = `translate3d(${event.clientX - 210}px,${event.clientY - 210}px,0)`;
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => glow.style.opacity = '0');

  // Magnetic micro-interaction for primary controls.
  document.querySelectorAll('.btn, .play-button').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      const r = el.getBoundingClientRect();
      const x = (event.clientX - r.left - r.width / 2) * 0.12;
      const y = (event.clientY - r.top - r.height / 2) * 0.12;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });

  // Gentle image parallax / tilt, intentionally restrained.
  document.querySelectorAll('.portrait-frame, .work-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const r = card.getBoundingClientRect();
      const rx = ((event.clientY - r.top) / r.height - .5) * -2.2;
      const ry = ((event.clientX - r.left) / r.width - .5) * 2.8;
      card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });
}

document.querySelectorAll('.contact-list a[href="#"]').forEach((link) => {
  link.addEventListener('click', (event) => event.preventDefault());
});
