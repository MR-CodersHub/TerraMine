/* ==========================================================================
   TERRAMINE — CORE INTERACTIONS, THEME PERSISTENCE, DEPTH HUD & KINETIC FX
   ========================================================================== */

(function (global) {
  'use strict';

  const THEME_KEY = 'terramine_theme_preference';

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE (LIGHT / DARK) WITH LOCALSTORAGE PERSISTENCE
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* storage disabled fallback */ }

    const toggleBtns = document.querySelectorAll('[data-theme-toggle]');
    toggleBtns.forEach((btn) => {
      const isLight = theme === 'light';
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('title', isLight ? 'Switch to Obsidian Dark Mode' : 'Switch to Glacial Light Mode');
      const iconEl = btn.querySelector('[data-theme-icon]');
      if (iconEl) {
        iconEl.innerHTML = isLight
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
      }
    });
  }

  function initTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem(THEME_KEY) || 'dark';
    } catch (e) { /* fallback */ }
    applyTheme(saved);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        applyTheme(current === 'light' ? 'dark' : 'light');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. STICKY HEADER, BOREHOLE DEPTH SHAFT HUD & HERO PARALLAX
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.querySelector('.tm-header');
    const toggle = document.querySelector('[data-mobile-toggle]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    const heroImg = document.querySelector('.tm-section--hero .tm-hero-backdrop img');
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ticking = false;

    const updateScrollMetrics = () => {
      ticking = false;
      const y = global.scrollY || document.documentElement.scrollTop;
      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
      }

      const docH = Math.max(document.documentElement.scrollHeight - global.innerHeight, 1);
      const pct = Math.min(100, Math.max(0, (y / docH) * 100));

      const fill = document.querySelector('.tm-scroll-fill');
      if (fill) fill.style.width = pct.toFixed(1) + '%';

      const depthMeter = document.querySelector('[data-depth-readout]');
      if (depthMeter) {
        const meters = Math.round((pct / 100) * 2450);
        depthMeter.textContent = `-${meters.toLocaleString('en-US')}m`;
      }

      if (heroImg && !reduced && y < global.innerHeight * 1.15) {
        const offset = Math.min(y * 0.14, 96);
        heroImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.06)`;
      }

      const backTop = document.querySelector('[data-back-top]');
      if (backTop) backTop.classList.toggle('is-visible', y > 420);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollMetrics);
      }
    };

    global.addEventListener('scroll', onScroll, { passive: true });
    updateScrollMetrics();

    if (toggle && drawer) {
      const closeDrawer = () => {
        toggle.setAttribute('aria-expanded', 'false');
        drawer.classList.remove('is-open');
        document.body.style.overflow = '';
      };

      toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        if (isOpen) {
          closeDrawer();
        } else {
          toggle.setAttribute('aria-expanded', 'true');
          drawer.classList.add('is-open');
          document.body.style.overflow = 'hidden';
        }
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          closeDrawer();
          toggle.focus();
        }
      });
    }

    const backTopBtn = document.querySelector('[data-back-top]');
    if (backTopBtn) {
      backTopBtn.addEventListener('click', () => {
        global.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. SMOOTH PAGE TRANSITIONS
     ------------------------------------------------------------------------ */
  function initPageTransitions() {
    const curtain = document.querySelector('.tm-page-curtain');
    if (!curtain) return;
    const targetLabelEl = curtain.querySelector('[data-curtain-target]');
    const fxCanvas = curtain.querySelector('[data-curtain-fx]');
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sparkCtrl =
      fxCanvas && global.TerraMine3D && global.TerraMine3D.initLoaderSparksCanvas
        ? global.TerraMine3D.initLoaderSparksCanvas(fxCanvas)
        : null;

    const ROUTE_NAMES = {
      'index.html': 'Home',
      'about.html': 'About',
      'minerals.html': 'Minerals',
      'exploration.html': 'Exploration',
      'operations.html': 'Operations',
      'equipment.html': 'Equipment',
      'safety.html': 'Safety',
      'contact.html': 'Contact Us',
      'maintenance.html': 'Maintenance',
      '404.html': '404'
    };

    document.querySelectorAll('a[href]').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || anchor.target === '_blank') {
        return;
      }
      anchor.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (targetLabelEl) {
          const cleanFile = href.split('#')[0].split('?')[0].split('/').pop() || 'index.html';
          targetLabelEl.textContent = ROUTE_NAMES[cleanFile] || cleanFile.replace('.html', '');
        }
        curtain.classList.remove('is-active');
        void curtain.offsetWidth;
        curtain.classList.add('is-active');
        if (sparkCtrl && !reduced) {
          sparkCtrl.setActive(true);
          sparkCtrl.burst(34);
          setTimeout(() => sparkCtrl.burst(24), 380);
        }
        setTimeout(() => {
          global.location.href = href;
        }, reduced ? 40 : 880);
      });
    });

    global.addEventListener('pageshow', () => {
      curtain.classList.remove('is-active');
      if (sparkCtrl) sparkCtrl.setActive(false);
    });
  }

  /* ------------------------------------------------------------------------
     4. SCROLL REVEALS, SVG RING GAUGES & ANIMATED COUNTERS
     ------------------------------------------------------------------------ */
  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';
    const rawTarget = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1280;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = rawTarget * eased;
      el.textContent = `${prefix}${val.toFixed(decimals)}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${rawTarget.toFixed(decimals)}${suffix}`;
      }
    }
    requestAnimationFrame(step);
  }

  function initScrollObservers() {
    const reveals = document.querySelectorAll('.tm-reveal');
    const counters = document.querySelectorAll('[data-count]');
    const gauges = document.querySelectorAll('.tm-gauge-progress');

    gauges.forEach((circle) => {
      const targetOffset = circle.getAttribute('stroke-dashoffset') || '16';
      circle.dataset.targetOffset = targetOffset;
      circle.setAttribute('stroke-dashoffset', '289');
    });

    if (!('IntersectionObserver' in global)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
      counters.forEach(animateCounter);
      gauges.forEach((c) => c.setAttribute('stroke-dashoffset', c.dataset.targetOffset || '16'));
      return;
    }

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    reveals.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    counters.forEach((el) => counterObserver.observe(el));

    const gaugeObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target.dataset.targetOffset || '16';
          requestAnimationFrame(() => {
            entry.target.setAttribute('stroke-dashoffset', target);
          });
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    gauges.forEach((g) => gaugeObserver.observe(g));
  }

  /* ------------------------------------------------------------------------
     5. CURSOR SPOTLIGHT SHEEN, MAGNETIC BUTTONS & 3D PERSPECTIVE TILT CARDS
     ------------------------------------------------------------------------ */
  function initMagneticAnd3DTilt() {
    const finePointer = global.matchMedia && global.matchMedia('(pointer: fine)').matches;
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    // Cursor-tracking metallic spotlight across cards, bento cells & pillar plates
    document.addEventListener('pointermove', (e) => {
      const surface = e.target.closest('.tm-card, .tm-bento-cell, .tm-pillar-card');
      if (surface) {
        const rect = surface.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        surface.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
        surface.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
      }
    }, { passive: true });

    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    let activeTiltCard = null;
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('[data-tilt-card]');
      if (activeTiltCard && activeTiltCard !== card) {
        activeTiltCard.style.transform = '';
      }
      activeTiltCard = card;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1100px) rotateY(${(px * 8).toFixed(2)}deg) rotateX(${(-py * 8).toFixed(2)}deg) translateZ(6px)`;
    });
    document.addEventListener('pointerout', (e) => {
      if (activeTiltCard && !activeTiltCard.contains(e.relatedTarget)) {
        activeTiltCard.style.transform = '';
        activeTiltCard = null;
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. GLOBAL TELEMETRY SCOPES & SUBPAGE AMBIENT HERO CANVASES
     ------------------------------------------------------------------------ */
  function initGlobalCanvases() {
    if (!global.TerraMine3D) return;
    document.querySelectorAll('.tm-seismic-canvas').forEach((c) => {
      global.TerraMine3D.initSeismicScope(c);
    });
    document.querySelectorAll('.tm-ambient-canvas').forEach((c) => {
      global.TerraMine3D.initAmbientStrataCanvas(c);
    });
  }

  /* ------------------------------------------------------------------------
     7. FAQ ACCORDIONS
     ------------------------------------------------------------------------ */
  function initAccordions() {
    document.querySelectorAll('[data-faq-group]').forEach((group) => {
      const items = group.querySelectorAll('.tm-faq-item');
      const col = group.closest('.tm-assess-faq-col');
      const fadePanel = col ? col.querySelector('[data-faq-fade]') : null;

      const syncColumnState = () => {
        if (!col) return;
        const anyOpen = Array.from(items).some((it) => it.getAttribute('data-open') === 'true');
        col.setAttribute('data-has-open', anyOpen ? 'true' : 'false');
        if (fadePanel) fadePanel.setAttribute('aria-hidden', anyOpen ? 'true' : 'false');
      };

      syncColumnState();
      items.forEach((item) => {
        const trigger = item.querySelector('.tm-faq-trigger');
        const panel = item.querySelector('.tm-faq-panel');
        if (!trigger || !panel) return;

        trigger.addEventListener('click', () => {
          const isOpen = item.getAttribute('data-open') === 'true';
          items.forEach((other) => {
            other.setAttribute('data-open', 'false');
            const ot = other.querySelector('.tm-faq-trigger');
            const op = other.querySelector('.tm-faq-panel');
            if (ot) ot.setAttribute('aria-expanded', 'false');
            if (op) op.style.maxHeight = '0px';
          });
          if (!isOpen) {
            item.setAttribute('data-open', 'true');
            trigger.setAttribute('aria-expanded', 'true');
            panel.style.maxHeight = (panel.scrollHeight + 48) + 'px';
          }
          syncColumnState();
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. IMAGE LIGHTBOX WITH ZOOM LENS
     ------------------------------------------------------------------------ */
  function initLightbox() {
    let modal = document.getElementById('tm-lightbox');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'tm-lightbox';
      modal.className = 'tm-lightbox';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Specimen & Facility Image Zoom Viewer');
      modal.innerHTML = `
        <div class="tm-lightbox-frame">
          <div class="tm-lightbox-img-wrap" data-lb-wrap>
            <img src="" alt="" data-lb-img />
          </div>
          <div class="tm-lightbox-bar">
            <span class="tm-lightbox-caption" data-lb-caption>Click image to toggle 2x optical magnification</span>
            <button type="button" class="tm-lightbox-close" data-lb-close aria-label="Close zoom modal">&times;</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const wrap = modal.querySelector('[data-lb-wrap]');
    const img = modal.querySelector('[data-lb-img]');
    const cap = modal.querySelector('[data-lb-caption]');
    const closeBtn = modal.querySelector('[data-lb-close]');
    let zoomed = false;

    const resetZoom = () => {
      zoomed = false;
      wrap.classList.remove('is-zoomed');
      img.style.transform = 'scale(1)';
      img.style.transformOrigin = '50% 50%';
    };

    const closeModal = () => {
      modal.classList.remove('is-open');
      resetZoom();
      document.body.style.overflow = '';
    };

    wrap.addEventListener('click', (e) => {
      zoomed = !zoomed;
      wrap.classList.toggle('is-zoomed', zoomed);
      if (zoomed) {
        const rect = wrap.getBoundingClientRect();
        const ox = ((e.clientX - rect.left) / rect.width) * 100;
        const oy = ((e.clientY - rect.top) / rect.height) * 100;
        img.style.transformOrigin = `${ox}% ${oy}%`;
        img.style.transform = 'scale(2.1)';
      } else {
        resetZoom();
      }
    });

    wrap.addEventListener('pointermove', (e) => {
      if (!zoomed) return;
      const rect = wrap.getBoundingClientRect();
      const ox = ((e.clientX - rect.left) / rect.width) * 100;
      const oy = ((e.clientY - rect.top) / rect.height) * 100;
      img.style.transformOrigin = `${ox}% ${oy}%`;
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-zoom-src]');
      if (!trigger) return;
      e.preventDefault();
      img.src = trigger.dataset.zoomSrc;
      img.alt = trigger.dataset.zoomCaption || 'TerraMine detail view';
      cap.textContent = (trigger.dataset.zoomCaption || 'Optical Detail View') + ' — Click image to zoom 2.1x';
      resetZoom();
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  }

  /* ------------------------------------------------------------------------
     9. FOOTER FIELD DISPATCH NEWSLETTER FORM
     ------------------------------------------------------------------------ */
  function initFooterNewsletter() {
    document.querySelectorAll('[data-newsletter-form]').forEach((form) => {
      const input = form.querySelector('input[type="email"]');
      const status = form.parentElement ? form.parentElement.querySelector('[data-newsletter-msg]') : null;
      if (!input || !status) return;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = input.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          status.className = 'tm-nl-status is-err';
          status.textContent = 'Enter a valid corporate or technical email address.';
          input.focus();
          return;
        }
        status.className = 'tm-nl-status is-ok';
        status.textContent = `Confirmed: ${email} registered for quarterly TerraMine Assay & Exploration Briefings.`;
        form.reset();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initPageTransitions();
    initScrollObservers();
    initMagneticAnd3DTilt();
    initGlobalCanvases();
    initAccordions();
    initLightbox();
    initFooterNewsletter();
  });

  global.TerraMineCore = { applyTheme };
})(window);
