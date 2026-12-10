/* ==========================================================================
   TERRAMINE — PAGE-SPECIFIC INTERACTIVE CONTROLLERS (VANILLA ES6)
   ========================================================================== */

(function (global) {
  'use strict';

  const Data = global.TerraMineData || {};

  /* ------------------------------------------------------------------------
     1. HOME PAGE INTERACTIONS
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const heroCanvas = document.getElementById('home-hero-canvas');
    const hero3D = heroCanvas && global.TerraMine3D
      ? global.TerraMine3D.initSubterraneanHero3D(heroCanvas)
      : null;

    // Strata depth scrubber in Home Hero
    const scrubberBtns = document.querySelectorAll('[data-hero-depth]');
    const depthValEl = document.querySelector('[data-hero-depth-val]');
    const tempValEl = document.querySelector('[data-hero-temp-val]');
    const rockValEl = document.querySelector('[data-hero-rock-val]');

    scrubberBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        scrubberBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const bias = parseFloat(btn.dataset.bias || '1');
        if (hero3D) hero3D.setDepthBias(bias);
        if (depthValEl) depthValEl.textContent = btn.dataset.depthText || '-1,640 m';
        if (tempValEl) tempValEl.textContent = btn.dataset.tempText || '44.2 °C';
        if (rockValEl) rockValEl.textContent = btn.dataset.rockText || 'Silicified Basalt';
      });
    });

    // Home Sec 4: Interactive Geological Cross-Section
    const strataContainer = document.querySelector('[data-strata-list]');
    const layers = Data.STRATA_LAYERS || [];
    if (strataContainer && layers.length) {
      const renderDetail = (layer) => {
        const dDepth = document.querySelector('[data-stratum-depth]');
        const dTitle = document.querySelector('[data-stratum-title]');
        const dSummary = document.querySelector('[data-stratum-summary]');
        const dLith = document.querySelector('[data-stratum-lith]');
        const dVel = document.querySelector('[data-stratum-vel]');
        const dMethod = document.querySelector('[data-stratum-method]');
        const dMin = document.querySelector('[data-stratum-mineral]');

        if (dDepth) dDepth.textContent = layer.depth;
        if (dTitle) dTitle.textContent = layer.title;
        if (dSummary) dSummary.textContent = layer.summary;
        if (dLith) dLith.textContent = layer.lithology;
        if (dVel) dVel.textContent = layer.velocity;
        if (dMethod) dMethod.textContent = layer.method;
        if (dMin) dMin.textContent = layer.mineral;
      };

      strataContainer.innerHTML = layers.map((layer, idx) => `
        <button type="button"
          class="tm-stratum-band ${idx === 3 ? 'is-active' : ''}"
          style="--band-color: ${layer.color};"
          data-stratum-id="${layer.id}">
          <span class="tm-mono" style="font-size:0.78rem; color:${layer.color};">${layer.depth}</span>
          <strong style="font-family:var(--font-display); font-size:1.05rem;">${layer.title}</strong>
          <span class="tm-tag">${layer.velocity}</span>
        </button>
      `).join('');

      renderDetail(layers[3]);

      strataContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-stratum-id]');
        if (!btn) return;
        strataContainer.querySelectorAll('.tm-stratum-band').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const found = layers.find((l) => l.id === btn.dataset.stratumId);
        if (found) renderDetail(found);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. ABOUT PAGE INTERACTIONS
     ------------------------------------------------------------------------ */
  function initAboutPage() {
    const milestones = Data.ABOUT_MILESTONES || [];
    const btnGroup = document.querySelector('[data-timeline-buttons]');
    if (btnGroup && milestones.length) {
      const renderMilestone = (m) => {
        const y = document.querySelector('[data-ms-year]');
        const t = document.querySelector('[data-ms-title]');
        const d = document.querySelector('[data-ms-desc]');
        const mv = document.querySelector('[data-ms-metric]');
        const ml = document.querySelector('[data-ms-metric-label]');
        if (y) y.textContent = m.year;
        if (t) t.textContent = m.title;
        if (d) d.textContent = m.desc;
        if (mv) mv.textContent = m.metric;
        if (ml) ml.textContent = m.metricLabel;
      };

      btnGroup.innerHTML = milestones.map((m, i) => `
        <button type="button" class="tm-btn tm-btn--ghost ${i === 4 ? 'is-active' : ''}" data-ms-btn="${m.year}">
          ${m.year}
        </button>
      `).join('');

      renderMilestone(milestones[4]);

      btnGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ms-btn]');
        if (!btn) return;
        btnGroup.querySelectorAll('[data-ms-btn]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const m = milestones.find((item) => item.year === btn.dataset.msBtn);
        if (m) renderMilestone(m);
      });
    }

    // Leadership role filter
    const teamFilters = document.querySelectorAll('[data-team-filter]');
    const teamCards = document.querySelectorAll('[data-team-role]');
    teamFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        teamFilters.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const role = btn.dataset.teamFilter;
        teamCards.forEach((card) => {
          const match = role === 'all' || card.dataset.teamRole === role;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. MINERALS PAGE (FILTERS, SEARCH & 3D CRYSTAL INSPECTOR)
     ------------------------------------------------------------------------ */
  function initMineralsPage() {
    const minerals = Data.MINERALS_CATALOG || [];
    const grid = document.querySelector('[data-minerals-grid]');
    if (!grid || !minerals.length) return;

    const canvas = document.getElementById('mineral-crystal-canvas');
    const crystal3D = canvas && global.TerraMine3D
      ? global.TerraMine3D.initCrystalPolyhedron3D(canvas)
      : null;

    let activeCat = 'all';
    let searchTerm = '';
    let sortMode = 'default';

    function inspectMineral(min) {
      if (!min) return;
      if (crystal3D) {
        crystal3D.setMineral({ shapeKey: min.shapeKey, color: min.accent });
      }
      const set = (sel, val) => {
        const el = document.querySelector(sel);
        if (el) el.textContent = val;
      };
      set('[data-ins-name]', min.name);
      set('[data-ins-formula]', min.formula);
      set('[data-ins-cat]', min.categoryLabel);
      set('[data-ins-mohs]', min.mohs);
      set('[data-ins-density]', min.density);
      set('[data-ins-melting]', min.melting);
      set('[data-ins-system]', min.crystalSystem);
      set('[data-ins-depth]', min.depositDepth);
      set('[data-ins-summary]', min.summary);
      set('[data-ins-uses]', min.uses);

      const insImg = document.querySelector('[data-ins-img]');
      const insZoom = document.querySelector('[data-ins-zoom]');
      if (insImg) {
        insImg.src = min.image;
        insImg.alt = `${min.name} specimen plate`;
      }
      if (insZoom) {
        insZoom.dataset.zoomSrc = min.image;
        insZoom.dataset.zoomCaption = `${min.name} (${min.formula})`;
      }
    }

    function renderGrid() {
      let filtered = minerals.filter((m) => {
        const catOk = activeCat === 'all' || m.category === activeCat;
        const q = searchTerm.trim().toLowerCase();
        const textOk = !q ||
          m.name.toLowerCase().includes(q) ||
          m.formula.toLowerCase().includes(q) ||
          m.uses.toLowerCase().includes(q);
        return catOk && textOk;
      });

      if (sortMode === 'mohs-desc') {
        filtered = [...filtered].sort((a, b) => parseFloat(b.mohs) - parseFloat(a.mohs));
      } else if (sortMode === 'density-desc') {
        filtered = [...filtered].sort((a, b) => parseFloat(b.density) - parseFloat(a.density));
      }

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="tm-card" style="grid-column:1/-1; padding:40px; text-align:center;">
            <p class="tm-h3">No mineral specimens matched "${searchTerm}"</p>
            <p class="tm-body" style="margin-top:8px;">Clear your filter or search for Au, Copper, Lithium, Quartz, or Bastnasite.</p>
          </div>`;
        return;
      }

      grid.innerHTML = filtered.map((m) => `
        <article class="tm-card tm-mineral-card" data-tilt-card>
          <div class="tm-mineral-thumb">
            <img src="${m.image}" alt="${m.name} mineral specimen" loading="lazy" />
            <div class="tm-media-overlay"></div>
            <button type="button" class="tm-zoom-trigger" data-zoom-src="${m.image}" data-zoom-caption="${m.name} (${m.formula})" aria-label="Zoom ${m.name}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </button>
          </div>
          <div class="tm-mineral-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="tm-tag tm-tag--gold">${m.formula}</span>
              <span class="tm-mono" style="font-size:0.72rem; color:var(--text-muted);">Mohs ${m.mohs}</span>
            </div>
            <h3 class="tm-h3" style="font-size:1.18rem;">${m.name}</h3>
            <p class="tm-body" style="font-size:0.88rem;">${m.summary}</p>
            <button type="button" class="tm-btn tm-btn--ghost" style="margin-top:auto;" data-inspect-id="${m.id}">
              Inspect 3D Lattice &rarr;
            </button>
          </div>
        </article>
      `).join('');
    }

    renderGrid();
    inspectMineral(minerals[0]);

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-inspect-id]');
      if (!btn) return;
      const found = minerals.find((m) => m.id === btn.dataset.inspectId);
      if (found) {
        inspectMineral(found);
        const deck = document.getElementById('mineral-inspector');
        if (deck) deck.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    document.querySelectorAll('[data-min-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-min-cat]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeCat = btn.dataset.minCat;
        renderGrid();
      });
    });

    const searchInput = document.getElementById('mineral-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        renderGrid();
      });
    }

    const sortSel = document.getElementById('mineral-sort');
    if (sortSel) {
      sortSel.addEventListener('change', (e) => {
        sortMode = e.target.value;
        renderGrid();
      });
    }

    // Crystal 3D controls
    document.querySelectorAll('[data-crystal-ctrl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!crystal3D) return;
        const act = btn.dataset.crystalCtrl;
        if (act === 'left') crystal3D.nudge(-0.45, 0);
        if (act === 'right') crystal3D.nudge(0.45, 0);
        if (act === 'tilt') crystal3D.nudge(0, 0.35);
        if (act === 'spin') {
          const spinning = crystal3D.toggleSpin();
          btn.textContent = spinning ? 'Pause Spin' : 'Auto Spin';
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. EXPLORATION PAGE (TOPO LIDAR HERO, SVG PROJECT MAP & TECH TABS)
     ------------------------------------------------------------------------ */
  function initExplorationPage() {
    const topoCanvas = document.getElementById('explore-topo-canvas');
    if (topoCanvas && global.TerraMine3D) {
      global.TerraMine3D.initTopoLidarCanvas(topoCanvas);
    }

    const projects = Data.EXPLORATION_PROJECTS || [];
    const pinGroup = document.getElementById('explore-map-pins');
    const projectList = document.getElementById('explore-project-list');
    if (pinGroup && projects.length) {
      let activeFilter = 'all';
      let selectedId = projects[0].id;

      const updateDossier = (proj) => {
        const set = (sel, val) => {
          const el = document.querySelector(sel);
          if (el) el.textContent = val;
        };
        set('[data-proj-name]', proj.name);
        set('[data-proj-region]', proj.region);
        set('[data-proj-coords]', proj.coords);
        set('[data-proj-status]', proj.statusLabel);
        set('[data-proj-target]', proj.target);
        set('[data-proj-depth]', proj.depth);
        set('[data-proj-grade]', proj.grade);
        set('[data-proj-summary]', proj.summary);
      };

      const renderPins = () => {
        const visibleProjects = projects.filter((p) => activeFilter === 'all' || p.status === activeFilter);
        if (!visibleProjects.some((p) => p.id === selectedId) && visibleProjects[0]) {
          selectedId = visibleProjects[0].id;
        }

        pinGroup.innerHTML = visibleProjects.map((p) => {
          const active = p.id === selectedId;
          return `
            <g class="tm-map-pin ${active ? 'is-active' : ''}" data-pin-id="${p.id}" tabindex="0" role="button" aria-label="Select ${p.name}">
              <circle cx="${p.cx}" cy="${p.cy}" r="${active ? 16 : 11}" fill="rgba(229,169,60,0.22)" />
              <circle cx="${p.cx}" cy="${p.cy}" r="5.5" fill="${active ? '#FFD166' : '#C86D44'}" stroke="#07080B" stroke-width="1.5" />
              <text x="${p.cx + 12}" y="${p.cy + 4}" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="10">${p.region}</text>
            </g>`;
        }).join('');

        if (projectList) {
          projectList.innerHTML = visibleProjects.map((p) => `
            <button type="button" class="tm-btn tm-btn--ghost ${p.id === selectedId ? 'is-active' : ''}" data-pin-id="${p.id}">
              ${p.region} · ${p.statusLabel}
            </button>
          `).join('');
        }

        const current = visibleProjects.find((p) => p.id === selectedId) || visibleProjects[0];
        if (current) updateDossier(current);
      };

      renderPins();

      const handleSelect = (e) => {
        const target = e.target.closest('[data-pin-id]');
        if (!target) return;
        selectedId = target.dataset.pinId;
        renderPins();
      };

      pinGroup.addEventListener('click', handleSelect);
      pinGroup.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect(e);
        }
      });
      if (projectList) projectList.addEventListener('click', handleSelect);

      document.querySelectorAll('[data-proj-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-proj-filter]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          activeFilter = btn.dataset.projFilter;
          renderPins();
        });
      });
    }

    // Exploration Research Method Tabs
    const tabBtns = document.querySelectorAll('[data-tech-tab]');
    const tabPanels = document.querySelectorAll('[data-tech-panel]');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.techTab;
        tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        tabPanels.forEach((panel) => {
          panel.hidden = panel.dataset.techPanel !== key;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. OPERATIONS PAGE (PIPELINE SWITCHER & INFRASTRUCTURE SLIDER)
     ------------------------------------------------------------------------ */
  function initOperationsPage() {
    // Blast-to-hoist stage tabs
    const stageBtns = document.querySelectorAll('[data-ops-stage]');
    const stagePanels = document.querySelectorAll('[data-ops-panel]');
    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.opsStage;
        stageBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        stagePanels.forEach((p) => {
          p.hidden = p.dataset.opsPanel !== key;
        });
      });
    });

    // Infrastructure image slider
    const track = document.querySelector('[data-ops-slider-track]');
    if (track) {
      const slides = track.querySelectorAll('.tm-slide');
      const prevBtn = document.querySelector('[data-slider-prev]');
      const nextBtn = document.querySelector('[data-slider-next]');
      const indicator = document.querySelector('[data-slider-indicator]');
      let idx = 0;

      const updateSlide = () => {
        track.style.transform = `translateX(-${idx * 100}%)`;
        if (indicator) indicator.textContent = `0${idx + 1} / 0${slides.length}`;
      };

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          idx = (idx - 1 + slides.length) % slides.length;
          updateSlide();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          idx = (idx + 1) % slides.length;
          updateSlide();
        });
      }
      updateSlide();
    }
  }

  /* ------------------------------------------------------------------------
     6. EQUIPMENT PAGE (CATEGORY SWITCHER, TELE-REMOTE CONSOLE & SPEC TABLE)
     ------------------------------------------------------------------------ */
  function initEquipmentPage() {
    // Heavy Fleet filter cards
    const eqBtns = document.querySelectorAll('[data-eq-filter]');
    const eqCards = document.querySelectorAll('[data-eq-cat]');
    eqBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        eqBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const cat = btn.dataset.eqFilter;
        eqCards.forEach((c) => {
          c.style.display = (cat === 'all' || c.dataset.eqCat === cat) ? '' : 'none';
        });
      });
    });

    // Tele-Remote Console simulation
    const feedBtns = document.querySelectorAll('[data-feed-unit]');
    const feedImg = document.querySelector('[data-console-img]');
    const feedUnit = document.querySelector('[data-console-unit]');
    const feedMode = document.querySelector('[data-console-mode]');
    const feedLoad = document.querySelector('[data-console-load]');
    const feedTemp = document.querySelector('[data-console-temp]');

    feedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        feedBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (feedImg && btn.dataset.img) feedImg.src = btn.dataset.img;
        if (feedUnit) feedUnit.textContent = btn.dataset.unitName || 'TM-JUMBO-X9';
        if (feedMode) feedMode.textContent = btn.dataset.mode || 'AUTONOMOUS LASER LOCK';
        if (feedLoad) feedLoad.textContent = btn.dataset.load || '94.2 kW Draw';
        if (feedTemp) feedTemp.textContent = btn.dataset.temp || '38.4 °C Core';
      });
    });

    // Technical Specifications Table
    const specs = Data.EQUIPMENT_SPECS || [];
    const tbody = document.querySelector('[data-spec-tbody]');
    const searchEl = document.getElementById('spec-search');
    if (tbody && specs.length) {
      const renderSpecs = (q = '') => {
        const norm = q.trim().toLowerCase();
        const rows = specs.filter((s) =>
          !norm ||
          s.name.toLowerCase().includes(norm) ||
          s.code.toLowerCase().includes(norm) ||
          s.category.toLowerCase().includes(norm)
        );
        tbody.innerHTML = rows.map((r) => `
          <tr>
            <td class="tm-mono" style="color:var(--accent-gold);">${r.code}</td>
            <td><strong>${r.name}</strong></td>
            <td><span class="tm-tag">${r.category}</span></td>
            <td>${r.power}</td>
            <td>${r.capacity}</td>
            <td class="tm-mono" style="font-size:0.82rem;">${r.autonomy}</td>
          </tr>
        `).join('');
      };
      renderSpecs();
      if (searchEl) {
        searchEl.addEventListener('input', (e) => renderSpecs(e.target.value));
      }
    }
  }

  /* ------------------------------------------------------------------------
     7. SAFETY & SUSTAINABILITY (BEFORE / AFTER REHAB DRAG SLIDER)
     ------------------------------------------------------------------------ */
  function initSafetyPage() {
    const range = document.querySelector('[data-compare-range]');
    const afterLayer = document.querySelector('[data-compare-after]');
    const divider = document.querySelector('[data-compare-divider]');
    const handle = document.querySelector('[data-compare-handle]');

    if (range && afterLayer && divider && handle) {
      const updateSplit = (val) => {
        const pct = Math.min(96, Math.max(4, Number(val)));
        afterLayer.style.clipPath = `inset(0 0 0 ${pct}%)`;
        divider.style.left = `${pct}%`;
        handle.style.left = `${pct}%`;
      };
      range.addEventListener('input', (e) => updateSplit(e.target.value));
      updateSplit(range.value || 50);
    }
  }

  /* ------------------------------------------------------------------------
     8. CONTACT US (LIVE SITE CLOCKS, ENQUIRY ROUTER & VALIDATED FORM)
     ------------------------------------------------------------------------ */
  function initContactPage() {
    // Live site clocks
    const clocks = document.querySelectorAll('[data-tz]');
    const updateClocks = () => {
      const now = new Date();
      clocks.forEach((el) => {
        try {
          el.textContent = new Intl.DateTimeFormat('en-GB', {
            timeZone: el.dataset.tz,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }).format(now);
        } catch (err) {
          el.textContent = now.toISOString().slice(11, 19);
        }
      });
    };
    if (clocks.length) {
      updateClocks();
      setInterval(updateClocks, 1000);
    }

    // Enquiry router cards
    const deskCards = document.querySelectorAll('[data-enquiry-desk]');
    const topicSelect = document.getElementById('contact-topic');
    deskCards.forEach((card) => {
      card.addEventListener('click', () => {
        deskCards.forEach((c) => c.classList.remove('is-active'));
        card.classList.add('is-active');
        if (topicSelect && card.dataset.enquiryDesk) {
          topicSelect.value = card.dataset.enquiryDesk;
        }
        const form = document.getElementById('contact-form');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Complete Validation Form
    const form = document.getElementById('contact-form');
    if (form) {
      const feedback = document.getElementById('contact-feedback');
      const setError = (fieldId, msg) => {
        const field = document.getElementById(fieldId);
        const wrap = field ? field.closest('.tm-field') : null;
        const errEl = wrap ? wrap.querySelector('.tm-error-msg') : null;
        if (wrap) wrap.classList.toggle('has-error', Boolean(msg));
        if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (errEl) errEl.textContent = msg || '';
        return !msg;
      };

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('contact-name')?.value || '').trim();
        const org = (document.getElementById('contact-org')?.value || '').trim();
        const email = (document.getElementById('contact-email')?.value || '').trim();
        const phone = (document.getElementById('contact-phone')?.value || '').trim();
        const topic = (document.getElementById('contact-topic')?.value || '').trim();
        const message = (document.getElementById('contact-message')?.value || '').trim();
        const nda = document.getElementById('contact-nda')?.checked;

        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
        const phoneValid = !phone || /^[+\d\s\-()]{7,20}$/.test(phone);

        let valid = true;
        valid &= setError('contact-name', name.length >= 2 ? '' : 'Enter full name (min 2 characters).');
        valid &= setError('contact-org', org.length >= 2 ? '' : 'Enter organization or mining partner name.');
        valid &= setError('contact-email', emailValid ? '' : 'Enter a valid corporate email address.');
        valid &= setError('contact-phone', phoneValid ? '' : 'Enter a valid international phone format.');
        valid &= setError('contact-topic', topic ? '' : 'Select an operational enquiry scope.');
        valid &= setError('contact-message', message.length >= 15 ? '' : 'Provide technical scope or tonnage details (min 15 characters).');

        const ndaErr = document.getElementById('nda-error');
        if (!nda) {
          valid = false;
          if (ndaErr) ndaErr.textContent = 'Please confirm preliminary confidentiality acknowledgement.';
        } else if (ndaErr) {
          ndaErr.textContent = '';
        }

        if (!valid) {
          if (feedback) {
            feedback.className = 'tm-form-feedback is-error';
            feedback.innerHTML = '<strong>Validation Required:</strong> Please correct the highlighted fields before dispatching your operational dossier.';
          }
          return;
        }

        const refCode = 'TM-' + Math.floor(100000 + Math.random() * 900000);
        if (feedback) {
          feedback.className = 'tm-form-feedback is-success';
          feedback.innerHTML = `
            <strong>Dossier Logged (${refCode}):</strong> Thank you, ${name} (${org}). Your enquiry regarding <em>${topic}</em> has been routed to TerraMine Regional Operations. Expected response window: &lt; 4 business hours.`;
        }
        form.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. 404 & MAINTENANCE PAGES
     ------------------------------------------------------------------------ */
  function init404Page() {
    const voidCanvas = document.getElementById('void-chasm-canvas');
    if (voidCanvas && global.TerraMine3D) {
      global.TerraMine3D.initVoidChasmCanvas(voidCanvas);
    }
  }

  function initMaintenancePage() {
    const boreCanvas = document.getElementById('maint-borehole-canvas');
    if (boreCanvas && global.TerraMine3D) {
      global.TerraMine3D.initBoreholeLaserCanvas(boreCanvas);
    }

    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');
    if (dEl && hEl && mEl && sEl) {
      let remainingSec = (3 * 86400) + (14 * 3600) + (28 * 60) + 45;
      const tick = () => {
        const d = Math.floor(remainingSec / 86400);
        const h = Math.floor((remainingSec % 86400) / 3600);
        const m = Math.floor((remainingSec % 3600) / 60);
        const s = remainingSec % 60;
        dEl.textContent = String(d).padStart(2, '0');
        hEl.textContent = String(h).padStart(2, '0');
        mEl.textContent = String(m).padStart(2, '0');
        sEl.textContent = String(s).padStart(2, '0');
        remainingSec = Math.max(0, remainingSec - 1);
      };
      tick();
      setInterval(tick, 1000);
    }

    const notifyForm = document.getElementById('maint-notify-form');
    const notifyMsg = document.getElementById('maint-notify-msg');
    if (notifyForm && notifyMsg) {
      notifyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = (document.getElementById('maint-email')?.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          notifyMsg.className = 'tm-form-feedback is-error';
          notifyMsg.textContent = 'Please enter a valid corporate email address to receive telemetry restoration notices.';
          return;
        }
        notifyMsg.className = 'tm-form-feedback is-success';
        notifyMsg.textContent = `Confirmed: ${email} subscribed to TerraMine Phase-4 Reopening Bulletin.`;
        notifyForm.reset();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'home') initHomePage();
    if (page === 'about') initAboutPage();
    if (page === 'minerals') initMineralsPage();
    if (page === 'exploration') initExplorationPage();
    if (page === 'operations') initOperationsPage();
    if (page === 'equipment') initEquipmentPage();
    if (page === 'safety') initSafetyPage();
    if (page === 'contact') initContactPage();
    if (page === '404') init404Page();
    if (page === 'maintenance') initMaintenancePage();
  });
})(window);
