/*
 * Ambient constellation: sparse crisp dots from the original portfolio's particle idea.
 * This is purposefully event-driven (not a 60fps animation) to avoid grain, haze,
 * unnecessary battery use, distracting movement, and accessibility issues.
 */
(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const toggle = document.getElementById('ambientToggle');
  const areas = [
    {element: document.querySelector('.hero'), seed: 14, xStart: 0.46, xExtent: 0.49, density: 22},
    {element: document.getElementById('contact'), seed: 32, xStart: 0.53, xExtent: 0.43, density: 18}
  ].filter(area => area.element);

  if (!areas.length) return;
  let enabled = !reducedMotion.matches;
  try {
    const saved = window.localStorage.getItem('portfolio-ambient-enabled');
    if (saved === '0') enabled = false;
    else if (saved === '1' && !reducedMotion.matches) enabled = true;
  } catch (_) {
    // Browsers that block storage should still render the site normally.
  }

  const fields = [];
  const halton = (i, base) => {
    let value = 0, fraction = 1 / base;
    while (i > 0) {
      value += fraction * (i % base);
      i = Math.floor(i / base);
      fraction /= base;
    }
    return value;
  };

  function initialise(area) {
    const canvas = document.createElement('canvas');
    canvas.className = 'ambient-field';
    canvas.setAttribute('aria-hidden', 'true');
    area.element.insertBefore(canvas, area.element.firstChild);
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      canvas.remove();
      return;
    }
    const field = { canvas, ctx, area, width: 0, height: 0, points: [], pointer: null };
    const draw = () => {
      const {width: w, height: h, points, pointer} = field;
      if (!enabled || w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);
      // Deliberately sparse, even spacing: these are discrete nodes, not digital noise.
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        ctx.beginPath();
        ctx.fillStyle = i % 6 === 0 ? 'rgba(195,248,153,.70)' : 'rgba(169,210,171,.39)';
        ctx.arc(point.x, point.y, i % 6 === 0 ? 2.15 : 1.65, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!pointer || !finePointer.matches) return;
      // Mouse proximity creates straight, crisp connections. No blurred glow layer.
      const nearby = points.filter(p => Math.hypot(p.x - pointer.x, p.y - pointer.y) < 172);
      if (!nearby.length) return;
      ctx.lineWidth = 1;
      for (let i = 0; i < nearby.length; i++) {
        const p = nearby[i];
        const distance = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        const strength = Math.max(0, 1 - distance / 172);
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(188,248,161,' + (0.12 + strength * 0.26).toFixed(3) + ')';
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(211,255,180,' + (0.24 + strength * 0.48).toFixed(3) + ')';
        ctx.arc(p.x, p.y, 5 + strength * 1.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Connect only nearby points, rather than covering the page in a mesh.
      for (let i = 0; i < nearby.length; i++) for (let j = i + 1; j < nearby.length; j++) {
        const p = nearby[i], q = nearby[j];
        if (Math.hypot(p.x - q.x, p.y - q.y) > 154) continue;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(192,242,175,.15)';
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    };

    function resize() {
      const bounds = area.element.getBoundingClientRect();
      field.width = Math.max(1, bounds.width);
      field.height = Math.max(1, bounds.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(field.width * dpr);
      canvas.height = Math.round(field.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = field.width < 680 ? Math.min(12, area.density) : area.density;
      field.points = Array.from({length: count}, (_, j) => {
        const i = j + area.seed;
        const x = (area.xStart + halton(i, 2) * area.xExtent) * field.width;
        const y = (0.12 + halton(i, 3) * 0.74) * field.height;
        return {x, y};
      });
      draw();
    }

    const handlePointer = e => {
      if (!enabled || !finePointer.matches || e.pointerType === 'touch') return;
      const bounds = area.element.getBoundingClientRect();
      const x = e.clientX - bounds.left, y = e.clientY - bounds.top;
      field.pointer = x < field.width * area.xStart ? null : {x, y};
      draw();
    };
    area.element.addEventListener('pointermove', handlePointer, {passive: true});
    area.element.addEventListener('pointerleave', () => {field.pointer = null; draw();});
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(resize);
      observer.observe(area.element);
    } else window.addEventListener('resize', resize, {passive: true});
    field.draw = draw;
    field.resize = resize;
    fields.push(field);
    resize();
  }

  for (const area of areas) initialise(area);
  function update() {
    for (const field of fields) {
      field.canvas.hidden = !enabled;
      field.canvas.style.display = enabled ? 'block' : 'none';
      if (enabled) field.draw();
    }
    if (toggle) {
      toggle.textContent = enabled ? 'BACKGROUND FX: ON' : 'BACKGROUND FX: OFF';
      toggle.setAttribute('aria-pressed', String(enabled));
      toggle.setAttribute('aria-label', enabled ? 'Turn interactive background off' : 'Turn interactive background on');
    }
  }
  toggle?.addEventListener('click', () => {
    enabled = !enabled;
    for (const field of fields) field.pointer = null;
    try { window.localStorage.setItem('portfolio-ambient-enabled', enabled ? '1' : '0'); } catch (_) {}
    update();
  });
  reducedMotion.addEventListener?.('change', e => {
    if (e.matches) { enabled = false; update(); }
  });
  update();
})();
