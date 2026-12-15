/* ============================================================
   NATIONAL CAP FACTORY — motion & interaction
   Vanilla JS · no dependencies
   ============================================================ */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  /* ---------------- Preloader → hero intro ---------------- */
  const preloader = $('#preloader');
  const hero = $('.hero');
  let introDone = false;

  function runIntro() {
    if (introDone) return;
    introDone = true;
    preloader?.classList.add('done');
    hero?.classList.add('ready');
    setTimeout(() => preloader?.remove(), 1200);
  }

  const start = performance.now();
  window.addEventListener('load', () => {
    const wait = reduced ? 0 : Math.max(0, 1500 - (performance.now() - start));
    setTimeout(runIntro, wait);
  });
  setTimeout(runIntro, 3000); // hard fallback

  /* ---------------- Scroll progress + header ---------------- */
  const progressBar = $('#progressBar');
  const header = $('#header');
  let lastY = 0;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }

    if (header) {
      header.classList.toggle('scrolled', y > 40);
      const goingDown = y > lastY && y > 420;
      header.classList.toggle('hidden', goingDown && !menuOpen);
    }

    lastY = y;
    parallax();
    timelineProgress();
    ticking = false;
  }

  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  /* ---------------- Reveal on scroll ---------------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revealIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  $$('[data-reveal], [data-lines], .process__steps').forEach((el) => revealIO.observe(el));

  /* ---------------- Parallax ---------------- */
  const parallaxEls = $$('[data-parallax]');

  function parallax() {
    if (reduced) return;
    const vh = innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const speed = parseFloat(el.dataset.parallax) || 0.08;
      const offset = (r.top + r.height / 2 - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    });
  }

  /* ---------------- Timeline rail fill ---------------- */
  const timelineWrap = $('#timelineWrap');
  const timelineFill = $('#timelineFill');

  function timelineProgress() {
    if (!timelineWrap || !timelineFill || reduced) return;
    const r = timelineWrap.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height));
    timelineFill.style.transform = `scaleY(${p.toFixed(4)})`;
  }

  /* ---------------- Counters ---------------- */
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      counterIO.unobserve(el);

      const target = parseInt(el.dataset.count, 10);
      const from = parseInt(el.dataset.from || '0', 10);
      if (reduced) { el.textContent = target; return; }

      const dur = 1700;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(from + (target - from) * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });

  $$('.count').forEach((el) => counterIO.observe(el));

  /* ---------------- Mobile menu ---------------- */
  const burger = $('#burger');
  const menu = $('#menu');
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    burger?.classList.toggle('open', open);
    menu?.classList.toggle('open', open);
    burger?.setAttribute('aria-expanded', String(open));
    menu?.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger?.addEventListener('click', () => setMenu(!menuOpen));
  $$('.menu__link, .menu__foot a').forEach((a) =>
    a.addEventListener('click', () => setMenu(false))
  );
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  /* ---------------- Active nav link ---------------- */
  const navLinks = $$('.nav__link');
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      navLinks.forEach((l) =>
        l.classList.toggle('active', l.getAttribute('href') === `#${id}`)
      );
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  ['story', 'capabilities', 'range', 'process', 'contact'].forEach((id) => {
    const s = document.getElementById(id);
    if (s) sectionIO.observe(s);
  });

  /* ---------------- Custom cursor ---------------- */
  if (finePointer && !reduced) {
    const dot = $('#cursor');
    const ring = $('#cursorRing');
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;
    let shown = false;

    addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) {
        shown = true;
        document.body.classList.add('cursor-on');
        rx = mx; ry = my;
      }
      if (dot) dot.style.left = `${mx}px`, dot.style.top = `${my}px`;
    }, { passive: true });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) ring.style.left = `${rx}px`, ring.style.top = `${ry}px`;
      requestAnimationFrame(loop);
    })();

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, [data-cursor], input, textarea, label')) {
        document.body.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, [data-cursor], input, textarea, label')) {
        document.body.classList.remove('cursor-hover');
      }
    });
    addEventListener('mouseleave', () => document.body.classList.remove('cursor-on'));
    addEventListener('mouseenter', () => shown && document.body.classList.add('cursor-on'));
  }

  /* ---------------- Magnetic buttons ---------------- */
  if (finePointer && !reduced) {
    $$('[data-magnetic]').forEach((el) => {
      const strength = 0.28;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ---------------- 3D tilt on product cards ---------------- */
  if (finePointer && !reduced) {
    $$('[data-tilt]').forEach((card) => {
      const maxTilt = 5;
      card.style.perspective = '900px';
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateY(${(px * maxTilt).toFixed(2)}deg) rotateX(${(-py * maxTilt).toFixed(2)}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(900px) rotateY(0) rotateX(0)';
      });
    });
  }

  /* ---------------- Contact form (front-end demo) ---------------- */
  const form = $('#contactForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const error = $('#formError');
    const email = form.elements.email.value.trim();
    const valid =
      form.elements.name.value.trim() &&
      form.elements.message.value.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!valid) {
      if (error) error.hidden = false;
      form.reportValidity?.();
      return;
    }
    if (error) error.hidden = true;
    const success = $('#formSuccess');
    if (success) success.hidden = false;
    form.reset();
  });

  /* ---------------- Footer year ---------------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------- Init ---------------- */
  onScroll();
  addEventListener('resize', () => { parallax(); timelineProgress(); }, { passive: true });
})();
