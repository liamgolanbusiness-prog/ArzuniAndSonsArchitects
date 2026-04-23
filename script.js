/* ============================================================
   י. ארזוני ובנו — אדריכלים
   Site interactions: Three.js hero, scroll reveals, nav,
   project filter, mobile menu, WhatsApp, form
   ============================================================ */

(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Year in footer ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Hero reveal (typography) ---------- */
  requestAnimationFrame(() => {
    const heroTitle = $('.hero__title');
    if (heroTitle) heroTitle.classList.add('is-revealed');
  });

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = $$('.reveal, .service, .project, .quote, .step');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-revealed');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  /* ---------- Nav scroll state ---------- */
  const nav = $('#nav');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    const toTop = $('#toTop');
    if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * 0.8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link tracking ---------- */
  const sectionIds = ['about', 'services', 'projects', 'process', 'words', 'contact'];
  const navLinks = {};
  $$('.nav__links a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const id = href.replace('#', '');
    if (id) navLinks[id] = a;
  });
  if ('IntersectionObserver' in window) {
    const spyObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          Object.values(navLinks).forEach((l) => l.classList.remove('is-active'));
          const link = navLinks[e.target.id];
          if (link) link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) spyObs.observe(el);
    });
  }

  /* ---------- Mobile menu ---------- */
  const toggle = $('.nav__toggle');
  const menu = $('#mobileMenu');
  const openMenu = () => {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => { menu.hidden = true; }, 550);
  };
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      open ? closeMenu() : openMenu();
    });
  }
  $$('.mobile-menu a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle && toggle.getAttribute('aria-expanded') === 'true') closeMenu();
  });

  /* ---------- Project filter ---------- */
  const chips = $$('.chip');
  const projects = $$('.project');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-selected', 'false');
      });
      chip.classList.add('is-active');
      chip.setAttribute('aria-selected', 'true');
      const filter = chip.dataset.filter;
      projects.forEach((p) => {
        const match = filter === 'all' || p.dataset.cat === filter;
        p.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ---------- Smooth anchor scroll (fallback for non-scroll-behavior) ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Back to top ---------- */
  const toTop = $('#toTop');
  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Contact form (stub) ---------- */
  const form = $('#contactForm');
  const note = $('#formNote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const topic = (data.get('topic') || '').toString().trim();
      if (!name || !phone || !topic) {
        note.textContent = '× נא למלא שם, טלפון ונושא.';
        note.style.color = '#E59866';
        return;
      }
      note.textContent = '✓ תודה ' + name + '! קיבלנו את הפרטים — ניצור קשר בתוך 24 שעות.';
      note.style.color = '#E7B96F';
      form.reset();
    });
  }

  /* ============================================================
     THREE.JS — Architectural wireframe hero
     ============================================================ */
  const canvas = document.getElementById('scene');
  if (!canvas || typeof window.THREE === 'undefined') return;
  if (prefersReduced) {
    canvas.style.display = 'none';
    return;
  }

  const THREE = window.THREE;
  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const isCoarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: isMobile ? 'low-power' : 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0e0e0c, 14, 42);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 6, 22);
  camera.lookAt(0, 5, 0);

  /* Lighting kept minimal — wireframe */
  const ambient = new THREE.AmbientLight(0xf4efe3, 0.35);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xc6913c, 0.9);
  keyLight.position.set(6, 10, 6);
  scene.add(keyLight);

  /* === Build an abstract tower: stacked prisms w/ edges === */
  const tower = new THREE.Group();
  scene.add(tower);

  const bone = 0xf4efe3;
  const accent = 0xc6913c;
  const stone = 0x8a8578;

  const lineMat = new THREE.LineBasicMaterial({ color: bone, transparent: true, opacity: 0.78 });
  const accentLineMat = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.95 });
  const fillMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a16, roughness: 0.85, metalness: 0.05,
    transparent: true, opacity: 0.35
  });

  const levels = [
    { w: 7.2, h: 1.1, d: 7.2, y: 0,    offsetX: 0,    offsetZ: 0,    accent: false },
    { w: 6.4, h: 1.8, d: 6.4, y: 1.5,  offsetX: -0.3, offsetZ: 0.2,  accent: false },
    { w: 5.6, h: 2.2, d: 5.6, y: 3.6,  offsetX: 0.4,  offsetZ: -0.3, accent: true  },
    { w: 4.6, h: 1.7, d: 4.6, y: 5.9,  offsetX: -0.2, offsetZ: 0.3,  accent: false },
    { w: 3.8, h: 2.4, d: 3.8, y: 7.9,  offsetX: 0.5,  offsetZ: -0.1, accent: false },
    { w: 2.8, h: 1.3, d: 2.8, y: 10.5, offsetX: -0.4, offsetZ: 0.2,  accent: true  },
    { w: 1.9, h: 1.9, d: 1.9, y: 12.0, offsetX: 0.2,  offsetZ: -0.2, accent: false },
    { w: 1.0, h: 2.6, d: 1.0, y: 14.1, offsetX: 0,    offsetZ: 0,    accent: true  },
  ];

  levels.forEach((L) => {
    const geom = new THREE.BoxGeometry(L.w, L.h, L.d);
    const fill = new THREE.Mesh(geom, fillMat);
    fill.position.set(L.offsetX, L.y + L.h / 2, L.offsetZ);
    tower.add(fill);

    const edges = new THREE.EdgesGeometry(geom);
    const line = new THREE.LineSegments(edges, L.accent ? accentLineMat : lineMat);
    line.position.copy(fill.position);
    tower.add(line);
  });

  /* Ground plane — subtle grid */
  const grid = new THREE.GridHelper(60, 30, stone, stone);
  grid.material.opacity = 0.12;
  grid.material.transparent = true;
  grid.position.y = -0.02;
  tower.add(grid);

  /* Floating thin beams around */
  const beamGeo = new THREE.CylinderGeometry(0.03, 0.03, 18, 6);
  const beamMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.45 });
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(beamGeo, beamMat);
    const a = (i / 4) * Math.PI * 2;
    beam.position.set(Math.cos(a) * 9, 9, Math.sin(a) * 9);
    beam.rotation.x = Math.PI * 0.05;
    beam.rotation.z = Math.PI * 0.04 * (i % 2 ? -1 : 1);
    tower.add(beam);
  }

  /* Satellite orbiting ring */
  const ringGeo = new THREE.TorusGeometry(11, 0.02, 6, 120);
  const ringMat = new THREE.MeshBasicMaterial({ color: bone, transparent: true, opacity: 0.25 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.2;
  ring.position.y = 7;
  scene.add(ring);

  /* Particles (points suggesting dust) */
  const pGeo = new THREE.BufferGeometry();
  const pCount = isMobile ? 90 : 260;
  const positions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 40;
    positions[i * 3 + 1] = Math.random() * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: bone, size: 0.05, transparent: true, opacity: 0.55,
    sizeAttenuation: true
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* Position tower centered */
  tower.position.y = -1;

  /* ---------- Responsive sizing ---------- */
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 50 : 42;
    camera.updateProjectionMatrix();
    /* Adjust camera distance on narrow viewports */
    camera.position.z = w < 700 ? 26 : 22;
  };
  resize();
  window.addEventListener('resize', resize);

  /* ---------- Pointer parallax (desktop/pointer devices only) ---------- */
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  if (!isCoarse) {
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      target.x = nx * 0.4;
      target.y = ny * 0.25;
    }, { passive: true });
  }

  /* ---------- Scroll-linked tower tilt ---------- */
  let scrollT = 0;
  window.addEventListener('scroll', () => {
    const h = window.innerHeight;
    scrollT = Math.min(window.scrollY / h, 1.4);
  }, { passive: true });

  /* ---------- Animate ---------- */
  const clock = new THREE.Clock();
  let rafId;
  const animate = () => {
    const t = clock.getElapsedTime();
    /* Smooth pointer */
    current.x += (target.x - current.x) * 0.04;
    current.y += (target.y - current.y) * 0.04;

    tower.rotation.y = t * 0.12 + current.x * 0.6;
    tower.rotation.x = 0.06 + current.y * 0.18 + scrollT * 0.15;

    ring.rotation.z = t * 0.25;
    particles.rotation.y = t * 0.02;

    /* Subtle breathe */
    tower.position.y = -1 + Math.sin(t * 0.6) * 0.12;
    /* Camera push on scroll */
    camera.position.y = 6 - scrollT * 2;
    camera.lookAt(0, 5 - scrollT * 1.5, 0);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  };
  animate();

  /* Pause when not visible */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      animate();
    }
  });

  /* ============================================================
     GSAP ScrollTrigger — smooth parallax enhancements (optional)
     ============================================================ */
  if (window.gsap && window.ScrollTrigger) {
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    /* Parallax on about media image */
    gsap.to('.about__media img', {
      yPercent: -10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.about',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    /* Parallax on project images */
    $$('.project__img img').forEach((img) => {
      gsap.fromTo(img,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.project'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });

    /* Decorative quote sign subtle drift */
    gsap.to('.words::before', { y: -40, ease: 'none',
      scrollTrigger: { trigger: '.words', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    /* Hero content lift on scroll */
    gsap.to('.hero__inner', {
      yPercent: -18,
      opacity: .3,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }
})();
