(function () {
  const stages = [...document.querySelectorAll('.clay-3d-stage')];
  if (!stages.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const instances = stages.map((stage, idx) => {
    const state = {
      stage,
      visible: true,
      dragX: 0,
      dragY: 0,
      hoverX: 0,
      hoverY: 0,
      rx: 0,
      ry: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      velY: 0,
      phase: idx * 1.4
    };

    stage.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      stage.classList.add('is-grabbing');
    });

    return state;
  });

  window.addEventListener('pointermove', (e) => {
    for (const inst of instances) {
      if (inst.dragging) {
        const dx = e.clientX - inst.lastX;
        const dy = e.clientY - inst.lastY;
        inst.lastX = e.clientX;
        inst.lastY = e.clientY;
        inst.dragY += dx * 0.45;
        inst.dragX = Math.max(-24, Math.min(24, inst.dragX - dy * 0.35));
        inst.velY = dx * 0.14;
      } else {
        const rect = inst.stage.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const nx = (e.clientX - (rect.left + rect.width * 0.5)) / Math.max(rect.width, 360);
        const ny = (e.clientY - (rect.top + rect.height * 0.5)) / Math.max(rect.height, 360);
        inst.hoverY = Math.max(-1, Math.min(1, nx)) * 16;
        inst.hoverX = -Math.max(-1, Math.min(1, ny)) * 14;
      }
    }
  }, { passive: true });

  const stopAll = () => {
    for (const inst of instances) {
      if (inst.dragging) {
        inst.dragging = false;
        inst.stage.classList.remove('is-grabbing');
      }
    }
  };
  window.addEventListener('pointerup', stopAll);
  window.addEventListener('pointercancel', stopAll);

  if (reduceMotion) return;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const inst = instances.find((item) => item.stage === entry.target);
        if (inst) inst.visible = entry.isIntersecting;
      }
    }, { rootMargin: '80px' });
    instances.forEach((inst) => io.observe(inst.stage));
  }

  let rafId = 0;
  const start = performance.now();
  function animate(now) {
    const t = (now - start) * 0.001;
    for (const inst of instances) {
      if (!inst.visible) continue;
      inst.dragY += inst.velY;
      inst.velY *= 0.93;
      const targetRx = Math.max(-28, Math.min(28, inst.dragX + inst.hoverX));
      const targetRy = inst.dragY + inst.hoverY;
      inst.rx += (targetRx - inst.rx) * 0.1;
      inst.ry += (targetRy - inst.ry) * 0.1;
      const floatY = Math.sin(t * 1.45 + inst.phase) * 8;
      inst.stage.style.setProperty('--c3d-rx', `${inst.rx.toFixed(2)}deg`);
      inst.stage.style.setProperty('--c3d-ry', `${inst.ry.toFixed(2)}deg`);
      inst.stage.style.setProperty('--c3d-float', `${floatY.toFixed(2)}px`);
    }
    rafId = requestAnimationFrame(animate);
  }
  rafId = requestAnimationFrame(animate);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(animate);
    }
  });
})();
