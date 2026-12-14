/* ==========================================================================
   CHETANA.exe — Interactive Systems & Visual Motion Engine
   Pure Vanilla JavaScript (ES6+), zero dependencies.
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  const state = {
    reducedMotion: reducedMotionQuery.matches,
    finePointer: finePointerQuery.matches,
    mouseX: window.innerWidth * 0.5,
    mouseY: window.innerHeight * 0.4,
  };

  reducedMotionQuery.addEventListener('change', (event) => {
    state.reducedMotion = event.matches;
  });

  finePointerQuery.addEventListener('change', (event) => {
    state.finePointer = event.matches;
  });

  /* ------------------------------------------------------------------------
     1. Toast Feedback Utility
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.setAttribute('aria-hidden', 'false');
    toastEl.classList.add('is-visible');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2800);
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }

    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    document.body.removeChild(helper);
    return copied;
  }

  /* ------------------------------------------------------------------------
     2. Desktop Custom Cursor Glow & Magnetic Buttons
     ------------------------------------------------------------------------ */
  function initCursorAndMagnetics() {
    const glow = document.querySelector('.cursor-glow');
    const dot = document.querySelector('.cursor-dot');

    if (!state.finePointer || state.reducedMotion || !glow || !dot) return;

    let currentX = state.mouseX;
    let currentY = state.mouseY;
    let targetX = state.mouseX;
    let targetY = state.mouseY;

    window.addEventListener('mousemove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      state.mouseX = targetX;
      state.mouseY = targetY;

      if (!document.body.classList.contains('cursor-active')) {
        document.body.classList.add('cursor-active');
      }

      dot.style.left = `${targetX}px`;
      dot.style.top = `${targetY}px`;
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-active');
    });

    const interactiveSelector = 'a, button, input, select, textarea, [tabindex="0"]';
    document.addEventListener('mouseover', (event) => {
      if (event.target.closest(interactiveSelector)) {
        document.body.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', (event) => {
      if (event.target.closest(interactiveSelector)) {
        document.body.classList.remove('cursor-hover');
      }
    });

    function animateGlow() {
      if (!state.reducedMotion) {
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;
        glow.style.left = `${currentX}px`;
        glow.style.top = `${currentY}px`;
      }
      window.requestAnimationFrame(animateGlow);
    }
    window.requestAnimationFrame(animateGlow);

    // Magnetic hover pull for key CTAs & pills
    const magneticItems = document.querySelectorAll('[data-magnetic]');
    magneticItems.forEach((item) => {
      item.addEventListener('mousemove', (event) => {
        if (state.reducedMotion) return;
        const rect = item.getBoundingClientRect();
        const offsetX = event.clientX - (rect.left + rect.width / 2);
        const offsetY = event.clientY - (rect.top + rect.height / 2);
        const strength = 0.24;
        item.style.transform = `translate3d(${offsetX * strength}px, ${offsetY * strength}px, 0)`;
      });

      item.addEventListener('mouseleave', () => {
        item.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Ambient Neural Particle Canvas
     ------------------------------------------------------------------------ */
  function initAmbientCanvas() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    function createParticles() {
      const count = Math.min(72, Math.max(28, Math.floor((width * height) / 24000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        radius: Math.random() * 1.6 + 0.7,
        alpha: Math.random() * 0.45 + 0.18,
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
      if (state.reducedMotion) drawFrame(false);
    }

    function drawFrame(advance) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(213, 181, 255, ${p.alpha})`;
        ctx.fill();

        // Subtle synaptic links between nearby nodes
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            const lineAlpha = (1 - dist / 130) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(166, 107, 255, ${lineAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      if (!state.reducedMotion) {
        drawFrame(true);
        rafId = window.requestAnimationFrame(loop);
      } else {
        drawFrame(false);
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    if (!state.reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      drawFrame(false);
    }

    reducedMotionQuery.addEventListener('change', () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      loop();
    });
  }

  /* ------------------------------------------------------------------------
     4. Interactive 3D-Inspired Hero Neural Orb
     ------------------------------------------------------------------------ */
  function initNeuralOrb() {
    const stage = document.getElementById('orb-stage');
    const orb = document.getElementById('neural-orb');
    const canvas = document.getElementById('orb-particles');
    if (!stage || !orb || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Generate 3D spherical point cloud using Fibonacci lattice
    const totalPoints = 68;
    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < totalPoints; i += 1) {
      const y = 1 - (i / (totalPoints - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        size: Math.random() * 1.5 + 1.1,
      });
    }

    let pointerTiltX = 0;
    let pointerTiltY = 0;
    let angleY = 0;
    let angleX = 0.25;

    if (state.finePointer) {
      stage.addEventListener('mousemove', (event) => {
        if (state.reducedMotion) return;
        const rect = stage.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        pointerTiltY = nx * 16;
        pointerTiltX = -ny * 16;
        orb.style.transform = `rotateX(${pointerTiltX}deg) rotateY(${pointerTiltY}deg)`;
      });

      stage.addEventListener('mouseleave', () => {
        pointerTiltX = 0;
        pointerTiltY = 0;
        orb.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    }

    function renderSphere() {
      const size = canvas.width;
      const center = size / 2;
      const radius = size * 0.34;
      ctx.clearRect(0, 0, size, size);

      if (!state.reducedMotion) {
        angleY += 0.0065 + pointerTiltY * 0.00035;
        angleX += 0.002 + pointerTiltX * 0.0002;
      }

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = points.map((pt) => {
        // Rotate around Y then X
        const rx = pt.x * cosY - pt.z * sinY;
        const rz1 = pt.x * sinY + pt.z * cosY;
        const ry = pt.y * cosX - rz1 * sinX;
        const rz = pt.y * sinX + rz1 * cosX;

        const scale = 2.4 / (2.4 - rz);
        return {
          sx: center + rx * radius * scale,
          sy: center + ry * radius * scale,
          rz,
          alpha: Math.max(0.14, Math.min(0.95, (rz + 1.2) * 0.45)),
          r: pt.size * scale,
        };
      });

      // Faint meridian connections for nearby front nodes
      for (let i = 0; i < projected.length; i += 1) {
        const a = projected[i];
        if (a.rz < -0.25) continue;
        for (let j = i + 1; j < projected.length; j += 1) {
          const b = projected[j];
          if (b.rz < -0.25) continue;
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < 56) {
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle = `rgba(166, 107, 255, ${(1 - dist / 56) * 0.28})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      projected.sort((a, b) => a.rz - b.rz);
      for (const p of projected) {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.rz > 0.35
          ? `rgba(245, 240, 255, ${p.alpha})`
          : `rgba(166, 107, 255, ${p.alpha})`;
        ctx.fill();
      }

      if (!state.reducedMotion) {
        window.requestAnimationFrame(renderSphere);
      }
    }

    renderSphere();
  }

  /* ------------------------------------------------------------------------
     5. Hero Animated Typing Roles
     ------------------------------------------------------------------------ */
  function initTypingEffect() {
    const el = document.getElementById('typing-text');
    if (!el) return;

    const roles = [
      'AI Explorer',
      'Creative Technologist',
      'Technology Enthusiast',
      'Exploring Generative AI',
    ];

    if (state.reducedMotion) {
      el.textContent = roles.join(' · ');
      return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = false;

    function tick() {
      const currentRole = roles[roleIndex];
      let delay = isDeleting ? 42 : 78;

      if (!isDeleting) {
        charIndex += 1;
        el.textContent = currentRole.slice(0, charIndex);
        if (charIndex >= currentRole.length) {
          isDeleting = true;
          delay = 1800;
        }
      } else {
        charIndex -= 1;
        el.textContent = currentRole.slice(0, charIndex);
        if (charIndex <= 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          delay = 340;
        }
      }

      window.setTimeout(tick, delay);
    }

    window.setTimeout(() => {
      isDeleting = true;
      tick();
    }, 1800);
  }

  /* ------------------------------------------------------------------------
     6. Header Scroll State, Active Nav Spy & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const navLinks = document.querySelectorAll('.nav-link[data-nav]');
    const sections = document.querySelectorAll('main section[id]');
    const backToTop = document.getElementById('back-to-top');
    const progressBar = document.getElementById('scroll-progress-bar');

    const circumference = 2 * Math.PI * 19;
    if (progressBar) {
      progressBar.style.strokeDasharray = `${circumference}`;
      progressBar.style.strokeDashoffset = `${circumference}`;
    }

    function updateScrollUI() {
      const scrollY = window.scrollY;
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 28);
      }

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && maxScroll > 0) {
        const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
        progressBar.style.strokeDashoffset = `${circumference * (1 - progress)}`;
      }
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: state.reducedMotion ? 'auto' : 'smooth',
        });
      });
    }

    // Active section observer
    if ('IntersectionObserver' in window) {
      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
            });
          });
        },
        { rootMargin: '-40% 0px -50% 0px' }
      );
      sections.forEach((section) => spyObserver.observe(section));
    }

    // Mobile drawer controls
    const menuToggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const drawerClose = document.getElementById('drawer-close');
    const drawerLinks = document.querySelectorAll('[data-drawer-link]');
    const backdrop = document.querySelector('[data-close-drawer]');

    function setDrawerOpen(open) {
      if (!drawer || !menuToggle) return;
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      menuToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';

      if (open && drawerClose) {
        drawerClose.focus();
      } else if (!open) {
        menuToggle.focus();
      }
    }

    if (menuToggle) menuToggle.addEventListener('click', () => setDrawerOpen(true));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawerOpen(false));
    if (backdrop) backdrop.addEventListener('click', () => setDrawerOpen(false));
    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveals & Subtle Parallax
     ------------------------------------------------------------------------ */
  function initScrollMotion() {
    const revealEls = document.querySelectorAll('[data-reveal]');

    if (state.reducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }

    // Subtle parallax elements
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    if (!parallaxEls.length || state.reducedMotion) return;

    let ticking = false;
    function updateParallax() {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const factor = parseFloat(el.getAttribute('data-parallax')) || 0;
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = centerOffset * factor;
        const baseTransform = el.classList.contains('philosophy-orbit')
          ? `translate(-50%, calc(-50% + ${shift.toFixed(1)}px))`
          : `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        el.style.transform = baseTransform;
      });
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking && !state.reducedMotion) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     8. AI Universe Laboratory Division Inspector
     ------------------------------------------------------------------------ */
  function initAIUniverse() {
    const cards = document.querySelectorAll('[data-division]');
    const lensCode = document.getElementById('lens-code');
    const lensTitle = document.getElementById('lens-title');
    const lensText = document.getElementById('lens-text');
    const lensBadge = document.getElementById('lens-badge');

    if (!cards.length || !lensCode || !lensTitle || !lensText || !lensBadge) return;

    function activateCard(card) {
      cards.forEach((item) => item.classList.remove('is-active'));
      card.classList.add('is-active');

      lensCode.textContent = card.dataset.code || '';
      lensTitle.textContent = card.dataset.title || '';
      lensText.textContent = card.dataset.detail || '';
      lensBadge.textContent = card.dataset.tag || 'ACTIVE DIVISION';
    }

    cards.forEach((card) => {
      card.addEventListener('click', () => activateCard(card));
      card.addEventListener('mouseenter', () => activateCard(card));
    });
  }

  /* ------------------------------------------------------------------------
     9. Technology & Exploration Filter Tabs
     ------------------------------------------------------------------------ */
  function initTechFilters() {
    const tabs = document.querySelectorAll('[data-tech-filter]');
    const panels = document.querySelectorAll('[data-tech-group]');
    if (!tabs.length || !panels.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.getAttribute('data-tech-filter');

        tabs.forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        panels.forEach((panel) => {
          const group = panel.getAttribute('data-tech-group');
          const visible = filter === 'all' || group === filter;
          panel.classList.toggle('is-hidden', !visible);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Contact Channels & Static Signal Composer
     ------------------------------------------------------------------------ */
  function initContact() {
    const copyButtons = document.querySelectorAll('[data-copy]');
    copyButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy');
        if (!text) return;
        const ok = await copyToClipboard(text);
        showToast(ok ? `Copied: ${text}` : 'Unable to copy automatically — please copy manually.');
      });
    });

    const form = document.getElementById('contact-form');
    const nameInput = document.getElementById('sender-name');
    const topicInput = document.getElementById('sender-topic');
    const messageInput = document.getElementById('sender-message');
    const copyMsgBtn = document.getElementById('copy-message-btn');
    const feedback = document.getElementById('form-feedback');
    const emailAddress = document.getElementById('email-display')?.textContent.trim() || 'chetana.tisage@example.com';

    if (!form || !nameInput || !topicInput || !messageInput || !feedback) return;

    function buildFormattedMessage() {
      const name = nameInput.value.trim();
      const topic = topicInput.value.trim();
      const body = messageInput.value.trim();

      if (!name || !body) {
        feedback.textContent = 'Please enter both your name and a message first.';
        return null;
      }

      feedback.textContent = '';
      return {
        subject: `[CHETANA.exe] ${topic} — from ${name}`,
        text: `Hi Chetana,\n\nMy name is ${name}.\nTopic: ${topic}\n\n${body}\n\nSent via CHETANA.exe`,
      };
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const payload = buildFormattedMessage();
      if (!payload) return;

      const mailtoUrl = `mailto:${encodeURIComponent(emailAddress)}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.text)}`;
      feedback.textContent = 'Opening your email client with the prepared message...';
      showToast('Launching email composer');
      window.location.href = mailtoUrl;
    });

    if (copyMsgBtn) {
      copyMsgBtn.addEventListener('click', async () => {
        const payload = buildFormattedMessage();
        if (!payload) return;

        const ok = await copyToClipboard(`Subject: ${payload.subject}\n\n${payload.text}`);
        if (ok) {
          feedback.textContent = 'Formatted message copied to clipboard.';
          showToast('Message copied to clipboard');
        } else {
          feedback.textContent = 'Copy blocked by browser. Please select and copy manually.';
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Initialize All Modules
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initCursorAndMagnetics();
    initAmbientCanvas();
    initNeuralOrb();
    initTypingEffect();
    initNavigation();
    initScrollMotion();
    initAIUniverse();
    initTechFilters();
    initContact();
  });
})();
