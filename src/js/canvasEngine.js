// ==========================================================================
// 60FPS CANVAS ENGINE · 3D LUMINOUS TORUS + 3.6s SILKY STAR SUPERNOVA
// Automatically scales particle density on mobile and honors reduced-motion.
// ==========================================================================

export function createCanvasEngine({ coverCanvas, heroCanvas, starHub, viewCover, viewHome }) {
  const cctx = coverCanvas.getContext('2d');
  const hctx = heroCanvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth < 768;

  let mouseX = 0;
  let mouseY = 0;
  let targetMX = 0;
  let targetMY = 0;

  let coverStartTime = performance.now();
  let explosionTriggered = false;
  let onSequenceComplete = null;
  let sequenceFinished = false;

  let flashAlpha = 0;
  let ambientStars = [];
  let burstShards = [];
  let rays = [];

  function getStarCenter() {
    const coverRect = coverCanvas.parentElement.getBoundingClientRect();
    const hubRect = starHub.getBoundingClientRect();
    if (hubRect.width > 0 && coverRect.width > 0) {
      return {
        x: hubRect.left - coverRect.left + hubRect.width / 2,
        y: hubRect.top - coverRect.top + hubRect.height / 2,
      };
    }
    return {
      x: (coverRect.width || window.innerWidth) * 0.5,
      y: (coverRect.height || window.innerHeight) * 0.28,
    };
  }

  function initAmbientStars() {
    const w = coverCanvas.parentElement.offsetWidth || window.innerWidth;
    const h = coverCanvas.parentElement.offsetHeight || window.innerHeight;
    const count = isMobile() ? 38 : 80;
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
    for (const cv of [coverCanvas, heroCanvas]) {
      const rect = cv.parentElement.getBoundingClientRect();
      const w = Math.max(rect.width, 320);
      const h = Math.max(rect.height, 360);
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    initAmbientStars();
  }

  function triggerStarExplosion() {
    if (reducedMotion) return;
    const center = getStarCenter();
    const count = isMobile() ? 105 : 210;

    // Silky copper-gold editorial glow (refined, never harsh white glare)
    flashAlpha = 0.66;
    burstShards = [];
    rays = [];

    for (let i = 0; i < 12; i++) {
      rays.push({
        angle: (i / 12) * Math.PI * 2,
        len: 0,
        maxLen: (i % 2 === 0 ? 340 : 195) + Math.random() * 115,
        alpha: 0.82,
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
        x: center.x,
        y: center.y,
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
  }

  function drawTorusSculpture(ctx, cx, cy, scale, t, bloom, tiltX, tiltY, chargeBoost = 0) {
    if (bloom <= 0.01) return;
    const rings = isMobile() ? 18 : 32;
    const segs = isMobile() ? 22 : 34;
    const R = (142 + chargeBoost * 18) * scale * bloom;
    const r = (40 + chargeBoost * 8) * scale * bloom;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < rings; i++) {
      const u = (i / rings) * Math.PI * 2 + t * (0.4 + chargeBoost * 0.85);
      ctx.beginPath();

      for (let j = 0; j <= segs; j++) {
        const v = (j / segs) * Math.PI * 2;
        const x = (R + r * Math.cos(v)) * Math.cos(u);
        const y = (R + r * Math.cos(v)) * Math.sin(u);
        const z = r * Math.sin(v);

        const rx = 0.92 + tiltY * 0.24 + Math.sin(t * 0.45) * 0.12;
        const ry = 0.44 + tiltX * 0.32 + t * 0.22;

        const y1 = y * Math.cos(rx) - z * Math.sin(rx);
        const z1 = y * Math.sin(rx) + z * Math.cos(rx);
        const x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
        const z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);

        const persp = 530 / (530 + z2);
        const px = cx + x2 * persp;
        const py = cy + y1 * persp;

        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      const wave = (Math.sin(u * 2 - t * 1.2) + 1) * 0.5;
      const rCol = Math.round(94 + (235 - 94) * wave);
      const gCol = Math.round(178 + (136 - 178) * wave);
      const bCol = Math.round(199 + (82 - 199) * wave);
      const alpha = (0.072 + 0.13 * wave + chargeBoost * 0.08) * bloom;
      ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.45;
      ctx.stroke();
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
  }

  function frame(now) {
    mouseX += (targetMX - mouseX) * 0.06;
    mouseY += (targetMY - mouseY) * 0.06;
    const t = now * 0.001;

    if (!viewCover.classList.contains('is-hidden')) {
      const w = coverCanvas.parentElement.offsetWidth || window.innerWidth;
      const h = coverCanvas.parentElement.offsetHeight || window.innerHeight;
      const elapsed = (now - coverStartTime) / 1000;
      const starC = getStarCenter();

      cctx.clearRect(0, 0, w, h);

      for (const s of ambientStars) {
        s.y += s.vy;
        if (s.y > h + 4) {
          s.y = -4;
          s.x = Math.random() * w;
        }
        const tw = 0.22 + 0.25 * (Math.sin(t * 1.8 + s.phase) + 1) * 0.5;
        cctx.beginPath();
        cctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        cctx.fillStyle = `rgba(${s.hue}, ${tw.toFixed(2)})`;
        cctx.fill();
      }

      // 3D Torus blooms smoothly from 0.9s -> peak at 3.6s -> stays grand & sculptural after burst
      const charge = Math.max(0, Math.min((elapsed - 0.9) / 2.7, 1));
      const postExpand = elapsed > 3.6 ? 1 + Math.min((elapsed - 3.6) * 0.14, 0.22) : 1;
      const sc = Math.min(w, h) / 520;

      if (!reducedMotion) {
        drawTorusSculpture(
          cctx,
          starC.x,
          starC.y,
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
        const grad = cctx.createRadialGradient(starC.x, starC.y, 0, starC.x, starC.y, 265);
        grad.addColorStop(0, `rgba(255, 232, 194, ${flashAlpha.toFixed(3)})`);
        grad.addColorStop(0.36, `rgba(224, 130, 80, ${(flashAlpha * 0.54).toFixed(3)})`);
        grad.addColorStop(0.72, `rgba(94, 178, 199, ${(flashAlpha * 0.22).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(2, 18, 24, 0)');
        cctx.fillStyle = grad;
        cctx.fillRect(0, 0, w, h);
        flashAlpha *= 0.90;
      }

      cctx.save();
      cctx.globalCompositeOperation = 'lighter';

      for (let i = rays.length - 1; i >= 0; i--) {
        const ry = rays[i];
        ry.len += (ry.maxLen - ry.len) * 0.16;
        ry.alpha *= 0.935;
        if (ry.alpha < 0.02) {
          rays.splice(i, 1);
          continue;
        }
        const x2 = starC.x + Math.cos(ry.angle) * ry.len;
        const y2 = starC.y + Math.sin(ry.angle) * ry.len;
        const rg = cctx.createLinearGradient(starC.x, starC.y, x2, y2);
        rg.addColorStop(0, `rgba(${ry.color}, ${ry.alpha.toFixed(3)})`);
        rg.addColorStop(1, `rgba(${ry.color}, 0)`);
        cctx.strokeStyle = rg;
        cctx.lineWidth = ry.width;
        cctx.beginPath();
        cctx.moveTo(starC.x, starC.y);
        cctx.lineTo(x2, y2);
        cctx.stroke();
      }

      for (let i = burstShards.length - 1; i >= 0; i--) {
        const b = burstShards[i];
        const prevX = b.x;
        const prevY = b.y;
        b.vx *= b.drag;
        b.vy = b.vy * b.drag + b.gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.life -= b.decay;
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

    if (!viewHome.classList.contains('is-hidden') && !reducedMotion) {
      const w = heroCanvas.parentElement.offsetWidth || window.innerWidth;
      const h = heroCanvas.parentElement.offsetHeight || 460;
      const heroScale = Math.min(Math.max(w / 620, 0.95), 1.85);
      hctx.clearRect(0, 0, w, h);
      drawTorusSculpture(hctx, w * 0.5, h * 0.5, heroScale, t * 0.72, 0.96, mouseX * 0.65, mouseY * 0.65, 0.28);
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener('mousemove', (e) => {
    targetMX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMY = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  window.addEventListener('resize', resize);

  resize();
  requestAnimationFrame(frame);

  return {
    resize,
    resetCoverSequence,
    triggerStarExplosion,
    setOnSequenceComplete(cb) {
      onSequenceComplete = cb;
    },
  };
}
