// ==========================================================================
// 60FPS CANVAS ENGINE · 3D DEPTH-SHADED TORUS + LUMINOUS HELICES + SUPERNOVA
// Features:
//  - Painter's-algorithm Z-depth shading & 3 continuous glowing helical ribbons
//  - Subtle cursor shimmer & elastic repulsion on ambient stars
//  - Frame-rate independent deltaTime physics (identical speed at 60/120/144Hz)
//  - Zero DOM reflows inside the animation loop (cached metrics on resize)
//  - Auto-pause via IntersectionObserver + Page Visibility API
// ==========================================================================

export function createCanvasEngine({ coverCanvas, heroCanvas, starHub, viewCover, viewHome }) {
  const cctx = coverCanvas.getContext('2d');
  const hctx = heroCanvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth < 768;

  // Pointer state (normalized tilt + screen coords for star micro-interaction)
  let mouseX = 0;
  let mouseY = 0;
  let targetMX = 0;
  let targetMY = 0;
  let pointerPx = -9999;
  let pointerPy = -9999;

  // Cached layout metrics (zero getBoundingClientRect calls inside frame!)
  let coverSize = { w: window.innerWidth, h: window.innerHeight };
  let heroSize = { w: window.innerWidth, h: 460 };
  let starCenter = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.28 };

  // Lifecycle & power-saving state
  let rafId = null;
  let lastFrameTime = performance.now();
  let pageVisible = !document.hidden;
  let heroInView = true;

  // Cover sequence state
  let coverStartTime = performance.now();
  let explosionTriggered = false;
  let onSequenceComplete = null;
  let sequenceFinished = false;

  let flashAlpha = 0;
  let ambientStars = [];
  let burstShards = [];
  let rays = [];

  function shouldRun() {
    if (!pageVisible) return false;
    const coverActive = !viewCover.classList.contains('is-hidden');
    const homeActive = !viewHome.classList.contains('is-hidden');
    return coverActive || (homeActive && heroInView && !reducedMotion);
  }

  function ensureRunning() {
    if (rafId === null && shouldRun()) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function updateStarCenter() {
    const coverRect = coverCanvas.parentElement.getBoundingClientRect();
    const hubRect = starHub.getBoundingClientRect();
    if (hubRect.width > 0 && coverRect.width > 0) {
      starCenter = {
        x: hubRect.left - coverRect.left + hubRect.width / 2,
        y: hubRect.top - coverRect.top + hubRect.height / 2,
      };
    } else {
      starCenter = {
        x: coverSize.w * 0.5,
        y: coverSize.h * 0.28,
      };
    }
  }

  function initAmbientStars() {
    const { w, h } = coverSize;
    const count = isMobile() ? 40 : 84;
    ambientStars = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.55 + 0.45,
      vy: 0.14 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
      hue: i % 3 === 0 ? '224,130,80' : i % 3 === 1 ? '94,178,199' : '211,188,150',
    }));
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const coverRect = coverCanvas.parentElement.getBoundingClientRect();
    coverSize = {
      w: Math.max(coverRect.width, 320),
      h: Math.max(coverRect.height, 420),
    };
    coverCanvas.width = coverSize.w * dpr;
    coverCanvas.height = coverSize.h * dpr;
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const heroRect = heroCanvas.parentElement.getBoundingClientRect();
    heroSize = {
      w: Math.max(heroRect.width, 320),
      h: Math.max(heroRect.height, 360),
    };
    heroCanvas.width = heroSize.w * dpr;
    heroCanvas.height = heroSize.h * dpr;
    hctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    updateStarCenter();
    initAmbientStars();
    ensureRunning();
  }

  function triggerStarExplosion() {
    if (reducedMotion) return;
    updateStarCenter();
    const count = isMobile() ? 105 : 215;

    flashAlpha = 0.66;
    burstShards = [];
    rays = [];

    for (let i = 0; i < 12; i++) {
      rays.push({
        angle: (i / 12) * Math.PI * 2,
        len: 0,
        maxLen: (i % 2 === 0 ? 345 : 200) + Math.random() * 115,
        alpha: 0.84,
        width: i % 2 === 0 ? 2.3 : 1.15,
        color: i % 2 === 0 ? '255,227,184' : '94,178,199',
      });
    }

    const palette = ['255,232,194', '224,130,80', '94,178,199', '211,188,150'];
    for (let i = 0; i < count; i++) {
      const axis = Math.floor(Math.random() * 6) * (Math.PI / 3);
      const angle =
        i < count * 0.48 ? axis + (Math.random() - 0.5) * 0.25 : Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.pow(Math.random(), 0.72) * 14.2;

      burstShards.push({
        x: starCenter.x,
        y: starCenter.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        drag: 0.962 + Math.random() * 0.02,
        gravity: 0.025 + Math.random() * 0.032,
        size: Math.random() * 3.2 + 0.95,
        life: 1,
        decay: 0.008 + Math.random() * 0.011,
        sparkle: Math.random() > 0.55,
        hue: palette[i % palette.length],
      });
    }

    ensureRunning();
  }

  // Projects a 3D torus surface coordinate (u, v) to 2D canvas + depth z2
  function projectTorusPoint(u, v, R, r, sinRx, cosRx, sinRy, cosRy, cx, cy) {
    const cosV = Math.cos(v);
    const x = (R + r * cosV) * Math.cos(u);
    const y = (R + r * cosV) * Math.sin(u);
    const z = r * Math.sin(v);

    const y1 = y * cosRx - z * sinRx;
    const z1 = y * sinRx + z * cosRx;
    const x2 = x * cosRy + z1 * sinRy;
    const z2 = -x * sinRy + z1 * cosRy;

    const persp = 540 / (540 + z2);
    return { px: cx + x2 * persp, py: cy + y1 * persp, z: z2 };
  }

  function drawTorusSculpture(ctx, cx, cy, scale, t, bloom, tiltX, tiltY, chargeBoost = 0) {
    if (bloom <= 0.01) return;
    const mobile = isMobile();
    const rings = mobile ? 20 : 34;
    const segs = mobile ? 22 : 34;
    const R = (142 + chargeBoost * 18) * scale * bloom;
    const r = (40 + chargeBoost * 8) * scale * bloom;

    const rx = 0.92 + tiltY * 0.24 + Math.sin(t * 0.45) * 0.12;
    const ry = 0.44 + tiltX * 0.32 + t * 0.22;
    const sinRx = Math.sin(rx);
    const cosRx = Math.cos(rx);
    const sinRy = Math.sin(ry);
    const cosRy = Math.cos(ry);

    // 1. Collect transverse rings & sort back-to-front by average Z (depth shading)
    const ringData = [];
    for (let i = 0; i < rings; i++) {
      const u = (i / rings) * Math.PI * 2 + t * (0.4 + chargeBoost * 0.85);
      const pts = [];
      let zSum = 0;

      for (let j = 0; j <= segs; j++) {
        const v = (j / segs) * Math.PI * 2;
        const p = projectTorusPoint(u, v, R, r, sinRx, cosRx, sinRy, cosRy, cx, cy);
        pts.push(p);
        zSum += p.z;
      }

      ringData.push({ u, pts, avgZ: zSum / (segs + 1) });
    }

    // Painter's sort: farthest rings (higher z) drawn first, closest rings drawn last on top
    ringData.sort((a, b) => b.avgZ - a.avgZ);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const maxDepth = Math.max(R + r, 1);
    for (const ring of ringData) {
      // depth in [0..1]: 0 = far back, 1 = close front
      const depth = Math.max(0, Math.min(1, 0.52 - ring.avgZ / (maxDepth * 2.05)));
      const wave = (Math.sin(ring.u * 2 - t * 1.2) + 1) * 0.5;
      const mix = depth * 0.65 + wave * 0.35;

      // Back rings lean deep cyan; front rings glow warm copper-sand
      const rCol = Math.round(72 + (238 - 72) * mix);
      const gCol = Math.round(162 + (148 - 162) * mix);
      const bCol = Math.round(196 + (92 - 196) * mix);
      const alpha = (0.035 + depth * 0.14 + wave * 0.06 + chargeBoost * 0.06) * bloom;

      ctx.beginPath();
      for (let j = 0; j < ring.pts.length; j++) {
        const pt = ring.pts[j];
        if (j === 0) ctx.moveTo(pt.px, pt.py);
        else ctx.lineTo(pt.px, pt.py);
      }
      ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.75 + depth * 1.35;
      ctx.stroke();
    }

    // 2. Three continuous luminous helical ribbons sweeping around the torus
    const helices = mobile ? 2 : 3;
    const helixSteps = mobile ? 72 : 112;
    const ribbonPalette = [
      { aura: '224,130,80', core: '255,227,184' },
      { aura: '94,178,199', core: '194,238,248' },
      { aura: '211,188,150', core: '255,244,224' },
    ];

    for (let hIdx = 0; hIdx < helices; hIdx++) {
      const offset = (hIdx / helices) * Math.PI * 2;
      const col = ribbonPalette[hIdx % ribbonPalette.length];
      const hPts = [];

      for (let s = 0; s <= helixSteps; s++) {
        const frac = s / helixSteps;
        const u = frac * Math.PI * 2 + t * 0.36;
        const v = frac * Math.PI * 6 + offset - t * 0.65;
        hPts.push(projectTorusPoint(u, v, R, r * 1.03, sinRx, cosRx, sinRy, cosRy, cx, cy));
      }

      // Pass A: wide silky translucent aura
      ctx.beginPath();
      for (let s = 0; s < hPts.length; s++) {
        if (s === 0) ctx.moveTo(hPts[s].px, hPts[s].py);
        else ctx.lineTo(hPts[s].px, hPts[s].py);
      }
      ctx.strokeStyle = `rgba(${col.aura}, ${(0.085 * bloom).toFixed(3)})`;
      ctx.lineWidth = mobile ? 3.2 : 4.6;
      ctx.stroke();

      // Pass B: crisp luminous filament core (brighter on front-facing segments)
      for (let s = 1; s < hPts.length; s++) {
        const p0 = hPts[s - 1];
        const p1 = hPts[s];
        const segDepth = Math.max(0, Math.min(1, 0.55 - (p0.z + p1.z) / (maxDepth * 4)));
        const segAlpha = (0.06 + segDepth * 0.28 + chargeBoost * 0.08) * bloom;
        ctx.beginPath();
        ctx.moveTo(p0.px, p0.py);
        ctx.lineTo(p1.px, p1.py);
        ctx.strokeStyle = `rgba(${col.core}, ${segAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.7 + segDepth * 1.05;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function resetCoverSequence() {
    coverStartTime = performance.now();
    explosionTriggered = false;
    sequenceFinished = false;
    burstShards = [];
    rays = [];
    flashAlpha = 0;
    updateStarCenter();
    ensureRunning();
  }

  function frame(now) {
    if (!shouldRun()) {
      rafId = null;
      return;
    }

    // Frame-rate independent deltaTime normalized to 60fps (1.0 at 60Hz, 0.5 at 120Hz)
    const dt = Math.min(Math.max((now - lastFrameTime) / 16.667, 0.2), 2.5);
    lastFrameTime = now;

    const smooth = 1 - Math.pow(0.94, dt);
    mouseX += (targetMX - mouseX) * smooth;
    mouseY += (targetMY - mouseY) * smooth;
    const t = now * 0.001;

    if (!viewCover.classList.contains('is-hidden')) {
      const { w, h } = coverSize;
      const elapsed = (now - coverStartTime) / 1000;

      cctx.clearRect(0, 0, w, h);

      // Ambient constellation with subtle cursor shimmer & elastic repulsion on desktop
      const interactive = !isMobile() && !reducedMotion;
      for (const s of ambientStars) {
        s.y += s.vy * dt;
        if (s.y > h + 4) {
          s.y = -4;
          s.x = Math.random() * w;
        }

        let drawX = s.x;
        let drawY = s.y;
        let glowBoost = 0;

        if (interactive) {
          const dx = s.x - pointerPx;
          const dy = s.y - pointerPy;
          const distSq = dx * dx + dy * dy;
          if (distSq > 1 && distSq < 16900) {
            const dist = Math.sqrt(distSq);
            const force = 1 - dist / 130;
            drawX += (dx / dist) * force * 18;
            drawY += (dy / dist) * force * 18;
            glowBoost = force * 0.48;
          }
        }

        const tw = Math.min(0.95, 0.22 + 0.25 * (Math.sin(t * 1.8 + s.phase) + 1) * 0.5 + glowBoost);
        cctx.beginPath();
        cctx.arc(drawX, drawY, s.r * (1 + glowBoost * 0.55), 0, Math.PI * 2);
        cctx.fillStyle = `rgba(${s.hue}, ${tw.toFixed(2)})`;
        cctx.fill();
      }

      // 3D Depth-Shaded Torus + Helices: blooms 0.9s -> peak 3.6s -> grand sculptural post-burst
      const charge = Math.max(0, Math.min((elapsed - 0.9) / 2.7, 1));
      const postExpand = elapsed > 3.6 ? 1 + Math.min((elapsed - 3.6) * 0.14, 0.22) : 1;
      const sc = Math.min(w, h) / 520;

      if (!reducedMotion) {
        drawTorusSculpture(
          cctx,
          starCenter.x,
          starCenter.y,
          Math.max(sc, 0.88) * postExpand,
          t,
          Math.min(charge * 1.35, 1),
          mouseX,
          mouseY,
          elapsed < 3.6 ? charge : 0.22
        );
      }

      // Approved 3.6s Star Supernova Finale!
      if (!explosionTriggered && elapsed >= 3.6) {
        explosionTriggered = true;
        triggerStarExplosion();
      }

      if (!sequenceFinished && elapsed >= 4.2) {
        sequenceFinished = true;
        if (typeof onSequenceComplete === 'function') onSequenceComplete();
      }

      if (flashAlpha > 0.01) {
        const grad = cctx.createRadialGradient(
          starCenter.x,
          starCenter.y,
          0,
          starCenter.x,
          starCenter.y,
          275
        );
        grad.addColorStop(0, `rgba(255, 232, 194, ${flashAlpha.toFixed(3)})`);
        grad.addColorStop(0.36, `rgba(224, 130, 80, ${(flashAlpha * 0.54).toFixed(3)})`);
        grad.addColorStop(0.72, `rgba(94, 178, 199, ${(flashAlpha * 0.22).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(2, 18, 24, 0)');
        cctx.fillStyle = grad;
        cctx.fillRect(0, 0, w, h);
        flashAlpha *= Math.pow(0.9, dt);
      }

      cctx.save();
      cctx.globalCompositeOperation = 'lighter';

      const rayGrow = 1 - Math.pow(0.84, dt);
      const rayFade = Math.pow(0.935, dt);
      for (let i = rays.length - 1; i >= 0; i--) {
        const ry = rays[i];
        ry.len += (ry.maxLen - ry.len) * rayGrow;
        ry.alpha *= rayFade;
        if (ry.alpha < 0.02) {
          rays.splice(i, 1);
          continue;
        }
        const x2 = starCenter.x + Math.cos(ry.angle) * ry.len;
        const y2 = starCenter.y + Math.sin(ry.angle) * ry.len;
        const rg = cctx.createLinearGradient(starCenter.x, starCenter.y, x2, y2);
        rg.addColorStop(0, `rgba(${ry.color}, ${ry.alpha.toFixed(3)})`);
        rg.addColorStop(1, `rgba(${ry.color}, 0)`);
        cctx.strokeStyle = rg;
        cctx.lineWidth = ry.width;
        cctx.beginPath();
        cctx.moveTo(starCenter.x, starCenter.y);
        cctx.lineTo(x2, y2);
        cctx.stroke();
      }

      for (let i = burstShards.length - 1; i >= 0; i--) {
        const b = burstShards[i];
        const prevX = b.x;
        const prevY = b.y;
        const dragFactor = Math.pow(b.drag, dt);
        b.vx *= dragFactor;
        b.vy = b.vy * dragFactor + b.gravity * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= b.decay * dt;
        if (b.life <= 0) {
          burstShards.splice(i, 1);
          continue;
        }

        cctx.strokeStyle = `rgba(${b.hue}, ${(b.life * 0.68).toFixed(3)})`;
        cctx.lineWidth = Math.max(0.8, b.size * 0.52);
        cctx.beginPath();
        cctx.moveTo(prevX, prevY);
        cctx.lineTo(b.x, b.y);
        cctx.stroke();

        cctx.fillStyle = `rgba(${b.hue}, ${b.life.toFixed(3)})`;
        cctx.beginPath();
        cctx.arc(b.x, b.y, b.size * b.life, 0, Math.PI * 2);
        cctx.fill();

        if (b.sparkle && b.life > 0.35) {
          const s = b.size * 2.3 * b.life;
          cctx.strokeStyle = `rgba(255, 244, 224, ${(b.life * 0.72).toFixed(3)})`;
          cctx.lineWidth = 0.85;
          cctx.beginPath();
          cctx.moveTo(b.x - s, b.y);
          cctx.lineTo(b.x + s, b.y);
          cctx.moveTo(b.x, b.y - s);
          cctx.lineTo(b.x, b.y + s);
          cctx.stroke();
        }
      }

      cctx.restore();
    }

    if (!viewHome.classList.contains('is-hidden') && heroInView && !reducedMotion) {
      const { w, h } = heroSize;
      const heroScale = Math.min(Math.max(w / 620, 0.95), 1.85);
      hctx.clearRect(0, 0, w, h);
      drawTorusSculpture(
        hctx,
        w * 0.5,
        h * 0.5,
        heroScale,
        t * 0.72,
        0.96,
        mouseX * 0.65,
        mouseY * 0.65,
        0.28
      );
    }

    rafId = requestAnimationFrame(frame);
  }

  // Pointer listeners
  window.addEventListener('mousemove', (e) => {
    targetMX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMY = (e.clientY / window.innerHeight - 0.5) * 2;
    pointerPx = e.clientX;
    pointerPy = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    pointerPx = -9999;
    pointerPy = -9999;
  });

  window.addEventListener('resize', resize);

  // Auto-pause when tab is hidden
  document.addEventListener('visibilitychange', () => {
    pageVisible = !document.hidden;
    if (pageVisible) ensureRunning();
  });

  // Auto-pause Hero canvas when scrolled out of viewport
  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        heroInView = entries[0]?.isIntersecting ?? true;
        if (heroInView) ensureRunning();
      },
      { threshold: 0.01 }
    );
    heroObserver.observe(heroCanvas);
  }

  resize();
  ensureRunning();

  return {
    resize,
    resetCoverSequence,
    triggerStarExplosion,
    setOnSequenceComplete(cb) {
      onSequenceComplete = cb;
    },
  };
}
