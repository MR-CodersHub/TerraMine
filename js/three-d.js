/* ==========================================================================
   TERRAMINE — PURE VANILLA ES6 3D GEOLOGICAL RENDERING ENGINE
   Renders perspective-projected 3D basalt strata meshes, mineral crystal
   polyhedra, LiDAR contour sweepers, 404 chasm beams, and laser boreholes.
   ========================================================================== */

(function (global) {
  'use strict';

  const prefersReducedMotion = () =>
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isLightMode = () => document.documentElement.getAttribute('data-theme') === 'light';

  function getPalette() {
    if (isLightMode()) {
      return {
        grid: 'rgba(29, 104, 128, 0.22)',
        veinGold: 'rgba(179, 116, 14, 0.85)',
        veinCopper: 'rgba(168, 79, 40, 0.72)',
        quartz: 'rgba(29, 104, 128, 0.65)',
        particle: 'rgba(179, 116, 14, 0.7)',
        bgFade: 'rgba(236, 239, 242, 0.16)'
      };
    }
    return {
      grid: 'rgba(183, 221, 233, 0.14)',
      veinGold: 'rgba(229, 169, 60, 0.92)',
      veinCopper: 'rgba(200, 109, 68, 0.78)',
      quartz: 'rgba(183, 221, 233, 0.62)',
      particle: 'rgba(255, 209, 102, 0.75)',
      bgFade: 'rgba(7, 8, 11, 0.18)'
    };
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
        if (visible && !rafId) loop(performance.now());
      }, { threshold: 0.05 });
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
      }
    }

    // Draw initial frame immediately
    drawFrame(ctx, width, height, performance.now());
    if (!prefersReducedMotion()) {
      rafId = requestAnimationFrame(loop);
    }

    return {
      redraw: () => drawFrame(ctx, width, height, performance.now())
    };
  }

  /* ------------------------------------------------------------------------
     1. HOME 3D SUBTERRANEAN GEOLOGICAL WIREFRAME & MINERAL VEINS
     ------------------------------------------------------------------------ */
  function initSubterraneanHero3D(canvas) {
    if (!canvas) return null;
    const isMobile = global.innerWidth < 768;
    const cols = isMobile ? 18 : 28;
    const rows = isMobile ? 14 : 20;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let depthBias = 1.0;

    global.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / global.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / global.innerHeight - 0.5) * 2;
    }, { passive: true });

    const particles = Array.from({ length: isMobile ? 30 : 65 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random() * 0.9 + 0.1,
      size: Math.random() * 2.2 + 0.8,
      speed: (Math.random() * 0.14 + 0.05) * (i % 2 === 0 ? 1 : 0.7),
      hue: i % 3 === 0 ? 'quartz' : i % 2 === 0 ? 'gold' : 'copper'
    }));

    const controller = attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.00055;
      const pal = getPalette();
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      ctx.clearRect(0, 0, w, h);

      const fov = Math.min(w, h) * 0.92;
      const camY = -120 + pointer.y * 42;
      const camX = pointer.x * 64;
      const points = [];

      for (let r = 0; r < rows; r++) {
        const rowPts = [];
        const zNorm = r / (rows - 1);
        const z = 120 + zNorm * 720;
        for (let c = 0; c < cols; c++) {
          const xNorm = c / (cols - 1) - 0.5;
          const worldX = xNorm * 1350 - camX;
          const ridge = Math.sin(c * 0.45 + t * 1.1) * Math.cos(r * 0.42 - t * 1.4) * 58 * depthBias;
          const canyon = Math.abs(xNorm) * 145 * depthBias;
          const worldY = 185 - canyon + ridge - camY;
          const scale = fov / (fov + z);
          const sx = w * 0.5 + worldX * scale;
          const sy = h * 0.54 + worldY * scale;
          const isVein = (c + r) % 7 === 0 || (Math.sin(c * 0.8 + r * 0.5) > 0.78);
          rowPts.push({ sx, sy, scale, isVein, zNorm });
        }
        points.push(rowPts);
      }

      // Draw wireframe strata terrain
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const p = points[r][c];
          const pR = points[r][c + 1];
          const pD = points[r + 1][c];
          const alpha = Math.max(0.08, 1 - p.zNorm * 0.85);

          ctx.beginPath();
          ctx.moveTo(p.sx, p.sy);
          ctx.lineTo(pR.sx, pR.sy);
          ctx.lineTo(pD.sx, pD.sy);
          if (p.isVein) {
            ctx.strokeStyle = c % 2 === 0 ? pal.veinGold : pal.veinCopper;
            ctx.lineWidth = 1.45;
            ctx.globalAlpha = alpha * 0.72;
          } else {
            ctx.strokeStyle = pal.grid;
            ctx.lineWidth = 0.85;
            ctx.globalAlpha = alpha * 0.9;
          }
          ctx.stroke();
        }
      }

      // Illuminated mineral nodes at vein intersections
      ctx.globalAlpha = 1;
      for (let r = 1; r < rows - 2; r += 2) {
        for (let c = 1; c < cols - 2; c += 3) {
          const p = points[r][c];
          if (!p.isVein) continue;
          const rad = Math.max(1.2, 3.8 * p.scale);
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = c % 2 === 0 ? pal.veinGold : pal.quartz;
          ctx.fill();
        }
      }

      // Drifting floating mineral dust particles
      particles.forEach((pt) => {
        const yOff = ((pt.y - t * pt.speed) % 1 + 1) % 1;
        const px = pt.x * w + pointer.x * 26 * pt.z;
        const py = yOff * h + pointer.y * 18 * pt.z;
        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.fillStyle = pt.hue === 'quartz' ? pal.quartz : pt.hue === 'copper' ? pal.veinCopper : pal.particle;
        ctx.globalAlpha = 0.35 + pt.z * 0.45;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    });

    return {
      setDepthBias: (val) => {
        depthBias = val;
        if (controller) controller.redraw();
      }
    };
  }

  /* ------------------------------------------------------------------------
     2. INTERACTIVE 3D MINERAL CRYSTAL POLYHEDRON (MINERALS INSPECTOR)
     ------------------------------------------------------------------------ */
  function initCrystalPolyhedron3D(canvas) {
    if (!canvas) return null;

    const shapes = {
      octahedron: {
        verts: [
          [0, 1.3, 0], [1.05, 0, 0], [0, 0, 1.05],
          [-1.05, 0, 0], [0, 0, -1.05], [0, -1.3, 0]
        ],
        edges: [
          [0,1],[0,2],[0,3],[0,4],
          [5,1],[5,2],[5,3],[5,4],
          [1,2],[2,3],[3,4],[4,1]
        ]
      },
      hexprism: {
        verts: (() => {
          const v = [[0, 1.45, 0], [0, -1.45, 0]];
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            v.push([Math.cos(a) * 0.85, 0.72, Math.sin(a) * 0.85]);
          }
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            v.push([Math.cos(a) * 0.85, -0.72, Math.sin(a) * 0.85]);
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
        })()
      },
      cube: {
        verts: [
          [-0.85,-0.85,-0.85],[0.85,-0.85,-0.85],[0.85,0.85,-0.85],[-0.85,0.85,-0.85],
          [-0.85,-0.85,0.85],[0.85,-0.85,0.85],[0.85,0.85,0.85],[-0.85,0.85,0.85]
        ],
        edges: [
          [0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],
          [0,6],[1,7]
        ]
      }
    };

    const state = {
      shapeKey: 'octahedron',
      color: '#E5A93C',
      rx: 0.42,
      ry: 0.65,
      autoSpin: true,
      dragging: false,
      lastX: 0,
      lastY: 0
    };

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.ry += dx * 0.012;
      state.rx += dy * 0.012;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    });
    canvas.addEventListener('pointerup', () => {
      state.dragging = false;
      canvas.style.cursor = 'grab';
    });

    const controller = attachVisibleLoop(canvas, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      if (state.autoSpin && !state.dragging && !prefersReducedMotion()) {
        state.ry += 0.008;
      }

      const shape = shapes[state.shapeKey] || shapes.octahedron;
      const scale = Math.min(w, h) * 0.34;
      const cosY = Math.cos(state.ry);
      const sinY = Math.sin(state.ry);
      const cosX = Math.cos(state.rx);
      const sinX = Math.sin(state.rx);

      const projected = shape.verts.map(([x, y, z]) => {
        // Rotate Y then X
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const persp = 3.2 / (3.2 + z2);
        return {
          sx: w * 0.5 + x1 * scale * persp,
          sy: h * 0.5 + y2 * scale * persp,
          z: z2
        };
      });

      // Ambient facet glow
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, scale * 1.15);
      grad.addColorStop(0, state.color + '40');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, scale * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Edges
      shape.edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        if (!pa || !pb) return;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.strokeStyle = state.color;
        ctx.lineWidth = (pa.z + pb.z) < 0 ? 2.2 : 1.1;
        ctx.globalAlpha = (pa.z + pb.z) < 0 ? 0.95 : 0.42;
        ctx.stroke();
      });

      // Vertex lattice nodes
      ctx.globalAlpha = 1;
      projected.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.z < 0 ? 3.5 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#F1F5F8';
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
        state.ry += dx;
        state.rx += dy;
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
    return attachVisibleLoop(canvas, (ctx, w, h, ts) => {
      const t = ts * 0.001;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const rings = 11;
      const cx = w * 0.62;
      const cy = h * 0.5;
      const scanX = ((t * 140) % (w + 160)) - 80;

      for (let i = 1; i <= rings; i++) {
        const baseR = i * Math.min(w, h) * 0.055;
        ctx.beginPath();
        const steps = 64;
        for (let s = 0; s <= steps; s++) {
          const ang = (s / steps) * Math.PI * 2;
          const warp =
            Math.sin(ang * 3 + i * 0.6 + t * 0.4) * 14 +
            Math.cos(ang * 5 - i * 0.4) * 8;
          const rx = (baseR * 1.45) + warp;
          const ry = (baseR * 0.85) + warp * 0.7;
          const x = cx + Math.cos(ang) * rx;
          const y = cy + Math.sin(ang) * ry;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = i % 3 === 0 ? pal.veinGold : pal.grid;
        ctx.lineWidth = i % 3 === 0 ? 1.4 : 0.9;
        ctx.stroke();
      }

      // Sweeping LiDAR beam
      const beam = ctx.createLinearGradient(scanX - 45, 0, scanX + 4, 0);
      beam.addColorStop(0, 'transparent');
      beam.addColorStop(0.88, pal.quartz);
      beam.addColorStop(1, pal.veinGold);
      ctx.fillStyle = beam;
      ctx.globalAlpha = 0.24;
      ctx.fillRect(scanX - 45, 0, 49, h);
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

    const shards = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 14 + 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.015,
      vy: Math.random() * 0.0004 + 0.0001
    }));

    return attachVisibleLoop(canvas, (ctx, w, h) => {
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const lx = pointer.x * w;
      const ly = pointer.y * h;
      const glow = ctx.createRadialGradient(lx, ly, 12, lx, ly, Math.min(w, h) * 0.42);
      glow.addColorStop(0, 'rgba(229, 169, 60, 0.16)');
      glow.addColorStop(0.55, 'rgba(183, 221, 233, 0.06)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      shards.forEach((s) => {
        s.rot += s.vr;
        s.y = (s.y - s.vy + 1) % 1;
        const px = s.x * w;
        const py = s.y * h;
        const dist = Math.hypot(px - lx, py - ly);
        const lit = Math.max(0.12, 1 - dist / (Math.min(w, h) * 0.45));

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.rot);
        ctx.beginPath();
        ctx.moveTo(0, -s.r);
        ctx.lineTo(s.r * 0.72, 0);
        ctx.lineTo(0, s.r);
        ctx.lineTo(-s.r * 0.72, 0);
        ctx.closePath();
        ctx.strokeStyle = lit > 0.45 ? pal.veinGold : pal.grid;
        ctx.globalAlpha = lit;
        ctx.lineWidth = 1.25;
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
      const t = ts * 0.002;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      // Vertical laser borehole shaft
      const cx = w * 0.5;
      const beam = ctx.createLinearGradient(cx - 60, 0, cx + 60, 0);
      beam.addColorStop(0, 'transparent');
      beam.addColorStop(0.5, pal.veinGold);
      beam.addColorStop(1, 'transparent');
      ctx.fillStyle = beam;
      ctx.globalAlpha = 0.14;
      ctx.fillRect(cx - 60, 0, 120, h);

      // Harmonic seismic waveforms
      ctx.globalAlpha = 0.75;
      for (let line = 0; line < 3; line++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 10) {
          const amp = (18 + line * 11) * Math.exp(-Math.pow((x - cx) / (w * 0.35), 2));
          const y = h * 0.52 + Math.sin(x * 0.025 + t * (1.2 + line * 0.4) + line) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = line === 0 ? pal.veinGold : line === 1 ? pal.veinCopper : pal.quartz;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  global.TerraMine3D = {
    initSubterraneanHero3D,
    initCrystalPolyhedron3D,
    initTopoLidarCanvas,
    initVoidChasmCanvas,
    initBoreholeLaserCanvas
  };
})(window);
