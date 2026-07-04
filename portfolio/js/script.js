/* ==========================================================================
   CYRUS KIPRONO — PORTFOLIO INTERACTIONS v2
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Theme toggle (dark by default, light on switch) ---------- */
  const root = document.documentElement;
  const themeCheckbox = document.getElementById('themeSwitch');
  const STORAGE_KEY = 'ck-theme';

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
      themeCheckbox.checked = true;
    } else {
      root.removeAttribute('data-theme');
      themeCheckbox.checked = false;
    }
  }

  let savedTheme = null;
  try { savedTheme = localStorage.getItem(STORAGE_KEY); } catch (e) { /* storage unavailable */ }
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  themeCheckbox.addEventListener('change', () => {
    const next = themeCheckbox.checked ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* storage unavailable */ }
  });

  /* ---------- Mobile menu ---------- */
  const burger = document.querySelector('.burger');
  const mobileMenu = document.querySelector('.mobile-menu');

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  /* ---------- Scroll-spy nav ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(s => spyObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Flow diagrams: activate nodes in sequence on view ---------- */
  document.querySelectorAll('.flow-diagram').forEach(diagram => {
    const nodes = diagram.querySelectorAll('.flow-node');
    const section = diagram.closest('section');
    if (!section || !nodes.length) return;
    const flowObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          nodes.forEach((node, i) => {
            setTimeout(() => node.classList.add('active'), i * 220);
          });
          flowObserver.disconnect();
        }
      });
    }, { threshold: 0.35 });
    flowObserver.observe(section);
  });

  /* ---------- Research / Fieldwork slider ---------- */
  const sliderEl = document.querySelector('.slider');
  if (sliderEl) {
    const track = sliderEl.querySelector('.slides');
    const slides = Array.from(sliderEl.querySelectorAll('.slide'));
    const dotsWrap = sliderEl.parentElement.querySelector('.slider-dots');
    const prevBtn = sliderEl.parentElement.querySelector('.arrow-prev');
    const nextBtn = sliderEl.parentElement.querySelector('.arrow-next');
    let current = 0;
    let autoplayId = null;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i, true));
      dotsWrap.appendChild(dot);
    });
    const dots = Array.from(dotsWrap.children);

    function render() {
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function goTo(index, userTriggered) {
      current = (index + slides.length) % slides.length;
      render();
      if (userTriggered) restartAutoplay();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    nextBtn.addEventListener('click', () => { next(); restartAutoplay(); });
    prevBtn.addEventListener('click', () => { prev(); restartAutoplay(); });

    function startAutoplay() { autoplayId = setInterval(next, 5200); }
    function restartAutoplay() { clearInterval(autoplayId); startAutoplay(); }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) startAutoplay();

    sliderEl.addEventListener('mouseenter', () => clearInterval(autoplayId));
    sliderEl.addEventListener('mouseleave', () => { if (!reduceMotion) restartAutoplay(); });

    let touchStartX = 0;
    sliderEl.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    sliderEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); restartAutoplay(); }
    }, { passive: true });

    render();
  }

  /* ---------- Sector bars animate in on view (Pit Board) ---------- */
  const pitboard = document.querySelector('.pitboard');
  if (pitboard) {
    const bars = pitboard.querySelectorAll('.sector-bar span');
    const targets = Array.from(bars).map(b => b.style.getPropertyValue('--target') || b.style.width);
    bars.forEach(b => { b.dataset.target = b.style.width; b.style.width = '0%'; });
    const pbObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          bars.forEach((b, i) => {
            setTimeout(() => { b.style.transition = 'width 1s ease'; b.style.width = b.dataset.target; }, i * 180);
          });
          pbObserver.disconnect();
        }
      });
    }, { threshold: 0.4 });
    pbObserver.observe(pitboard);
  }

  /* ---------- Contact form (static site — client-side mailto handoff) ---------- */
  const form = document.querySelector('.contact-form form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#name').value.trim();
      const email = form.querySelector('#email').value.trim();
      const message = form.querySelector('#message').value.trim();
      const subject = encodeURIComponent(`Portfolio enquiry from ${name || 'website visitor'}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:mosongcyrus@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
