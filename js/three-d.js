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
        verts: [
          [0, 1.38, 0], [1.08, 0, 0], [0, 0, 1.08],
          [-1.08, 0, 0], [0, 0, -1.08], [0, -1.38, 0]
        ],
        edges: [
          [0, 1], [0, 2], [0, 3], [0, 4],
          [5, 1], [5, 2], [5, 3], [5, 4],
          [1, 2], [2, 3], [3, 4], [4, 1]
        ],
        faces: [
          [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
          [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
        ]
      },
      hexprism: {
        verts: (() => {
          const v = [[0, 1.52, 0], [0, -1.52, 0]];
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            v.push([Math.cos(a) * 0.86, 0.74, Math.sin(a) * 0.86]);
          }
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            v.push([Math.cos(a) * 0.86, -0.74, Math.sin(a) * 0.86]);
          }
          return v;
        })(),
        edges: (() => {
          const e = [];
          for (let i = 0; i < 6; i++) {
            const top = 2 + i;
            const topNext = 2 + ((i + 1) % 6);
            const bot = 8 + i;
            const botNext = 8 + ((i + 1) % 6);
            e.push([0, top], [1, bot], [top, topNext], [bot, botNext], [top, bot]);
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
        verts: [
          [-0.86,-0.86,-0.86],[0.86,-0.86,-0.86],[0.86,0.86,-0.86],[-0.86,0.86,-0.86],
          [-0.86,-0.86,0.86],[0.86,-0.86,0.86],[0.86,0.86,0.86],[-0.86,0.86,0.86]
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7]
        ],
        faces: [
          [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]
        ]
      },
      monoclinic: {
        verts: [
          [-0.45, 1.32, -0.52], [0.88, 1.12, -0.52], [0.62, 1.12, 0.56], [-0.72, 1.32, 0.56],
          [-0.88, -1.12, -0.56], [0.45, -1.32, -0.56], [0.72, -1.32, 0.52], [-0.62, -1.12, 0.52]
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7],
          [0, 2], [4, 6]
        ],
        faces: [
          [0, 1, 2, 3], [4, 7, 6, 5], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]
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

      // Orbital calibration gimbal rings
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(ts * 0.00025);
      ctx.strokeStyle = hexToRgba(state.color, 0.24);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, scale * 1.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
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

      // Vertex lattice nodes
      ctx.globalAlpha = 1;
      transformed.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.z3 < 0 ? 3.8 : 2.1, 0, Math.PI * 2);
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
    initCrustGlobe3D
  };
})(window);
