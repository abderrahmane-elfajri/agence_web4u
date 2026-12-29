(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isRtl = document.documentElement.dir === 'rtl';

  /* ------------------------------------------------------------------------
     Shared Matrix Math & Procedural Geometry Builders
     ------------------------------------------------------------------------ */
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

  function createWebGLContext(canvas) {
    try {
      const opts = { alpha: true, antialias: true, powerPreference: 'high-performance', premultipliedAlpha: true, preserveDrawingBuffer: true };
      return canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    } catch (_) {
      return null;
    }
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    return sh;
  }

  function createBuffers(gl, posArr, normArr, idxArr) {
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

  function buildSlicedSphere(gl) {
    const R = 0.92;
    const bevel = 0.062;
    const zFlat = 0.12;
    const rCenter = R - bevel;
    const zc = zFlat - bevel;
    const rc = Math.sqrt(rCenter * rCenter - zc * zc);
    const thetaJoin = Math.atan2(rc, zc);

    const profile = [];
    for (let i = 0; i <= 10; i++) {
      profile.push({ r: rc * (i / 10), z: zFlat, nr: 0, nz: 1 });
    }
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * thetaJoin;
      profile.push({ r: rc + bevel * Math.sin(a), z: zc + bevel * Math.cos(a), nr: Math.sin(a), nz: Math.cos(a) });
    }
    for (let i = 1; i <= 50; i++) {
      const phi = thetaJoin + (i / 50) * (Math.PI - thetaJoin);
      profile.push({ r: R * Math.sin(phi), z: R * Math.cos(phi), nr: Math.sin(phi), nz: Math.cos(phi) });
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
    return createBuffers(gl, pos, norm, idx);
  }

  function buildSphere(gl, radius, rings, segs) {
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
    return createBuffers(gl, pos, norm, idx);
  }

  function buildTorus(gl, majorR, tubeR, segU, segV) {
    const pos = [];
    const norm = [];
    const idx = [];
    for (let vIdx = 0; vIdx <= segV; vIdx++) {
      const v = (vIdx / segV) * Math.PI * 2;
      const cv = Math.cos(v);
      const sv = Math.sin(v);
      for (let uIdx = 0; uIdx <= segU; uIdx++) {
        const u = (uIdx / segU) * Math.PI * 2;
        const cu = Math.cos(u);
        const su = Math.sin(u);
        const x = (majorR + tubeR * cv) * cu;
        const y = tubeR * sv;
        const z = (majorR + tubeR * cv) * su;
        pos.push(x, y, z);
        norm.push(cv * cu, sv, cv * su);
      }
    }
    const stride = segU + 1;
    for (let r = 0; r < segV; r++) {
      for (let s = 0; s < segU; s++) {
        const a = r * stride + s;
        const b = a + stride;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return createBuffers(gl, pos, norm, idx);
  }

  function buildTorusKnot(gl, p, q, scale, tubeR, segU, segV) {
    const vNormalize = (v) => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    };
    const vCross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
    const pointAt = (u) => {
      const cu = Math.cos(u);
      const su = Math.sin(u);
      const qu = q * u;
      const cqu = Math.cos(qu);
      const squ = Math.sin(qu);
      const pu = p * u;
      const r = (0.56 + 0.24 * cqu) * scale;
      return [
        r * Math.cos(pu),
        0.27 * scale * squ,
        r * Math.sin(pu)
      ];
    };

    const centers = [];
    const tangents = [];
    const eps = 0.002;
    for (let i = 0; i <= segU; i++) {
      const u = (i / segU) * Math.PI * 2;
      centers.push(pointAt(u));
      const p1 = pointAt(u - eps);
      const p2 = pointAt(u + eps);
      tangents.push(vNormalize([p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]]));
    }

    // Parallel-transport (Bishop) frame so there is never an inflection twist artifact
    let prevT = tangents[0];
    const ref = Math.abs(prevT[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
    let prevN = vNormalize(vCross(prevT, ref));

    const pos = [];
    const norm = [];
    const idx = [];
    for (let i = 0; i <= segU; i++) {
      const T = tangents[i];
      if (i > 0) {
        const dot = Math.max(-1, Math.min(1, prevT[0] * T[0] + prevT[1] * T[1] + prevT[2] * T[2]));
        if (dot < 0.99999) {
          const axis = vNormalize(vCross(prevT, T));
          const ang = Math.acos(dot);
          const c = Math.cos(ang);
          const s = Math.sin(ang);
          const k = 1 - c;
          const [ax, ay, az] = axis;
          const [nx, ny, nz] = prevN;
          prevN = vNormalize([
            nx * (c + ax * ax * k) + ny * (ax * ay * k - az * s) + nz * (ax * az * k + ay * s),
            nx * (ay * ax * k + az * s) + ny * (c + ay * ay * k) + nz * (ay * az * k - ax * s),
            nx * (az * ax * k - ay * s) + ny * (az * ay * k + ax * s) + nz * (c + az * az * k)
          ]);
        }
        prevT = T;
      }
      const B = vNormalize(vCross(T, prevN));
      const C = centers[i];
      for (let j = 0; j <= segV; j++) {
        const v = (j / segV) * Math.PI * 2;
        const cv = Math.cos(v);
        const sv = Math.sin(v);
        const nx = cv * prevN[0] + sv * B[0];
        const ny = cv * prevN[1] + sv * B[1];
        const nz = cv * prevN[2] + sv * B[2];
        pos.push(C[0] + tubeR * nx, C[1] + tubeR * ny, C[2] + tubeR * nz);
        norm.push(nx, ny, nz);
      }
    }

    const stride = segV + 1;
    for (let r = 0; r < segU; r++) {
      for (let s = 0; s < segV; s++) {
        const a = r * stride + s;
        const b = a + stride;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    return createBuffers(gl, pos, norm, idx);
  }

  function buildFacetedPrism(gl) {
    // Sleek 6-sided faceted crystal octahedron with top & bottom pyramids (clean architectural prism)
    const sides = 6;
    const radius = 0.62;
    const beltY = 0.14;
    const apexY = 0.94;
    const pos = [];
    const norm = [];
    const idx = [];
    let vert = 0;

    function addTri(a, b, c) {
      const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2];
      const vx = c[0] - a[0]; const vy = c[1] - a[1]; const vz = c[2] - a[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
      idx.push(vert, vert + 1, vert + 2);
      vert += 3;
    }

    const top = [0, apexY, 0];
    const bot = [0, -apexY, 0];
    for (let i = 0; i < sides; i++) {
      const a1 = (i / sides) * Math.PI * 2;
      const a2 = ((i + 1) / sides) * Math.PI * 2;
      const u1 = [radius * Math.cos(a1), beltY, radius * Math.sin(a1)];
      const u2 = [radius * Math.cos(a2), beltY, radius * Math.sin(a2)];
      const l1 = [radius * Math.cos(a1 + 0.12), -beltY, radius * Math.sin(a1 + 0.12)];
      const l2 = [radius * Math.cos(a2 + 0.12), -beltY, radius * Math.sin(a2 + 0.12)];
      // Counter-clockwise winding viewed from outside
      addTri(top, u2, u1);
      addTri(u1, u2, l2);
      addTri(u1, l2, l1);
      addTri(l1, l2, bot);
    }
    return createBuffers(gl, pos, norm, idx);
  }

  function buildShadowQuad(gl) {
    const pos = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0];
    const norm = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];
    const idx = [0, 1, 2, 0, 2, 3];
    return createBuffers(gl, pos, norm, idx);
  }

  const VS_SRC = `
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

  const FS_SRC = `
    precision mediump float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec3 vLocalPos;

    uniform vec3 uCamPos;
    uniform float uMode; // 0 = porcelain slice, 1 = 24k gold, 2 = satin obsidian, 3 = soft floor shadow
    uniform vec3 uGoldLocal;
    uniform vec3 uBlackLocal;
    uniform float uFloatScale;
    uniform float uKeyDirX;
    uniform float uCastOrbs;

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
        float alpha = exp(-r * r * 3.1) * 0.23 * uFloatScale;
        alpha *= smoothstep(1.0, 0.25, r);
        vec3 shCol = vec3(0.07, 0.07, 0.11);
        gl_FragColor = vec4(shCol * alpha, alpha);
        return;
      }

      vec3 N = normalize(vWorldNorm);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 L1 = normalize(vec3(uKeyDirX * 0.86, 0.68, 0.54));
      vec3 L2 = normalize(vec3(-uKeyDirX * 0.64, 0.22, 0.42));
      vec3 L3 = normalize(vec3(0.15, -0.88, 0.25));

      float ndl1 = max(dot(N, L1), 0.0);
      float ndl2 = max(dot(N, L2), 0.0);
      float ndl3 = max(dot(N, L3), 0.0);
      float ndv = max(dot(N, V), 0.0);
      float fresnel = pow(1.0 - ndv, 2.8);

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);

      if (uMode < 0.5) {
        // Studio Ceramic Hemisphere with crisp platinum grazing rim against #F1F0F2
        float flatDiffuse = clamp((dot(N, L1) + 0.36) / 1.36, 0.0, 1.0);
        float rimZone = smoothstep(0.09, 0.125, vLocalPos.z);

        vec3 brightCeramic = vec3(0.992, 0.992, 0.997);
        vec3 midCeramic    = vec3(0.868, 0.870, 0.908);
        vec3 deepShadow    = vec3(0.555, 0.562, 0.648);

        float domeShade = smoothstep(-0.32, 0.94, dot(N, L1));
        vec3 col = mix(deepShadow, midCeramic, smoothstep(0.0, 0.52, domeShade));
        col = mix(col, brightCeramic, smoothstep(0.42, 0.96, domeShade));

        vec3 faceTone = mix(vec3(0.895, 0.895, 0.928), vec3(0.994, 0.994, 0.998), flatDiffuse);
        col = mix(col, faceTone, rimZone * 0.88);

        // Crisp cool-platinum silhouette contour + subtle warm bevel highlight
        float edgeContour = smoothstep(0.48, 0.0, ndv);
        col = mix(col, vec3(0.680, 0.686, 0.760), edgeContour * 0.44);
        col += vec3(0.08, 0.062, 0.028) * (1.0 - rimZone) * smoothstep(0.10, 0.13, vLocalPos.z) * 0.55;

        col += vec3(0.032, 0.036, 0.052) * ndl2 * (1.0 - rimZone * 0.45);
        col += vec3(0.052, 0.040, 0.022) * pow(ndl3, 1.45);

        float spec = pow(max(dot(N, H1), 0.0), 36.0) * 0.12;
        col += vec3(spec) + vec3(0.95, 0.95, 0.99) * fresnel * 0.09;

        if (uCastOrbs > 0.5) {
          float gSh = orbShadow(vLocalPos, uGoldLocal, 0.138);
          float bSh = orbShadow(vLocalPos, uBlackLocal, 0.122);
          col *= (1.0 - gSh * 0.34 - bSh * 0.42);
          col += vec3(0.065, 0.042, 0.0) * gSh * 0.35;
        }

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        return;
      }

      if (uMode < 1.5) {
        // Brushed Luxury 24k Web4U Gold
        vec3 R = reflect(-V, N);
        float envBand = smoothstep(-0.18, 0.48, R.y) - smoothstep(0.48, 0.88, R.y) * 0.18;
        vec3 deepBronze = vec3(0.32, 0.19, 0.025);
        vec3 studioGold = vec3(0.88, 0.66, 0.21);
        vec3 warmGold   = vec3(0.97, 0.83, 0.44);
        vec3 catchlight = vec3(1.0, 0.97, 0.84);

        float lam = clamp((dot(N, L1) + 0.35) / 1.35, 0.0, 1.0);
        vec3 col = mix(deepBronze, studioGold, pow(lam, 0.82));
        col = mix(col, warmGold, clamp(envBand, 0.0, 1.0) * 0.58);
        col += studioGold * pow(ndl3, 1.5) * 0.24;

        float specMain = pow(max(dot(N, H1), 0.0), 76.0);
        float specSoft = pow(max(dot(N, H1), 0.0), 18.0);
        float specFill = pow(max(dot(N, H2), 0.0), 32.0);
        col += catchlight * specMain * 0.95 + warmGold * specSoft * 0.28 + warmGold * specFill * 0.28;
        col += warmGold * fresnel * 0.38;

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        return;
      }

      // Satin Obsidian Black Ceramic (deep graphite highlight + gold rim reflection)
      vec3 baseObs = vec3(0.032, 0.038, 0.054);
      vec3 colObs = baseObs + vec3(0.095, 0.105, 0.135) * pow(ndl1, 1.25) + vec3(0.05, 0.055, 0.075) * ndl2;
      float specO1 = pow(max(dot(N, H1), 0.0), 46.0);
      float specO2 = pow(max(dot(N, H2), 0.0), 16.0);
      colObs += vec3(0.92, 0.94, 0.98) * specO1 * 0.65;
      colObs += vec3(0.26, 0.28, 0.36) * specO2 * 0.24;
      colObs += vec3(0.56, 0.42, 0.16) * fresnel * 0.28;

      gl_FragColor = vec4(clamp(colObs, 0.0, 1.0), 1.0);
    }
  `;

  function setupProgram(gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    return {
      prog,
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNorm: gl.getAttribLocation(prog, 'aNorm'),
      uMVP: gl.getUniformLocation(prog, 'uMVP'),
      uModel: gl.getUniformLocation(prog, 'uModel'),
      uNormMat: gl.getUniformLocation(prog, 'uNormMat'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uMode: gl.getUniformLocation(prog, 'uMode'),
      uGoldLocal: gl.getUniformLocation(prog, 'uGoldLocal'),
      uBlackLocal: gl.getUniformLocation(prog, 'uBlackLocal'),
      uFloatScale: gl.getUniformLocation(prog, 'uFloatScale'),
      uKeyDirX: gl.getUniformLocation(prog, 'uKeyDirX'),
      uCastOrbs: gl.getUniformLocation(prog, 'uCastOrbs')
    };
  }

  function drawMesh(gl, loc, mesh, modelMat, vpMat, modeVal) {
    const mvp = matMul(vpMat, modelMat);
    gl.uniformMatrix4fv(loc.uModel, false, modelMat);
    gl.uniformMatrix4fv(loc.uMVP, false, mvp);
    gl.uniformMatrix3fv(loc.uNormMat, false, normMat3(modelMat));
    gl.uniform1f(loc.uMode, modeVal);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.pb);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nb);
    gl.enableVertexAttribArray(loc.aNorm);
    gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  }

  function bindStageInteraction(stage, initialYaw, initialPitch) {
    const state = {
      yaw: initialYaw,
      pitch: initialPitch,
      targetHoverX: 0,
      targetHoverY: 0,
      curHoverX: 0,
      curHoverY: 0,
      dragVelX: 0,
      dragVelY: 0,
      dragging: false,
      lastPX: 0,
      lastPY: 0,
      visible: true,
      needsRedraw: true
    };

    stage.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.lastPX = e.clientX;
      state.lastPY = e.clientY;
      stage.classList.add('is-grabbing');
    });
    window.addEventListener('pointermove', (e) => {
      if (state.dragging) {
        const dx = e.clientX - state.lastPX;
        const dy = e.clientY - state.lastPY;
        state.lastPX = e.clientX;
        state.lastPY = e.clientY;
        state.dragVelY = dx * 0.0085;
        state.dragVelX = dy * 0.0065;
        state.yaw += state.dragVelY;
        state.pitch = Math.max(-1.1, Math.min(0.85, state.pitch + state.dragVelX));
      } else {
        const r = stage.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * 0.5)) / Math.max(r.width, 420)));
        const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.5)) / Math.max(r.height, 420)));
        state.targetHoverY = nx * 0.28;
        state.targetHoverX = ny * 0.20;
      }
    }, { passive: true });

    const endDrag = () => {
      if (state.dragging) {
        state.dragging = false;
        stage.classList.remove('is-grabbing');
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        if (entries[0]) state.visible = entries[0].isIntersecting;
      }, { rootMargin: '240px', threshold: 0 }).observe(stage);
    }
    return state;
  }

  function isStageNearViewport(stage, state) {
    const r = stage.getBoundingClientRect();
    const inView = r.width > 0 && r.height > 0 && r.bottom > -240 && r.top < (window.innerHeight || 900) + 240;
    if (inView) state.visible = true;
    return state.visible || inView;
  }

  function attachContextFallback(stage, canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      stage.classList.remove('is-webgl-ready');
    });
  }

  function setupResizeObserver(stage, canvas, gl, state) {
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, Math.round((rect.width || 440) * dpr));
      const h = Math.max(240, Math.round((rect.height || 440) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        if (state) state.needsRedraw = true;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(stage);
    }
    resize();
  }

  /* ------------------------------------------------------------------------
     1. Real-Time Interactive WebGL 3D Sliced Sphere + Orbiting Orbs (Hero)
     ------------------------------------------------------------------------ */
  function initHeroWebGL(stage) {
    const canvas = stage.querySelector('.clay-hero-canvas');
    if (!canvas) return false;

    const gl = createWebGLContext(canvas);
    if (!gl) return false;
    const loc = setupProgram(gl);
    if (!loc) return false;

    const slicedMesh = buildSlicedSphere(gl);
    const goldOrbMesh = buildSphere(gl, 0.132, 32, 44);
    const blackOrbMesh = buildSphere(gl, 0.112, 32, 44);
    const shadowMesh = buildShadowQuad(gl);

    const state = bindStageInteraction(stage, isRtl ? 0.86 : -0.86, -0.22);
    setupResizeObserver(stage, canvas, gl, state);
    attachContextFallback(stage, canvas);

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
      if (!isStageNearViewport(stage, state) && frameDrawn && !state.needsRedraw) {
        rafId = requestAnimationFrame(render);
        return;
      }
      state.needsRedraw = false;

      if (!state.dragging && !reduceMotion) {
        state.yaw += state.dragVelY;
        state.pitch = Math.max(-1.05, Math.min(0.65, state.pitch + state.dragVelX));
        state.dragVelY *= 0.94;
        state.dragVelX *= 0.94;
      }
      state.curHoverX += (state.targetHoverX - state.curHoverX) * 0.085;
      state.curHoverY += (state.targetHoverY - state.curHoverY) * 0.085;

      const scrollShift = reduceMotion ? 0 : Math.min(1.0, (window.scrollY || 0) / Math.max(480, window.innerHeight));
      const camPos = [0, 0.04, 4.25];
      const proj = matPerspective(0.54, canvas.width / Math.max(1, canvas.height), 0.5, 20.0);
      const view = matTranslate(-camPos[0], -camPos[1], -camPos[2]);
      const vp = matMul(proj, view);

      const floatY = reduceMotion ? 0 : Math.sin(t * 1.15) * 0.052;
      const autoYaw = reduceMotion ? 0 : Math.sin(t * 0.48) * 0.32 + scrollShift * (isRtl ? -0.36 : 0.36);
      const autoPitch = reduceMotion ? 0 : Math.cos(t * 0.38) * 0.12 - scrollShift * 0.22;
      const autoRoll = reduceMotion ? 0 : Math.sin(t * 0.42) * 0.10;

      const sculpRot = matMul(
        matRotY(state.yaw + autoYaw + state.curHoverY),
        matMul(matRotX(state.pitch + autoPitch + state.curHoverX), matRotZ((isRtl ? -0.22 : 0.22) + autoRoll))
      );
      const sculpModel = matMul(matTranslate(0, floatY, 0), sculpRot);

      // Orbiting 24k Gold & Satin Obsidian spheres gliding cleanly across the sliced face
      const gx = (isRtl ? -0.14 : 0.14) + Math.sin(t * 0.72) * 0.24;
      const gy = 0.42 + Math.cos(t * 0.58) * 0.16;
      const gz = 0.12 + 0.132 * 0.94 + Math.sin(t * 1.28) * 0.024;

      const bx = (isRtl ? 0.22 : -0.22) + Math.cos(t * 0.64 + 1.1) * 0.22;
      const by = -0.24 + Math.sin(t * 0.54 + 0.6) * 0.16;
      const bz = 0.12 + 0.112 * 0.95 + Math.cos(t * 1.15 + 0.9) * 0.022;

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(loc.uCamPos, camPos[0], camPos[1], camPos[2]);
      gl.uniform3f(loc.uGoldLocal, gx, gy, gz);
      gl.uniform3f(loc.uBlackLocal, bx, by, bz);
      gl.uniform1f(loc.uFloatScale, 1.0 - floatY * 2.0);
      gl.uniform1f(loc.uKeyDirX, isRtl ? 1.0 : -1.0);
      gl.uniform1f(loc.uCastOrbs, 1.0);

      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      const shMat = matMul(matTranslate(0.04, -0.98, -0.05), matMul(matRotX(-Math.PI * 0.48), matScale(1.04, 0.56, 1.0)));
      drawMesh(gl, loc, shadowMesh, shMat, vp, 3.0);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);

      drawMesh(gl, loc, slicedMesh, sculpModel, vp, 0.0);
      drawMesh(gl, loc, goldOrbMesh, matMul(sculpModel, matTranslate(gx, gy, gz)), vp, 1.0);
      drawMesh(gl, loc, blackOrbMesh, matMul(sculpModel, matTranslate(bx, by, bz)), vp, 2.0);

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

  /* ------------------------------------------------------------------------
     2. Real-Time Live WebGL 3D Subpage & Spotlight Objects (Helix / Orbit / Prism)
     ------------------------------------------------------------------------ */
  function initAccentWebGL(stage, variant) {
    let canvas = stage.querySelector('.clay-subpage-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'clay-subpage-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      stage.append(canvas);
    }

    const gl = createWebGLContext(canvas);
    if (!gl) return false;
    const loc = setupProgram(gl);
    if (!loc) return false;

    const shadowMesh = buildShadowQuad(gl);
    const smallGoldOrb = buildSphere(gl, 0.105, 28, 38);
    const pearlCore = buildSphere(gl, 0.28, 32, 44);

    let mainObsidian = null;
    let accentGoldRing = null;
    let secondaryTorus = null;

    if (variant === 'helix') {
      mainObsidian = buildTorusKnot(gl, 2, 3, 0.90, 0.145, 130, 18);
      accentGoldRing = buildTorus(gl, 0.85, 0.042, 72, 20);
    } else if (variant === 'prism') {
      mainObsidian = buildFacetedPrism(gl);
      accentGoldRing = buildTorus(gl, 0.84, 0.040, 72, 20);
    } else {
      // 'orbit'
      mainObsidian = buildTorus(gl, 0.76, 0.088, 72, 24);
      accentGoldRing = buildTorus(gl, 0.86, 0.046, 72, 20);
      secondaryTorus = buildTorus(gl, 0.50, 0.038, 64, 18);
    }

    const state = bindStageInteraction(stage, isRtl ? 0.35 : -0.35, 0.24);
    setupResizeObserver(stage, canvas, gl, state);
    attachContextFallback(stage, canvas);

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
      if (!isStageNearViewport(stage, state) && frameDrawn && !state.needsRedraw) {
        rafId = requestAnimationFrame(render);
        return;
      }
      state.needsRedraw = false;

      if (!state.dragging && !reduceMotion) {
        state.yaw += state.dragVelY;
        state.pitch = Math.max(-1.05, Math.min(0.85, state.pitch + state.dragVelX));
        state.dragVelY *= 0.94;
        state.dragVelX *= 0.94;
      }
      state.curHoverX += (state.targetHoverX - state.curHoverX) * 0.085;
      state.curHoverY += (state.targetHoverY - state.curHoverY) * 0.085;

      const stageRect = stage.getBoundingClientRect();
      const scrollNorm = reduceMotion ? 0 : Math.max(-1, Math.min(1, (stageRect.top - window.innerHeight * 0.45) / window.innerHeight));

      const camPos = [0, 0.04, 4.42];
      const proj = matPerspective(0.54, canvas.width / Math.max(1, canvas.height), 0.5, 20.0);
      const view = matTranslate(-camPos[0], -camPos[1], -camPos[2]);
      const vp = matMul(proj, view);

      const floatY = reduceMotion ? 0 : Math.sin(t * 1.25) * 0.05;
      const autoYaw = reduceMotion ? 0 : t * 0.36 + scrollNorm * 0.35;
      const autoPitch = reduceMotion ? 0 : Math.sin(t * 0.48) * 0.14;

      const baseRot = matMul(
        matRotY(state.yaw + autoYaw + state.curHoverY),
        matMul(matRotX(state.pitch + autoPitch + state.curHoverX), matRotZ(0.0))
      );
      const baseModel = matMul(matTranslate(0, floatY, 0), baseRot);

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(loc.uCamPos, camPos[0], camPos[1], camPos[2]);
      gl.uniform3f(loc.uGoldLocal, 0, 0, 0);
      gl.uniform3f(loc.uBlackLocal, 0, 0, 0);
      gl.uniform1f(loc.uFloatScale, 0.95 - floatY * 1.8);
      gl.uniform1f(loc.uKeyDirX, isRtl ? 1.0 : -1.0);
      gl.uniform1f(loc.uCastOrbs, 0.0);

      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      const shMat = matMul(matTranslate(0, -1.04, 0), matMul(matRotX(-Math.PI * 0.48), matScale(0.90, 0.48, 1.0)));
      drawMesh(gl, loc, shadowMesh, shMat, vp, 3.0);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);

      if (variant === 'helix') {
        drawMesh(gl, loc, mainObsidian, baseModel, vp, 2.0);
        const ringRot = matMul(baseModel, matMul(matRotX(0.75 + t * 0.25), matRotZ(0.45)));
        drawMesh(gl, loc, accentGoldRing, ringRot, vp, 1.0);
        const orbPos = matMul(ringRot, matTranslate(Math.cos(t * 0.9) * 0.85, 0, Math.sin(t * 0.9) * 0.85));
        drawMesh(gl, loc, smallGoldOrb, orbPos, vp, 1.0);
      } else if (variant === 'prism') {
        const prismModel = matMul(baseModel, matScale(0.88, 0.88, 0.88));
        drawMesh(gl, loc, mainObsidian, prismModel, vp, 2.0);
        const ringRot = matMul(baseModel, matMul(matRotX(1.08), matRotZ(-0.35 + t * 0.2)));
        drawMesh(gl, loc, accentGoldRing, ringRot, vp, 1.0);
        const orbPos = matMul(ringRot, matTranslate(Math.cos(t * 0.9) * 0.84, 0, Math.sin(t * 0.9) * 0.84));
        drawMesh(gl, loc, smallGoldOrb, orbPos, vp, 1.0);
      } else {
        // 'orbit'
        drawMesh(gl, loc, pearlCore, matMul(baseModel, matScale(0.88, 0.88, 0.88)), vp, 0.0);
        const outerObs = matMul(baseModel, matMul(matRotX(0.42), matRotZ(-0.28 + t * 0.18)));
        drawMesh(gl, loc, mainObsidian, outerObs, vp, 2.0);
        const goldRing = matMul(baseModel, matMul(matRotX(-0.78), matRotZ(0.55 - t * 0.24)));
        drawMesh(gl, loc, accentGoldRing, goldRing, vp, 1.0);
        const innerRing = matMul(baseModel, matMul(matRotY(t * 0.55), matRotX(1.15)));
        drawMesh(gl, loc, secondaryTorus, innerRing, vp, 1.0);
        const satMat = matMul(goldRing, matTranslate(Math.cos(t * 1.1) * 0.86, 0, Math.sin(t * 1.1) * 0.86));
        drawMesh(gl, loc, smallGoldOrb, satMat, vp, 1.0);
      }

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

  const initializedWebGL = new Set();
  for (const hs of document.querySelectorAll('[data-clay-hero-webgl]')) {
    if (initHeroWebGL(hs)) initializedWebGL.add(hs);
  }

  for (const st of document.querySelectorAll('.clay-3d-stage[data-clay-3d]')) {
    if (initializedWebGL.has(st)) continue;
    const variant = st.getAttribute('data-clay-3d');
    if (variant === 'helix' || variant === 'orbit' || variant === 'prism') {
      if (initAccentWebGL(st, variant)) initializedWebGL.add(st);
    }
  }

  /* ------------------------------------------------------------------------
     3. Graceful Static-Render Parallax Fallback (when WebGL is unavailable)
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
})();
