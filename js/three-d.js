/* ==========================================================================
   TERRAMINE — PURE VANILLA ES6 3D GEOLOGICAL RENDERING ENGINE
   Renders perspective-projected 3D basalt strata meshes, faceted mineral
   polyhedra, LiDAR contour sweepers, 404 chasm beams, laser boreholes,
   live seismic oscilloscopes, and ambient subpage mineral atmospheres.
   ========================================================================== */

(function (global) {
  'use strict';

  const prefersReducedMotion = () =>
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isLightMode = () => document.documentElement.getAttribute('data-theme') === 'light';

  function getPalette() {
    if (isLightMode()) {
      return {
        grid: 'rgba(20, 95, 120, 0.24)',
        veinGold: 'rgba(169, 106, 9, 0.88)',
        veinCopper: 'rgba(158, 71, 34, 0.76)',
        quartz: 'rgba(20, 95, 120, 0.72)',
        particle: 'rgba(169, 106, 9, 0.75)',
        glow: 'rgba(169, 106, 9, 0.22)'
      };
    }
    return {
      grid: 'rgba(154, 215, 234, 0.16)',
      veinGold: 'rgba(232, 172, 63, 0.94)',
      veinCopper: 'rgba(207, 114, 72, 0.82)',
      quartz: 'rgba(154, 215, 234, 0.70)',
      particle: 'rgba(255, 212, 112, 0.78)',
      glow: 'rgba(232, 172, 63, 0.24)'
    };
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#E8AC3F').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return `rgba(232, 172, 63, ${alpha})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function attachVisibleLoop(canvas, drawFrame) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = 0;
    let height = 0;
    let dpr = Math.min(global.devicePixelRatio || 1, 2);
    let visible = true;
    let rafId = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    global.addEventListener('resize', resize, { passive: true });

    if ('IntersectionObserver' in global) {
      const io = new IntersectionObserver((entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
        if (visible && !rafId && !prefersReducedMotion()) {
          rafId = requestAnimationFrame(loop);
        }
      }, { threshold: 0.04 });
      io.observe(canvas);
    }

    function loop(ts) {
      if (!visible) {
        rafId = null;
        return;
      }
      drawFrame(ctx, width, height, ts);
      if (!prefersReducedMotion()) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    drawFrame(ctx, width, height, performance.now());
    if (!prefersReducedMotion()) {
      rafId = requestAnimationFrame(loop);
    }

    return {
      redraw: () => drawFrame(ctx, width, height, performance.now())
    };
  }

  /* ------------------------------------------------------------------------
     1. HOME 3D OPEN-PIT TERRACED AMPHITHEATER, MOUNTAIN RIDGES & SHARDS
     ------------------------------------------------------------------------ */
  function initSubterraneanHero3D(canvas) {
    if (!canvas) return null;
    const isMobile = global.innerWidth < 768;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let activeAccent = '#E8AC3F';
    let pulseProgress = 0;

    global.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / global.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / global.innerHeight - 0.5) * 2;
    }, { passive: true });

    const particles = Array.from({ length: isMobile ? 24 : 52 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random() * 0.8 + 0.2,
      r: Math.random() * 1.6 + 0.5,
      speed: Math.random() * 0.04 + 0.015
    }));

    function drawMountainRidge(ctx, w, baseY, amp, freqA, freqB, phase, stroke, alpha) {
      ctx.beginPath();
      const step = isMobile ? 16 : 10;
      for (let x = -20; x <= w + 20; x += step) {
        const nx = x / w;
        const h1 = Math.sin(nx * freqA + phase) * amp;
        const h2 = Math.cos(nx * freqB - phase * 1.4) * (amp * 0.48);
        const h3 = Math.sin(nx * 29 + phase * 2.1) * (amp * 0.16);
        const ridge = Math.abs(h1 + h2) + h3;
        const y = baseY - ridge;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function drawSecondaryShard(ctx, cx, cy, scale, t, lineCol, glowCol) {
      const floatY = Math.sin(t * 1.2 + cx * 0.01) * 5;
      const y0 = cy + floatY;
      const poly = [
        [0, -1.0],
        [0.42, -0.58],
        [0.58, 0.12],
        [0.34, 0.82],
        [-0.08, 1.0],
        [-0.52, 0.45],
        [-0.44, -0.35]
      ];

      ctx.save();
      ctx.translate(cx, y0);

      const grad = ctx.createRadialGradient(0, 0, scale * 0.1, 0, 0, scale * 1.35);
      grad.addColorStop(0, glowCol);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(0, 0, scale * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      poly.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px * scale, py * scale);
        else ctx.lineTo(px * scale, py * scale);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(12,14,18,0.72)';
      ctx.globalAlpha = 0.9;
      ctx.fill();
      ctx.strokeStyle = lineCol;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.save();
      ctx.clip();
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 0.9;
      for (let sy = -scale; sy <= scale; sy += scale * 0.22) {
        ctx.beginPath();
        ctx.moveTo(-scale, sy + Math.sin(sy * 0.05) * 3);
        ctx.lineTo(scale, sy - Math.cos(sy * 0.05) * 3);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    }

    function drawTrestleRing(ctx, cx, cy, rx, ry, lineCol) {
      ctx.save();
      ctx.strokeStyle = lineCol;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 1;
      const piers = 22;
      for (let i = 0; i <= piers; i++) {
        const ang = (i / piers) * Math.PI;
        const x = cx + Math.cos(ang) * rx;
        const y = cy + Math.sin(ang) * ry;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + ry * 0.72);
        ctx.stroke();
      }
      for (let k = 0; k < 4; k++) {
        const f = 1 - k * 0.14;
        ctx.beginPath();
        ctx.ellipse(cx, cy + k * 4, rx * f, ry * f, 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.34 - k * 0.05;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawWireframeBuildings(ctx, x, y, scale, lineCol) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = lineCol;
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = 1;
      const boxes = [
        [0, 0, 44 * scale, 18 * scale],
        [48 * scale, 4 * scale, 28 * scale, 14 * scale],
        [-30 * scale, 6 * scale, 24 * scale, 12 * scale]
      ];
      boxes.forEach(([bx, by, bw, bh]) => {
        ctx.strokeRect(bx, by, bw, bh);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 10 * scale, by - 7 * scale);
        ctx.lineTo(bx + bw + 10 * scale, by - 7 * scale);
        ctx.lineTo(bx + bw, by);
        ctx.stroke();
      });
      ctx.restore();
    }

    const controller = attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.001;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      if (pulseProgress > 0) pulseProgress = Math.max(0, pulseProgress - 0.018);

      const lineBase = 'rgba(235, 240, 246, 0.88)';
      const lineSub = 'rgba(195, 206, 218, 0.46)';
      const accentRgba = hexToRgba(activeAccent, 0.65);

      ctx.clearRect(0, 0, w, h);

      // 1. Distant Layered Mountain Horizon
      const mx = pointer.x * -8;
      const my = pointer.y * -4;
      ctx.save();
      ctx.translate(mx, my);
      drawMountainRidge(ctx, w, h * 0.25, h * 0.085, 7.2, 13.5, 0.8, lineSub, 0.26);
      drawMountainRidge(ctx, w, h * 0.27, h * 0.065, 5.4, 11.2, 2.3, lineBase, 0.34);
      drawMountainRidge(ctx, w, h * 0.295, h * 0.042, 8.6, 17.0, 4.1, lineSub, 0.22);

      for (let i = 0; i < 6; i++) {
        const hy = h * (0.31 + i * 0.028);
        ctx.beginPath();
        ctx.moveTo(0, hy);
        for (let x = 0; x <= w; x += 36) {
          const dy = Math.sin(x * 0.008 + i) * 3.5;
          ctx.lineTo(x, hy + dy);
        }
        ctx.strokeStyle = lineSub;
        ctx.globalAlpha = 0.16 - i * 0.015;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
      ctx.restore();

      // 2. Midground Terraces, Plant Silhouettes & Background Shards
      const midX = pointer.x * -16;
      const midY = pointer.y * -8;
      ctx.save();
      ctx.translate(midX, midY);

      if (!isMobile) {
        drawTrestleRing(ctx, w * 0.26, h * 0.44, w * 0.12, h * 0.05, lineSub);
        drawTrestleRing(ctx, w * 0.69, h * 0.45, w * 0.145, h * 0.06, lineSub);
        drawWireframeBuildings(ctx, w * 0.10, h * 0.53, 0.95, lineSub);
        drawWireframeBuildings(ctx, w * 0.82, h * 0.42, 0.8, lineSub);
      }

      drawSecondaryShard(ctx, w * 0.345, h * 0.355, Math.min(w, h) * 0.055, t, lineBase, accentRgba);
      drawSecondaryShard(ctx, w * 0.665, h * 0.375, Math.min(w, h) * 0.078, t + 1.5, lineBase, accentRgba);
      ctx.restore();

      // 3. Central Monumental Terraced Open-Pit Amphitheater
      const pitX = w * 0.5 + pointer.x * -24;
      const pitY = h * 0.625 + pointer.y * -12;
      const maxRx = Math.min(w * 0.38, 540);
      const maxRy = Math.min(h * 0.165, 150);
      const benches = isMobile ? 10 : 14;

      for (let b = 0; b < benches; b++) {
        const norm = b / (benches - 1);
        const rx = maxRx * (1 - norm * 0.72);
        const ry = maxRy * (1 - norm * 0.76);
        const by = pitY + Math.pow(norm, 1.12) * (h * 0.21);
        const isHighlighted = pulseProgress > 0 && Math.abs(norm - (1 - pulseProgress)) < 0.16;

        ctx.beginPath();
        ctx.ellipse(pitX, by, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isHighlighted ? accentRgba : (b % 3 === 0 ? lineBase : lineSub);
        ctx.globalAlpha = isHighlighted ? 0.85 : (0.44 - norm * 0.20);
        ctx.lineWidth = isHighlighted ? 1.5 : (b === 0 ? 1.25 : 0.9);
        ctx.stroke();

        if (b < benches - 1) {
          const nextNorm = (b + 1) / (benches - 1);
          const nRx = maxRx * (1 - nextNorm * 0.72);
          const nRy = maxRy * (1 - nextNorm * 0.76);
          const nBy = pitY + Math.pow(nextNorm, 1.12) * (h * 0.21);
          const ticks = isMobile ? 28 : 48;
          ctx.beginPath();
          for (let k = 0; k < ticks; k++) {
            const ang = (k / ticks) * Math.PI * 2 + b * 0.04;
            const x1 = pitX + Math.cos(ang) * rx;
            const y1 = by + Math.sin(ang) * ry;
            const x2 = pitX + Math.cos(ang) * nRx;
            const y2 = nBy + Math.sin(ang) * nRy;
            ctx.moveTo(x1, y1);
            ctx.lineTo(x1 + (x2 - x1) * 0.45, y1 + (y2 - y1) * 0.55);
          }
          ctx.strokeStyle = lineSub;
          ctx.globalAlpha = 0.22 - norm * 0.10;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      // Access haulage portal ramp cutting left rim of crater
      ctx.beginPath();
      ctx.moveTo(pitX - maxRx * 1.12, pitY - maxRy * 0.15);
      ctx.lineTo(pitX - maxRx * 0.65, pitY + maxRy * 0.45);
      ctx.lineTo(pitX - maxRx * 0.28, pitY + h * 0.14);
      ctx.strokeStyle = accentRgba;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 4. Foreground Contour Hills
      const fgX = pointer.x * -36;
      const fgY = pointer.y * -18;
      ctx.save();
      ctx.translate(fgX, fgY);
      for (let c = 0; c < 6; c++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.04, h * 0.96, w * (0.28 - c * 0.036), h * (0.25 - c * 0.03), -0.18, -Math.PI * 0.6, 0.2);
        ctx.strokeStyle = c === 0 ? lineBase : lineSub;
        ctx.globalAlpha = 0.28 - c * 0.03;
        ctx.lineWidth = c === 0 ? 1.15 : 0.85;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(w * 0.96, h * 0.95, w * (0.26 - c * 0.034), h * (0.24 - c * 0.03), 0.18, Math.PI * 0.85, Math.PI * 1.65);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Fine Suspended Subsurface Dust Particles
      particles.forEach((pt) => {
        const yOff = ((pt.y - t * pt.speed) % 1 + 1) % 1;
        const px = pt.x * w + pointer.x * 22 * pt.z;
        const py = yOff * h + pointer.y * 14 * pt.z;
        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = pt.z > 0.72 ? accentRgba : lineBase;
        ctx.globalAlpha = 0.22 + pt.z * 0.30;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    });

    return {
      setSpecimen: ({ accent }) => {
        if (accent) activeAccent = accent;
        pulseProgress = 1;
        if (controller) controller.redraw();
      }
    };
  }

  /* ------------------------------------------------------------------------
     2. FACETED 3D MINERAL CRYSTAL POLYHEDRON + ORBITAL GIMBAL (MINERALS PAGE)
     ------------------------------------------------------------------------ */
  function initCrystalPolyhedron3D(canvas) {
    if (!canvas) return null;

    const shapes = {
      octahedron: {
        // Bipyramidal Octahedron with Inner Tetrahedral Nucleus & Equatorial Co-ordination Links
        verts: [
          [0, 1.38, 0], [1.08, 0, 0], [0, 0, 1.08],
          [-1.08, 0, 0], [0, 0, -1.08], [0, -1.38, 0],
          [0, 0.52, 0], [0.46, 0, 0], [0, 0, 0.46],
          [-0.46, 0, 0], [0, 0, -0.46], [0, -0.52, 0]
        ],
        edges: [
          [0, 1], [0, 2], [0, 3], [0, 4],
          [5, 1], [5, 2], [5, 3], [5, 4],
          [1, 2], [2, 3], [3, 4], [4, 1],
          [6, 7], [6, 8], [6, 9], [6, 10],
          [11, 7], [11, 8], [11, 9], [11, 10],
          [7, 8], [8, 9], [9, 10], [10, 7],
          [0, 6], [5, 11], [1, 7], [2, 8], [3, 9], [4, 10]
        ],
        faces: [
          [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
          [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
          [6, 7, 8], [6, 8, 9], [6, 9, 10], [6, 10, 7],
          [11, 8, 7], [11, 9, 8], [11, 10, 9], [11, 7, 10]
        ]
      },
      hexprism: {
        // Double-Terminated Quartz Hexagonal Prism with Axial Core Struts & Helical Nucleus
        verts: (() => {
          const v = [[0, 1.48, 0], [0, -1.48, 0]];
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            v.push([Math.cos(a) * 0.88, 0.72, Math.sin(a) * 0.88]);
          }
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            v.push([Math.cos(a) * 0.88, -0.72, Math.sin(a) * 0.88]);
          }
          // Inner rotated trigonal lattice core (indices 14..19)
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 + Math.PI / 6;
            const y = i % 2 === 0 ? 0.36 : -0.36;
            v.push([Math.cos(a) * 0.44, y, Math.sin(a) * 0.44]);
          }
          return v;
        })(),
        edges: (() => {
          const e = [[0, 1]];
          for (let i = 0; i < 6; i++) {
            const top = 2 + i;
            const topNext = 2 + ((i + 1) % 6);
            const bot = 8 + i;
            const botNext = 8 + ((i + 1) % 6);
            const core = 14 + i;
            const coreNext = 14 + ((i + 1) % 6);
            e.push([0, top], [1, bot], [top, topNext], [bot, botNext], [top, bot], [core, coreNext], [top, core], [bot, core]);
          }
          return e;
        })(),
        faces: (() => {
          const f = [];
          for (let i = 0; i < 6; i++) {
            const t1 = 2 + i;
            const t2 = 2 + ((i + 1) % 6);
            const b1 = 8 + i;
            const b2 = 8 + ((i + 1) % 6);
            f.push([0, t1, t2], [1, b2, b1], [t1, b1, b2, t2]);
          }
          return f;
        })()
      },
      cube: {
        // Complex Face-Centered Cubic (FCC) Native Gold Unit Cell + Nested Octahedral Core
        verts: [
          [-0.90,-0.90,-0.90],[0.90,-0.90,-0.90],[0.90,0.90,-0.90],[-0.90,0.90,-0.90],
          [-0.90,-0.90,0.90],[0.90,-0.90,0.90],[0.90,0.90,0.90],[-0.90,0.90,0.90],
          // 6 Face-Center Octahedral Nodes (indices 8..13)
          [0, 0, -0.90], [0, 0, 0.90], [-0.90, 0, 0], [0.90, 0, 0], [0, -0.90, 0], [0, 0.90, 0]
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7],
          // Nested Inner Octahedron connecting all 6 FCC Face Centers!
          [13, 8], [13, 9], [13, 10], [13, 11],
          [12, 8], [12, 9], [12, 10], [12, 11],
          [8, 10], [10, 9], [9, 11], [11, 8],
          // Structural Diagonals
          [0, 8], [2, 8], [4, 9], [6, 9], [0, 10], [7, 10], [1, 11], [6, 11]
        ],
        faces: [
          [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4],
          // Inner Octahedron Facets
          [13, 8, 11], [13, 11, 9], [13, 9, 10], [13, 10, 8],
          [12, 11, 8], [12, 9, 11], [12, 10, 9], [12, 8, 10]
        ]
      },
      monoclinic: {
        // Skewed Monoclinic Pegmatite Cell with Twin Diagonal Cleavage Planes & Core Axis
        verts: [
          [-0.45, 1.32, -0.52], [0.88, 1.12, -0.52], [0.62, 1.12, 0.56], [-0.72, 1.32, 0.56],
          [-0.88, -1.12, -0.56], [0.45, -1.32, -0.56], [0.72, -1.32, 0.52], [-0.62, -1.12, 0.52],
          // Twin interior cleavage nodes (indices 8..11)
          [0.08, 0.62, 0], [-0.08, -0.62, 0], [0.46, 0, 0.36], [-0.46, 0, -0.36]
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7],
          [0, 2], [4, 6],
          [8, 10], [8, 11], [9, 10], [9, 11], [8, 9], [10, 11],
          [0, 8], [2, 8], [4, 9], [6, 9]
        ],
        faces: [
          [0, 1, 2, 3], [4, 7, 6, 5], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
          [8, 10, 11], [9, 11, 10]
        ]
      }
    };

    const state = {
      shapeKey: 'octahedron',
      color: '#E8AC3F',
      rx: 0.42,
      ry: 0.65,
      vx: 0,
      vy: 0,
      autoSpin: true,
      dragging: false,
      lastX: 0,
      lastY: 0
    };

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.vx = 0;
      state.vy = 0;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.vy = dx * 0.012;
      state.vx = dy * 0.012;
      state.ry += state.vy;
      state.rx += state.vx;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    });
    canvas.addEventListener('pointerup', () => {
      state.dragging = false;
      canvas.style.cursor = 'grab';
    });

    const hexToRgb = (hex) => {
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };

    const controller = attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      ctx.clearRect(0, 0, w, h);

      if (!state.dragging && !prefersReducedMotion()) {
        if (Math.abs(state.vx) > 0.0005 || Math.abs(state.vy) > 0.0005) {
          state.ry += state.vy;
          state.rx += state.vx;
          state.vx *= 0.92;
          state.vy *= 0.92;
        } else if (state.autoSpin) {
          state.ry += 0.0075;
        }
      }

      const shape = shapes[state.shapeKey] || shapes.octahedron;
      const scale = Math.min(w, h) * 0.245;
      const cosY = Math.cos(state.ry);
      const sinY = Math.sin(state.ry);
      const cosX = Math.cos(state.rx);
      const sinX = Math.sin(state.rx);

      // Dual orbital calibration gimbal & valence harmonic rings
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.save();
      ctx.rotate(ts * 0.00028);
      ctx.strokeStyle = hexToRgba(state.color, 0.28);
      ctx.lineWidth = 1.05;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, scale * 1.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-ts * 0.00042);
      ctx.scale(1, 0.44);
      ctx.strokeStyle = hexToRgba('#9AD7EA', 0.34);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, scale * 1.34, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting valence electron node on ring
      const orbAng = ts * 0.0016;
      const ox = Math.cos(orbAng) * scale * 1.34;
      const oy = Math.sin(orbAng) * scale * 1.34;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = state.color;
      ctx.fill();
      ctx.restore();
      ctx.restore();

      // Orthogonal crystallographic Miller axes inside unit cell center
      const originX = w * 0.5;
      const originY = h * 0.5;
      const axes = [
        [1.18, 0, 0],
        [0, 1.18, 0],
        [0, 0, 1.18]
      ];
      ctx.save();
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = hexToRgba('#9AD7EA', 0.26);
      ctx.setLineDash([2, 4]);
      axes.forEach(([ax, ay, az]) => {
        const x1 = ax * cosY - az * sinY;
        const z1 = ax * sinY + az * cosY;
        const y2 = ay * cosX - z1 * sinX;
        const z2 = ay * sinX + z1 * cosX;
        const p1 = 3.3 / (3.3 + z2);
        const mx1 = (-ax) * cosY - (-az) * sinY;
        const mz1 = (-ax) * sinY + (-az) * cosY;
        const my2 = (-ay) * cosX - mz1 * sinX;
        const mz2 = (-ay) * sinX + mz1 * cosX;
        const p2 = 3.3 / (3.3 + mz2);
        ctx.beginPath();
        ctx.moveTo(originX + x1 * scale * p1, originY + y2 * scale * p1);
        ctx.lineTo(originX + mx1 * scale * p2, originY + my2 * scale * p2);
        ctx.stroke();
      });
      ctx.restore();

      const transformed = shape.verts.map(([x, y, z]) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const persp = 3.3 / (3.3 + z2);
        return {
          x3: x1,
          y3: y2,
          z3: z2,
          x: x1, y: y2, z: z2,
          sx: w * 0.5 + x1 * scale * persp,
          sy: h * 0.5 + y2 * scale * persp
        };
      });

      // Ambient crystal glow
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, scale * 1.25);
      grad.addColorStop(0, hexToRgba(state.color, 0.30));
      grad.addColorStop(0.6, hexToRgba(state.color, 0.08));
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, scale * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Depth-sorted translucent crystal faces
      const sortedFaces = shape.faces
        .map((idxs) => {
          const avgZ = idxs.reduce((acc, idx) => acc + transformed[idx].z3, 0) / idxs.length;
          const p0 = transformed[idxs[0]];
          const p1 = transformed[idxs[1]];
          const p2 = transformed[idxs[2]];
          const ux = p1.x3 - p0.x3, uy = p1.y3 - p0.y3, uz = p1.z3 - p0.z3;
          const vx = p2.x3 - p0.x3, vy = p2.y3 - p0.y3, vz = p2.z3 - p0.z3;
          const nx = uy * vz - uz * vy;
          const ny = uz * vx - ux * vz;
          const nz = ux * vy - uy * vx;
          const len = Math.hypot(nx, ny, nz) || 1;
          const lightDot = Math.max(0, (-0.45 * nx - 0.65 * ny - 0.6 * nz) / len);
          return { idxs, avgZ, lightDot };
        })
        .sort((a, b) => b.avgZ - a.avgZ);

      sortedFaces.forEach(({ idxs, lightDot }) => {
        ctx.beginPath();
        idxs.forEach((idx, i) => {
          const pt = transformed[idx];
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        });
        ctx.closePath();
        const alpha = 0.08 + lightDot * 0.22;
        ctx.fillStyle = hexToRgba(state.color, alpha);
        ctx.fill();
      });

      // Edges with depth modulation
      shape.edges.forEach(([a, b]) => {
        const pa = transformed[a];
        const pb = transformed[b];
        if (!pa || !pb) return;
        const front = (pa.z3 + pb.z3) < 0;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.strokeStyle = state.color;
        ctx.lineWidth = front ? 2.2 : 1.05;
        ctx.globalAlpha = front ? 0.96 : 0.36;
        ctx.stroke();
      });

      // Central atomic coordination nucleus glow
      const corePulse = 3.2 + Math.sin(ts * 0.004) * 1.1;
      ctx.save();
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, corePulse * 2.1, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(state.color, 0.28);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, corePulse, 0, Math.PI * 2);
      ctx.fillStyle = state.color;
      ctx.fill();
      ctx.restore();

      // Vertex lattice nodes with front-depth halos
      ctx.globalAlpha = 1;
      transformed.forEach((p) => {
        const isFront = p.z3 < 0;
        if (isFront) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 6.2, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(state.color, 0.25);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isFront ? 3.5 : 2.0, 0, Math.PI * 2);
        ctx.fillStyle = isLightMode() ? '#0B1016' : '#F3F6FA';
        ctx.fill();
      });
    });

    return {
      setMineral: ({ shapeKey, color }) => {
        if (shapeKey && shapes[shapeKey]) state.shapeKey = shapeKey;
        if (color) state.color = color;
        if (controller) controller.redraw();
      },
      nudge: (dx, dy) => {
        state.vy = dx * 0.14;
        state.vx = dy * 0.14;
        if (controller) controller.redraw();
      },
      toggleSpin: () => {
        state.autoSpin = !state.autoSpin;
        return state.autoSpin;
      }
    };
  }

  /* ------------------------------------------------------------------------
     3. EXPLORATION TOPOGRAPHIC CONTOUR & LIDAR SCANNER CANVAS
     ------------------------------------------------------------------------ */
  function initTopoLidarCanvas(canvas) {
    if (!canvas) return null;
    const echoes = [
      { ang: 0.9, ring: 4 },
      { ang: 2.3, ring: 7 },
      { ang: 4.1, ring: 6 },
      { ang: 5.4, ring: 9 }
    ];

    return attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.001;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const rings = 12;
      const cx = w * 0.64;
      const cy = h * 0.5;
      const scanX = ((t * 150) % (w + 180)) - 90;

      for (let i = 1; i <= rings; i++) {
        const baseR = i * Math.min(w, h) * 0.052;
        ctx.beginPath();
        const steps = 72;
        for (let s = 0; s <= steps; s++) {
          const ang = (s / steps) * Math.PI * 2;
          const warp =
            Math.sin(ang * 3 + i * 0.6 + t * 0.4) * 14 +
            Math.cos(ang * 5 - i * 0.4) * 8;
          const rx = (baseR * 1.48) + warp;
          const ry = (baseR * 0.86) + warp * 0.7;
          const x = cx + Math.cos(ang) * rx;
          const y = cy + Math.sin(ang) * ry;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = i % 3 === 0 ? pal.veinGold : pal.grid;
        ctx.lineWidth = i % 3 === 0 ? 1.45 : 0.9;
        ctx.stroke();
      }

      // Beacon anomaly echoes triggered by LiDAR sweep
      echoes.forEach((ec) => {
        const baseR = ec.ring * Math.min(w, h) * 0.052;
        const warp = Math.sin(ec.ang * 3 + ec.ring * 0.6 + t * 0.4) * 14 + Math.cos(ec.ang * 5 - ec.ring * 0.4) * 8;
        const ex = cx + Math.cos(ec.ang) * (baseR * 1.48 + warp);
        const ey = cy + Math.sin(ec.ang) * (baseR * 0.86 + warp * 0.7);
        const proximity = Math.max(0, 1 - Math.abs(ex - scanX) / 140);
        if (proximity > 0.05) {
          ctx.beginPath();
          ctx.arc(ex, ey, 4 + proximity * 14, 0, Math.PI * 2);
          ctx.strokeStyle = pal.veinGold;
          ctx.globalAlpha = proximity * 0.7;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = pal.quartz;
          ctx.globalAlpha = proximity;
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;

      // Sweeping LiDAR beam
      const beam = ctx.createLinearGradient(scanX - 54, 0, scanX + 4, 0);
      beam.addColorStop(0, 'transparent');
      beam.addColorStop(0.86, pal.quartz);
      beam.addColorStop(1, pal.veinGold);
      ctx.fillStyle = beam;
      ctx.globalAlpha = 0.26;
      ctx.fillRect(scanX - 54, 0, 58, h);
      ctx.globalAlpha = 1;
    });
  }

  /* ------------------------------------------------------------------------
     4. 404 SUBTERRANEAN VOID CHASM + CURSOR FLASHLIGHT CANVAS
     ------------------------------------------------------------------------ */
  function initVoidChasmCanvas(canvas) {
    if (!canvas) return null;
    const pointer = { x: 0.5, y: 0.45 };
    global.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX / global.innerWidth;
      pointer.y = e.clientY / global.innerHeight;
    }, { passive: true });

    const shards = Array.from({ length: 56 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 16 + 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.016,
      vy: Math.random() * 0.00045 + 0.0001
    }));

    return attachVisibleLoop(canvas, (ctx, w, h) => {
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const lx = pointer.x * w;
      const ly = pointer.y * h;
      const glow = ctx.createRadialGradient(lx, ly, 12, lx, ly, Math.min(w, h) * 0.45);
      glow.addColorStop(0, 'rgba(232, 172, 63, 0.22)');
      glow.addColorStop(0.5, 'rgba(154, 215, 234, 0.08)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      shards.forEach((s) => {
        s.rot += s.vr;
        s.y = (s.y - s.vy + 1) % 1;
        const px = s.x * w;
        const py = s.y * h;
        const dist = Math.hypot(px - lx, py - ly);
        const lit = Math.max(0.12, 1 - dist / (Math.min(w, h) * 0.48));

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.rot);
        ctx.beginPath();
        ctx.moveTo(0, -s.r);
        ctx.lineTo(s.r * 0.72, 0);
        ctx.lineTo(0, s.r);
        ctx.lineTo(-s.r * 0.72, 0);
        ctx.closePath();
        if (lit > 0.5) {
          ctx.fillStyle = 'rgba(232, 172, 63, 0.08)';
          ctx.fill();
        }
        ctx.fillStyle = lit > 0.45 ? pal.shardFace : 'transparent';
        ctx.fill();
        ctx.strokeStyle = lit > 0.45 ? pal.veinGold : pal.grid;
        ctx.globalAlpha = lit;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
      });
      ctx.globalAlpha = 1;
    });
  }

  /* ------------------------------------------------------------------------
     5. MAINTENANCE BOREHOLE LASER & SEISMIC WAVEFORM CANVAS
     ------------------------------------------------------------------------ */
  function initBoreholeLaserCanvas(canvas) {
    if (!canvas) return null;
    return attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.0022;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      // Vertical laser borehole shaft & glowing core
      const cx = w * 0.5;
      const beam = ctx.createLinearGradient(cx - 72, 0, cx + 72, 0);
      beam.addColorStop(0, 'transparent');
      beam.addColorStop(0.5, pal.veinGold);
      beam.addColorStop(1, 'transparent');
      ctx.fillStyle = beam;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(cx - 72, 0, 144, h);

      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = pal.veinGold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.stroke();

      // Harmonic seismic waveforms
      ctx.globalAlpha = 0.8;
      for (let line = 0; line < 3; line++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const amp = (20 + line * 12) * Math.exp(-Math.pow((x - cx) / (w * 0.34), 2));
          const y = h * 0.54 + Math.sin(x * 0.025 + t * (1.3 + line * 0.4) + line) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = line === 0 ? pal.veinGold : line === 1 ? pal.veinCopper : pal.quartz;
        ctx.lineWidth = 1.65;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  /* ------------------------------------------------------------------------
     6. LIVE TELEMETRY SEISMIC OSCILLOSCOPE SPARKLINE
     ------------------------------------------------------------------------ */
  function initSeismicScope(canvas) {
    if (!canvas) return null;
    return attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.003;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      // Centerline grid
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();

      // Secondary quartz micro-wave
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = h * 0.5 + Math.sin(x * 0.06 - t * 1.4) * (h * 0.14);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.quartz;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Primary gold P-wave pulse
      ctx.beginPath();
      const pulsePos = ((t * 0.25) % 1) * w;
      for (let x = 0; x <= w; x += 3) {
        const env = Math.exp(-Math.pow((x - pulsePos) / 28, 2));
        const y = h * 0.5 + Math.sin(x * 0.14 + t * 2.2) * (h * 0.36 * env + h * 0.06);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pal.veinGold;
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }

  /* ------------------------------------------------------------------------
     7. SUBPAGE AMBIENT MINERAL DUST & TOPOGRAPHIC DRIFT CANVAS
     ------------------------------------------------------------------------ */
  function initAmbientStrataCanvas(canvas) {
    if (!canvas) return null;
    const isMobile = global.innerWidth < 768;
    const motes = Array.from({ length: isMobile ? 22 : 46 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 2.1 + 0.7,
      speed: Math.random() * 0.04 + 0.015,
      drift: (Math.random() - 0.5) * 0.02,
      kind: i % 3 === 0 ? 'quartz' : i % 2 === 0 ? 'gold' : 'copper'
    }));

    return attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.001;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      // Subtle rising diagonal stratum lines
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 0.75;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        const baseY = h * (0.28 + i * 0.18);
        for (let x = 0; x <= w; x += 28) {
          const y = baseY + Math.sin(x * 0.0045 + t * 0.35 + i) * 22;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = 0.35;
        ctx.stroke();
      }

      // Floating luminous mineral particles
      motes.forEach((m) => {
        const py = (((m.y - t * m.speed) % 1) + 1) % 1;
        const px = (((m.x + Math.sin(t * 0.5 + m.y * 8) * 0.012) % 1) + 1) % 1;
        ctx.beginPath();
        ctx.arc(px * w, py * h, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.kind === 'quartz' ? pal.quartz : m.kind === 'copper' ? pal.veinCopper : pal.particle;
        ctx.globalAlpha = 0.55;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    });
  }

  /* ------------------------------------------------------------------------
     8. HOME STRATA INTERACTIVE SEISMIC P-WAVE & BOREHOLE ACOUSTIC CANVAS
     ------------------------------------------------------------------------ */
  function initStrataSeismicCanvas(canvas) {
    if (!canvas) return null;
    const state = {
      color: '#E5A93C',
      velocity: 6420,
      targetYNorm: 0.62,
      pulse: 0
    };

    const controller = attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.0018;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      // Subtle horizon strata elevation contours
      for (let i = 0; i < 4; i++) {
        const baseY = h * (0.22 + i * 0.19);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 18) {
          const y = baseY + Math.sin(x * 0.012 + t * 0.45 + i * 1.1) * 7;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i === 2 ? hexToRgba(state.color, 0.52) : pal.grid;
        ctx.lineWidth = i === 2 ? 1.4 : 0.9;
        ctx.stroke();
      }

      // Active P-Wave acoustic harmonic oscillating at horizon velocity
      const freqScale = Math.max(0.02, state.velocity / 110000);
      const speed = 1.6 + state.velocity / 2400;
      const waveY = h * state.targetYNorm;
      const sweepX = ((t * 95) % (w + 120)) - 60;

      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const dist = Math.abs(x - sweepX);
        const burst = Math.exp(-Math.pow(dist / 52, 2)) * 24 + 5;
        const y = waveY + Math.sin(x * freqScale + t * speed) * burst;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = state.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.92;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Vertical Borehole target shaft + acoustic pinging node
      const bx = w * 0.82;
      ctx.strokeStyle = hexToRgba(state.color, 0.5);
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx, h);
      ctx.stroke();
      ctx.setLineDash([]);

      state.pulse = (state.pulse + 0.025) % 1;
      const ringR = 6 + state.pulse * 24;
      ctx.beginPath();
      ctx.arc(bx, waveY, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(state.color, (1 - state.pulse) * 0.72);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bx, waveY, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = state.color;
      ctx.fill();
    });

    return {
      setLayer: ({ color, velocity, layerIndex }) => {
        if (color) state.color = color;
        if (velocity) state.velocity = velocity;
        if (typeof layerIndex === 'number') {
          state.targetYNorm = 0.22 + (layerIndex / 4) * 0.56;
        }
        state.pulse = 0;
        if (controller) controller.redraw();
      }
    };
  }

  /* ------------------------------------------------------------------------
     9. PAGE TRANSITION PICKAXE IMPACT SPARKS & CRYSTAL DUST PHYSICS CANVAS
     ------------------------------------------------------------------------ */
  function initLoaderSparksCanvas(canvas) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = 1;
    let height = 1;
    let dpr = Math.min(global.devicePixelRatio || 1, 2);
    let active = false;
    let rafId = null;
    let frameTick = 0;
    const sparks = [];
    const motes = Array.from({ length: 24 }, () => ({
      x: 0.52 + Math.random() * 0.44,
      y: 0.16 + Math.random() * 0.68,
      r: Math.random() * 1.8 + 0.6,
      phase: Math.random() * Math.PI * 2,
      kind: Math.random() > 0.4 ? 'gold' : 'quartz'
    }));
    const rings = [];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 180);
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBurst(count = 26) {
      resize();
      const ox = width * 0.705;
      const oy = height * 0.585;
      rings.push({ x: ox, y: oy, r: 4, alpha: 0.95 });
      for (let i = 0; i < count; i++) {
        const ang = (Math.random() * Math.PI * 1.55) - Math.PI * 0.95;
        const speed = 2.6 + Math.random() * 7.2;
        sparks.push({
          x: ox,
          y: oy,
          px: ox,
          py: oy,
          vx: Math.cos(ang) * speed - Math.random() * 1.5,
          vy: Math.sin(ang) * speed - Math.random() * 1.8,
          life: 1,
          decay: 0.022 + Math.random() * 0.025,
          size: 1.2 + Math.random() * 2.0,
          hot: Math.random() > 0.35
        });
      }
    }

    function renderFrame(ts) {
      if (!active) {
        rafId = null;
        return;
      }
      frameTick++;
      if (frameTick % 7 === 0 && sparks.length < 48) {
        spawnBurst(8);
      }

      ctx.clearRect(0, 0, width, height);
      const t = ts * 0.002;
      const ox = width * 0.705;
      const oy = height * 0.585;

      // Ambient crystal shimmer motes along rock vein
      motes.forEach((m) => {
        const glow = 0.25 + 0.55 * Math.pow(Math.max(0, Math.sin(t * 2.2 + m.phase)), 2);
        ctx.beginPath();
        ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.kind === 'gold'
          ? `rgba(255, 212, 112, ${glow})`
          : `rgba(154, 215, 234, ${glow})`;
        ctx.fill();
      });

      // Expanding seismic strike shockwaves
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += 2.6;
        rg.alpha *= 0.91;
        if (rg.alpha < 0.04) {
          rings.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 212, 112, ${rg.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Gravity-arc hot metal & ore sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vx *= 0.97;
        s.vy += 0.24;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = s.hot
          ? `rgba(255, 244, 200, ${s.life})`
          : `rgba(232, 172, 63, ${s.life})`;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Core hot spark point flare
      const flareGrad = ctx.createRadialGradient(ox, oy, 1, ox, oy, 26);
      flareGrad.addColorStop(0, 'rgba(255, 250, 224, 0.88)');
      flareGrad.addColorStop(0.45, 'rgba(232, 172, 63, 0.42)');
      flareGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(ox, oy, 26, 0, Math.PI * 2);
      ctx.fill();

      if (!prefersReducedMotion()) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    return {
      burst: (count) => spawnBurst(count),
      setActive: (nextState) => {
        active = Boolean(nextState);
        if (active) {
          resize();
          if (!rafId && !prefersReducedMotion()) {
            rafId = requestAnimationFrame(renderFrame);
          }
        } else {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          sparks.length = 0;
          rings.length = 0;
        }
      }
    };
  }

  /* ------------------------------------------------------------------------
     10. ABOUT HERO INTERACTIVE 3D GEODESIC CRUST & CONTINENTAL HUB GLOBE
     ------------------------------------------------------------------------ */
  function initCrustGlobe3D(canvas) {
    if (!canvas) return null;
    const hubs = {
      zurich: { lat: 0.82, lon: 0.15, accent: '#E8AC3F', label: '47.37°N 8.54°E' },
      perth: { lat: -0.55, lon: 2.02, accent: '#CF7248', label: '31.95°S 115.86°E' },
      santiago: { lat: -0.58, lon: -1.23, accent: '#9AD7EA', label: '33.45°S 70.66°W' },
      sudbury: { lat: 0.81, lon: -1.41, accent: '#7CD4B2', label: '46.49°N 81.00°W' }
    };

    const state = {
      rotY: 0.4,
      targetRotY: 0.4,
      rotX: 0.32,
      vx: 0,
      dragging: false,
      lastX: 0,
      accent: '#E8AC3F',
      lat: 0.82,
      lon: 0.15
    };

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      state.vx = dx * 0.014;
      state.rotY += state.vx;
      state.lastX = e.clientX;
    });
    canvas.addEventListener('pointerup', () => {
      state.dragging = false;
      canvas.style.cursor = 'grab';
    });

    const controller = attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.0014;
      ctx.clearRect(0, 0, w, h);

      if (!state.dragging && !prefersReducedMotion()) {
        if (Math.abs(state.vx) > 0.0008) {
          state.rotY += state.vx;
          state.vx *= 0.92;
        } else {
          state.rotY += 0.0065;
        }
      }

      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * 0.37;

      // Inner tectonic atmosphere halo
      const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.38);
      glow.addColorStop(0, hexToRgba(state.accent, 0.24));
      glow.addColorStop(0.65, 'rgba(154, 215, 234, 0.06)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.38, 0, Math.PI * 2);
      ctx.fill();

      const cosX = Math.cos(state.rotX);
      const sinX = Math.sin(state.rotX);
      const project = (lat, lon) => {
        const phi = lon + state.rotY;
        const x = Math.cos(lat) * Math.sin(phi);
        const y0 = Math.sin(lat);
        const z0 = Math.cos(lat) * Math.cos(phi);
        const y = y0 * cosX - z0 * sinX;
        const z = y0 * sinX + z0 * cosX;
        return { sx: cx + x * r, sy: cy - y * r, z };
      };

      // Longitude & Latitude crust lines
      ctx.lineWidth = 0.85;
      for (let i = 0; i < 6; i++) {
        const lon = (i * Math.PI) / 3;
        ctx.beginPath();
        for (let s = 0; s <= 32; s++) {
          const lat = -Math.PI * 0.5 + (s / 32) * Math.PI;
          const p = project(lat, lon);
          if (s === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = 'rgba(154, 215, 234, 0.24)';
        ctx.stroke();
      }
      [-0.55, 0, 0.55].forEach((lat, idx) => {
        ctx.beginPath();
        for (let s = 0; s <= 36; s++) {
          const lon = (s / 36) * Math.PI * 2;
          const p = project(lat, lon);
          if (s === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = idx === 1 ? hexToRgba(state.accent, 0.55) : 'rgba(255, 255, 255, 0.16)';
        ctx.stroke();
      });

      // Sphere outer bezel ring
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(state.accent, 0.65);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Active Continental Hub Pulse Beacon
      const hp = project(state.lat, state.lon);
      if (hp.z > -0.25) {
        const ringPulse = (t * 0.85) % 1;
        ctx.beginPath();
        ctx.arc(hp.sx, hp.sy, 4 + ringPulse * 14, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(state.accent, (1 - ringPulse) * 0.85);
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hp.sx, hp.sy, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = state.accent;
        ctx.fill();
      }
    });

    return {
      setHub: (key) => {
        const cfg = hubs[key] || hubs.zurich;
        state.accent = cfg.accent;
        state.lat = cfg.lat;
        state.lon = cfg.lon;
        if (controller) controller.redraw();
      }
    };
  }

  /* ------------------------------------------------------------------------
     11. MINERALS HERO 3D TRANSPARENT CRYSTAL SPHERE WITH 6 ORBITING STONES
     ------------------------------------------------------------------------ */
  function initMineralOrbitSphere3D(canvas, options = {}) {
    if (!canvas) return null;

    const STONES = [
      {
        src: 'assets/images/yellow.png',
        name: 'Auric Heliodor Quartz',
        formula: 'Au // HYDROTHERMAL MATRIX',
        accent: '#FFD470',
        tiltX: 0.28,
        tiltZ: -0.32,
        speed: 0.56,
        phase: 0.2
      },
      {
        src: 'assets/images/purple.png',
        name: 'Royal Fluorite Amethyst',
        formula: 'CaF₂ · SiO₂ // CRYSTAL GEODE',
        accent: '#C084FC',
        tiltX: 0.28,
        tiltZ: -0.32,
        speed: 0.56,
        phase: 0.2 + Math.PI
      },
      {
        src: 'assets/images/red.png',
        name: 'Crystalline Cuprite Vein',
        formula: 'Cu₂O // OXIDE RUBY ORE',
        accent: '#F87171',
        tiltX: 1.04,
        tiltZ: 0.58,
        speed: 0.48,
        phase: 1.15
      },
      {
        src: 'assets/images/green.png',
        name: 'Emerald Beryl Pegmatite',
        formula: 'Be₃Al₂(SiO₃)₆ // HEXAGONAL',
        accent: '#4ADE80',
        tiltX: 1.04,
        tiltZ: 0.58,
        speed: 0.48,
        phase: 1.15 + Math.PI
      },
      {
        src: 'assets/images/orange.png',
        name: 'Spessartite Amber Garnet',
        formula: 'Mn₃Al₂(SiO₄)₃ // MAGMATIC',
        accent: '#FB923C',
        tiltX: -0.94,
        tiltZ: 0.72,
        speed: 0.52,
        phase: 2.3
      },
      {
        src: 'assets/images/blue.png',
        name: 'Deep Cobalt Azurite',
        formula: 'Cu₃(CO₃)₂(OH)₂ // MONOCLINIC',
        accent: '#60A5FA',
        tiltX: -0.94,
        tiltZ: 0.72,
        speed: 0.52,
        phase: 2.3 + Math.PI
      }
    ];

    const loadedImgs = STONES.map((st) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = st.src;
      return img;
    });

    const state = {
      rotY: 0.35,
      rotX: 0.26,
      vx: 0,
      vy: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      hoverX: -9999,
      hoverY: -9999,
      focusedIdx: 0,
      manualUntil: 0,
      lastReportedIdx: -1
    };

    const orbitPlanes = [
      { tiltX: 0.28, tiltZ: -0.32, accent: '#E8AC3F' },
      { tiltX: 1.04, tiltZ: 0.58, accent: '#9AD7EA' },
      { tiltX: -0.94, tiltZ: 0.72, accent: '#CF7248' }
    ];

    function rotateVec(x, y, z, rx, ry) {
      // Yaw around Y
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      // Pitch around X
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      return { x: x1, y: y2, z: z2 };
    }

    function orbitPoint(tiltX, tiltZ, angle) {
      const lx = Math.cos(angle);
      const lz = Math.sin(angle);
      // Tilt around X then Z
      const y1 = -lz * Math.sin(tiltX);
      const z1 = lz * Math.cos(tiltX);
      const x2 = lx * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
      const y2 = lx * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
      return rotateVec(x2, y2, z1, state.rotX, state.rotY);
    }

    let cachedHits = [];

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      state.hoverX = e.clientX - rect.left;
      state.hoverY = e.clientY - rect.top;
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.vx = dx * 0.011;
      state.vy = dy * 0.008;
      state.rotY += state.vx;
      state.rotX = Math.max(-0.9, Math.min(0.9, state.rotX + state.vy));
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    });

    canvas.addEventListener('pointerup', (e) => {
      state.dragging = false;
      canvas.style.cursor = 'grab';
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      for (const hit of cachedHits) {
        if (Math.hypot(px - hit.sx, py - hit.sy) <= hit.r + 12) {
          state.focusedIdx = hit.idx;
          state.manualUntil = performance.now() + 6500;
          if (typeof options.onFocusChange === 'function') {
            options.onFocusChange(STONES[hit.idx], hit.idx);
          }
          break;
        }
      }
    });

    canvas.addEventListener('pointerleave', () => {
      state.hoverX = -9999;
      state.hoverY = -9999;
      state.dragging = false;
      canvas.style.cursor = 'grab';
    });

    function drawSphereGrid(ctx, cx, cy, R, frontPass) {
      ctx.lineWidth = frontPass ? 1.05 : 0.75;
      // Longitude rings
      for (let i = 0; i < 6; i++) {
        const lon = (i * Math.PI) / 6;
        let drawing = false;
        ctx.beginPath();
        for (let s = 0; s <= 48; s++) {
          const lat = (s / 48) * Math.PI * 2;
          const vx = Math.cos(lat) * Math.sin(lon);
          const vy = Math.sin(lat);
          const vz = Math.cos(lat) * Math.cos(lon);
          const p = rotateVec(vx, vy, vz, state.rotX, state.rotY);
          const isFront = p.z >= 0;
          if (isFront === frontPass) {
            const sx = cx + p.x * R;
            const sy = cy - p.y * R;
            if (!drawing) { ctx.moveTo(sx, sy); drawing = true; }
            else ctx.lineTo(sx, sy);
          } else {
            drawing = false;
          }
        }
        ctx.strokeStyle = frontPass ? 'rgba(154, 215, 234, 0.24)' : 'rgba(154, 215, 234, 0.08)';
        ctx.stroke();
      }

      // Latitude parallels
      [-0.56, 0, 0.56].forEach((lat, idx) => {
        const cr = Math.cos(lat);
        const py = Math.sin(lat);
        let drawing = false;
        ctx.beginPath();
        for (let s = 0; s <= 56; s++) {
          const lon = (s / 56) * Math.PI * 2;
          const p = rotateVec(cr * Math.sin(lon), py, cr * Math.cos(lon), state.rotX, state.rotY);
          if ((p.z >= 0) === frontPass) {
            const sx = cx + p.x * R;
            const sy = cy - p.y * R;
            if (!drawing) { ctx.moveTo(sx, sy); drawing = true; }
            else ctx.lineTo(sx, sy);
          } else {
            drawing = false;
          }
        }
        if (idx === 1) {
          ctx.strokeStyle = frontPass ? 'rgba(232, 172, 63, 0.36)' : 'rgba(232, 172, 63, 0.11)';
        } else {
          ctx.strokeStyle = frontPass ? 'rgba(255, 255, 255, 0.17)' : 'rgba(255, 255, 255, 0.06)';
        }
        ctx.stroke();
      });
    }

    function drawOrbitRings(ctx, cx, cy, orbitR, frontPass) {
      orbitPlanes.forEach((pl) => {
        let drawing = false;
        ctx.beginPath();
        ctx.setLineDash(frontPass ? [6, 5] : [3, 6]);
        for (let s = 0; s <= 72; s++) {
          const a = (s / 72) * Math.PI * 2;
          const p = orbitPoint(pl.tiltX, pl.tiltZ, a);
          if ((p.z >= 0) === frontPass) {
            const persp = 1 + p.z * 0.12;
            const sx = cx + p.x * orbitR * persp;
            const sy = cy - p.y * orbitR * persp;
            if (!drawing) { ctx.moveTo(sx, sy); drawing = true; }
            else ctx.lineTo(sx, sy);
          } else {
            drawing = false;
          }
        }
        ctx.lineWidth = frontPass ? 1.15 : 0.75;
        ctx.strokeStyle = hexToRgba(pl.accent, frontPass ? 0.42 : 0.14);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    }

    const controller = attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.001;
      ctx.clearRect(0, 0, w, h);

      if (!state.dragging && !prefersReducedMotion()) {
        if (Math.abs(state.vx) > 0.0006 || Math.abs(state.vy) > 0.0006) {
          state.rotY += state.vx;
          state.rotX = Math.max(-0.9, Math.min(0.9, state.rotX + state.vy));
          state.vx *= 0.92;
          state.vy *= 0.92;
        } else {
          state.rotY += 0.0038;
        }
      }

      const minDim = Math.min(w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = minDim * 0.285;
      const orbitR = R * 1.34;
      const stoneBaseSize = minDim * 0.122; // Compact, jewel-scaled stone size

      const activeStone = STONES[state.focusedIdx] || STONES[0];

      // 1. Subtle Ambient Sphere Glow Backdrop
      const outerHalo = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, orbitR * 1.15);
      outerHalo.addColorStop(0, hexToRgba(activeStone.accent, 0.14));
      outerHalo.addColorStop(0.55, 'rgba(154, 215, 234, 0.05)');
      outerHalo.addColorStop(1, 'transparent');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Compute 3D projected positions for all 6 stones
      const motionMul = prefersReducedMotion() ? 0 : 1;
      const projected = STONES.map((st, idx) => {
        const ang = st.phase + t * st.speed * motionMul;
        const v = orbitPoint(st.tiltX, st.tiltZ, ang);
        const persp = 1 + v.z * 0.14;
        const sx = cx + v.x * orbitR * persp;
        const sy = cy - v.y * orbitR * persp;
        const scale = 0.76 + (v.z + 1) * 0.22; // 0.76 behind -> 1.20 foreground
        const size = stoneBaseSize * scale;
        return { st, idx, sx, sy, z: v.z, size, img: loadedImgs[idx], rot: t * (idx % 2 === 0 ? 0.35 : -0.3) * motionMul };
      });

      // Track closest foreground stone if user isn't pinning manually
      if (ts > state.manualUntil) {
        let frontBest = 0;
        let maxZ = -2;
        projected.forEach((p) => {
          if (p.z > maxZ) { maxZ = p.z; frontBest = p.idx; }
        });
        state.focusedIdx = frontBest;
      }

      if (state.focusedIdx !== state.lastReportedIdx) {
        state.lastReportedIdx = state.focusedIdx;
        if (typeof options.onFocusChange === 'function') {
          options.onFocusChange(STONES[state.focusedIdx], state.focusedIdx);
        }
      }

      // 2. Back hemisphere grid & back orbital paths
      drawOrbitRings(ctx, cx, cy, orbitR, false);
      drawSphereGrid(ctx, cx, cy, R, false);

      const drawStone = (item, frontPass) => {
        const isFocused = item.idx === state.focusedIdx;
        const isHovered = Math.hypot(state.hoverX - item.sx, state.hoverY - item.sy) <= item.size * 0.65;
        const depthAlpha = frontPass ? 0.98 : Math.max(0.48, 0.74 + item.z * 0.24);

        ctx.save();
        ctx.globalAlpha = depthAlpha;

        // Soft laser tether from nucleus to focused or front stones
        if (isFocused || isHovered) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(item.sx, item.sy);
          ctx.strokeStyle = hexToRgba(item.st.accent, frontPass ? 0.42 : 0.18);
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        // Glow aura behind stone
        const glowR = item.size * (isFocused || isHovered ? 0.95 : 0.72);
        const stGlow = ctx.createRadialGradient(item.sx, item.sy, 1, item.sx, item.sy, glowR);
        stGlow.addColorStop(0, hexToRgba(item.st.accent, frontPass ? 0.44 : 0.2));
        stGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = stGlow;
        ctx.beginPath();
        ctx.arc(item.sx, item.sy, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Focus target reticle around active stone
        if (isFocused || isHovered) {
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, item.size * 0.64, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(item.st.accent, 0.72);
          ctx.lineWidth = 1.15;
          ctx.stroke();
        }

        // Crisp Stone Sprite
        if (item.img && item.img.complete && item.img.naturalWidth > 0) {
          ctx.translate(item.sx, item.sy);
          ctx.rotate(Math.sin(item.rot) * 0.14);
          ctx.drawImage(item.img, -item.size * 0.5, -item.size * 0.5, item.size, item.size);
        } else {
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, item.size * 0.34, 0, Math.PI * 2);
          ctx.fillStyle = item.st.accent;
          ctx.fill();
        }
        ctx.restore();
      };

      // 3. Draw Back Stones (z < 0, behind transparent sphere)
      const backStones = projected.filter((p) => p.z < 0).sort((a, b) => a.z - b.z);
      backStones.forEach((item) => drawStone(item, false));

      // 4. Transparent 3D Glass Sphere Surface (back stones shine cleanly through!)
      ctx.save();
      const glassGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.3, R * 0.08, cx, cy, R);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      glassGrad.addColorStop(0.55, 'rgba(154, 215, 234, 0.03)');
      glassGrad.addColorStop(0.86, 'rgba(154, 215, 234, 0.11)');
      glassGrad.addColorStop(1, 'rgba(232, 172, 63, 0.24)');
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Subtle crystalline diamond core inside sphere center
      const corePulse = 1 + Math.sin(t * 2.2) * 0.1;
      const coreR = R * 0.14 * corePulse;
      ctx.beginPath();
      ctx.moveTo(cx, cy - coreR);
      ctx.lineTo(cx + coreR * 0.72, cy);
      ctx.lineTo(cx, cy + coreR);
      ctx.lineTo(cx - coreR * 0.72, cy);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(activeStone.accent, 0.25);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(activeStone.accent, 0.85);
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Upper-left glass specular crescent
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.88, Math.PI * 1.12, Math.PI * 1.44);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Outer glass rim
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(154, 215, 234, 0.56)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // 5. Front hemisphere sphere wireframe & front orbital tracks
      drawSphereGrid(ctx, cx, cy, R, true);
      drawOrbitRings(ctx, cx, cy, orbitR, true);

      // 6. Draw Front Stones (z >= 0, passing across the foreground of the sphere)
      const frontStones = projected.filter((p) => p.z >= 0).sort((a, b) => a.z - b.z);
      frontStones.forEach((item) => drawStone(item, true));

      cachedHits = [...frontStones, ...backStones].map((p) => ({
        idx: p.idx,
        sx: p.sx,
        sy: p.sy,
        r: p.size * 0.52
      }));
    });

    return {
      stones: STONES,
      focusStone: (idx) => {
        if (idx >= 0 && idx < STONES.length) {
          state.focusedIdx = idx;
          state.manualUntil = performance.now() + 7000;
          state.rotY += 0.45;
          if (typeof options.onFocusChange === 'function') {
            options.onFocusChange(STONES[idx], idx);
          }
          if (controller) controller.redraw();
        }
      }
    };
  }

  global.TerraMine3D = {
    initSubterraneanHero3D,
    initCrystalPolyhedron3D,
    initTopoLidarCanvas,
    initVoidChasmCanvas,
    initBoreholeLaserCanvas,
    initSeismicScope,
    initAmbientStrataCanvas,
    initStrataSeismicCanvas,
    initLoaderSparksCanvas,
    initCrustGlobe3D,
    initMineralOrbitSphere3D
  };
})(window);
