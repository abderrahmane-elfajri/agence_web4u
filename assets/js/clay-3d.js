(function () {
  const stages = [...document.querySelectorAll('[data-clay-3d]')];
  if (!stages.length) return;

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const variantMap = {
    hero: 0,
    services: 1,
    portfolio: 2,
    about: 3,
    contact: 4,
    blog: 4
  };

  const VERT_SRC = [
    'attribute vec2 a_pos;',
    'varying vec2 v_uv;',
    'void main() {',
    '  v_uv = a_pos * 0.5 + 0.5;',
    '  gl_Position = vec4(a_pos, 0.0, 1.0);',
    '}'
  ].join('\n');

  const FRAG_SRC = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'varying vec2 v_uv;',
    'uniform vec2 u_res;',
    'uniform float u_time;',
    'uniform vec2 u_rot;',
    'uniform float u_theme;',
    'uniform float u_variant;',
    '',
    'mat2 rot(float a) {',
    '  float c = cos(a), s = sin(a);',
    '  return mat2(c, -s, s, c);',
    '}',
    '',
    'vec2 sminMat(vec2 a, vec2 b, float k) {',
    '  float h = clamp(0.5 + 0.5 * (b.x - a.x) / k, 0.0, 1.0);',
    '  float d = mix(b.x, a.x, h) - k * h * (1.0 - h);',
    '  float m = mix(b.y, a.y, h);',
    '  return vec2(d, m);',
    '}',
    '',
    'vec2 opU(vec2 a, vec2 b) {',
    '  return (a.x < b.x) ? a : b;',
    '}',
    '',
    'float sdSphere(vec3 p, float r) {',
    '  return length(p) - r;',
    '}',
    '',
    'float sdTorus(vec3 p, vec2 t) {',
    '  vec2 q = vec2(length(p.xz) - t.x, p.y);',
    '  return length(q) - t.y;',
    '}',
    '',
    'float sdOctahedron(vec3 p, float s) {',
    '  p = abs(p);',
    '  return (p.x + p.y + p.z - s) * 0.57735027;',
    '}',
    '',
    'vec2 mapScene(vec3 p) {',
    '  p.yz *= rot(u_rot.x);',
    '  p.xz *= rot(u_rot.y);',
    '',
    '  if (u_variant < 0.5) {',
    '    // Hero: Twisted Clay & Brushed Gold Torus + Orbiting Pearls',
    '    vec3 tp = p;',
    '    tp.xy *= rot(0.55 + sin(u_time * 0.6) * 0.14);',
    '    tp.yz *= rot(tp.x * 1.1 + u_time * 0.35);',
    '    float dRing = sdTorus(tp, vec2(0.84, 0.24));',
    '    vec3 rp = p;',
    '    rp.xz *= rot(-u_time * 0.5);',
    '    rp.xy *= rot(1.05);',
    '    float dGoldRing = sdTorus(rp, vec2(1.02, 0.085));',
    '    vec3 b1 = p - vec3(cos(u_time * 0.85) * 0.92, sin(u_time * 1.1) * 0.36, sin(u_time * 0.85) * 0.92);',
    '    vec3 b2 = p - vec3(-cos(u_time * 0.7) * 0.58, -sin(u_time * 0.9) * 0.54, -sin(u_time * 0.7) * 0.58);',
    '    vec2 res = sminMat(vec2(dRing, 0.0), vec2(sdSphere(b2, 0.34), 0.15), 0.32);',
    '    res = opU(res, vec2(dGoldRing, 1.0));',
    '    res = sminMat(res, vec2(sdSphere(b1, 0.23), 1.0), 0.14);',
    '    return res;',
    '  } else if (u_variant < 1.5) {',
    '    // Services: Gyroscopic Kinetic Rings + Gold Core',
    '    float dCore = sdSphere(p, 0.42 + 0.03 * sin(u_time * 1.4));',
    '    vec3 r1 = p; r1.xy *= rot(0.65 + u_time * 0.35); r1.yz *= rot(0.5);',
    '    vec3 r2 = p; r2.yz *= rot(-0.75 - u_time * 0.42); r2.xz *= rot(0.9);',
    '    vec3 r3 = p; r3.xz *= rot(u_time * 0.28); r3.xy *= rot(-0.35);',
    '    vec2 res = vec2(dCore, 1.0);',
    '    res = opU(res, vec2(sdTorus(r1, vec2(0.88, 0.11)), 0.0));',
    '    res = opU(res, vec2(sdTorus(r2, vec2(1.06, 0.08)), 1.0));',
    '    res = opU(res, vec2(sdTorus(r3, vec2(0.68, 0.07)), 0.25));',
    '    return res;',
    '  } else if (u_variant < 2.5) {',
    '    // Portfolio: Sculpted Chamfered Rhombic Jewel + Orbiting Spheres',
    '    vec3 cp = p;',
    '    cp.xz *= rot(u_time * 0.38);',
    '    cp.xy *= rot(0.38 + sin(u_time * 0.5) * 0.12);',
    '    float dGem = sdOctahedron(cp, 1.05) - 0.11;',
    '    vec3 orbA = p - vec3(cos(u_time * 0.9) * 1.02, sin(u_time * 0.9) * 0.42, sin(u_time * 0.9) * 1.02);',
    '    vec3 orbB = p - vec3(-cos(u_time * 0.75) * 0.88, -sin(u_time * 1.0) * 0.48, -sin(u_time * 0.75) * 0.88);',
    '    vec2 res = vec2(dGem, 1.0);',
    '    res = sminMat(res, vec2(sdSphere(orbA, 0.24), 0.0), 0.16);',
    '    res = sminMat(res, vec2(sdSphere(orbB, 0.20), 0.85), 0.14);',
    '    return res;',
    '  } else if (u_variant < 3.5) {',
    '    // About: Organic Merged 3-Sphere Clay Sculpture',
    '    float t = u_time * 0.8;',
    '    vec3 s1 = p - vec3(sin(t) * 0.28, cos(t * 0.9) * 0.24, 0.18);',
    '    vec3 s2 = p - vec3(-0.46 + cos(t * 0.7) * 0.16, -0.22 + sin(t) * 0.18, -0.15);',
    '    vec3 s3 = p - vec3(0.45, -0.28, 0.25 * cos(t * 0.85));',
    '    vec2 res = sminMat(vec2(sdSphere(s1, 0.56), 1.0), vec2(sdSphere(s2, 0.46), 0.0), 0.36);',
    '    res = sminMat(res, vec2(sdSphere(s3, 0.38), 0.65), 0.32);',
    '    return res;',
    '  } else {',
    '    // Contact / Blog: Tilted Gold Ring + Tactile Ceramic Sphere',
    '    vec3 rp = p;',
    '    rp.xy *= rot(0.7 + sin(u_time * 0.55) * 0.18);',
    '    rp.yz *= rot(0.55 + u_time * 0.25);',
    '    float dCore = sdSphere(p - vec3(0.0, sin(u_time) * 0.09, 0.0), 0.46);',
    '    float dHalo = sdTorus(rp, vec2(0.95, 0.13));',
    '    return sminMat(vec2(dCore, 0.0), vec2(dHalo, 1.0), 0.12);',
    '  }',
    '}',
    '',
    'vec3 calcNormal(vec3 p) {',
    '  const float e = 0.0025;',
    '  return normalize(vec3(',
    '    mapScene(p + vec3(e, 0.0, 0.0)).x - mapScene(p - vec3(e, 0.0, 0.0)).x,',
    '    mapScene(p + vec3(0.0, e, 0.0)).x - mapScene(p - vec3(0.0, e, 0.0)).x,',
    '    mapScene(p + vec3(0.0, 0.0, e)).x - mapScene(p - vec3(0.0, 0.0, e)).x',
    '  ));',
    '}',
    '',
    'void main() {',
    '  vec2 uv = (v_uv * 2.0 - 1.0);',
    '  uv.x *= u_res.x / max(u_res.y, 1.0);',
    '',
    '  vec3 ro = vec3(0.0, 0.0, 3.35);',
    '  vec3 rd = normalize(vec3(uv, -1.65));',
    '',
    '  float t = 0.0;',
    '  float minD = 99.0;',
    '  float matId = 0.0;',
    '  bool hit = false;',
    '',
    '  for (int i = 0; i < 52; i++) {',
    '    vec3 p = ro + rd * t;',
    '    vec2 res = mapScene(p);',
    '    minD = min(minD, res.x);',
    '    if (res.x < 0.0025) {',
    '      hit = true;',
    '      matId = res.y;',
    '      break;',
    '    }',
    '    t += res.x * 0.92;',
    '    if (t > 6.5) break;',
    '  }',
    '',
    '  vec3 goldCol = mix(vec3(0.95, 0.76, 0.31), vec3(0.84, 0.60, 0.14), u_theme);',
    '  vec3 goldSpec = mix(vec3(1.0, 0.93, 0.72), vec3(1.0, 0.95, 0.78), u_theme);',
    '  vec3 bodyCol = mix(vec3(0.075, 0.095, 0.14), vec3(0.90, 0.93, 0.97), u_theme);',
    '  vec3 rimCol = mix(vec3(0.98, 0.84, 0.48), vec3(0.75, 0.54, 0.10), u_theme);',
    '',
    '  if (!hit) {',
    '    // Subtle warm gold halo glow around sculpture edges with clean alpha fade',
    '    float glow = exp(-minD * 5.2) * 0.24;',
    '    vec3 gCol = mix(goldCol, rimCol, 0.5);',
    '    gl_FragColor = vec4(gCol * glow, glow);',
    '    return;',
    '  }',
    '',
    '  vec3 p = ro + rd * t;',
    '  vec3 N = calcNormal(p);',
    '  vec3 V = -rd;',
    '  vec3 L1 = normalize(vec3(1.2, 1.4, 1.3));',
    '  vec3 L2 = normalize(vec3(-1.4, -0.7, 0.6));',
    '',
    '  float diff1 = max(dot(N, L1), 0.0);',
    '  float diff2 = max(dot(N, L2), 0.0);',
    '  vec3 H1 = normalize(L1 + V);',
    '  float specPow = mix(22.0, 44.0, matId);',
    '  float spec = pow(max(dot(N, H1), 0.0), specPow);',
    '  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);',
    '',
    '  vec3 base = mix(bodyCol, goldCol, clamp(matId, 0.0, 1.0));',
    '  vec3 ambient = base * mix(0.28, 0.48, u_theme);',
    '  vec3 coolFill = mix(vec3(0.24, 0.34, 0.58), vec3(0.62, 0.72, 0.88), u_theme);',
    '',
    '  vec3 col = ambient;',
    '  col += base * diff1 * 0.85;',
    '  col += base * coolFill * diff2 * 0.38;',
    '  col += mix(vec3(1.0), goldSpec, matId) * spec * mix(0.45, 0.95, matId);',
    '  col += rimCol * fresnel * mix(0.55, 0.72, matId);',
    '',
    '  col = col / (col + vec3(0.68));',
    '  col = pow(col, vec3(0.92));',
    '  float edgeAA = smoothstep(0.0, 0.08, max(dot(N, V), 0.0));',
    '  float alpha = mix(0.65, 1.0, edgeAA);',
    '  gl_FragColor = vec4(col * alpha, alpha);',
    '}'
  ].join('\n');

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createFallback2DRenderer(canvas, variant) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const ringNodes = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      ringNodes.push({
        x: Math.cos(a) * 0.95,
        y: Math.sin(a * (variant === 0 ? 2 : 1)) * 0.42,
        z: Math.sin(a) * 0.95,
        r: variant === 3 ? 0.35 : 0.14,
        gold: i % 3 === 0
      });
    }

    return function render2D(time, rotX, rotY, isLight) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w, h) * 0.31;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const cyRot = Math.cos(rotY + time * 0.35);
      const syRot = Math.sin(rotY + time * 0.35);
      const cxRot = Math.cos(rotX);
      const sxRot = Math.sin(rotX);

      const projected = ringNodes.map((n) => {
        const x1 = n.x * cyRot - n.z * syRot;
        const z1 = n.x * syRot + n.z * cyRot;
        const y2 = n.y * cxRot - z1 * sxRot;
        const z2 = n.y * sxRot + z1 * cxRot;
        const depth = 3.2 / (3.2 - z2);
        return {
          sx: cx + x1 * scale * depth,
          sy: cy + y2 * scale * depth,
          sr: n.r * scale * depth,
          z: z2,
          gold: n.gold
        };
      }).sort((a, b) => a.z - b.z);

      for (const pt of projected) {
        const grad = ctx.createRadialGradient(
          pt.sx - pt.sr * 0.32, pt.sy - pt.sr * 0.32, pt.sr * 0.08,
          pt.sx, pt.sy, pt.sr
        );
        if (pt.gold) {
          grad.addColorStop(0, '#fff4cc');
          grad.addColorStop(0.45, '#f2c14f');
          grad.addColorStop(1, '#855b00');
        } else if (isLight) {
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.55, '#dbe3ef');
          grad.addColorStop(1, '#94a3b8');
        } else {
          grad.addColorStop(0, '#475569');
          grad.addColorStop(0.5, '#1e293b');
          grad.addColorStop(1, '#070a10');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, Math.max(2, pt.sr), 0, Math.PI * 2);
        ctx.fill();
      }
    };
  }

  function initStage(stage) {
    const canvas = stage.querySelector('canvas');
    if (!canvas) return null;

    const variantName = stage.dataset.clay3d || 'hero';
    const variant = variantMap[variantName] ?? 0;

    let gl = null;
    let prog = null;
    let render2D = null;
    let uRes, uTime, uRot, uTheme, uVariant;

    try {
      gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      gl = null;
    }

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          prog = null;
        }
      }
      if (prog) {
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        uRes = gl.getUniformLocation(prog, 'u_res');
        uTime = gl.getUniformLocation(prog, 'u_time');
        uRot = gl.getUniformLocation(prog, 'u_rot');
        uTheme = gl.getUniformLocation(prog, 'u_theme');
        uVariant = gl.getUniformLocation(prog, 'u_variant');
      } else {
        gl = null;
      }
    }

    if (!gl) {
      render2D = createFallback2DRenderer(canvas, variant);
    }

    const state = {
      visible: true,
      width: 0,
      height: 0,
      rotX: 0.25,
      rotY: -0.35,
      dragX: 0.25,
      dragY: -0.35,
      hoverX: 0,
      hoverY: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      spinVelY: 0
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(120, Math.round(rect.width * dpr));
      const h = Math.max(120, Math.round(rect.height * dpr));
      if (w !== state.width || h !== state.height) {
        state.width = w;
        state.height = h;
        canvas.width = w;
        canvas.height = h;
        if (gl) gl.viewport(0, 0, w, h);
      }
    };

    stage.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      stage.classList.add('is-grabbing');
    });

    window.addEventListener('pointermove', (e) => {
      if (state.dragging) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        state.dragY += dx * 0.012;
        state.dragX = Math.max(-1.1, Math.min(1.1, state.dragX + dy * 0.009));
        state.spinVelY = dx * 0.0025;
        return;
      }
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - (rect.left + rect.width * 0.5)) / Math.max(rect.width, 320);
      const ny = (e.clientY - (rect.top + rect.height * 0.5)) / Math.max(rect.height, 320);
      state.hoverY = Math.max(-0.85, Math.min(0.85, nx)) * 0.45;
      state.hoverX = Math.max(-0.65, Math.min(0.65, ny)) * 0.35;
    }, { passive: true });

    const stopDrag = () => {
      if (state.dragging) {
        state.dragging = false;
        stage.classList.remove('is-grabbing');
      }
    };
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    return {
      stage,
      state,
      render(nowSec) {
        if (!state.visible && !reduceMotion) return;
        resize();
        state.dragY += state.spinVelY;
        state.spinVelY *= 0.94;
        const targetX = Math.max(-1.15, Math.min(1.15, state.dragX + state.hoverX));
        const targetY = state.dragY + state.hoverY;
        state.rotX += (targetX - state.rotX) * 0.08;
        state.rotY += (targetY - state.rotY) * 0.08;
        const isLight = root.dataset.theme === 'light';

        if (gl && prog) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform2f(uRes, state.width, state.height);
          gl.uniform1f(uTime, nowSec);
          gl.uniform2f(uRot, state.rotX, state.rotY);
          gl.uniform1f(uTheme, isLight ? 1.0 : 0.0);
          gl.uniform1f(uVariant, variant);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } else if (render2D) {
          render2D(nowSec, state.rotX, state.rotY, isLight);
        }
      }
    };
  }

  const instances = stages.map(initStage).filter(Boolean);
  if (!instances.length) return;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const inst = instances.find((item) => item.stage === entry.target);
        if (inst) inst.state.visible = entry.isIntersecting;
      }
    }, { rootMargin: '80px' });
    instances.forEach((inst) => io.observe(inst.stage));
  }

  if (reduceMotion) {
    instances.forEach((inst) => inst.render(0.4));
    const themeObs = new MutationObserver(() => instances.forEach((inst) => inst.render(0.4)));
    themeObs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return;
  }

  let rafId = 0;
  const start = performance.now();
  function loop(now) {
    const sec = (now - start) * 0.001;
    for (const inst of instances) {
      inst.render(sec);
    }
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  });
})();
