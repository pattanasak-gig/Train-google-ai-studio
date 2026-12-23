// Interactive 3D Rotating Iron Wok Wireframe & Subtle Rising Steam Curves
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0;
  let steamT = 0;
  const targetSpeed = 0.007;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.016;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Parabolic iron wok rings (bottom curved base flaring to wide rim)
  const rings = [
    { y: -0.45, r: 0.24 },
    { y: -0.4, r: 0.42 },
    { y: -0.28, r: 0.62 },
    { y: -0.1, r: 0.78 },
    { y: 0.08, r: 0.9 },
    { y: 0.22, r: 0.96 },
  ];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(242, 239, 233, 0.24)'
      : 'rgba(24, 22, 20, 0.20)';
    const strokeAccent = isDark
      ? 'rgba(207, 91, 46, 0.78)'
      : 'rgba(181, 71, 30, 0.72)';
    const steamColor = isDark
      ? 'rgba(242, 239, 233, 0.18)'
      : 'rgba(181, 71, 30, 0.22)';

    const cx = w * 0.66;
    const cy = h * 0.56;
    const scaleY = Math.min(w, h) * 0.44;
    const scaleX = scaleY * 1.1;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
      steamT += 0.022 + hoverBoost * 1.5;
    }

    // Subtle rising steam wisps above the wok
    ctx.lineWidth = Math.max(1.2, w / 460);
    for (let s = 0; s < 3; s++) {
      const offsetX = (s - 1) * scaleX * 0.28;
      ctx.beginPath();
      ctx.strokeStyle = steamColor;
      for (let k = 0; k <= 20; k++) {
        const u = k / 20;
        const sx = cx + offsetX + Math.sin(u * Math.PI * 2.2 - steamT + s * 1.6) * (scaleX * 0.07);
        const sy = cy - scaleY * (0.28 + u * 0.78);
        if (k === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Concentric wok horizontal rings
    ctx.lineWidth = Math.max(1.1, w / 440);
    for (let i = 0; i < rings.length; i++) {
      const { y, r } = rings[i];
      ctx.beginPath();
      ctx.strokeStyle = i === rings.length - 1 ? strokeAccent : strokeMain;
      const rx = r * scaleX;
      const ry = r * scaleX * 0.24;
      const py = cy - y * scaleY;
      ctx.ellipse(cx, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotating wok meridians
    const meridians = 14;
    for (let m = 0; m < meridians; m++) {
      const theta = angle + (m * Math.PI * 2) / meridians;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 7 === 0 ? strokeAccent : strokeMain;
      for (let i = 0; i < rings.length; i++) {
        const { y, r } = rings[i];
        const px = cx + cosT * r * scaleX;
        const py = cy - y * scaleY + sinT * r * scaleX * 0.24;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Side ear handles
    const drawHandle = (side: 1 | -1) => {
      const hTheta = angle + (side === 1 ? 0 : Math.PI);
      const hx = cx + Math.cos(hTheta) * rings[5].r * scaleX;
      const hy = cy - rings[5].y * scaleY + Math.sin(hTheta) * rings[5].r * scaleX * 0.24;
      const outX = Math.cos(hTheta) * scaleX * 0.16;
      const outY = Math.sin(hTheta) * scaleX * 0.04;
      ctx.beginPath();
      ctx.strokeStyle = strokeAccent;
      ctx.lineWidth = Math.max(2, w / 280);
      ctx.arc(hx + outX * 0.5, hy + outY * 0.5, scaleX * 0.075, 0, Math.PI * 2);
      ctx.stroke();
    };
    drawHandle(1);
    drawHandle(-1);

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
