(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isRtl = document.documentElement.dir === 'rtl';

  /* ------------------------------------------------------------------------
     1. Studio Sculptures: Interactive 3D Perspective Tilt & Scroll Depth
        Renders the authentic transparent studio RGBA sculptures without
        WebGL distortion or constant idle bouncing.
     ------------------------------------------------------------------------ */
  const stages = [...document.querySelectorAll('.clay-3d-stage')];

  if (stages.length && !reduceMotion) {
    const instances = stages.map((stage, idx) => {
      const state = {
        stage,
        visible: true,
        hoverRx: 0,
        hoverRy: 0,
        dragRx: 0,
        dragRy: 0,
        velY: 0,
        rx: 0,
        ry: 0,
        scrollYaw: 0,
        dragging: false,
        hovered: false,
        lastX: 0,
        lastY: 0,
        dirSign: isRtl ? -1 : 1,
        restAngle: (idx % 2 === 0 ? 4 : -4)
      };

      if (finePointer) {
        stage.addEventListener('pointerdown', (e) => {
          state.dragging = true;
          state.lastX = e.clientX;
          state.lastY = e.clientY;
          stage.classList.add('is-grabbing');
        });

        stage.addEventListener('pointerenter', () => {
          state.hovered = true;
        });

        stage.addEventListener('pointermove', (e) => {
          if (state.dragging) {
            const dx = e.clientX - state.lastX;
            const dy = e.clientY - state.lastY;
            state.lastX = e.clientX;
            state.lastY = e.clientY;
            state.dragRy = Math.max(-24, Math.min(24, state.dragRy + dx * 0.28));
            state.dragRx = Math.max(-16, Math.min(16, state.dragRx - dy * 0.24));
            state.velY = dx * 0.08;
          } else {
            const rect = stage.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5)));
            const ny = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5)));
            state.hoverRy = nx * 13;
            state.hoverRx = -ny * 10;
          }
        }, { passive: true });

        stage.addEventListener('pointerleave', () => {
          state.hovered = false;
          state.hoverRx = 0;
          state.hoverRy = 0;
        });
      }

      return state;
    });

    const releaseDrag = () => {
      for (const inst of instances) {
        if (inst.dragging) {
          inst.dragging = false;
          inst.stage.classList.remove('is-grabbing');
        }
      }
    };
    window.addEventListener('pointerup', releaseDrag);
    window.addEventListener('pointercancel', releaseDrag);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const inst = instances.find((item) => item.stage === entry.target);
          if (inst) inst.visible = entry.isIntersecting;
        }
      }, { rootMargin: '120px' });
      instances.forEach((inst) => io.observe(inst.stage));
    }

    const syncScrollYaw = () => {
      const vh = window.innerHeight || 900;
      for (const inst of instances) {
        if (!inst.visible) continue;
        const r = inst.stage.getBoundingClientRect();
        const norm = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
        inst.scrollYaw = norm * 9 * inst.dirSign;
      }
    };
    syncScrollYaw();
    window.addEventListener('scroll', syncScrollYaw, { passive: true });

    let running = true;
    const tick = () => {
      if (!running) return;
      for (const inst of instances) {
        if (!inst.visible) continue;
        if (!inst.dragging) {
          inst.dragRy = (inst.dragRy + inst.velY) * 0.94;
          inst.dragRx *= 0.94;
          inst.velY *= 0.9;
        }
        const targetRx = Math.max(-18, Math.min(18, inst.dragRx + inst.hoverRx));
        const targetRy = inst.restAngle + inst.scrollYaw + inst.dragRy + inst.hoverRy;
        inst.rx += (targetRx - inst.rx) * 0.12;
        inst.ry += (targetRy - inst.ry) * 0.12;
        inst.stage.style.setProperty('--c3d-rx', `${inst.rx.toFixed(2)}deg`);
        inst.stage.style.setProperty('--c3d-ry', `${inst.ry.toFixed(2)}deg`);
        inst.stage.style.setProperty('--c3d-float', '0px');
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        running = false;
      } else if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Hero Option 1 Showcase: Restrained Spatial 3D Depth on Desktop Hover
     ------------------------------------------------------------------------ */
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('.hero-device-stage').forEach((stage) => {
      const canvas = stage.querySelector('.hero-devices-canvas');
      if (!canvas) return;

      let targetRx = 0;
      let targetRy = 0;
      let curRx = 0;
      let curRy = 0;
      let rafId = 0;

      const step = () => {
        rafId = 0;
        if (window.innerWidth <= 900) {
          canvas.style.removeProperty('--hero-rx');
          canvas.style.removeProperty('--hero-ry');
          return;
        }
        curRx += (targetRx - curRx) * 0.14;
        curRy += (targetRy - curRy) * 0.14;
        canvas.style.setProperty('--hero-rx', `${curRx.toFixed(2)}deg`);
        canvas.style.setProperty('--hero-ry', `${curRy.toFixed(2)}deg`);
        if (Math.abs(targetRx - curRx) > 0.04 || Math.abs(targetRy - curRy) > 0.04) {
          rafId = requestAnimationFrame(step);
        }
      };

      canvas.addEventListener('pointermove', (e) => {
        if (window.innerWidth <= 900) return;
        const r = canvas.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * 0.5)) / (r.width * 0.5)));
        const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5)));
        targetRy = nx * 4.2;
        targetRx = -ny * 3.0;
        if (!rafId) rafId = requestAnimationFrame(step);
      }, { passive: true });

      canvas.addEventListener('pointerleave', () => {
        targetRx = 0;
        targetRy = 0;
        if (!rafId) rafId = requestAnimationFrame(step);
      });
    });
  }
})();
