(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Real-Time Interactive WebGL 3D Sliced Sphere + Orbiting Orbs (Hero)
     ------------------------------------------------------------------------ */
  function initHeroWebGL(stage) {
    const canvas = stage.querySelector('.clay-hero-canvas');
    if (!canvas) return false;

    let gl = null;
    try {
      const opts = { alpha: true, antialias: true, powerPreference: 'high-performance', premultipliedAlpha: true };
      gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    } catch (_) {
      gl = null;
    }
    if (!gl) return false;

    const vsSrc = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      uniform mat4 uMVP;
      uniform mat4 uModel;
      uniform mat3 uNormMat;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec3 vLocalPos;
      void main(void) {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vWorldPos = wp.xyz;
        vWorldNorm = normalize(uNormMat * aNorm);
        vLocalPos = aPos;
        gl_Position = uMVP * vec4(aPos, 1.0);
      }
    `;

    const fsSrc = `
      precision mediump float;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec3 vLocalPos;

      uniform vec3 uCamPos;
      uniform float uMode; // 0 = porcelain slice, 1 = 24k gold orb, 2 = satin obsidian orb, 3 = soft floor shadow
      uniform vec3 uGoldLocal;
      uniform vec3 uBlackLocal;
      uniform float uFloatScale;
      uniform float uKeyDirX;

      float orbShadow(vec3 p, vec3 center, float radius) {
        vec2 d = p.xy - center.xy;
        float dist = length(d);
        float zDist = max(0.0, center.z - p.z);
        float spread = radius * (1.35 + zDist * 1.15);
        float occl = 1.0 - smoothstep(radius * 0.18, spread, dist);
        float cutMask = smoothstep(0.07, 0.14, p.z) * smoothstep(-0.04, 0.04, vLocalPos.z - 0.09);
        return occl * cutMask;
      }

      void main(void) {
        if (uMode > 2.5) {
          float r = length(vLocalPos.xy);
          float alpha = exp(-r * r * 3.2) * 0.24 * uFloatScale;
          alpha *= smoothstep(1.0, 0.28, r);
          vec3 shCol = vec3(0.07, 0.07, 0.11);
          gl_FragColor = vec4(shCol * alpha, alpha);
          return;
        }

        vec3 N = normalize(vWorldNorm);
        vec3 V = normalize(uCamPos - vWorldPos);
        vec3 L1 = normalize(vec3(uKeyDirX * 0.85, 0.65, 0.52)); // Studio top-front softbox
        vec3 L2 = normalize(vec3(-uKeyDirX * 0.6, 0.25, 0.35)); // Soft opposite edge lift
        vec3 L3 = normalize(vec3(0.15, -0.88, 0.25));            // Subtle studio floor bounce

        float ndl1 = max(dot(N, L1), 0.0);
        float ndl2 = max(dot(N, L2), 0.0);
        float ndl3 = max(dot(N, L3), 0.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);

        if (uMode < 0.5) {
          // Sculpted Matte Ceramic Hemisphere: Crisp off-white cut face & cool platinum-grey 3D curved dome
          float flatDiffuse = clamp((dot(N, L1) + 0.35) / 1.35, 0.0, 1.0);
          float rimZone = smoothstep(0.09, 0.125, vLocalPos.z);

          vec3 brightCeramic = vec3(0.992, 0.992, 0.996);
          vec3 midCeramic    = vec3(0.922, 0.920, 0.942);
          vec3 deepShadow    = vec3(0.755, 0.752, 0.805);

          float domeShade = smoothstep(-0.35, 0.95, dot(N, L1));
          vec3 col = mix(deepShadow, midCeramic, smoothstep(0.0, 0.55, domeShade));
          col = mix(col, brightCeramic, smoothstep(0.45, 0.98, domeShade));

          // Keep cut plane luminous & slightly distinct from curved back shell
          vec3 faceTone = mix(vec3(0.925, 0.922, 0.945), vec3(0.992, 0.992, 0.997), flatDiffuse);
          col = mix(col, faceTone, rimZone * 0.82);

          // Soft cool fill + subtle warm floor bounce on underside
          col += vec3(0.032, 0.034, 0.048) * ndl2 * (1.0 - rimZone * 0.5);
          col += vec3(0.038, 0.032, 0.022) * pow(ndl3, 1.5);

          float spec = pow(max(dot(N, H1), 0.0), 32.0) * 0.09;
          col += vec3(spec) + vec3(0.97, 0.97, 1.0) * fresnel * 0.11;

          // Live projected contact shadows from Gold & Obsidian orbs onto the cut plane
          float gSh = orbShadow(vLocalPos, uGoldLocal, 0.135);
          float bSh = orbShadow(vLocalPos, uBlackLocal, 0.118);
          col *= (1.0 - gSh * 0.22 - bSh * 0.29);
          col += vec3(0.055, 0.035, 0.0) * gSh * 0.3;

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
          return;
        }

        if (uMode < 1.5) {
          // Brushed Luxury 24k Web4U Gold Metallic Sphere (horizon contrast + crisp softbox catchlight)
          vec3 R = reflect(-V, N);
          float envBand = smoothstep(-0.18, 0.48, R.y) - smoothstep(0.48, 0.88, R.y) * 0.18;
          vec3 deepBronze = vec3(0.36, 0.22, 0.03);
          vec3 studioGold = vec3(0.86, 0.65, 0.21);
          vec3 warmGold   = vec3(0.95, 0.81, 0.42);
          vec3 catchlight = vec3(1.0, 0.96, 0.82);

          float lam = clamp((dot(N, L1) + 0.35) / 1.35, 0.0, 1.0);
          vec3 col = mix(deepBronze, studioGold, pow(lam, 0.85));
          col = mix(col, warmGold, clamp(envBand, 0.0, 1.0) * 0.55);
          col += studioGold * pow(ndl3, 1.6) * 0.22;

          float specMain = pow(max(dot(N, H1), 0.0), 76.0);
          float specSoft = pow(max(dot(N, H1), 0.0), 18.0);
          float specFill = pow(max(dot(N, H2), 0.0), 32.0);
          col += catchlight * specMain * 0.95 + warmGold * specSoft * 0.28 + warmGold * specFill * 0.25;
          col += warmGold * fresnel * 0.34;

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
          return;
        }

        // Satin Obsidian Black Ceramic Sphere (deep rich black with studio softbox & warm gold bounce)
        vec3 baseObs = vec3(0.03, 0.035, 0.048);
        vec3 colObs = baseObs + vec3(0.085, 0.095, 0.125) * pow(ndl1, 1.3) + vec3(0.04, 0.045, 0.065) * ndl2;
        float specO1 = pow(max(dot(N, H1), 0.0), 48.0);
        float specO2 = pow(max(dot(N, H2), 0.0), 16.0);
        colObs += vec3(0.92, 0.94, 0.98) * specO1 * 0.62;
        colObs += vec3(0.24, 0.26, 0.34) * specO2 * 0.22;
        colObs += vec3(0.48, 0.38, 0.2) * fresnel * 0.22;

        gl_FragColor = vec4(clamp(colObs, 0.0, 1.0), 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const aNorm = gl.getAttribLocation(prog, 'aNorm');
    const uMVP = gl.getUniformLocation(prog, 'uMVP');
    const uModel = gl.getUniformLocation(prog, 'uModel');
    const uNormMat = gl.getUniformLocation(prog, 'uNormMat');
    const uCamPos = gl.getUniformLocation(prog, 'uCamPos');
    const uMode = gl.getUniformLocation(prog, 'uMode');
    const uGoldLocal = gl.getUniformLocation(prog, 'uGoldLocal');
    const uBlackLocal = gl.getUniformLocation(prog, 'uBlackLocal');
    const uFloatScale = gl.getUniformLocation(prog, 'uFloatScale');
    const uKeyDirX = gl.getUniformLocation(prog, 'uKeyDirX');

    function createBuffers(posArr, normArr, idxArr) {
      const pb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(posArr), gl.STATIC_DRAW);

      const nb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normArr), gl.STATIC_DRAW);

      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idxArr), gl.STATIC_DRAW);

      return { pb, nb, ib, count: idxArr.length };
    }

    // Build exact C1-smooth beveled sliced sphere around Z-axis (sculpted deep bevel cut)
    function buildSlicedSphere() {
      const R = 0.92;
      const bevel = 0.062;
      const zFlat = 0.12;
      const rCenter = R - bevel;
      const zc = zFlat - bevel;
      const rc = Math.sqrt(rCenter * rCenter - zc * zc);
      const thetaJoin = Math.atan2(rc, zc);

      const profile = [];
      const discRings = 10;
      for (let i = 0; i <= discRings; i++) {
        const f = i / discRings;
        profile.push({ r: rc * f, z: zFlat, nr: 0, nz: 1 });
      }
      const bevelRings = 8;
      for (let i = 1; i <= bevelRings; i++) {
        const a = (i / bevelRings) * thetaJoin;
        profile.push({
          r: rc + bevel * Math.sin(a),
          z: zc + bevel * Math.cos(a),
          nr: Math.sin(a),
          nz: Math.cos(a)
        });
      }
      const domeRings = 50;
      for (let i = 1; i <= domeRings; i++) {
        const phi = thetaJoin + (i / domeRings) * (Math.PI - thetaJoin);
        profile.push({
          r: R * Math.sin(phi),
          z: R * Math.cos(phi),
          nr: Math.sin(phi),
          nz: Math.cos(phi)
        });
      }

      const segs = 96;
      const pos = [];
      const norm = [];
      const idx = [];
      for (let row = 0; row < profile.length; row++) {
        const p = profile[row];
        for (let col = 0; col <= segs; col++) {
          const u = (col / segs) * Math.PI * 2;
          const cu = Math.cos(u);
          const su = Math.sin(u);
          pos.push(p.r * cu, p.r * su, p.z);
          norm.push(p.nr * cu, p.nr * su, p.nz);
        }
      }
      const stride = segs + 1;
      for (let row = 0; row < profile.length - 1; row++) {
        for (let col = 0; col < segs; col++) {
          const a = row * stride + col;
          const b = a + stride;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      return createBuffers(pos, norm, idx);
    }

    function buildSphere(radius, rings, segs) {
      const pos = [];
      const norm = [];
      const idx = [];
      for (let r = 0; r <= rings; r++) {
        const phi = (r / rings) * Math.PI;
        const sp = Math.sin(phi);
        const cp = Math.cos(phi);
        for (let s = 0; s <= segs; s++) {
          const th = (s / segs) * Math.PI * 2;
          const ct = Math.cos(th);
          const st = Math.sin(th);
          const nx = sp * ct;
          const ny = cp;
          const nz = sp * st;
          pos.push(radius * nx, radius * ny, radius * nz);
          norm.push(nx, ny, nz);
        }
      }
      const stride = segs + 1;
      for (let r = 0; r < rings; r++) {
        for (let s = 0; s < segs; s++) {
          const a = r * stride + s;
          const b = a + stride;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      return createBuffers(pos, norm, idx);
    }

    function buildShadowQuad() {
      const pos = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0];
      const norm = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];
      const idx = [0, 1, 2, 0, 2, 3];
      return createBuffers(pos, norm, idx);
    }

    const slicedMesh = buildSlicedSphere();
    const goldOrbMesh = buildSphere(0.132, 32, 44);
    const blackOrbMesh = buildSphere(0.112, 32, 44);
    const shadowMesh = buildShadowQuad();

    // Minimal 4x4 matrix math helpers (column-major Float32Array)
    function matIdentity() {
      return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    }
    function matMul(a, b) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          out[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return out;
    }
    function matTranslate(x, y, z) {
      const m = matIdentity();
      m[12] = x; m[13] = y; m[14] = z;
      return m;
    }
    function matScale(sx, sy, sz) {
      const m = matIdentity();
      m[0] = sx; m[5] = sy; m[10] = sz;
      return m;
    }
    function matRotX(rad) {
      const m = matIdentity();
      const c = Math.cos(rad); const s = Math.sin(rad);
      m[5] = c; m[6] = s; m[9] = -s; m[10] = c;
      return m;
    }
    function matRotY(rad) {
      const m = matIdentity();
      const c = Math.cos(rad); const s = Math.sin(rad);
      m[0] = c; m[2] = -s; m[8] = s; m[10] = c;
      return m;
    }
    function matRotZ(rad) {
      const m = matIdentity();
      const c = Math.cos(rad); const s = Math.sin(rad);
      m[0] = c; m[1] = s; m[4] = -s; m[5] = c;
      return m;
    }
    function matPerspective(fovRad, aspect, near, far) {
      const f = 1.0 / Math.tan(fovRad * 0.5);
      const nf = 1.0 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, (2 * far * near) * nf, 0
      ]);
    }
    function normMat3(m) {
      return new Float32Array([
        m[0], m[1], m[2],
        m[4], m[5], m[6],
        m[8], m[9], m[10]
      ]);
    }

    function drawMesh(mesh, modelMat, vpMat, modeVal) {
      const mvp = matMul(vpMat, modelMat);
      gl.uniformMatrix4fv(uModel, false, modelMat);
      gl.uniformMatrix4fv(uMVP, false, mvp);
      gl.uniformMatrix3fv(uNormMat, false, normMat3(modelMat));
      gl.uniform1f(uMode, modeVal);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.pb);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nb);
      gl.enableVertexAttribArray(aNorm);
      gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    const isRtl = document.documentElement.dir === 'rtl';
    let yaw = isRtl ? 0.90 : -0.90;
    let pitch = -0.22;
    let targetHoverX = 0;
    let targetHoverY = 0;
    let curHoverX = 0;
    let curHoverY = 0;
    let dragVelX = 0;
    let dragVelY = 0;
    let dragging = false;
    let lastPX = 0;
    let lastPY = 0;
    let visible = true;

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastPX = e.clientX;
      lastPY = e.clientY;
      stage.classList.add('is-grabbing');
    });
    window.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = e.clientX - lastPX;
        const dy = e.clientY - lastPY;
        lastPX = e.clientX;
        lastPY = e.clientY;
        dragVelY = dx * 0.0085;
        dragVelX = dy * 0.0065;
        yaw += dragVelY;
        pitch = Math.max(-1.05, Math.min(0.45, pitch + dragVelX));
      } else {
        const r = stage.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * 0.5)) / Math.max(r.width, 420)));
        const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.5)) / Math.max(r.height, 420)));
        targetHoverY = nx * 0.24;
        targetHoverX = ny * 0.16;
      }
    }, { passive: true });
    const endDrag = () => {
      if (dragging) {
        dragging = false;
        stage.classList.remove('is-grabbing');
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, Math.round((rect.width || 480) * dpr));
      const h = Math.max(240, Math.round((rect.height || 480) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(stage);
    }
    resize();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        if (entries[0]) visible = entries[0].isIntersecting;
      }, { rootMargin: '80px' }).observe(stage);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const start = performance.now();
    let frameDrawn = false;
    let rafId = 0;

    function render(now) {
      const t = reduceMotion ? 0 : (now - start) * 0.001;
      if (!visible && frameDrawn) {
        rafId = requestAnimationFrame(render);
        return;
      }

      if (!dragging && !reduceMotion) {
        yaw += dragVelY;
        pitch = Math.max(-1.05, Math.min(0.45, pitch + dragVelX));
        dragVelY *= 0.94;
        dragVelX *= 0.94;
      }
      curHoverX += (targetHoverX - curHoverX) * 0.08;
      curHoverY += (targetHoverY - curHoverY) * 0.08;

      const camPos = [0, 0.04, 4.3];
      const proj = matPerspective(0.54, canvas.width / Math.max(1, canvas.height), 0.5, 20.0);
      const view = matTranslate(-camPos[0], -camPos[1], -camPos[2]);
      const vp = matMul(proj, view);

      const floatY = reduceMotion ? 0 : Math.sin(t * 1.15) * 0.048;
      const autoYaw = reduceMotion ? 0 : Math.sin(t * 0.52) * 0.20;
      const autoPitch = reduceMotion ? 0 : Math.cos(t * 0.38) * 0.09;
      const autoRoll = reduceMotion ? 0 : Math.sin(t * 0.44) * 0.06;

      const sculpRot = matMul(
        matRotY(yaw + autoYaw + curHoverY),
        matMul(matRotX(pitch + autoPitch + curHoverX), matRotZ((isRtl ? -0.22 : 0.22) + autoRoll))
      );
      const sculpModel = matMul(matTranslate(0, floatY, 0), sculpRot);

      // Orbiting 24k Gold & Obsidian Black spheres in sliced disc local coordinates
      const gx = (isRtl ? -0.18 : 0.18) + Math.sin(t * 0.78) * 0.10;
      const gy = 0.44 + Math.cos(t * 0.62) * 0.09;
      const gz = 0.12 + 0.132 * 0.93 + Math.sin(t * 1.45) * 0.018;

      const bx = (isRtl ? 0.26 : -0.26) + Math.cos(t * 0.68 + 1.1) * 0.09;
      const by = -0.26 + Math.sin(t * 0.58 + 0.6) * 0.08;
      const bz = 0.12 + 0.112 * 0.94 + Math.cos(t * 1.25 + 0.9) * 0.016;

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(uCamPos, camPos[0], camPos[1], camPos[2]);
      gl.uniform3f(uGoldLocal, gx, gy, gz);
      gl.uniform3f(uBlackLocal, bx, by, bz);
      gl.uniform1f(uFloatScale, 1.0 - floatY * 2.1);
      gl.uniform1f(uKeyDirX, isRtl ? 1.0 : -1.0);

      // Floor contact shadow (no depth write / backface cull off)
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      const shMat = matMul(matTranslate(0.05, -0.98, -0.05), matMul(matRotX(-Math.PI * 0.48), matScale(1.02, 0.55, 1.0)));
      drawMesh(shadowMesh, shMat, vp, 3.0);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);

      // Main white sliced ceramic sphere
      drawMesh(slicedMesh, sculpModel, vp, 0.0);

      // Gold orb & Obsidian black orb attached smoothly to sliced sculpture space
      const goldMat = matMul(sculpModel, matTranslate(gx, gy, gz));
      drawMesh(goldOrbMesh, goldMat, vp, 1.0);

      const blackMat = matMul(sculpModel, matTranslate(bx, by, bz));
      drawMesh(blackOrbMesh, blackMat, vp, 2.0);

      if (!frameDrawn) {
        frameDrawn = true;
        stage.classList.add('is-webgl-ready');
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(render);
      }
    }

    rafId = requestAnimationFrame(render);

    document.addEventListener('visibilitychange', () => {
      if (reduceMotion) return;
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    });

    return true;
  }

  const heroWebGLStages = [...document.querySelectorAll('[data-clay-hero-webgl]')];
  const initializedWebGL = new Set();
  for (const hs of heroWebGLStages) {
    if (initHeroWebGL(hs)) initializedWebGL.add(hs);
  }

  /* ------------------------------------------------------------------------
     2. Smooth 3D Tilt & Floating Physics for Static-Render Clay Stages
     ------------------------------------------------------------------------ */
  const stages = [...document.querySelectorAll('.clay-3d-stage')].filter((s) => !initializedWebGL.has(s));
  if (!stages.length) return;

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
