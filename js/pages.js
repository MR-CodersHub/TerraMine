/* ==========================================================================
   TERRAMINE — PAGE-SPECIFIC INTERACTIVE CONTROLLERS (VANILLA ES6)
   ========================================================================== */

(function (global) {
  'use strict';

  const Data = global.TerraMineData || {};

  function triggerSwitch(el) {
    if (!el) return;
    el.classList.remove('is-switching');
    void el.offsetWidth;
    el.classList.add('is-switching');
  }

  /* ------------------------------------------------------------------------
     1. HOME PAGE INTERACTIONS
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const heroCanvas = document.getElementById('home-hero-canvas');
    const hero3D = heroCanvas && global.TerraMine3D
      ? global.TerraMine3D.initSubterraneanHero3D(heroCanvas)
      : null;

    // Featured Hero Mineral Specimen Selector, Expand-Then-Type & Auto-Slider
    const specimenBtns = Array.from(document.querySelectorAll('[data-hero-specimen]'));
    const gpsEl = document.querySelector('[data-hero-gps]');
    const calloutBox = document.querySelector('[data-hero-callout]');
    const titleEl = document.querySelector('[data-hero-callout-title]');
    const subEl = document.querySelector('[data-hero-callout-sub]');
    const descWrap = document.querySelector('[data-hero-desc-wrap]');
    const descEl = document.querySelector('[data-hero-callout-desc]');
    const cursorEl = document.querySelector('[data-hero-cursor]');
    const imgEl = document.querySelector('[data-hero-specimen-img]');
    const rulerCursor = document.querySelector('[data-hero-ruler-cursor]');
    const cycleTrigger = document.querySelector('[data-specimen-cycle]');
    const discoverBar = document.querySelector('.tm-hero-discover');
    const heroSection = document.getElementById('hero');

    const reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeIndex = specimenBtns.findIndex((b) => b.classList.contains('is-active'));
    if (activeIndex < 0) activeIndex = 1;

    let expandTimer = null;
    let typeTimer = null;
    let cursorDoneTimer = null;
    let autoSlideTimer = null;
    let isHovered = false;
    let isHeroVisible = true;

    const clearTypingTimers = () => {
      if (expandTimer) clearTimeout(expandTimer);
      if (typeTimer) clearInterval(typeTimer);
      if (cursorDoneTimer) clearTimeout(cursorDoneTimer);
      expandTimer = null;
      typeTimer = null;
      cursorDoneTimer = null;
    };

    const measureDescHeight = (text) => {
      if (!descWrap || !descEl) return 0;
      const prevText = descEl.textContent;
      const prevDisplay = cursorEl ? cursorEl.style.display : '';
      if (cursorEl) cursorEl.style.display = 'none';
      descEl.textContent = text;
      const measured = descWrap.scrollHeight;
      descEl.textContent = prevText;
      if (cursorEl) cursorEl.style.display = prevDisplay;
      return measured;
    };

    const animateDescription = (text, isInitial = false) => {
      if (!descWrap || !descEl) return;
      clearTypingTimers();

      if (reducedMotion) {
        descEl.textContent = text;
        descWrap.classList.add('is-expanded');
        descWrap.style.height = 'auto';
        if (cursorEl) cursorEl.classList.add('is-done');
        return;
      }

      descEl.textContent = '';
      if (cursorEl) cursorEl.classList.remove('is-done');

      const startExpand = () => {
        const targetH = measureDescHeight(text);
        descWrap.classList.add('is-expanded');
        descWrap.style.height = `${targetH}px`;

        const typeDelay = isInitial ? 460 : 280;
        expandTimer = setTimeout(() => {
          let i = 0;
          typeTimer = setInterval(() => {
            i += 1;
            descEl.textContent = text.slice(0, i);
            if (i >= text.length) {
              clearInterval(typeTimer);
              typeTimer = null;
              descWrap.style.height = 'auto';
              if (cursorEl) {
                cursorDoneTimer = setTimeout(() => {
                  cursorEl.classList.add('is-done');
                }, 1000);
              }
            }
          }, 21);
        }, typeDelay);
      };

      if (isInitial) {
        descWrap.classList.remove('is-expanded');
        descWrap.style.height = '0px';
        expandTimer = setTimeout(startExpand, 450);
      } else {
        descWrap.style.height = `${descWrap.getBoundingClientRect().height}px`;
        requestAnimationFrame(startExpand);
      }
    };

    const selectHeroSpecimen = (idx, { animate = true, isInitial = false } = {}) => {
      const btn = specimenBtns[idx];
      if (!btn) return;
      activeIndex = idx;

      specimenBtns.forEach((b, i) => {
        const active = i === idx;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      if (rulerCursor && btn.dataset.pos) {
        rulerCursor.style.left = btn.dataset.pos;
      }
      if (gpsEl && btn.dataset.gps) {
        gpsEl.textContent = btn.dataset.gps;
        if (animate) triggerSwitch(gpsEl);
      }
      if (titleEl && btn.dataset.title) {
        titleEl.textContent = btn.dataset.title;
        if (animate) triggerSwitch(titleEl);
      }
      if (subEl && btn.dataset.sub) {
        subEl.textContent = btn.dataset.sub;
        if (animate) triggerSwitch(subEl);
      }
      if (imgEl && btn.dataset.img) {
        imgEl.src = btn.dataset.img;
        imgEl.alt = btn.dataset.alt || btn.dataset.title || 'Mineral specimen';
        if (animate) triggerSwitch(imgEl);
      }
      if (hero3D) {
        hero3D.setSpecimen({ accent: btn.dataset.accent || '#E8AC3F' });
      }
      if (btn.dataset.desc) {
        animateDescription(btn.dataset.desc, isInitial);
      }
    };

    const stopAutoSlide = () => {
      if (autoSlideTimer) {
        clearInterval(autoSlideTimer);
        autoSlideTimer = null;
      }
    };

    const startAutoSlide = () => {
      stopAutoSlide();
      if (reducedMotion || specimenBtns.length < 2) return;
      autoSlideTimer = setInterval(() => {
        if (!isHovered && isHeroVisible) {
          const nextIdx = (activeIndex + 1) % specimenBtns.length;
          selectHeroSpecimen(nextIdx, { animate: true, isInitial: false });
        }
      }, 6500);
    };

    if (specimenBtns.length) {
      selectHeroSpecimen(activeIndex, { animate: false, isInitial: true });
      startAutoSlide();
    }

    specimenBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        selectHeroSpecimen(idx, { animate: true, isInitial: false });
        startAutoSlide();
      });
    });

    if (cycleTrigger && specimenBtns.length) {
      const advanceSpecimen = () => {
        const nextIdx = (activeIndex + 1) % specimenBtns.length;
        selectHeroSpecimen(nextIdx, { animate: true, isInitial: false });
        startAutoSlide();
      };
      cycleTrigger.addEventListener('click', advanceSpecimen);
      cycleTrigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          advanceSpecimen();
        }
      });
    }

    [calloutBox, cycleTrigger, discoverBar].forEach((el) => {
      if (!el) return;
      el.addEventListener('pointerenter', () => { isHovered = true; });
      el.addEventListener('pointerleave', () => { isHovered = false; });
    });

    if (heroSection && 'IntersectionObserver' in global) {
      const heroIo = new IntersectionObserver((entries) => {
        isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
      }, { threshold: 0.15 });
      heroIo.observe(heroSection);
    }

    // Home Sec 2: Interactive Core Lithology Horizon Strip
    const lithoStrip = document.querySelector('[data-litho-strip]');
    const lithoReadout = document.querySelector('[data-litho-readout]');
    if (lithoStrip && lithoReadout) {
      const selectLitho = (btn) => {
        if (!btn) return;
        lithoStrip.querySelectorAll('.tm-litho-seg').forEach((s) => s.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (btn.dataset.lithoLabel) {
          lithoReadout.textContent = btn.dataset.lithoLabel;
          triggerSwitch(lithoReadout);
        }
      };
      lithoStrip.addEventListener('click', (e) => selectLitho(e.target.closest('.tm-litho-seg')));
      lithoStrip.addEventListener('pointerover', (e) => selectLitho(e.target.closest('.tm-litho-seg')));
    }

    // Home Sec 3: Interactive Live 3D Crystal Lattice Viewer
    const homeCrystalCanvas = document.querySelector('[data-home-crystal-canvas]');
    const homeCrystalBtns = Array.from(document.querySelectorAll('[data-crystal-shape]'));
    const homeCrystalReadout = document.querySelector('[data-home-crystal-readout]');
    let homeCrystalCtrl = null;
    if (homeCrystalCanvas && global.TerraMine3D && global.TerraMine3D.initCrystalPolyhedron3D) {
      homeCrystalCtrl = global.TerraMine3D.initCrystalPolyhedron3D(homeCrystalCanvas);
      homeCrystalCtrl.setMineral({ shapeKey: 'octahedron', color: '#C86D44' });
    }
    homeCrystalBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        homeCrystalBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (homeCrystalReadout && btn.dataset.crystalCode) {
          homeCrystalReadout.textContent = btn.dataset.crystalCode;
          triggerSwitch(homeCrystalReadout);
        }
        if (homeCrystalCtrl) {
          homeCrystalCtrl.setMineral({
            shapeKey: btn.dataset.crystalShape || 'octahedron',
            color: btn.dataset.crystalColor || '#E8AC3F'
          });
          homeCrystalCtrl.nudge(0.85, -0.35);
        }
      });
    });

    // Home Sec 4: Interactive Geological Cross-Section + Live Acoustic Canvas
    const strataContainer = document.querySelector('[data-strata-list]');
    const strataPanel = document.querySelector('.tm-strata-detail-panel');
    const strataCanvas = document.querySelector('[data-home-strata-canvas]');
    const strataCanvasCtrl =
      strataCanvas && global.TerraMine3D && global.TerraMine3D.initStrataSeismicCanvas
        ? global.TerraMine3D.initStrataSeismicCanvas(strataCanvas)
        : null;
    const layers = Data.STRATA_LAYERS || [];
    if (strataContainer && layers.length) {
      const STRATA_ICONS = {
        overburden: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3V19"/><path d="M8 7L12 3L16 7"/><line x1="4" y1="19" x2="20" y2="19"/></svg>',
        gossan: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 16L9 10L14 14L21 7"/><path d="M15 7H21V13"/></svg>',
        basalt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 4V7M12 17V20M4 12H7M17 12H20"/></svg>',
        sulfide: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="9" width="11" height="7" rx="1.5"/><polygon points="14,10 21,8 21,16 14,16"/><circle cx="6.5" cy="18" r="1.5"/><circle cx="12.5" cy="18" r="1.5"/></svg>',
        ultradeep: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2L16 8V16L12 22L8 16V8L12 2Z"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>'
      };

      const parseVelocityNum = (velText) => {
        const digits = String(velText || '').replace(/[^0-9]/g, '');
        return parseInt(digits, 10) || 4000;
      };

      const parseVelocityPct = (velText) => {
        const num = parseVelocityNum(velText);
        return Math.min(100, Math.max(24, Math.round((num / 7400) * 100)));
      };

      const renderDetail = (layer, animate = false, layerIndex = 3) => {
        const dDepth = document.querySelector('[data-stratum-depth]');
        const dImg = document.querySelector('[data-stratum-image]');
        const dTitle = document.querySelector('[data-stratum-title]');
        const dSummary = document.querySelector('[data-stratum-summary]');
        const dLith = document.querySelector('[data-stratum-lith]');
        const dVel = document.querySelector('[data-stratum-vel]');
        const dVelTop = document.querySelector('[data-stratum-vel-top]');
        const dPwaveBar = document.querySelector('[data-stratum-pwave-bar]');
        const dMethod = document.querySelector('[data-stratum-method]');
        const dMin = document.querySelector('[data-stratum-mineral]');

        if (dDepth) {
          dDepth.textContent = layer.depth;
        }
        if (dImg && layer.image) {
          dImg.src = layer.image;
          dImg.alt = layer.alt || layer.title || 'Geological horizon cross-section';
          if (animate) triggerSwitch(dImg);
        }
        if (dTitle) dTitle.textContent = layer.title;
        if (dSummary) dSummary.textContent = layer.summary;
        if (dLith) dLith.textContent = layer.lithology;
        if (dVel) dVel.textContent = layer.velocity;
        if (dVelTop) dVelTop.textContent = String(layer.velocity || '').replace(/\s*P-Wave/i, '');
        if (dPwaveBar) {
          dPwaveBar.style.setProperty('--pwave-pct', `${parseVelocityPct(layer.velocity)}%`);
          dPwaveBar.style.setProperty('--band-active', layer.color || '#E8AC3F');
        }
        if (dMethod) dMethod.textContent = layer.method;
        if (dMin) dMin.textContent = layer.mineral;
        if (strataCanvasCtrl) {
          strataCanvasCtrl.setLayer({
            color: layer.color || '#E5A93C',
            velocity: parseVelocityNum(layer.velocity),
            layerIndex
          });
        }
        if (animate && strataPanel) triggerSwitch(strataPanel);
      };

      strataContainer.innerHTML = layers.map((layer, idx) => {
        const velPct = parseVelocityPct(layer.velocity);
        const iconSvg = STRATA_ICONS[layer.id] || STRATA_ICONS.sulfide;
        const shortVel = String(layer.velocity || '').replace(/\s*P-Wave/i, '');
        return `
        <button type="button"
          class="tm-stratum-band ${idx === 3 ? 'is-active' : ''}"
          role="option"
          aria-selected="${idx === 3 ? 'true' : 'false'}"
          style="--band-color: ${layer.color};"
          data-stratum-id="${layer.id}">
          <span class="tm-stratum-icon" aria-hidden="true">${iconSvg}</span>
          <span class="tm-stratum-meta">
            <span class="tm-stratum-depth-tag">${layer.depth}</span>
            <strong>${layer.title}</strong>
          </span>
          <span class="tm-stratum-vel-col">
            <span class="tm-tag">${shortVel}</span>
            <span class="tm-stratum-mini-bar" aria-hidden="true">
              <span class="tm-stratum-mini-fill" style="width:${velPct}%;"></span>
            </span>
          </span>
        </button>`;
      }).join('');

      renderDetail(layers[3], false, 3);

      strataContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-stratum-id]');
        if (!btn) return;
        strataContainer.querySelectorAll('.tm-stratum-band').forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        const idx = layers.findIndex((l) => l.id === btn.dataset.stratumId);
        if (idx !== -1) renderDetail(layers[idx], true, idx);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. ABOUT PAGE INTERACTIONS
     ------------------------------------------------------------------------ */
  function initAboutPage() {
    // About Hero: Interactive Operating Basin Switcher inside Heritage Dossier
    const basinBtns = Array.from(document.querySelectorAll('[data-basin-btn]'));
    const basinTitle = document.querySelector('[data-basin-title]');
    const basinDepth = document.querySelector('[data-basin-depth]');
    const basinDesc = document.querySelector('[data-basin-desc]');
    const basinFill = document.querySelector('[data-basin-fill]');
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (basinBtns.length) {
      let bIdx = 0;
      let bTimer = null;

      const selectBasin = (idx) => {
        bIdx = ((idx % basinBtns.length) + basinBtns.length) % basinBtns.length;
        const btn = basinBtns[bIdx];
        basinBtns.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        if (basinTitle && btn.dataset.bTitle) {
          basinTitle.textContent = btn.dataset.bTitle;
          triggerSwitch(basinTitle);
        }
        if (basinDepth && btn.dataset.bDepth) {
          basinDepth.textContent = btn.dataset.bDepth;
        }
        if (basinFill && btn.dataset.bFill) {
          basinFill.style.width = btn.dataset.bFill;
        }
        if (basinDesc && btn.dataset.bDesc) {
          basinDesc.textContent = btn.dataset.bDesc;
          triggerSwitch(basinDesc);
        }
      };

      const startCycle = () => {
        if (bTimer) clearInterval(bTimer);
        if (reduced || basinBtns.length < 2) return;
        bTimer = setInterval(() => {
          selectBasin(bIdx + 1);
        }, 4400);
      };

      basinBtns.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          selectBasin(i);
          startCycle();
        });
      });

      selectBasin(0);
      startCycle();
    }

    const milestones = Data.ABOUT_MILESTONES || [];
    const btnGroup = document.querySelector('[data-timeline-buttons]');
    const stage = document.querySelector('.tm-chronicle-exhibit') || document.querySelector('.tm-timeline-stage');
    if (btnGroup && milestones.length) {
      let activeIdx = milestones.length - 1;
      const progressBar = document.querySelector('[data-chronicle-progress]');
      const prevBtn = document.querySelector('[data-ms-prev]');
      const nextBtn = document.querySelector('[data-ms-next]');

      const renderMilestone = (idx, animate = false) => {
        activeIdx = ((idx % milestones.length) + milestones.length) % milestones.length;
        const m = milestones[activeIdx];
        const y = document.querySelector('[data-ms-year]');
        const ph = document.querySelector('[data-ms-phase]');
        const hy = document.querySelector('[data-ms-hud-year]');
        const t = document.querySelector('[data-ms-title]');
        const d = document.querySelector('[data-ms-desc]');
        const mv = document.querySelector('[data-ms-metric]');
        const ml = document.querySelector('[data-ms-metric-label]');
        const img = document.querySelector('[data-ms-img]');
        const zoom = document.querySelector('[data-ms-zoom]');

        if (y) y.textContent = m.year;
        if (ph && m.phase) ph.textContent = m.phase;
        if (hy) hy.textContent = m.year;
        if (t) t.textContent = m.title;
        if (d) d.textContent = m.desc;
        if (mv) mv.textContent = m.metric;
        if (ml) ml.textContent = m.metricLabel;
        if (img && m.img) {
          if (animate) {
            img.style.opacity = '0.42';
            const finishFade = () => { img.style.opacity = '1'; };
            img.addEventListener('load', finishFade, { once: true });
            img.addEventListener('error', finishFade, { once: true });
            setTimeout(finishFade, 350);
          }
          img.src = m.img;
          img.alt = m.title;
        }
        if (zoom && m.img) {
          zoom.dataset.zoomSrc = m.img;
          zoom.dataset.zoomCaption = `${m.year} — ${m.title}`;
        }
        if (progressBar && milestones.length > 1) {
          const pct = Math.max(8, Math.round((activeIdx / (milestones.length - 1)) * 100));
          progressBar.style.width = `${pct}%`;
        }

        btnGroup.querySelectorAll('[data-ms-btn]').forEach((b, bi) => {
          const isAct = bi === activeIdx;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });

        if (animate && stage) triggerSwitch(stage);
      };

      btnGroup.innerHTML = milestones.map((m, i) => `
        <button type="button" role="tab" aria-selected="${i === activeIdx ? 'true' : 'false'}" class="tm-chronicle-node ${i === activeIdx ? 'is-active' : ''}" data-ms-btn="${m.year}">
          <strong>${m.year}</strong>
          <small>${m.short || ''}</small>
        </button>
      `).join('');

      renderMilestone(activeIdx, false);

      btnGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ms-btn]');
        if (!btn) return;
        const idx = milestones.findIndex((item) => item.year === btn.dataset.msBtn);
        if (idx >= 0) renderMilestone(idx, true);
      });

      if (prevBtn) prevBtn.addEventListener('click', () => renderMilestone(activeIdx - 1, true));
      if (nextBtn) nextBtn.addEventListener('click', () => renderMilestone(activeIdx + 1, true));
    }

  }

  /* ------------------------------------------------------------------------
     3. MINERALS PAGE (FILTERS, SEARCH & 3D CRYSTAL INSPECTOR)
     ------------------------------------------------------------------------ */
  function initMineralsPage() {
    // Minerals Hero: 3D Transparent Sphere with 6 Orbiting Mineral PNG Stones
    const orbitCanvas = document.querySelector('[data-mineral-orbit-sphere]');
    const orbitNameEl = document.querySelector('[data-orbit-name]');
    const orbitFormulaEl = document.querySelector('[data-orbit-formula]');
    const orbitSwatches = Array.from(document.querySelectorAll('[data-orbit-swatch]'));
    if (orbitCanvas && global.TerraMine3D && global.TerraMine3D.initMineralOrbitSphere3D) {
      const orbitCtrl = global.TerraMine3D.initMineralOrbitSphere3D(orbitCanvas, {
        onFocusChange: (stone, idx) => {
          if (orbitNameEl && stone) orbitNameEl.textContent = stone.name;
          if (orbitFormulaEl && stone) {
            orbitFormulaEl.textContent = stone.formula;
            orbitFormulaEl.style.color = stone.accent;
          }
          orbitSwatches.forEach((sw, si) => {
            const active = si === idx;
            sw.classList.toggle('is-active', active);
            sw.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        }
      });
      if (orbitCtrl) {
        orbitSwatches.forEach((sw) => {
          sw.addEventListener('click', () => {
            const idx = parseInt(sw.dataset.orbitSwatch, 10);
            if (!Number.isNaN(idx)) orbitCtrl.focusStone(idx);
          });
        });
      }
    }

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

    function inspectMineral(min, animate = false) {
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

      const insZoom = document.querySelector('[data-ins-zoom]');
      const sysHud = document.querySelector('[data-ins-system-hud]');
      const mohsBar = document.querySelector('[data-ins-mohs-bar]');
      const canvasBox = document.querySelector('.tm-crystal-canvas-box');
      if (canvasBox && min.accent) {
        canvasBox.style.setProperty('--ore-accent', min.accent);
      }
      document.querySelectorAll('[data-lattice-pick]').forEach((btn) => {
        const active = btn.dataset.latticePick === min.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (sysHud && min.crystalSystem) {
        sysHud.textContent = `${min.crystalSystem.toUpperCase()} // 3D`;
      }
      if (mohsBar) {
        const mohsNum = Math.min(10, Math.max(1, parseFloat(min.mohs) || 4));
        mohsBar.style.width = `${Math.round((mohsNum / 10) * 100)}%`;
      }
      if (insZoom) {
        insZoom.dataset.zoomSrc = min.image;
        insZoom.dataset.zoomCaption = `${min.name} (${min.formula})`;
      }
      if (animate) {
        triggerSwitch(document.querySelector('.tm-inspector-deck'));
      }
    }

    function renderGrid() {
      const countEl = document.querySelector('[data-min-count]');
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

      if (countEl) countEl.textContent = String(filtered.length);

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="tm-card" style="grid-column:1/-1; padding:42px; text-align:center;">
            <p class="tm-h3">No mineral specimens matched "${searchTerm}"</p>
            <p class="tm-body" style="margin-top:8px;">Clear your filter or search for Au, Copper, Lithium, Quartz, or Bastnasite.</p>
          </div>`;
        return;
      }

      grid.innerHTML = filtered.map((m, idx) => {
        const mohsNum = Math.min(10, Math.max(1, parseFloat(m.mohs) || 4));
        const mohsPct = Math.round((mohsNum / 10) * 100);
        return `
        <article class="tm-card tm-mineral-card tm-strata-plate" style="--ore-accent:${m.accent}; --stagger:${idx * 45}ms;" data-tilt-card>
          <span class="tm-strata-seam" aria-hidden="true"></span>
          <div class="tm-mineral-thumb">
            <img src="${m.image}" alt="${m.name} mineral specimen" loading="lazy" />
            <div class="tm-media-overlay"></div>
            <span class="tm-mineral-badge-float">${m.formula}</span>
            <button type="button" class="tm-zoom-trigger" data-zoom-src="${m.image}" data-zoom-caption="${m.name} (${m.formula})" aria-label="Zoom ${m.name}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </button>
          </div>
          <div class="tm-mineral-body">
            <div class="tm-mineral-head-row">
              <span class="tm-tag tm-tag--gold">${m.categoryLabel}</span>
            </div>
            <div class="tm-mineral-mohs-wrap">
              <div class="tm-mineral-mohs-row tm-mono">
                <span>MOHS HARDNESS</span>
                <strong>${m.mohs}</strong>
              </div>
              <div class="tm-mohs-bar" aria-hidden="true"><div class="tm-mohs-fill" style="width:${mohsPct}%;"></div></div>
            </div>
            <div class="tm-mineral-copy">
              <h3 class="tm-h3">${m.name}</h3>
              <p class="tm-body">${m.summary}</p>
            </div>
            <div class="tm-mineral-spec-ledger tm-mono">
              <div class="tm-mineral-spec-row">
                <span class="tm-mineral-spec-key">DENSITY</span>
                <span class="tm-mineral-spec-val">${m.density}</span>
              </div>
              <div class="tm-mineral-spec-row">
                <span class="tm-mineral-spec-key">CRYSTAL</span>
                <span class="tm-mineral-spec-val">${m.crystalSystem}</span>
              </div>
            </div>
            <button type="button" class="tm-btn tm-btn--ghost tm-mineral-inspect-btn" data-inspect-id="${m.id}">
              Inspect 3D Lattice &rarr;
            </button>
          </div>
        </article>
      `;
      }).join('');
    }

    renderGrid();
    inspectMineral(minerals[0], false);

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-inspect-id]');
      if (!btn) return;
      const found = minerals.find((m) => m.id === btn.dataset.inspectId);
      if (found) {
        inspectMineral(found, true);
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

    // Quick lattice specimen pills inside 3D Analyzer
    document.querySelectorAll('[data-lattice-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = minerals.find((m) => m.id === btn.dataset.latticePick);
        if (target) inspectMineral(target, true);
      });
    });

    // Crystal 3D controls
    document.querySelectorAll('[data-crystal-ctrl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!crystal3D) return;
        const act = btn.dataset.crystalCtrl;
        if (act === 'left') crystal3D.nudge(-2.2, 0);
        if (act === 'right') crystal3D.nudge(2.2, 0);
        if (act === 'tilt') crystal3D.nudge(0, 1.8);
        if (act === 'spin') {
          const spinning = crystal3D.toggleSpin();
          btn.textContent = spinning ? 'Pause Spin' : 'Auto Spin';
        }
      });
    });

    // 3D Cylindrical Rare Specimen Vault Carousel
    const vaultSection = document.getElementById('rare-vault');
    const cylRing = document.querySelector('[data-vault-ring]');
    const cylItems = Array.from(document.querySelectorAll('[data-vault-item]'));
    const vaultDots = Array.from(document.querySelectorAll('[data-vault-dot]'));
    const vaultPrev = document.querySelector('[data-vault-prev]');
    const vaultNext = document.querySelector('[data-vault-next]');
    const vaultReadout = document.querySelector('[data-vault-readout]');

    if (vaultSection && cylRing && cylItems.length) {
      const total = cylItems.length;
      const stepDeg = 360 / total;
      let continuousStep = 0;

      const vIndexEl = document.querySelector('[data-vault-index]');
      const vFormulaEl = document.querySelector('[data-vault-formula]');
      const vSystemEl = document.querySelector('[data-vault-system]');
      const vTitleEl = document.querySelector('[data-vault-title]');
      const vDescEl = document.querySelector('[data-vault-desc]');
      const vMohsEl = document.querySelector('[data-vault-mohs]');
      const vHorizonEl = document.querySelector('[data-vault-horizon]');

      function renderVault(animateReadout = true) {
        const activeIdx = ((continuousStep % total) + total) % total;
        const activeCard = cylItems[activeIdx];
        const accent = activeCard.dataset.accent || '#E8AC3F';

        cylRing.style.setProperty('--cyl-step', String(continuousStep));
        vaultSection.style.setProperty('--vault-accent', accent);

        cylItems.forEach((item, idx) => {
          let rel = (idx - activeIdx + total) % total;
          if (rel > total / 2) rel -= total;
          const absRel = Math.abs(rel);
          item.classList.toggle('is-front', idx === activeIdx);
          item.classList.toggle('is-adjacent', absRel === 1);
          item.classList.toggle('is-rear', absRel >= 2);
          item.setAttribute('aria-hidden', absRel >= 2 ? 'true' : 'false');
        });

        vaultDots.forEach((dot, idx) => {
          const isCurrent = idx === activeIdx;
          dot.classList.toggle('is-active', isCurrent);
          dot.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        });

        if (vIndexEl) vIndexEl.textContent = `0${activeIdx + 1} / 0${total}`;
        if (vFormulaEl) vFormulaEl.textContent = activeCard.dataset.formula || '';
        if (vSystemEl) vSystemEl.textContent = activeCard.dataset.system || '';
        if (vTitleEl) vTitleEl.textContent = activeCard.dataset.name || '';
        if (vDescEl) vDescEl.textContent = activeCard.dataset.desc || '';
        if (vMohsEl) vMohsEl.textContent = activeCard.dataset.mohs || '';
        if (vHorizonEl) vHorizonEl.textContent = activeCard.dataset.horizon || '';

        if (animateReadout && vaultReadout) {
          vaultReadout.classList.remove('is-revealing');
          void vaultReadout.offsetWidth;
          vaultReadout.classList.add('is-revealing');
        }
      }

      let autoVaultTimer = null;
      let isVaultPaused = false;
      let isVaultVisible = true;
      const reducedMotionVault = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const startVaultAuto = () => {
        if (autoVaultTimer) clearInterval(autoVaultTimer);
        if (reducedMotionVault) return;
        autoVaultTimer = setInterval(() => {
          if (!isVaultPaused && isVaultVisible && !document.hidden) {
            continuousStep += 1;
            renderVault(true);
          }
        }, 4200);
      };

      const stepToShortest = (targetIdx) => {
        const currentMod = ((continuousStep % total) + total) % total;
        let diff = targetIdx - currentMod;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        continuousStep += diff;
        renderVault(true);
        startVaultAuto();
      };

      if (vaultPrev) {
        vaultPrev.addEventListener('click', () => {
          continuousStep -= 1;
          renderVault(true);
          startVaultAuto();
        });
      }

      if (vaultNext) {
        vaultNext.addEventListener('click', () => {
          continuousStep += 1;
          renderVault(true);
          startVaultAuto();
        });
      }

      cylItems.forEach((item, idx) => {
        item.addEventListener('click', () => {
          const currentMod = ((continuousStep % total) + total) % total;
          if (idx !== currentMod) stepToShortest(idx);
        });
      });

      vaultDots.forEach((dot, idx) => {
        dot.addEventListener('click', () => stepToShortest(idx));
      });

      const sceneEl = document.querySelector('[data-vault-stage]');
      if (sceneEl) {
        let dragStartX = 0;
        let dragging = false;
        sceneEl.addEventListener('pointerdown', (e) => {
          dragStartX = e.clientX;
          dragging = true;
        });
        window.addEventListener('pointerup', (e) => {
          if (!dragging) return;
          dragging = false;
          const dx = e.clientX - dragStartX;
          if (Math.abs(dx) > 42) {
            continuousStep += dx < 0 ? 1 : -1;
            renderVault(true);
            startVaultAuto();
          }
        });
        vaultSection.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            continuousStep += 1;
            renderVault(true);
            startVaultAuto();
          } else if (e.key === 'ArrowLeft') {
            continuousStep -= 1;
            renderVault(true);
            startVaultAuto();
          }
        });
      }

      vaultSection.addEventListener('mouseenter', () => { isVaultPaused = true; });
      vaultSection.addEventListener('mouseleave', () => { isVaultPaused = false; });
      vaultSection.addEventListener('focusin', () => { isVaultPaused = true; });
      vaultSection.addEventListener('focusout', (e) => {
        if (!vaultSection.contains(e.relatedTarget)) isVaultPaused = false;
      });

      if ('IntersectionObserver' in global) {
        const vaultIo = new IntersectionObserver((entries) => {
          isVaultVisible = Boolean(entries[0] && entries[0].isIntersecting);
        }, { threshold: 0.15 });
        vaultIo.observe(vaultSection);
      }

      cylItems.forEach((item, idx) => {
        item.style.setProperty('--cyl-angle', `${idx * stepDeg}deg`);
      });
      renderVault(false);
      startVaultAuto();
    }
  }

  /* ------------------------------------------------------------------------
     4. EXPLORATION PAGE (TOPO LIDAR HERO, SVG PROJECT MAP & TECH TABS)
     ------------------------------------------------------------------------ */
  function initExplorationPage() {
    const voxelCanvas = document.getElementById('explore-voxel-canvas') || document.getElementById('explore-topo-canvas');
    const voxelCtrl = voxelCanvas && global.TerraMine3D && global.TerraMine3D.initSubsurfaceVoxel3D
      ? global.TerraMine3D.initSubsurfaceVoxel3D(voxelCanvas)
      : (voxelCanvas && global.TerraMine3D ? global.TerraMine3D.initTopoLidarCanvas(voxelCanvas) : null);

    const voxelTabs = Array.from(document.querySelectorAll('[data-voxel-tab]'));
    const voxelReadout = document.querySelector('[data-voxel-readout]');
    const vTitle = document.querySelector('[data-voxel-title]');
    const vDepth = document.querySelector('[data-voxel-depth]');
    const vRes = document.querySelector('[data-voxel-res]');
    const vDesc = document.querySelector('[data-voxel-desc]');

    if (voxelTabs.length) {
      voxelTabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          const modeIdx = parseInt(btn.dataset.voxelTab, 10);
          voxelTabs.forEach((t) => {
            const active = t === btn;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          if (voxelCtrl && !Number.isNaN(modeIdx) && typeof voxelCtrl.setMode === 'function') {
            voxelCtrl.setMode(modeIdx);
          }
          if (vTitle) vTitle.textContent = btn.dataset.vTitle || '';
          if (vDepth) vDepth.textContent = btn.dataset.vDepth || '';
          if (vRes) vRes.textContent = btn.dataset.vRes || '';
          if (vDesc) vDesc.textContent = btn.dataset.vDesc || '';
          if (voxelReadout) triggerSwitch(voxelReadout);
        });
      });
    }

    // Core Lithology Depth Interval Scanner (Sec 4)
    const coreBtns = Array.from(document.querySelectorAll('[data-core-interval]'));
    const cImg = document.querySelector('[data-core-img]');
    const cZoom = document.querySelector('[data-core-zoom]');
    const cTag = document.querySelector('[data-core-tag]');
    const cLitho = document.querySelector('[data-core-litho]');
    const cTenor = document.querySelector('[data-core-tenor]');
    const cRqd = document.querySelector('[data-core-rqd]');
    const cNotes = document.querySelector('[data-core-notes]');

    if (coreBtns.length) {
      coreBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          coreBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          if (cImg && btn.dataset.cImg) {
            cImg.src = btn.dataset.cImg;
            cImg.alt = btn.dataset.cAlt || btn.dataset.cLitho || '';
          }
          if (cZoom && btn.dataset.cImg) {
            cZoom.dataset.zoomSrc = btn.dataset.cImg;
            cZoom.dataset.zoomCaption = btn.dataset.cLitho || '';
          }
          if (cTag) cTag.textContent = btn.dataset.cTag || '';
          if (cLitho) cLitho.textContent = btn.dataset.cLitho || '';
          if (cTenor) cTenor.textContent = btn.dataset.cTenor || '';
          if (cRqd) cRqd.textContent = btn.dataset.cRqd || '';
          if (cNotes) cNotes.textContent = btn.dataset.cNotes || '';
          const scannerBox = document.querySelector('.tm-core-rack');
          if (scannerBox) triggerSwitch(scannerBox);
        });
      });
    }

    // 3D Planetary Basin Atlas Globe + Concession Filter Sync
    const projects = Data.EXPLORATION_PROJECTS || [];
    const globeCanvas = document.getElementById('explore-atlas-globe');
    const projectList = document.getElementById('explore-project-list');
    const dossierCard = document.querySelector('#project-map .tm-atlas-dossier');

    if (globeCanvas && projects.length) {
      let activeFilter = 'all';
      let selectedId = projects[0].id;
      let atlasGlobeCtrl = null;

      const DEPTH_BAR_MAP = {
        atacama: '74%',
        pilbara: '52%',
        sudbury: '94%',
        nordic: '62%',
        katanga: '68%'
      };

      const updateDossier = (proj, animate = false) => {
        const set = (sel, val) => {
          const el = document.querySelector(sel);
          if (el) el.textContent = val;
        };
        set('[data-proj-name]', proj.name);
        set('[data-proj-region]', proj.region);
        set('[data-proj-coords]', proj.coords);
        set('[data-proj-status]', proj.statusLabel);
        set('[data-proj-method]', proj.method || 'Multi-Physics Stack');
        set('[data-proj-rigs]', proj.rigs || 'Autonomous Fleet');
        set('[data-proj-target]', proj.target);
        set('[data-proj-tonnage]', proj.resourceEst || 'Core Verified');
        set('[data-proj-depth]', proj.depth);
        set('[data-proj-grade]', proj.grade);
        set('[data-proj-watershed]', proj.watershed || 'Closed Loop');
        set('[data-proj-milestone]', proj.milestone || '');
        const depthBar = document.querySelector('[data-proj-depth-bar]');
        if (depthBar) depthBar.style.width = DEPTH_BAR_MAP[proj.id] || '70%';
        set('[data-proj-summary]', proj.summary);
        if (animate && dossierCard) triggerSwitch(dossierCard);
      };

      const renderAtlas = (animate = false, lockGlobe = true) => {
        const visibleProjects = projects.filter((p) => activeFilter === 'all' || p.status === activeFilter);
        if (!visibleProjects.some((p) => p.id === selectedId) && visibleProjects[0]) {
          selectedId = visibleProjects[0].id;
        }

        if (atlasGlobeCtrl) {
          atlasGlobeCtrl.setFilter(visibleProjects.map((p) => p.id));
          if (lockGlobe && selectedId) atlasGlobeCtrl.focusProject(selectedId);
        }

        if (projectList) {
          projectList.innerHTML = visibleProjects.map((p) => `
            <button type="button" class="tm-btn tm-btn--ghost ${p.id === selectedId ? 'is-active' : ''}" data-pin-id="${p.id}">
              ${p.region} · ${p.statusLabel}
            </button>
          `).join('');
        }

        const current = visibleProjects.find((p) => p.id === selectedId) || visibleProjects[0];
        if (current) updateDossier(current, animate);
      };

      if (global.TerraMine3D && global.TerraMine3D.initExplorationAtlasGlobe3D) {
        atlasGlobeCtrl = global.TerraMine3D.initExplorationAtlasGlobe3D(globeCanvas, projects, {
          onSelect: (id) => {
            selectedId = id;
            renderAtlas(true, false);
          }
        });
      }

      renderAtlas(false, false);

      const handleSelect = (e) => {
        const target = e.target.closest('[data-pin-id]');
        if (!target) return;
        selectedId = target.dataset.pinId;
        renderAtlas(true, true);
      };

      if (projectList) projectList.addEventListener('click', handleSelect);

      document.querySelectorAll('[data-proj-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-proj-filter]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          activeFilter = btn.dataset.projFilter;
          renderAtlas(true, true);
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
          const show = panel.dataset.techPanel === key;
          panel.hidden = !show;
          if (show) triggerSwitch(panel);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. OPERATIONS PAGE (PIPELINE SWITCHER & INFRASTRUCTURE SLIDER)
     ------------------------------------------------------------------------ */
  function initOperationsPage() {
    const opsCanvas = document.getElementById('ops-circuit-canvas');
    const opsCtrl = opsCanvas && global.TerraMine3D && global.TerraMine3D.initOpsHoistCircuit3D
      ? global.TerraMine3D.initOpsHoistCircuit3D(opsCanvas)
      : null;

    const opsHeroTabs = Array.from(document.querySelectorAll('[data-ops-hero-tab]'));
    const opsReadout = document.querySelector('[data-ops-hero-readout]');
    const oTitle = document.querySelector('[data-ops-hero-title]');
    const oDepth = document.querySelector('[data-ops-hero-depth]');
    const oMetric = document.querySelector('[data-ops-hero-metric]');
    const oDesc = document.querySelector('[data-ops-hero-desc]');

    if (opsHeroTabs.length) {
      opsHeroTabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = parseInt(btn.dataset.opsHeroTab, 10);
          opsHeroTabs.forEach((t) => {
            const active = t === btn;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          if (opsCtrl && !Number.isNaN(st) && typeof opsCtrl.setStage === 'function') {
            opsCtrl.setStage(st);
          }
          if (oTitle) oTitle.textContent = btn.dataset.oTitle || '';
          if (oDepth) oDepth.textContent = btn.dataset.oDepth || '';
          if (oMetric) oMetric.textContent = btn.dataset.oMetric || '';
          if (oDesc) oDesc.textContent = btn.dataset.oDesc || '';
          if (opsReadout) triggerSwitch(opsReadout);
        });
      });
    }

    const stageBtns = document.querySelectorAll('[data-ops-stage]');
    const stagePanels = document.querySelectorAll('[data-ops-panel]');
    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.opsStage;
        stageBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        stagePanels.forEach((p) => {
          const show = p.dataset.opsPanel === key;
          p.hidden = !show;
          if (show) triggerSwitch(p);
        });
      });
    });

    const track = document.querySelector('[data-ops-slider-track]');
    if (track) {
      const slides = track.querySelectorAll('.tm-slide');
      const prevBtn = document.querySelector('[data-slider-prev]');
      const nextBtn = document.querySelector('[data-slider-next]');
      const indicator = document.querySelector('[data-slider-indicator]');
      const jumpBtns = Array.from(document.querySelectorAll('[data-ops-slide-to]'));
      let idx = 0;

      const updateSlide = () => {
        track.style.transform = `translateX(-${idx * 100}%)`;
        if (indicator) indicator.textContent = `0${idx + 1} / 0${slides.length}`;
        jumpBtns.forEach((btn, i) => {
          const active = i === idx;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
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
      jumpBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = parseInt(btn.dataset.opsSlideTo, 10);
          if (!Number.isNaN(target)) {
            idx = Math.max(0, Math.min(slides.length - 1, target));
            updateSlide();
          }
        });
      });
      updateSlide();
    }
  }

  /* ------------------------------------------------------------------------
     6. EQUIPMENT PAGE (CATEGORY SWITCHER, TELE-REMOTE CONSOLE & SPEC TABLE)
     ------------------------------------------------------------------------ */
  function initEquipmentPage() {
    const eqCanvas = document.getElementById('eq-fleet-canvas');
    const eqCtrl = eqCanvas && global.TerraMine3D && global.TerraMine3D.initEquipmentFleet3D
      ? global.TerraMine3D.initEquipmentFleet3D(eqCanvas)
      : null;

    const eqHeroTabs = Array.from(document.querySelectorAll('[data-eq-hero-tab]'));
    const eqReadout = document.querySelector('[data-eq-hero-readout]');
    const eTitle = document.querySelector('[data-eq-hero-title]');
    const eCode = document.querySelector('[data-eq-hero-code]');
    const eSpec = document.querySelector('[data-eq-hero-spec]');
    const eDesc = document.querySelector('[data-eq-hero-desc]');

    if (eqHeroTabs.length) {
      eqHeroTabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          const u = parseInt(btn.dataset.eqHeroTab, 10);
          eqHeroTabs.forEach((t) => {
            const active = t === btn;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          if (eqCtrl && !Number.isNaN(u) && typeof eqCtrl.setUnit === 'function') {
            eqCtrl.setUnit(u);
          }
          if (eTitle) eTitle.textContent = btn.dataset.eTitle || '';
          if (eCode) eCode.textContent = btn.dataset.eCode || '';
          if (eSpec) eSpec.textContent = btn.dataset.eSpec || '';
          if (eDesc) eDesc.textContent = btn.dataset.eDesc || '';
          if (eqReadout) triggerSwitch(eqReadout);
        });
      });
    }

    // Sec 2: Fleet Category Filtering & Live Unit Counter
    const eqBtns = Array.from(document.querySelectorAll('[data-eq-filter]'));
    const eqCards = Array.from(document.querySelectorAll('[data-eq-cat]'));
    const eqCountEl = document.querySelector('[data-eq-fleet-count]');
    eqBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        eqBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        const cat = btn.dataset.eqFilter;
        let visibleCount = 0;
        eqCards.forEach((c) => {
          const match = cat === 'all' || c.dataset.eqCat === cat;
          c.style.display = match ? '' : 'none';
          if (match) {
            visibleCount += 1;
            triggerSwitch(c);
          }
        });
        if (eqCountEl) {
          const padded = String(visibleCount).padStart(2, '0');
          eqCountEl.textContent = `${padded} ACTIVE ${visibleCount === 1 ? 'UNIT' : 'UNITS'}`;
        }
      });
    });

    // Sec 3: Interactive Comminution Circuit Switcher
    const crushTabs = Array.from(document.querySelectorAll('[data-crush-stage]'));
    const crushReadout = document.querySelector('[data-crush-readout]');
    const millRotor = document.querySelector('[data-mill-rotor]');
    const cCode = document.querySelector('[data-crush-code]');
    const cTitle = document.querySelector('[data-crush-title]');
    const cDesc = document.querySelector('[data-crush-desc]');
    const cS1 = document.querySelector('[data-crush-spec-1]');
    const cS2 = document.querySelector('[data-crush-spec-2]');
    const cS3 = document.querySelector('[data-crush-spec-3]');
    const cS4 = document.querySelector('[data-crush-spec-4]');
    const cRpm = document.querySelector('[data-crush-rpm]');
    const cSave = document.querySelector('[data-crush-save-val]');
    const cBar = document.querySelector('[data-crush-bar]');
    const stageSpeeds = { jaw: '6s', sag: '14s', hpgr: '9s' };

    crushTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        crushTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (cCode) cCode.textContent = tab.dataset.cCode || '';
        if (cTitle) cTitle.textContent = tab.dataset.cTitle || '';
        if (cDesc) cDesc.textContent = tab.dataset.cDesc || '';
        if (cS1) cS1.textContent = tab.dataset.cS1 || '';
        if (cS2) cS2.textContent = tab.dataset.cS2 || '';
        if (cS3) cS3.textContent = tab.dataset.cS3 || '';
        if (cS4) cS4.textContent = tab.dataset.cS4 || '';
        if (cRpm) cRpm.textContent = tab.dataset.cRpm || '';
        if (cSave) cSave.textContent = tab.dataset.cSave || '';
        if (cBar && tab.dataset.cPct) {
          cBar.style.setProperty('--fill-w', `${tab.dataset.cPct}%`);
          cBar.style.animation = 'none';
          void cBar.offsetWidth;
          cBar.style.animation = '';
        }
        if (millRotor) {
          millRotor.style.animationDuration = stageSpeeds[tab.dataset.crushStage] || '14s';
        }
        if (crushReadout) triggerSwitch(crushReadout);
      });
    });

    // Sec 4: Synchronous High-Tonnage Transfer Rail Switcher
    const transferNodes = Array.from(document.querySelectorAll('[data-transfer-node]'));
    const tStage = document.querySelector('[data-transfer-stage]');
    const tImg = document.querySelector('[data-transfer-img]');
    const tZoom = document.querySelector('[data-transfer-zoom]');
    const tBadge = document.querySelector('[data-transfer-badge]');
    const tTitle = document.querySelector('[data-transfer-title]');
    const tS1 = document.querySelector('[data-transfer-spec-1]');
    const tS2 = document.querySelector('[data-transfer-spec-2]');
    const tS3 = document.querySelector('[data-transfer-spec-3]');

    transferNodes.forEach((node) => {
      node.addEventListener('click', () => {
        transferNodes.forEach((n) => {
          const active = n === node;
          n.classList.toggle('is-active', active);
          n.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (tImg && node.dataset.tImg) {
          tImg.src = node.dataset.tImg;
          tImg.alt = node.dataset.tCap || node.dataset.tTitle || 'Mining transfer equipment';
          triggerSwitch(tImg);
        }
        if (tZoom && node.dataset.tImg) {
          tZoom.setAttribute('data-zoom-src', node.dataset.tImg);
          tZoom.setAttribute('data-zoom-caption', node.dataset.tTitle || '');
        }
        if (tBadge) tBadge.textContent = node.dataset.tBadge || '';
        if (tTitle) tTitle.textContent = node.dataset.tTitle || '';
        if (tS1) tS1.textContent = node.dataset.tS1 || '';
        if (tS2) tS2.textContent = node.dataset.tS2 || '';
        if (tS3) tS3.textContent = node.dataset.tS3 || '';
        if (tStage) triggerSwitch(tStage);
      });
    });

    // Sec 5: Tele-Remote Console simulation
    const feedBtns = Array.from(document.querySelectorAll('[data-feed-unit]'));
    const feedImg = document.querySelector('[data-console-img]');
    const feedZoom = document.querySelector('[data-console-zoom]');
    const feedDepth = document.querySelector('[data-console-depth]');
    const feedUnit = document.querySelector('[data-console-unit]');
    const feedMode = document.querySelector('[data-console-mode]');
    const feedLoad = document.querySelector('[data-console-load]');
    const feedTemp = document.querySelector('[data-console-temp]');
    const feedPrec = document.querySelector('[data-console-prec]');
    const consoleHud = document.querySelector('.tm-tele-hud');

    feedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        feedBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (feedImg && btn.dataset.img) {
          feedImg.src = btn.dataset.img;
          triggerSwitch(feedImg);
        }
        if (feedZoom && btn.dataset.img) {
          feedZoom.setAttribute('data-zoom-src', btn.dataset.img);
          feedZoom.setAttribute('data-zoom-caption', btn.dataset.unitName || 'Tele-Remote Telemetry Feed');
        }
        if (feedDepth) feedDepth.textContent = btn.dataset.depthTag || 'LIVE TELEMETRY STREAM';
        if (feedUnit) feedUnit.textContent = btn.dataset.unitName || 'TM-JUMBO-X9';
        if (feedMode) feedMode.textContent = btn.dataset.mode || 'AUTONOMOUS LASER LOCK';
        if (feedLoad) feedLoad.textContent = btn.dataset.load || '94.2 kW Draw';
        if (feedTemp) feedTemp.textContent = btn.dataset.temp || '38.4 °C Core';
        if (feedPrec) feedPrec.textContent = btn.dataset.prec || '±8 mm SLAM Lock';
        if (consoleHud) triggerSwitch(consoleHud);
      });
    });

    // Sec 6: Technical Specifications Matrix Table (Category Chips + Live Search)
    const specs = Data.EQUIPMENT_SPECS || [];
    const tbody = document.querySelector('[data-spec-tbody]');
    const searchEl = document.getElementById('spec-search');
    const specCatBtns = Array.from(document.querySelectorAll('[data-spec-cat]'));
    const specCountEl = document.querySelector('[data-spec-count]');
    let activeSpecCat = 'all';

    if (tbody && specs.length) {
      const renderSpecs = () => {
        const norm = (searchEl ? searchEl.value : '').trim().toLowerCase();
        const rows = specs.filter((s) => {
          const catMatch = activeSpecCat === 'all' || s.category === activeSpecCat;
          const queryMatch = !norm ||
            s.name.toLowerCase().includes(norm) ||
            s.code.toLowerCase().includes(norm) ||
            s.category.toLowerCase().includes(norm) ||
            s.power.toLowerCase().includes(norm) ||
            s.capacity.toLowerCase().includes(norm) ||
            (s.depth && s.depth.toLowerCase().includes(norm));
          return catMatch && queryMatch;
        });

        if (specCountEl) {
          const matchedPad = String(rows.length).padStart(2, '0');
          const totalPad = String(specs.length).padStart(2, '0');
          specCountEl.textContent = `${matchedPad} / ${totalPad} SYSTEMS`;
        }

        if (!rows.length) {
          tbody.innerHTML = '<tr><td colspan="7" class="tm-eq-spec-empty">No matching heavy machinery units found — clear filters to view full ledger.</td></tr>';
          return;
        }

        tbody.innerHTML = rows.map((r) => `
          <tr>
            <td class="tm-mono" style="color:var(--accent-gold); font-weight:600; white-space:nowrap;">${r.code}</td>
            <td><strong>${r.name}</strong></td>
            <td><span class="tm-tag">${r.category}</span></td>
            <td>${r.power}</td>
            <td>${r.capacity}</td>
            <td class="tm-mono" style="font-size:0.82rem; white-space:nowrap;">${r.depth || 'Site Wide'}</td>
            <td class="tm-mono" style="font-size:0.82rem; color:var(--accent-quartz);">${r.autonomy}</td>
          </tr>
        `).join('');
      };

      renderSpecs();
      specCatBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          activeSpecCat = btn.dataset.specCat || 'all';
          specCatBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderSpecs();
        });
      });
      if (searchEl) {
        searchEl.addEventListener('input', renderSpecs);
      }
    }
  }

  /* ------------------------------------------------------------------------
     7. SAFETY & SUSTAINABILITY (3D SHIELD, SWITCHERS, PASSPORT & SLIDER)
     ------------------------------------------------------------------------ */
  function initSafetyPage() {
    // Sec 1 Hero: 3D Biosphere Containment Shield & Tabs
    const safCanvas = document.getElementById('saf-shield-canvas');
    const safCtrl = safCanvas && global.TerraMine3D && global.TerraMine3D.initSafetyBiosphere3D
      ? global.TerraMine3D.initSafetyBiosphere3D(safCanvas)
      : null;

    const safHeroTabs = Array.from(document.querySelectorAll('[data-saf-hero-tab]'));
    const safReadout = document.querySelector('[data-saf-hero-readout]');
    const sTitle = document.querySelector('[data-saf-hero-title]');
    const sCode = document.querySelector('[data-saf-hero-code]');
    const sSpec = document.querySelector('[data-saf-hero-spec]');
    const sDesc = document.querySelector('[data-saf-hero-desc]');

    safHeroTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const modeIdx = parseInt(btn.dataset.safHeroTab, 10);
        safHeroTabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (safCtrl && !Number.isNaN(modeIdx) && typeof safCtrl.setMode === 'function') {
          safCtrl.setMode(modeIdx);
        }
        if (sTitle) sTitle.textContent = btn.dataset.sTitle || '';
        if (sCode) sCode.textContent = btn.dataset.sCode || '';
        if (sSpec) sSpec.textContent = btn.dataset.sSpec || '';
        if (sDesc) sDesc.textContent = btn.dataset.sDesc || '';
        if (safReadout) triggerSwitch(safReadout);
      });
    });

    // Sec 2: Subterranean Hazard Isolation Rail Switcher
    const hazardNodes = Array.from(document.querySelectorAll('[data-hazard-node]'));
    const hStage = document.querySelector('[data-hazard-stage]');
    const hImg = document.querySelector('[data-hazard-img]');
    const hZoom = document.querySelector('[data-hazard-zoom]');
    const hBadge = document.querySelector('[data-hazard-badge]');
    const hTitle = document.querySelector('[data-hazard-title]');
    const hDesc = document.querySelector('[data-hazard-desc]');
    const hK1 = document.querySelector('[data-hazard-k1]');
    const hK2 = document.querySelector('[data-hazard-k2]');
    const hK3 = document.querySelector('[data-hazard-k3]');
    const hBarTxt = document.querySelector('[data-hazard-bar-label]');
    const hBar = document.querySelector('[data-hazard-bar]');

    hazardNodes.forEach((node) => {
      node.addEventListener('click', () => {
        hazardNodes.forEach((n) => {
          const active = n === node;
          n.classList.toggle('is-active', active);
          n.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (hImg && node.dataset.hImg) {
          hImg.src = node.dataset.hImg;
          hImg.alt = node.dataset.hCap || node.dataset.hTitle || 'Subterranean safety layer';
          triggerSwitch(hImg);
        }
        if (hZoom && node.dataset.hImg) {
          hZoom.setAttribute('data-zoom-src', node.dataset.hImg);
          hZoom.setAttribute('data-zoom-caption', node.dataset.hTitle || '');
        }
        if (hBadge) hBadge.textContent = node.dataset.hBadge || '';
        if (hTitle) hTitle.textContent = node.dataset.hTitle || '';
        if (hDesc) hDesc.textContent = node.dataset.hDesc || '';
        if (hK1) hK1.textContent = node.dataset.hK1 || '';
        if (hK2) hK2.textContent = node.dataset.hK2 || '';
        if (hK3) hK3.textContent = node.dataset.hK3 || '';
        if (hBarTxt) hBarTxt.textContent = node.dataset.hBtxt || '';
        if (hBar && node.dataset.hPct) {
          hBar.style.setProperty('--fill-w', `${node.dataset.hPct}%`);
          hBar.style.animation = 'none';
          void hBar.offsetWidth;
          hBar.style.animation = '';
        }
        if (hStage) triggerSwitch(hStage);
      });
    });

    // Sec 3: Aquifer & Watershed Shield Switcher
    const aqTabs = Array.from(document.querySelectorAll('[data-aquifer-tab]'));
    const aqReadout = document.querySelector('[data-aquifer-readout]');
    const aCode = document.querySelector('[data-aquifer-code]');
    const aTitle = document.querySelector('[data-aquifer-title]');
    const aDesc = document.querySelector('[data-aquifer-desc]');
    const aS1 = document.querySelector('[data-aquifer-s1]');
    const aS2 = document.querySelector('[data-aquifer-s2]');
    const aS3 = document.querySelector('[data-aquifer-s3]');
    const aS4 = document.querySelector('[data-aquifer-s4]');
    const aBar = document.querySelector('[data-aquifer-bar]');
    const aImg = document.querySelector('[data-aquifer-img]');
    const aBadge = document.querySelector('[data-aquifer-badge]');
    const aZoom = document.querySelector('[data-aquifer-zoom]');

    aqTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        aqTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (aCode) aCode.textContent = tab.dataset.aCode || '';
        if (aTitle) aTitle.textContent = tab.dataset.aTitle || '';
        if (aDesc) aDesc.textContent = tab.dataset.aDesc || '';
        if (aS1) aS1.textContent = tab.dataset.aS1 || '';
        if (aS2) aS2.textContent = tab.dataset.aS2 || '';
        if (aS3) aS3.textContent = tab.dataset.aS3 || '';
        if (aS4) aS4.textContent = tab.dataset.aS4 || '';
        if (aBadge) aBadge.textContent = tab.dataset.aBadge || '';
        if (aImg && tab.dataset.aImg) {
          aImg.src = tab.dataset.aImg;
          triggerSwitch(aImg);
        }
        if (aZoom && tab.dataset.aImg) {
          aZoom.setAttribute('data-zoom-src', tab.dataset.aImg);
          aZoom.setAttribute('data-zoom-caption', tab.dataset.aTitle || 'Watershed Shield');
        }
        if (aBar && tab.dataset.aPct) {
          aBar.style.setProperty('--fill-w', `${tab.dataset.aPct}%`);
          aBar.style.animation = 'none';
          void aBar.offsetWidth;
          aBar.style.animation = '';
        }
        if (aqReadout) triggerSwitch(aqReadout);
      });
    });

    // Sec 4: Battery Passport Stepper & Governance Standby Toggle
    const pSteps = Array.from(document.querySelectorAll('[data-passport-step]'));
    const pReadout = document.querySelector('[data-passport-readout]');
    const pId = document.querySelector('[data-passport-id]');
    const pTitle = document.querySelector('[data-passport-title]');
    const pK1 = document.querySelector('[data-passport-k1]');
    const pK2 = document.querySelector('[data-passport-k2]');
    const pK3 = document.querySelector('[data-passport-k3]');

    pSteps.forEach((btn) => {
      btn.addEventListener('click', () => {
        pSteps.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (pId) pId.textContent = btn.dataset.pId || '';
        if (pTitle) pTitle.textContent = btn.dataset.pTitle || '';
        if (pK1) pK1.textContent = btn.dataset.pK1 || '';
        if (pK2) pK2.textContent = btn.dataset.pK2 || '';
        if (pK3) pK3.textContent = btn.dataset.pK3 || '';
        if (pReadout) triggerSwitch(pReadout);
      });
    });

    const govSection = document.getElementById('responsible-extraction');
    const govStandby = document.querySelector('[data-gov-standby]');
    if (govSection && govStandby) {
      const govFaqItems = Array.from(govSection.querySelectorAll('.tm-faq-item'));
      const syncStandby = () => {
        const anyOpen = govFaqItems.some((item) => item.getAttribute('data-open') === 'true');
        govStandby.classList.toggle('is-dimmed', anyOpen);
      };
      govSection.querySelectorAll('.tm-faq-trigger').forEach((trig) => {
        trig.addEventListener('click', syncStandby);
      });
      syncStandby();
    }

    // Sec 5: Rehabilitation Slider & Quick Jump Presets
    const range = document.querySelector('[data-compare-range]');
    const afterLayer = document.querySelector('[data-compare-after]');
    const divider = document.querySelector('[data-compare-divider]');
    const handle = document.querySelector('[data-compare-handle]');
    const readout = document.querySelector('[data-compare-readout]');
    const presets = Array.from(document.querySelectorAll('[data-compare-preset]'));

    if (range && afterLayer && divider && handle) {
      const updateSplit = (val) => {
        const pct = Math.min(95, Math.max(5, Number(val)));
        range.value = String(pct);
        afterLayer.style.clipPath = `inset(0 0 0 ${pct}%)`;
        divider.style.left = `${pct}%`;
        handle.style.left = `${pct}%`;
        if (readout) {
          readout.textContent = `AFTER // ${Math.round(100 - pct)}% RESTORED`;
        }
        presets.forEach((p) => {
          p.classList.toggle('is-active', Math.abs(Number(p.dataset.comparePreset) - pct) <= 4);
        });
      };
      range.addEventListener('input', (e) => updateSplit(e.target.value));
      presets.forEach((p) => {
        p.addEventListener('click', () => updateSplit(p.dataset.comparePreset || 50));
      });
      updateSplit(range.value || 50);
    }
  }

  /* ------------------------------------------------------------------------
     8. CONTACT US (LIVE SITE CLOCKS, ENQUIRY ROUTER & VALIDATED FORM)
     ------------------------------------------------------------------------ */
  function initContactPage() {
    const ctCanvas = document.getElementById('ct-dispatch-canvas');
    const ctCtrl = ctCanvas && global.TerraMine3D && global.TerraMine3D.initContactDispatch3D
      ? global.TerraMine3D.initContactDispatch3D(ctCanvas)
      : null;

    const ctHubBtns = Array.from(document.querySelectorAll('[data-ct-hub]'));
    const ctReadout = document.querySelector('[data-ct-hero-readout]');
    const ctTitle = document.querySelector('[data-ct-hub-title]');
    const ctCoords = document.querySelector('[data-ct-hub-coords]');
    const ctDesk = document.querySelector('[data-ct-hub-desk]');

    ctHubBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.ctHub, 10);
        ctHubBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (ctCtrl && !Number.isNaN(idx) && typeof ctCtrl.setHub === 'function') {
          ctCtrl.setHub(idx);
        }
        if (ctTitle) ctTitle.textContent = btn.dataset.hubTitle || '';
        if (ctCoords) ctCoords.textContent = btn.dataset.hubCoords || '';
        if (ctDesk) ctDesk.textContent = btn.dataset.hubDesk || '';
        if (ctReadout) triggerSwitch(ctReadout);
      });
    });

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

    const deskCards = Array.from(document.querySelectorAll('[data-enquiry-desk]'));
    const topicSelect = document.getElementById('contact-topic');
    const selectedTopicBadge = document.querySelector('[data-selected-topic-badge]');
    const syncScopeBadge = (val) => {
      if (selectedTopicBadge) {
        selectedTopicBadge.textContent = val || 'General Operations Intake';
      }
    };
    deskCards.forEach((card) => {
      card.addEventListener('click', () => {
        deskCards.forEach((c) => c.classList.remove('is-active'));
        card.classList.add('is-active');
        if (topicSelect && card.dataset.enquiryDesk) {
          topicSelect.value = card.dataset.enquiryDesk;
          syncScopeBadge(card.dataset.enquiryDesk);
        }
        const form = document.getElementById('contact-form');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    if (topicSelect) {
      topicSelect.addEventListener('change', () => syncScopeBadge(topicSelect.value));
    }

    // Sec 5: Interactive Office Google Map Switcher
    const gmapTabs = Array.from(document.querySelectorAll('[data-gmap-hub]'));
    const gmapFrame = document.querySelector('[data-gmap-frame]');
    const gmapLabel = document.querySelector('[data-gmap-active-label]');
    const gmapCoords = document.querySelector('[data-gmap-active-coords]');
    const gmapAddr = document.querySelector('[data-gmap-active-addr]');
    const gmapExt = document.querySelector('[data-gmap-ext-link]');

    const activateMapHub = (btn) => {
      gmapTabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (gmapFrame && btn.dataset.mSrc) {
        gmapFrame.src = btn.dataset.mSrc;
      }
      if (gmapLabel) gmapLabel.textContent = btn.dataset.mLabel || '';
      if (gmapCoords) gmapCoords.textContent = btn.dataset.mCoords || '';
      if (gmapAddr) gmapAddr.textContent = btn.dataset.mAddr || '';
      if (gmapExt && btn.dataset.mExt) gmapExt.href = btn.dataset.mExt;
    };

    gmapTabs.forEach((btn) => {
      btn.addEventListener('click', () => activateMapHub(btn));
    });

    document.querySelectorAll('[data-focus-gmap]').forEach((jumpBtn) => {
      jumpBtn.addEventListener('click', () => {
        const targetId = jumpBtn.dataset.focusGmap;
        const match = gmapTabs.find((b) => b.dataset.gmapHub === targetId);
        if (match) activateMapHub(match);
        const mapSec = document.getElementById('office-map');
        if (mapSec) mapSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Sec 6: Tender & Dispatch FAQ Standby Fade Sync
    const ctFaqSection = document.getElementById('operational-presence');
    const ctStandby = document.querySelector('[data-ct-standby]');
    if (ctFaqSection && ctStandby) {
      const ctFaqItems = Array.from(ctFaqSection.querySelectorAll('.tm-faq-item'));
      const syncCtStandby = () => {
        const anyOpen = ctFaqItems.some((item) => item.getAttribute('data-open') === 'true');
        ctStandby.classList.toggle('is-dimmed', anyOpen);
      };
      ctFaqSection.querySelectorAll('.tm-faq-trigger').forEach((trig) => {
        trig.addEventListener('click', syncCtStandby);
      });
      syncCtStandby();
    }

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
