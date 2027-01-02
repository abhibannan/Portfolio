(function () {
  document.documentElement.classList.add('js-ready');

  // Dynamic footer year + subtle live IST clock
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
  const footerTimeEl = document.getElementById('footer-time');
  if (footerTimeEl) {
    const fmtIst = () => {
      try {
        const now = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }).format(new Date());
        footerTimeEl.textContent = `${now.toUpperCase()} IST`;
      } catch {
        footerTimeEl.textContent = 'IST';
      }
    };
    fmtIst();
    setInterval(fmtIst, 30000);
  }

  // Straight-Line Needle Preloader + WebGL Liquid-Ink Marble Wipe -> Hero Name Letter-by-Letter After Complete
  const rootEl = document.documentElement;
  const preloaderEl = document.getElementById('preloader');
  const preloaderCounterEl = document.getElementById('preloader-counter');
  const inkCanvasEl = document.getElementById('preloader-ink-canvas');

  // High-resolution WebGL "White Venom" symbiote-eating wipe:
  // Captures the live preloader (black screen + crisp white text + 100% bar) into a texture ONCE,
  // then sinuous organic tendrils crawl across and eat BOTH the black ink AND white text away slowly.
  const createVenomInkWipe = (canvas) => {
    if (!canvas) return null;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;

    // Software rasterizers (SwiftShader/llvmpipe) evaluate this full-screen shader on the CPU,
    // which stalls the main thread for seconds. Use the lightweight CSS preloader instead.
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(
      (debugInfo && gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) ||
      gl.getParameter(gl.RENDERER) || ''
    ).toLowerCase();
    if (!renderer || renderer === 'webgl' || /swiftshader|llvmpipe|softpipe|software|microsoft basic/i.test(renderer)) return null;

    const vertSrc = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fragSrc = `
      precision highp float;
      uniform vec2 u_res;
      uniform float u_progress;
      uniform float u_time;
      uniform sampler2D u_tex;
      uniform float u_hasTex;

      float hash(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      // Smooth 3-octave liquid muscle warp (zero smoky/cloudy static)
      float smoothWarp(vec2 p) {
        float v = 0.0;
        float a = 0.58;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = rot * p * 1.98 + vec2(2.3, 4.1);
          a *= 0.44;
        }
        return v;
      }

      // 2-octave tight ridge for taut liquid symbiote webbing strands stretching across gaps
      float ridge2(vec2 p) {
        float v = 0.0;
        float a = 0.62;
        mat2 rot = mat2(0.76, 0.65, -0.65, 0.76);
        for (int i = 0; i < 2; i++) {
          float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
          v += a * n * n;
          p = rot * p * 2.15 + vec2(4.7, 1.9);
          a *= 0.45;
        }
        return v;
      }

      // Living clustered Venom symbiote biomass: twisting tentacles, forked branches, taut webbing & muscle ridges
      vec2 venomField(vec2 uv, float aspect, float t) {
        vec2 fromCorner = vec2(1.03 - uv.x, 1.03 - uv.y) * vec2(aspect, 1.0);
        float maxDist = length(vec2(1.03 * aspect, 1.03));
        float r = length(fromCorner) / maxDist;
        float ang = atan(max(fromCorner.y, 0.0), max(fromCorner.x, 0.0001));

        // Cartesian living liquid domain for organic muscle flow & non-radial webbing
        vec2 cp = vec2(uv.x * aspect, uv.y) * 2.6;
        vec2 q = vec2(
          smoothWarp(cp + vec2(t * 0.20, -t * 0.14)),
          smoothWarp(cp + vec2(5.1, 2.3) + vec2(-t * 0.16, t * 0.18))
        );

        // Organic uneven clustering so tentacles surge in natural Venom packs (NOT evenly-spaced sunburst rays!)
        float cluster = smoothWarp(vec2(ang * 2.4 + 1.2, r * 1.8 - t * 0.15));
        float clusterMask = smoothstep(0.22, 0.78, cluster);

        // Strong sinuous S-curve curling so every tentacle bends, snakes & crosses naturally as it reaches
        float w1 = (smoothWarp(vec2(ang * 2.6, r * 2.8 - t * 0.24)) - 0.5) * 0.62;
        float w2 = (smoothWarp(vec2(ang * 5.8 + 4.3, r * 5.2 + t * 0.20)) - 0.5) * 0.26;
        float snake = sin(r * 7.2 - t * 0.65 + cluster * 5.0) * 0.12;
        float wa = ang + (w1 + w2 + snake) * smoothstep(0.01, 0.28, r);

        // Layer 1: Slender, uneven primary reaching Venom arms (clustered organically)
        float arm1Raw = 1.0 - abs(sin(wa * 7.0 + sin(r * 4.5 + cluster * 3.0) * 0.85));
        float arm1 = pow(arm1Raw, 4.6) * (0.48 + 0.72 * clusterMask);

        // Layer 2: Forked secondary curling tendrils peeling sideways off the primary arms
        float forkPhase = wa * 14.5 + r * 6.4 - t * 0.26 + q.x * 2.1;
        float arm2 = pow(1.0 - abs(sin(forkPhase)), 6.4) * (0.45 + 0.55 * smoothstep(0.15, 0.65, q.y));

        // Layer 3: Hairline crawling root-like side-fibers snapping forward ahead of the mass
        float finePhase = wa * 27.0 - r * 8.5 + t * 0.34 + q.y * 2.8;
        float arm3 = pow(1.0 - abs(sin(finePhase)), 8.6);

        // Layer 4: Cartesian stretched liquid webbing bridging across adjacent curling claws
        float webLat = ridge2(cp * 2.5 + 1.8 * q - vec2(t * 0.18, -t * 0.14));
        float web = pow(smoothstep(0.32, 0.86, webLat), 2.4) * smoothstep(0.06, 0.32, arm1 + arm2);

        // Sculpted muscular body swell pushing unevenly behind the creeping arms
        float muscleSwell = (smoothWarp(cp * 1.1 + 1.2 * q + vec2(-t * 0.12, t * 0.08)) - 0.5) * 0.24;

        // Internal flexing muscle striations carried out inside the white symbiote skin
        float muscleVeins = ridge2(vec2(wa * 4.8 + r * 1.8, r * 3.2 - t * 0.22) + 1.1 * q);

        // Clean taper right at corner & final bottom-left exit
        float reach = smoothstep(0.015, 0.14, r);
        float tip = 1.0 - smoothstep(0.88, 1.16, r);

        float distField = r
          + muscleSwell * reach
          - (arm1 * 0.195 + arm2 * 0.115 + arm3 * 0.055 + web * 0.072) * reach * tip;

        return vec2(distField, muscleVeins * 0.68 + webLat * 0.32);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_res;
        float aspect = u_res.x / max(u_res.y, 1.0);
        float t = u_time * 0.58;

        // Tightly sweep from top-right corner across bottom-left (immediate bite, spotless clear exit)
        float thresh = mix(-0.02, 1.28, u_progress);

        // Evaluate clustered Venom distance field once first
        vec2 vf = venomField(uv, aspect, t);
        float f = vf.x;
        float sd = f - thresh;

        // Early-out 1: hero already cleanly revealed behind the trailing Venom edge (zero extra ALU!)
        if (sd < -0.27) {
          gl_FragColor = vec4(0.0);
          return;
        }

        // Early-out 2: untouched intact black preloader + crisp white text (skip gradient & lighting!)
        if (sd > 0.052) {
          vec3 intactCol = u_hasTex > 0.5 ? texture2D(u_tex, uv).rgb : vec3(0.031, 0.031, 0.035);
          gl_FragColor = vec4(intactCol, 1.0);
          return;
        }

        // Active Venom ribbon only: compute finite-difference 3D normals + muscle creases
        float muscle = vf.y;
        float e = 0.0028;
        vec2 vfx = venomField(uv + vec2(e, 0.0), aspect, t);
        vec2 vfy = venomField(uv + vec2(0.0, e), aspect, t);

        // Razor-crisp liquid biomass edge (ZERO cloud fuzz!)
        float venomMask = 1.0 - smoothstep(-0.0032, 0.0040, sd);

        // Sample the intact preloader scene only along the contact edge / shadow band
        vec3 baseCol = vec3(0.031, 0.031, 0.035);
        if (venomMask < 0.999 && u_hasTex > 0.5) {
          baseCol = texture2D(u_tex, uv).rgb;
        }

        // Combined 3D height normal: raised rounded leading skin + flexing internal symbiote muscle veins!
        vec2 gradEdge = vec2(vfx.x - f, vfy.x - f) / e;
        vec2 gradMuscle = vec2(vfx.y - muscle, vfy.y - muscle) / e;
        float bevel = smoothstep(0.0, 0.075, -sd);
        float muscleStrength = (1.0 - smoothstep(0.05, 0.25, -sd)) * 0.34;
        vec2 grad = gradEdge * (1.0 - bevel * 0.85) * 1.45 - gradMuscle * muscleStrength;
        float dome = sqrt(max(0.0, 1.0 - pow(1.0 - bevel, 2.0)));
        vec3 N = normalize(vec3(grad.x, grad.y, 0.44 + dome * 0.56));

        vec3 L1 = normalize(vec3(0.42, 0.58, 0.70));
        vec3 H1 = normalize(L1 + vec3(0.0, 0.0, 1.0));
        vec3 L2 = normalize(vec3(-0.55, -0.35, 0.75));
        vec3 H2 = normalize(L2 + vec3(0.0, 0.0, 1.0));

        float specMain = pow(max(dot(N, H1), 0.0), 54.0);
        float specFill = pow(max(dot(N, H2), 0.0), 28.0) * 0.32;
        float fresnel = pow(max(0.0, 1.0 - N.z), 2.0);

        // Sculpted wet silver-pearlescent muscle creases visible right inside the advancing Venom mass
        float edgeZone = 1.0 - smoothstep(0.0, 0.24, -sd);
        float crevice = smoothstep(0.32, 0.88, muscle) * edgeZone;

        // Crisp wet contact shadow cast ahead of every curling claw onto the black screen & white text
        float shadow = (1.0 - smoothstep(0.0, 0.042, sd)) * (1.0 - venomMask) * 0.86;

        // Glossy white Venom skin band (~0.24 wide) dissolves cleanly into the live crisp hero page behind it
        float revealClear = smoothstep(0.115, 0.26, -sd);
        float bodyAlpha = venomMask * (1.0 - revealClear);

        // Pearlescent living symbiote shading (crisp white ridges + cool silver-slate muscle grooves + wet highlights)
        vec3 ridgeWhite = vec3(0.975, 0.980, 0.990);
        vec3 grooveSilver = vec3(0.66, 0.69, 0.74);
        vec3 venomAlbedo = mix(ridgeWhite, grooveSilver, clamp(fresnel * 0.68 * edgeZone + crevice * 0.42, 0.0, 0.78));
        vec3 venomCol = clamp(venomAlbedo + vec3((specMain * 0.76 + specFill) * edgeZone), 0.0, 1.0);

        // Fine dark-graphite liquid lip defines every tiny overlapping tentacle cleanly even over white text
        float contour = 1.0 - smoothstep(0.0, 0.008, abs(sd));
        venomCol = mix(venomCol, vec3(0.46, 0.48, 0.53), contour * 0.48);

        // Remaining intact black preloader scene (+ crisp drop shadow ahead of tentacles)
        float sceneAlpha = 1.0 - venomMask;
        vec3 sceneCol = baseCol * (1.0 - shadow);

        // Final composite: wet sculpted Venom body spreading over receding black screen -> clean hero behind
        float outAlpha = clamp(sceneAlpha + bodyAlpha, 0.0, 1.0);
        vec3 outRgb = (sceneCol * sceneAlpha + venomCol * bodyAlpha) / max(outAlpha, 0.0001);

        gl_FragColor = vec4(outRgb * outAlpha, outAlpha);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 8, 8, 255]));
    let hasTex = 0;

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uProg = gl.getUniformLocation(prog, 'u_progress');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uTex = gl.getUniformLocation(prog, 'u_tex');
    const uHasTex = gl.getUniformLocation(prog, 'u_hasTex');

    // Cap internal DPR at 1.5 for crisp typography + smooth 60fps on integrated GPUs & phones
    const getDpr = () => Math.min(window.devicePixelRatio || 1, 1.5);
    let viewW = Math.max(1, window.innerWidth);
    let viewH = Math.max(1, window.innerHeight);
    let texDpr = getDpr();
    let texW = Math.round(viewW * texDpr);
    let texH = Math.round(viewH * texDpr);
    let barStrip = null;

    const resize = () => {
      texDpr = getDpr();
      viewW = Math.max(1, window.innerWidth);
      viewH = Math.max(1, window.innerHeight);
      const w = Math.max(1, Math.round(viewW * texDpr));
      const h = Math.max(1, Math.round(viewH * texDpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };
    resize();
    const onResize = () => {
      resize();
      if (hasTex) capturePreloaderScene(lastBarPct, lastBarRatio);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let lastBarPct = '00';
    let lastBarRatio = 0;

    // Layout is measured once per capture, not on every frame
    const layoutCache = new Map();
    const measure = (el) => {
      let m = layoutCache.get(el);
      if (!m) {
        const s = window.getComputedStyle(el);
        const { textTransform, fontWeight, fontSize, fontFamily, color, letterSpacing, textAlign } = s;
        m = { r: el.getBoundingClientRect(), cs: { textTransform, fontWeight, fontSize, fontFamily, color, letterSpacing, textAlign } };
        layoutCache.set(el, m);
      }
      return m;
    };

    // Shared helper to paint the readout + straight-line needle bar at any progress (0..1)
    const paintBarAndReadout = (ctx, offsetX, offsetY, barRatio, pctText) => {
      const statusEl = preloaderEl.querySelector('.preloader-status');
      const trackEl = preloaderEl.querySelector('.preloader-track');
      const drawLocalText = (el, text, alignRight = false) => {
        if (!el || !text) return;
        const { r, cs } = measure(el);
        if (r.width === 0 || r.height === 0) return;
        const finalStr = cs.textTransform === 'uppercase' ? text.toUpperCase() : text;
        ctx.save();
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        ctx.fillStyle = cs.color || '#ffffff';
        ctx.textBaseline = 'middle';
        if (finalStr.length > 1 && 'letterSpacing' in ctx && cs.letterSpacing && cs.letterSpacing !== 'normal') {
          ctx.letterSpacing = cs.letterSpacing;
        }
        const y = r.top - offsetY + r.height / 2;
        if (alignRight || cs.textAlign === 'right' || cs.textAlign === 'end') {
          ctx.textAlign = 'right';
          ctx.fillText(finalStr, r.right - offsetX, y);
        } else {
          ctx.textAlign = 'left';
          ctx.fillText(finalStr, r.left - offsetX, y);
        }
        ctx.restore();
      };

      drawLocalText(statusEl, statusEl ? (statusEl.textContent || '').trim() : 'Loading');
      drawLocalText(preloaderCounterEl, pctText, true);

      if (trackEl) {
        const tr = measure(trackEl).r;
        const tx = tr.left - offsetX;
        const ty = tr.top - offsetY;
        const clamped = Math.max(0, Math.min(1, barRatio));
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(tx, ty, tr.width, tr.height);
        if (clamped > 0) {
          const fillW = tr.width * clamped;
          const grad = ctx.createLinearGradient(tx, ty, tx + Math.max(fillW, 1), ty);
          grad.addColorStop(0, 'rgba(255,255,255,0.35)');
          grad.addColorStop(1, '#ffffff');
          ctx.fillStyle = grad;
          ctx.fillRect(tx, ty, fillW, tr.height);
        }
        const needleX = tx + tr.width * clamped;
        ctx.save();
        ctx.shadowColor = 'rgba(255,255,255,0.72)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(needleX - 1, ty + tr.height / 2 - 11, 2, 22);
        ctx.restore();
      }
      preloaderEl.querySelectorAll('.preloader-ticks span').forEach((el) => {
        const { r } = measure(el);
        if (r.width > 0 && r.height > 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.fillRect(r.left - offsetX, r.top - offsetY, r.width, r.height);
        }
      });
    };

    // Snapshot the live preloader chrome (black bg + crisp white typography + bar) into GPU texture
    const capturePreloaderScene = (pctText = '100', barRatio = 1) => {
      layoutCache.clear();
      lastBarPct = pctText;
      lastBarRatio = barRatio;
      const dpr = texDpr;
      const vw = viewW;
      const vh = viewH;
      texW = Math.max(1, Math.round(vw * dpr));
      texH = Math.max(1, Math.round(vh * dpr));
      const snap = document.createElement('canvas');
      snap.width = texW;
      snap.height = texH;
      const c = snap.getContext('2d');
      if (!c) return;
      c.scale(dpr, dpr);
      c.fillStyle = '#080808';
      c.fillRect(0, 0, vw, vh);

      const drawTextEl = (el) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const cs = window.getComputedStyle(el);
        const text = (el.textContent || '').trim();
        if (!text) return;
        const finalStr = cs.textTransform === 'uppercase' ? text.toUpperCase() : text;
        c.save();
        c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        c.fillStyle = cs.color || '#ffffff';
        c.textBaseline = 'middle';
        if (finalStr.length > 1 && 'letterSpacing' in c && cs.letterSpacing && cs.letterSpacing !== 'normal') {
          c.letterSpacing = cs.letterSpacing;
        }
        const y = r.top + r.height / 2;
        if (finalStr.length === 1 || cs.textAlign === 'center') {
          c.textAlign = 'center';
          c.fillText(finalStr, r.left + r.width / 2, y);
        } else if (cs.textAlign === 'right' || cs.textAlign === 'end') {
          c.textAlign = 'right';
          c.fillText(finalStr, r.right, y);
        } else {
          c.textAlign = 'left';
          c.fillText(finalStr, r.left, y);
        }
        c.restore();
      };

      // Corner metadata labels
      preloaderEl.querySelectorAll('.preloader-meta').forEach(drawTextEl);
      // Exact per-letter capture of "Abhilash Bannan" (preserves exact spacing & kerning)
      preloaderEl.querySelectorAll('.loader-char').forEach(drawTextEl);
      // Readout + live straight-line bar + needle + ticks
      paintBarAndReadout(c, 0, 0, barRatio, pctText);

      // Compute tight reusable strip bounds for fast texSubImage2D bar updates during the first 0.7s
      const readoutEl = preloaderEl.querySelector('.preloader-readout');
      const ticksEl = preloaderEl.querySelector('.preloader-ticks');
      if (readoutEl && ticksEl) {
        const rr = readoutEl.getBoundingClientRect();
        const tr = ticksEl.getBoundingClientRect();
        const padX = 20;
        const padY = 12;
        const sx = Math.max(0, Math.floor((rr.left - padX) * dpr));
        const syTop = Math.max(0, Math.floor((rr.top - padY) * dpr));
        const sx2 = Math.min(texW, Math.ceil((Math.max(rr.right, tr.right) + padX) * dpr));
        const sy2 = Math.min(texH, Math.ceil((tr.bottom + padY) * dpr));
        const sw = sx2 - sx;
        const sh = sy2 - syTop;
        if (sw > 4 && sh > 4) {
          const stripCanvas = document.createElement('canvas');
          stripCanvas.width = sw;
          stripCanvas.height = sh;
          barStrip = {
            canvas: stripCanvas,
            ctx: stripCanvas.getContext('2d'),
            sx,
            syTop,
            sw,
            sh
          };
        }
      }

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snap);
      hasTex = 1;
    };

    // Ultra-fast partial GPU texture update (ONLY the readout + straight bar strip while counting 00 -> 100)
    const updateBarStrip = (pctText, barRatio) => {
      if (!hasTex || !barStrip || !barStrip.ctx) return;
      lastBarPct = pctText;
      lastBarRatio = barRatio;
      const { canvas: sc, ctx, sx, syTop, sw, sh } = barStrip;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#080808';
      ctx.fillRect(0, 0, sw, sh);
      ctx.scale(texDpr, texDpr);
      paintBarAndReadout(ctx, sx / texDpr, syTop / texDpr, barRatio, pctText);
      ctx.restore();

      const glYOffset = Math.max(0, texH - (syTop + sh));
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, sx, glYOffset, gl.RGBA, gl.UNSIGNED_BYTE, sc);
    };

    // Bind static program/buffer/texture state once before animation starts
    const draw = (progress, timeSec) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uTex, 0);
      gl.uniform1f(uHasTex, hasTex);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uProg, progress);
      gl.uniform1f(uTime, timeSec);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    return {
      capturePreloaderScene,
      updateBarStrip,
      draw,
      destroy: () => {
        window.removeEventListener('resize', onResize);
        gl.deleteTexture(tex);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    };
  };

  const runPreloader = () => {
    if (!rootEl.hasAttribute('data-loader') || !preloaderEl) {
      rootEl.removeAttribute('data-loader');
      return;
    }

    // Hold hero name, portrait, and role hidden until the white Venom tendrils clear the center
    rootEl.setAttribute('data-hero-reveal', 'waiting');
    void preloaderEl.offsetWidth;

    const venomWipe = createVenomInkWipe(inkCanvasEl);

    if (!venomWipe) {
      inkCanvasEl?.remove();
      rootEl.setAttribute('data-loader', 'count');
      setTimeout(() => {
        preloaderEl.style.transition = 'opacity 0.7s ease';
        preloaderEl.style.opacity = '0';
        rootEl.setAttribute('data-hero-reveal', 'done');
        setTimeout(() => {
          rootEl.removeAttribute('data-loader');
          rootEl.removeAttribute('data-hero-reveal');
          preloaderEl.style.transition = '';
          preloaderEl.style.opacity = '';
        }, 720);
      }, 650);
      return;
    }

    // Capture crisp preloader scene & pre-warm WebGL shader immediately at frame 0 (no 1.3s dead pause!)
    let elapsed = 0;
    let lastNow = performance.now();
    let heroRevealed = false;
    let barDone = false;
    let done = false;
    let lastPct = '00';
    let lastBar = 0;

    venomWipe.capturePreloaderScene('00', 0);
    venomWipe.draw(0, 0);
    rootEl.setAttribute('data-loader', 'exit');

    // Re-capture ONCE automatically if webfonts finish loading mid-wipe (keeps typography razor-sharp)
    if (document.fonts && document.fonts.ready) {
      let fontsRecaptured = false;
      document.fonts.ready.then(() => {
        if (!fontsRecaptured && !done) {
          fontsRecaptured = true;
          venomWipe.capturePreloaderScene(lastPct, lastBar);
        }
      });
    }

    // Start the white Venom symbiote wipe IMMEDIATELY on load at a smooth, deliberate pace
    const countDurationSec = 1.5;
    const wipeDurationSec = 3.4;
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    // Smooth organic liquid acceleration out of the top-right corner, gliding cleanly off bottom-left
    const easeVenomCrawl = (r) => {
      const c = Math.max(0, Math.min(1, r));
      const s = c * c * (3 - 2 * c);
      return c * 0.62 + s * 0.38;
    };

    const tickWipe = (now) => {
      // Clamp per-frame delta (250ms) so a tab-switch spike doesn't teleport the Venom,
      // while slow frames still advance the wipe on wall-clock time.
      const dt = Math.min(0.25, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += dt;

      if (!barDone) {
        const bt = Math.min(1, elapsed / countDurationSec);
        const easedBar = easeInOutCubic(bt);
        const pctStr = String(Math.round(easedBar * 100)).padStart(2, '0');
        lastPct = pctStr;
        lastBar = easedBar;
        if (preloaderCounterEl) preloaderCounterEl.textContent = pctStr;
        venomWipe.updateBarStrip(pctStr, easedBar);
        if (bt >= 1) barDone = true;
      }

      const raw = Math.min(1, elapsed / wipeDurationSec);
      const eased = easeVenomCrawl(raw);
      venomWipe.draw(eased, elapsed);

      // Trigger hero name letter-by-letter reveal right as the Venom wave clears center
      if (!heroRevealed && eased >= 0.48) {
        heroRevealed = true;
        rootEl.setAttribute('data-hero-reveal', 'done');
      }

      if (raw < 1) {
        requestAnimationFrame(tickWipe);
      } else {
        done = true;
        venomWipe.destroy();
        rootEl.removeAttribute('data-loader');
        window.dispatchEvent(new CustomEvent('portfolio:loader-finished'));
        setTimeout(() => {
          rootEl.removeAttribute('data-hero-reveal');
        }, 1200);
      }
    };

    requestAnimationFrame(tickWipe);
  };

  runPreloader();

  // Hero portrait: one-shot ink-spreading reveal after loader finishes + subtle ±6px mouse parallax
  (() => {
    const heroPhoto = document.getElementById('hero-photo');
    const heroSection = document.getElementById('top');
    const heroSplashes = document.getElementById('hero-splashes');
    if (!heroPhoto) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let revealed = false;

    const startReveal = () => {
      if (revealed) return;
      revealed = true;

      if (heroSplashes) {
        heroSplashes.classList.add('is-painted');
      }

      if (reducedMotion.matches) {
        heroPhoto.classList.add('is-reduced-fade');
        requestAnimationFrame(() => heroPhoto.classList.add('is-revealed'));
        return;
      }

      // Smooth 0.9s organic ink-spread from center (0% -> 100%)
      const duration = 900;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        // Quick organic bloom that feathers smoothly at the edges
        const eased = 1 - Math.pow(1 - t, 3.0);
        heroPhoto.style.setProperty('--ink-spread', `${(eased * 102).toFixed(2)}%`);
        if (t < 1) requestAnimationFrame(step);
        else heroPhoto.style.setProperty('--ink-spread', '115%');
      };
      requestAnimationFrame(step);
    };

    if (rootEl.hasAttribute('data-loader')) {
      if (reducedMotion.matches) {
        heroPhoto.classList.add('is-reduced-fade');
      } else {
        heroPhoto.style.setProperty('--ink-spread', '0%');
      }
      window.addEventListener('portfolio:loader-finished', startReveal, { once: true });
      // Safety fallback in case loader event is interrupted
      setTimeout(startReveal, 6500);
    } else {
      if (reducedMotion.matches) {
        heroPhoto.classList.add('is-reduced-fade', 'is-revealed');
        revealed = true;
      } else {
        heroPhoto.style.setProperty('--ink-spread', '0%');
        requestAnimationFrame(startReveal);
      }
    }

    // Desktop-only ultra-subtle mouse parallax (strictly max ±6px, disabled for reduced-motion)
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (heroSection && canHover.matches && !reducedMotion.matches) {
      let targetX = 0;
      let targetY = 0;
      let curX = 0;
      let curY = 0;
      let moving = false;

      const animateParallax = () => {
        curX += (targetX - curX) * 0.08;
        curY += (targetY - curY) * 0.08;
        const frameEl = document.getElementById('hero-portrait-frame') || heroPhoto;
        frameEl.style.setProperty('--px', `${curX.toFixed(2)}px`);
        frameEl.style.setProperty('--py', `${curY.toFixed(2)}px`);
        if (Math.abs(targetX - curX) > 0.04 || Math.abs(targetY - curY) > 0.04) {
          requestAnimationFrame(animateParallax);
        } else {
          moving = false;
        }
      };

      const kick = () => {
        if (!moving) {
          moving = true;
          requestAnimationFrame(animateParallax);
        }
      };

      heroSection.addEventListener('pointermove', (e) => {
        const r = heroSection.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        targetX = Math.max(-6, Math.min(6, nx * 6));
        targetY = Math.max(-6, Math.min(6, ny * 6));
        kick();
      }, { passive: true });

      heroSection.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        kick();
      }, { passive: true });
    }

    // Exact watercolor closed-eye blink using portrait-closed.webp (composited pixel-identical to portrait.webp)
    // Natural 2.6-4.8s cadence + occasional double blink + click portrait to blink; zero motion for prefers-reduced-motion
    const closedPhoto = document.getElementById('hero-photo-closed');
    if (closedPhoto && !reducedMotion.matches) {
      let blinkTimer = 0;
      let blinkActive = false;

      const runSingleBlink = (onDone) => {
        blinkActive = true;
        closedPhoto.style.transition = 'opacity 68ms cubic-bezier(0.4, 0, 0.2, 1)';
        closedPhoto.classList.add('is-blinking');
        setTimeout(() => {
          closedPhoto.style.transition = 'opacity 130ms cubic-bezier(0.2, 0.8, 0.2, 1)';
          closedPhoto.classList.remove('is-blinking');
          setTimeout(() => {
            blinkActive = false;
            if (onDone) onDone();
          }, 135);
        }, 110);
      };

      const scheduleNext = (delayOverride) => {
        clearTimeout(blinkTimer);
        const delay = delayOverride !== undefined ? delayOverride : 2600 + Math.random() * 2200;
        blinkTimer = setTimeout(() => {
          if (document.hidden || blinkActive) {
            scheduleNext(1400);
            return;
          }
          const doubleBlink = Math.random() < 0.28;
          runSingleBlink(() => {
            if (doubleBlink) {
              setTimeout(() => runSingleBlink(() => scheduleNext()), 140);
            } else {
              scheduleNext();
            }
          });
        }, delay);
      };

      // Clicking the portrait triggers an instant natural blink
      heroPhoto.addEventListener('click', () => {
        if (!blinkActive) runSingleBlink(() => scheduleNext());
      });

      if (rootEl.hasAttribute('data-loader')) {
        window.addEventListener('portfolio:loader-finished', () => scheduleNext(1600), { once: true });
      } else {
        scheduleNext(1400);
      }
    }
  })();

  // Keep right-edge side dots high-contrast over crisp light sections (#top, #projects) and pure black (#about, #experience)
  const sideDotsEl = document.querySelector('.section-dots');
  const heroEl = document.getElementById('top');
  const aboutEl = document.getElementById('about');
  const expEl = document.getElementById('experience');
  const projEl = document.getElementById('projects');
  const syncChromeContrast = () => {
    if (!sideDotsEl) return;
    const midY = window.scrollY + window.innerHeight * 0.5;
    const dotsHero = heroEl && midY < heroEl.offsetHeight;
    const dotsAbout = aboutEl && midY >= aboutEl.offsetTop && midY < aboutEl.offsetTop + aboutEl.offsetHeight;
    const dotsExp = expEl && midY >= expEl.offsetTop && midY < expEl.offsetTop + expEl.offsetHeight;
    const dotsProj = projEl && midY >= projEl.offsetTop && midY < projEl.offsetTop + projEl.offsetHeight;
    sideDotsEl.classList.toggle('dots-on-light', Boolean(dotsHero || dotsProj));
    sideDotsEl.classList.toggle('dots-on-dark', Boolean(!dotsHero && !dotsProj && (dotsAbout || dotsExp)));
  };
  let chromeRaf = null;
  const requestChromeContrast = () => {
    if (!chromeRaf) {
      chromeRaf = requestAnimationFrame(() => {
        chromeRaf = null;
        syncChromeContrast();
      });
    }
  };
  window.addEventListener('scroll', requestChromeContrast, { passive: true });
  window.addEventListener('resize', requestChromeContrast, { passive: true });
  syncChromeContrast();

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  };

  // Torn-paper navbar: full-screen mobile menu, scroll-hide, magnetic + Venom black goo icons
  const tpNav = document.getElementById('tp-nav');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  // High-DPI canvas Venom tentacle effect for navbar icons (GitHub, LinkedIn, LeetCode, Resume)
  // 5 separate glossy-black spring-linked tentacles per icon with webbing, overshoot burst (0.25s),
  // S-wave muscle lag, tip curl/twitch, 2 cursor-wrapping tendrils, connected droplets, and 0.30s retract.
  (() => {
    const canvas = document.getElementById('tp-venom-canvas');
    const socials = document.getElementById('tp-socials');
    if (!canvas || !socials) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const icons = Array.from(socials.querySelectorAll('.tp-magnet'));
    if (!icons.length) return;

    const MAX_REACH = 220;
    const BURST_DUR = 520;   // slow, heavy burst with slight overshoot
    const RETRACT_DUR = 580; // slow, smooth retraction on leave
    const SEGS = 13;

    // 5 clearly separated tentacles — ALL 5 attack the cursor from distinctly different directions,
    // gliding slowly like thick liquid muscle with heavy per-tentacle spring lag.
    // fan: wide launch angle from cursor axis, attackAngle: final surround angle around cursor,
    // baseW: 10-12px thick root, reach: ~1.0 so every tentacle arrives at the cursor.
    const RIG = [
      { fan: -1.75, baseW: 10.6, lenMin: 74, reach: 0.98, sCurve: -1, lag: 0.068, damp: 0.80, curl: -0.78, freq: 1.05, phase: 0.3, wrap: -2.25, bowSide: -1, drip: true },
      { fan: -0.88, baseW: 11.8, lenMin: 78, reach: 1.02, sCurve: 1, lag: 0.095, damp: 0.81, curl: 0.64, freq: 1.22, phase: 1.6, wrap: -1.05, bowSide: -1, drip: false },
      { fan: 0.04, baseW: 12.0, lenMin: 76, reach: 1.04, sCurve: -1, lag: 0.110, damp: 0.82, curl: 0.56, freq: 0.95, phase: 2.9, wrap: 0.08, bowSide: 1, drip: true },
      { fan: 0.92, baseW: 11.4, lenMin: 78, reach: 1.01, sCurve: 1, lag: 0.086, damp: 0.80, curl: -0.68, freq: 1.35, phase: 4.2, wrap: 1.12, bowSide: 1, drip: false },
      { fan: 1.78, baseW: 10.2, lenMin: 74, reach: 0.97, sCurve: -1, lag: 0.062, damp: 0.79, curl: 0.82, freq: 1.50, phase: 5.3, wrap: 2.30, bowSide: 1, drip: true }
    ];

    let cw = 0;
    let ch = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      cw = Math.max(1, Math.round(rect.width || window.innerWidth));
      ch = Math.max(1, Math.round(rect.height || 300));
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Per-icon simulation state (spring-linked segment chains)
    const iconStates = icons.map((el) => ({
      el,
      phase: 'idle', // 'idle' | 'burst' | 'active' | 'retract'
      phaseStart: 0,
      ext: 0,        // extension factor (overshoots slightly during burst, settles to 1.0, retracts to 0)
      extFrom: 0,
      curX: 0,
      curY: 0,
      hasCursor: false,
      lastMoveAt: 0,
      hovered: false,
      mx: 0,
      my: 0,
      mtx: 0,
      mty: 0,
      chains: RIG.map(() =>
        Array.from({ length: SEGS }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }))
      )
    }));

    const getOrigin = (el) => {
      const cr = canvas.getBoundingClientRect();
      const ir = el.getBoundingClientRect();
      return {
        x: ir.left + ir.width * 0.5 - cr.left,
        y: ir.top + ir.height * 0.5 - cr.top
      };
    };

    const getBaseOrigin = (st) => {
      const o = getOrigin(st.el);
      return { x: o.x - st.mx, y: o.y - st.my };
    };

    const seedChains = (st, ox, oy) => {
      for (let t = 0; t < RIG.length; t++) {
        for (let s = 0; s < SEGS; s++) {
          st.chains[t][s].x = ox;
          st.chains[t][s].y = oy;
          st.chains[t][s].vx = 0;
          st.chains[t][s].vy = 0;
        }
      }
    };

    // Ease-out-back for snappy 0.25s burst with slight overshoot
    const easeOutBack = (t) => {
      const c1 = 1.65;
      const c3 = c1 + 1;
      const u = t - 1;
      return 1 + c3 * u * u * u + c1 * u * u;
    };

    // Build twisting 3D-rolled ribbon polygon: as each segment twists around its spine (twistAng),
    // the white glossy highlight physically rolls across the rounded black surface like living twisting muscle.
    const buildRibbon = (pts, baseW, ext, twistAngs, clock, phase) => {
      const left = [];
      const right = [];
      const hiSegs = [];
      let curHi = [];
      const n = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const pPrev = pts[Math.max(0, i - 1)];
        const pNext = pts[Math.min(n, i + 1)];
        const tx = pNext.x - pPrev.x;
        const ty = pNext.y - pPrev.y;
        const inv = 1 / (Math.hypot(tx, ty) || 1);
        const nx = -ty * inv;
        const ny = tx * inv;

        // Rotating cross-section pulse + traveling muscle flex
        const ta = twistAngs[i] || 0;
        const flex = 1 + 0.24 * Math.sin(u * 7.5 - clock * 3.8 + phase) + 0.1 * Math.cos(ta * 2);
        const widthFactor = Math.pow(1 - u, 1.32) * flex;
        const halfW = Math.max(0.28, (baseW * 0.5) * widthFactor * Math.min(1.1, Math.max(0.05, ext)));

        left.push({ x: pts[i].x + nx * halfW, y: pts[i].y + ny * halfW });
        right.push({ x: pts[i].x - nx * halfW, y: pts[i].y - ny * halfW });

        // Rolling white highlight follows the front-facing ridge as the tentacle twists (sin(ta) = front side!)
        const frontFace = Math.sin(ta);
        if (i >= 1 && i <= n - 1 && frontFace > -0.22) {
          const rollOffset = Math.cos(ta) * halfW * 0.68;
          curHi.push({ x: pts[i].x + nx * rollOffset, y: pts[i].y + ny * rollOffset });
        } else if (curHi.length > 0) {
          if (curHi.length >= 2) hiSegs.push(curHi);
          curHi = [];
        }
      }
      if (curHi.length >= 2) hiSegs.push(curHi);
      return { left, right, hiSegs };
    };

    const traceSmoothSide = (arr, moveFirst) => {
      if (arr.length < 2) return;
      if (moveFirst) ctx.moveTo(arr[0].x, arr[0].y);
      for (let i = 0; i < arr.length - 1; i++) {
        const mx = (arr[i].x + arr[i + 1].x) * 0.5;
        const my = (arr[i].y + arr[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(arr[i].x, arr[i].y, mx, my);
      }
      const last = arr[arr.length - 1];
      ctx.lineTo(last.x, last.y);
    };

    let rafId = null;
    let clock = 0;

    const tick = (now) => {
  rafId = null;
  if (isTabHidden) return;

  clock = now * 0.001;
  ctx.clearRect(0, 0, cw, ch);

  const cr = canvas.getBoundingClientRect();
  let anyActive = false;

  ctx.fillStyle = '#030305';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let ii = 0; ii < iconStates.length; ii++) {
    const st = iconStates[ii];
    const baseO = getBaseOrigin(st);

    if (st.phase === 'burst' || st.phase === 'active') {
      const mdx = st.curX - cr.left - baseO.x;
      const mdy = st.curY - cr.top - baseO.y;
      const mDist = Math.hypot(mdx, mdy);

      if (mDist > MAX_REACH || now - st.lastMoveAt > 2200) {
        st.extFrom = st.ext;
        st.phase = 'retract';
        st.phaseStart = now;
        st.mtx = 0;
        st.mty = 0;
      } else {
        const pull = Math.min(1, mDist / 90) * 11.5;
        const inv = 1 / (mDist || 1);
        st.mtx = mdx * inv * pull;
        st.mty = mdy * inv * pull;
      }
    } else if (!st.hovered) {
      st.mtx = 0;
      st.mty = 0;
    }

    st.mx += (st.mtx - st.mx) * 0.22;
    st.my += (st.mty - st.my) * 0.22;
    const magMoving = Math.abs(st.mtx - st.mx) > 0.04 || Math.abs(st.mty - st.my) > 0.04;
    if (!magMoving) {
      st.mx = st.mtx;
      st.my = st.mty;
    }

    const txRound = Math.round(st.mx * 100) / 100;
    const tyRound = Math.round(st.my * 100) / 100;
    if (txRound !== st.lastTx || tyRound !== st.lastTy) {
      st.lastTx = txRound;
      st.lastTy = tyRound;
      st.el.style.transform = `translate3d(${txRound}px, ${tyRound}px, 0)`;
    }

    if (st.phase === 'idle') {
      if (magMoving || st.hovered) anyActive = true;
      continue;
    }
    anyActive = true;

    const ox = baseO.x + st.mx;
    const oy = baseO.y + st.my;

    if (st.phase === 'burst') {
      const p = Math.min(1, (now - st.phaseStart) / BURST_DUR);
      st.ext = st.extFrom + (1 - st.extFrom) * easeOutBack(p);
      if (p >= 1) {
        st.phase = 'active';
        st.ext = 1;
      }
    } else if (st.phase === 'active') {
      st.ext += (1 - st.ext) * 0.16;
    } else if (st.phase === 'retract') {
      const p = Math.min(1, (now - st.phaseStart) / RETRACT_DUR);
      const eased = 1 - Math.pow(p, 2.4);
      st.ext = Math.max(0, st.extFrom * eased);
      if (p >= 1 || st.ext <= 0.005) {
        st.phase = 'idle';
        st.ext = 0;
        continue;
      }
    }

    let dx = st.hasCursor ? st.curX - cr.left - ox : 0;
    let dy = st.hasCursor ? st.curY - cr.top - oy : 88;
    let dist = Math.hypot(dx, dy);
    if (dist < 10) {
      dx = 0;
      dy = 88;
      dist = 88;
    } else if (dist > MAX_REACH) {
      const k = MAX_REACH / dist;
      dx *= k;
      dy *= k;
      dist = MAX_REACH;
    }

    const baseAngle = Math.atan2(dy, dx);
    const cosBase = Math.cos(baseAngle);
    const sinBase = Math.sin(baseAngle);
    const basePerpX = -sinBase;
    const basePerpY = cosBase;
    const isStill = now - st.lastMoveAt > 140;
    const cx = ox + dx;
    const cy = oy + dy;
    const crownSpin = clock * 0.85;
    const extClamped = Math.min(1, st.ext);

    scratchRibbons.length = 0;
    scratchSubTendrils.length = 0;
    scratchDripBridges.length = 0;

    for (let ti = 0; ti < RIG.length; ti++) {
      const r = RIG[ti];
      const chain = st.chains[ti];
      const rootAngle = baseAngle + r.fan + Math.sin(crownSpin + ti * 1.25) * 0.36;
      const rootR = 13.5 * Math.min(1.08, st.ext);
      const rx = ox + Math.cos(rootAngle) * rootR;
      const ry = oy + Math.sin(rootAngle) * rootR;

      chain[0].x = rx;
      chain[0].y = ry;

      const strikeWave = Math.sin(clock * (r.freq * 1.45) + r.phase);
      const lunge = 0.84 + 0.22 * (strikeWave > 0 ? Math.pow(strikeWave, 0.7) : strikeWave * 0.45);
      const twistAngs = [clock * 2.2 + r.phase];

      const orbitSpeed = r.bowSide * (1.55 + (ti % 2) * 0.45);
      const orbitAng = baseAngle + r.wrap + clock * orbitSpeed;
      const orbitR = (isStill ? 16 : 9) * (0.65 + 0.35 * Math.cos(clock * 1.7 + r.phase));
      const strikeSnap = Math.pow(Math.max(0, Math.sin(clock * 1.85 + r.phase * 1.9)), 4);
      const targetTipX = cx + Math.cos(orbitAng) * orbitR * (1 - strikeSnap * 0.72);
      const targetTipY = cy + Math.sin(orbitAng) * orbitR * (1 - strikeSnap * 0.72);

      const spineDist = Math.hypot(targetTipX - rx, targetTipY - ry) || 1;
      const coilRBase = Math.min(36, 12 + spineDist * 0.22) * r.bowSide;
      const spinDir = ti % 2 === 0 ? 1 : -1;
      const twistBase = Math.PI * 2.4 * spinDir;
      const twistTime = clock * (r.freq * 2.55);
      const envPulse = 0.75 + 0.25 * Math.sin(clock * 1.4 + ti);
      const curlBase = r.curl * 18 * Math.sin(clock * r.freq * 1.2 + r.phase);

      for (let s = 1; s < SEGS; s++) {
        const u = s / (SEGS - 1);
        const iu = 1 - u;

        const twistAng = u * twistBase - twistTime + r.phase;
        twistAngs.push(twistAng);

        const twistEnv = Math.sin(u * Math.PI) * envPulse;
        const helixSide = Math.sin(twistAng) * coilRBase * twistEnv * extClamped;
        const helixPush = Math.cos(twistAng) * (coilRBase * 0.38) * twistEnv * extClamped;

        const sx = rx * iu + targetTipX * u;
        const sy = ry * iu + targetTipY * u;
        const tipCurl = Math.pow(u, 2.4) * curlBase;

        let tx = rx + (sx - rx) * st.ext * lunge + basePerpX * (helixSide + tipCurl) + cosBase * helixPush;
        let ty = ry + (sy - ry) * st.ext * lunge + basePerpY * (helixSide + tipCurl) + sinBase * helixPush;

        if (st.phase === 'retract') {
          tx = rx + (tx - rx) * st.ext;
          ty = ry + (ty - ry) * st.ext;
        }

        const node = chain[s];
        const k = r.lag * (1.28 - u * 0.22);
        const whipFollowX = (chain[s - 1].x - node.x) * 0.04;
        const whipFollowY = (chain[s - 1].y - node.y) * 0.04;
        node.vx = (node.vx + (tx - node.x) * k + whipFollowX) * (r.damp * 0.97);
        node.vy = (node.vy + (ty - node.y) * k + whipFollowY) * (r.damp * 0.97);
        node.x += node.vx;
        node.y += node.vy;
      }

      const ribbon = buildRibbon(chain, r.baseW, st.ext, twistAngs, clock, r.phase);
      ribbon.zOrder = Math.cos(clock * (r.bowSide * 1.2) + r.phase);
      scratchRibbons.push(ribbon);
      drawOrder[ti] = ti;

      if (st.ext > 0.45 && st.phase !== 'retract') {
        const bIdx = 4 + (ti % 3);
        const bNode = chain[bIdx];
        const bPrev = chain[bIdx - 1];
        const bTanX = bNode.x - bPrev.x;
        const bTanY = bNode.y - bPrev.y;
        const bInv = 1 / (Math.hypot(bTanX, bTanY) || 1);
        const bAng = Math.atan2(bTanY * bInv, bTanX * bInv) + r.bowSide * (0.85 + 0.48 * Math.sin(clock * 2.6 + r.phase));
        const bLen = (11 + 8 * (0.5 + 0.5 * Math.sin(clock * 2.1 + ti * 1.6))) * Math.min(1, (st.ext - 0.45) / 0.55);
        const c1x = bNode.x + Math.cos(bAng) * (bLen * 0.55);
        const c1y = bNode.y + Math.sin(bAng) * (bLen * 0.55);
        const endA = bAng + r.bowSide * (0.65 * Math.cos(clock * 2.8 + r.phase) + 0.4);
        scratchSubTendrils.push({
          x0: bNode.x,
          y0: bNode.y,
          cx: c1x,
          cy: c1y,
          x1: c1x + Math.cos(endA) * (bLen * 0.55),
          y1: c1y + Math.sin(endA) * (bLen * 0.55),
          w: 2.3 * extClamped,
        });
      }

      if (r.drip && st.ext > 0.55) {
        const pLast = chain[SEGS - 1];
        const pPrev = chain[SEGS - 2];
        const tdx = pLast.x - pPrev.x;
        const tdy = pLast.y - pPrev.y;
        const tinv = 1 / (Math.hypot(tdx, tdy) || 1);
        const ux = tdx * tinv;
        const uy = tdy * tinv;
        const pulse = 0.5 + 0.5 * Math.sin(clock * 1.6 + r.phase);
        const stretch = (3.5 + pulse * 6.5) * Math.min(1, (st.ext - 0.55) / 0.45);
        scratchDripBridges.push({
          x0: pLast.x,
          y0: pLast.y,
          x1: pLast.x + ux * stretch,
          y1: pLast.y + uy * stretch,
          ux,
          uy,
          r: 1.45 + pulse * 1.15,
        });
      }
    }

    const blobR = 17.5 * Math.min(1.12, st.ext);
    ctx.beginPath();
    ctx.arc(ox, oy, blobR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.fillStyle = '#030305';
    ctx.beginPath();
    const cPts = 18;
    for (let k = 0; k <= cPts; k++) {
      const a = (k / cPts) * Math.PI * 2;
      const wob = 1 + 0.09 * Math.sin(a * 3 + clock * 1.4) + 0.05 * Math.cos(a * 5 - clock * 1.1);
      const px = ox + Math.cos(a) * blobR * wob;
      const py = oy + Math.sin(a) * blobR * wob;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    for (let ti = 0; ti < scratchRibbons.length - 1; ti++) {
      const aRight = scratchRibbons[ti].right[2];
      const bLeft = scratchRibbons[ti + 1].left[2];
      const midA = Math.atan2((aRight.y + bLeft.y) * 0.5 - oy, (aRight.x + bLeft.x) * 0.5 - ox);
      const ctrlX = ox + Math.cos(midA) * (blobR * 0.92);
      const ctrlY = oy + Math.sin(midA) * (blobR * 0.92);
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(aRight.x, aRight.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, bLeft.x, bLeft.y);
      ctx.closePath();
      ctx.fill();
    }

    drawOrder.sort((a, b) => scratchRibbons[a].zOrder - scratchRibbons[b].zOrder);

    const hiAlpha = Math.min(1, st.ext * 0.95);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 0.95;

    for (let ti = 0; ti < drawOrder.length; ti++) {
      const rb = scratchRibbons[drawOrder[ti]];

      ctx.beginPath();
      traceSmoothSideOpt(rb.left, true, false);
      traceSmoothSideOpt(rb.right, false, true);
      ctx.closePath();
      ctx.fill();

      if (rb.hiSegs.length > 0) {
        ctx.globalAlpha = hiAlpha;
        ctx.beginPath();
        for (let hiIdx = 0; hiIdx < rb.hiSegs.length; hiIdx++) {
          traceSmoothSideOpt(rb.hiSegs[hiIdx], true, false);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    for (let si = 0; si < scratchSubTendrils.length; si++) {
      const sb = scratchSubTendrils[si];
      const sdx = sb.x1 - sb.x0;
      const sdy = sb.y1 - sb.y0;
      const sinv = 1 / (Math.hypot(sdx, sdy) || 1);
      const snx = -sdy * sinv * (sb.w * 0.5);
      const sny = sdx * sinv * (sb.w * 0.5);
      ctx.beginPath();
      ctx.moveTo(sb.x0 + snx, sb.y0 + sny);
      ctx.quadraticCurveTo(sb.cx + snx * 0.45, sb.cy + sny * 0.45, sb.x1, sb.y1);
      ctx.quadraticCurveTo(sb.cx - snx * 0.45, sb.cy - sny * 0.45, sb.x0 - snx, sb.y0 - sny);
      ctx.closePath();
      ctx.fill();
    }

    for (let di = 0; di < scratchDripBridges.length; di++) {
      const db = scratchDripBridges[di];
      const nx = -db.uy;
      const ny = db.ux;
      const neckX = (db.x0 + db.x1) * 0.5;
      const neckY = (db.y0 + db.y1) * 0.5;
      ctx.beginPath();
      ctx.moveTo(db.x0 + nx * 0.75, db.y0 + ny * 0.75);
      ctx.quadraticCurveTo(neckX + nx * 0.28, neckY + ny * 0.28, db.x1 + nx * db.r, db.y1 + ny * db.r);
      ctx.arc(db.x1, db.y1, db.r, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
      ctx.quadraticCurveTo(neckX - nx * 0.28, neckY - ny * 0.28, db.x0 - nx * 0.75, db.y0 - ny * 0.75);
      ctx.closePath();
      ctx.fill();
    }
  }

  if (anyActive && !isTabHidden) {
    rafId = requestAnimationFrame(tick);
  }
};

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize, { passive: true });

    // Track pointer globally ONLY while an attack is active (0 cost when idle!)
    window.addEventListener('pointermove', (e) => {
      let wakeUp = false;
      for (let i = 0; i < iconStates.length; i++) {
        const st = iconStates[i];
        if (st.phase === 'burst' || st.phase === 'active') {
          st.curX = e.clientX;
          st.curY = e.clientY;
          st.hasCursor = true;
          st.lastMoveAt = performance.now();
          wakeUp = true;
        }
      }
      if (wakeUp) wake();
    }, { passive: true });

    // Match the previous build's attack trigger:
    // coiled on icon (subtle magnet hover) -> ERUPT & ATTACK cursor on pointerleave -> tear free >220px
    icons.forEach((el, idx) => {
      const st = iconStates[idx];

      el.addEventListener('pointerenter', (e) => {
        st.hovered = true;
        // Moving back onto an icon smoothly retracts any active tentacles inside
        if (st.phase === 'burst' || st.phase === 'active') {
          st.extFrom = st.ext;
          st.phase = 'retract';
          st.phaseStart = performance.now();
        }
        const cr = canvas.getBoundingClientRect();
        const baseO = getBaseOrigin(st);
        st.mtx = Math.max(-6, Math.min(6, (e.clientX - cr.left - baseO.x) * 0.36));
        st.mty = Math.max(-6, Math.min(6, (e.clientY - cr.top - baseO.y) * 0.36));
        wake();
      });

      el.addEventListener('pointermove', (e) => {
        if (!st.hovered) return;
        const cr = canvas.getBoundingClientRect();
        const baseO = getBaseOrigin(st);
        st.mtx = Math.max(-6, Math.min(6, (e.clientX - cr.left - baseO.x) * 0.38));
        st.mty = Math.max(-6, Math.min(6, (e.clientY - cr.top - baseO.y) * 0.38));
        wake();
      });

      el.addEventListener('pointerleave', (e) => {
        st.hovered = false;
        // Moving cursor OUT launches all 5 glossy-black tentacles to attack the escaping cursor!
        const now = performance.now();
        const baseO = getBaseOrigin(st);
        if (st.phase === 'idle') seedChains(st, baseO.x + st.mx, baseO.y + st.my);
        st.extFrom = st.ext;
        st.phase = 'burst';
        st.phaseStart = now;
        st.curX = e.clientX;
        st.curY = e.clientY;
        st.hasCursor = true;
        st.lastMoveAt = now;
        wake();
      });
    });
  })();

  if (menuToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('open');
      if (tpNav) tpNav.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open menu');
      menuToggle.textContent = 'Menu';
      document.body.style.overflow = '';
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      if (tpNav) tpNav.classList.toggle('menu-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      menuToggle.textContent = isOpen ? 'Close' : 'Menu';
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760 && navMenu.classList.contains('open')) {
        closeMenu();
      }
    }, { passive: true });
  }

  // Hero -> About overlap veil (cached heroH = zero layout reflow during scroll; hero stays full 100% size)
  const heroPushEl = document.getElementById('top');
  if (heroPushEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let heroPushRaf = null;
    let cachedHeroH = Math.max(1, heroPushEl.offsetHeight || window.innerHeight || 900);
    const updateHeroOverlap = () => {
      heroPushRaf = null;
      const sy = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      const p = Math.min(1, sy / cachedHeroH);
      const veil = p <= 0.001 ? 0 : Math.min(0.42, p * 0.46);
      heroPushEl.style.setProperty('--hero-veil', veil.toFixed(3));
    };

    const requestHeroOverlap = () => {
      if (!heroPushRaf) heroPushRaf = requestAnimationFrame(updateHeroOverlap);
    };

    window.addEventListener('scroll', requestHeroOverlap, { passive: true });
    window.addEventListener('resize', () => {
      cachedHeroH = Math.max(1, heroPushEl.offsetHeight || window.innerHeight || 900);
      requestHeroOverlap();
    }, { passive: true });
    updateHeroOverlap();
  }

  // Copy email button
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    let resetTimer;
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      copyBtn.textContent = 'Copied';
      copyBtn.classList.add('copied');
      showToast('Email copied to clipboard');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('copied');
      }, 2000);
    });
  }

  // Toast feedback for unconfigured placeholder profile links
  document.querySelectorAll('a[data-profile]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (link.getAttribute('href') === '#') {
        event.preventDefault();
        const name = link.getAttribute('aria-label') || link.textContent.replace('↗', '').trim() || link.getAttribute('data-profile');
        showToast(`Add your ${name} URL in index.html`);
      }
    });
  });

  // Experience: Kinetic mask reveal
  const expSection = document.getElementById('experience');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let expAnimatedOnce = false;

  const triggerExpAnimation = () => {
    if (!expSection) return;
    if (prefersReducedMotion) {
      expSection.classList.add('exp-in-view');
      return;
    }

    requestAnimationFrame(() => {
      expSection.classList.add('exp-in-view');
    });
  };

  if (expSection) {
    if ('IntersectionObserver' in window) {
      const expObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !expAnimatedOnce) {
              expAnimatedOnce = true;
              triggerExpAnimation();
            }
          });
        },
        { threshold: 0.08, rootMargin: '-5% 0px -18% 0px' }
      );
      expObserver.observe(expSection);
    } else {
      triggerExpAnimation();
    }

    // Re-trigger the E -> xperience reveal cleanly when jumping via the navbar link
    if (!prefersReducedMotion) {
      document.querySelectorAll('.tp-links a[href="#experience"]').forEach((link) => {
        link.addEventListener('click', () => {
          expSection.classList.remove('exp-in-view');
          void expSection.offsetWidth;
          expAnimatedOnce = true;
          triggerExpAnimation();
        });
      });
    }
  }

  // Experience scroll-driven vertical timeline spine (grows downward live as you scroll!)
  const expTimeline = document.getElementById('exp-timeline');
  const expTlItems = expTimeline ? Array.from(expTimeline.querySelectorAll('.exp-tl-item')) : [];

  if (expTimeline && expTlItems.length) {
    if (prefersReducedMotion) {
      expTimeline.style.setProperty('--spine-p', '1');
      expTlItems.forEach((item) => item.classList.add('is-active'));
    } else {
      let tlRaf = null;

      const updateTimelineScroll = () => {
        tlRaf = null;
        const rect = expTimeline.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        // Start drawing as timeline enters lower viewport; finish cleanly before leaving Experience
        const startY = vh * 0.80;
        const endY = vh * 0.56;
        const totalTravel = Math.max(1, rect.height + (startY - endY));
        const raw = (startY - rect.top) / totalTravel;
        const progress = Math.max(0, Math.min(1, raw));

        expTimeline.style.setProperty('--spine-p', progress.toFixed(4));
        expTimeline.classList.toggle('is-tracing', progress > 0.01 && progress < 0.995);
        expTimeline.classList.toggle('is-orange', progress >= 0.34 && progress <= 0.72);

        // Light up each node/card as the moving tip reaches it
        const tipScreenY = rect.top + progress * rect.height;
        expTlItems.forEach((item) => {
          const node = item.querySelector('.exp-tl-node');
          if (!node) return;
          const nr = node.getBoundingClientRect();
          const nodeCenterY = nr.top + nr.height / 2;
          item.classList.toggle('is-active', tipScreenY >= nodeCenterY - 8);
        });
      };

      const requestTlUpdate = () => {
        if (!tlRaf) tlRaf = requestAnimationFrame(updateTimelineScroll);
      };

      window.addEventListener('scroll', requestTlUpdate, { passive: true });
      window.addEventListener('resize', requestTlUpdate, { passive: true });
      updateTimelineScroll();
    }
  }

  // Experience background uses CSS Cobalt/Orange noise gradient (.exp-bg / .exp-grain)

  // Projects: True Cylindrical 3D Carousel + Curved In-Page Developer Spec Drawer
  const projectsData = [
    {
      num: '01',
      slug: 'hostella',
      category: 'Mobile App · Client Project',
      status: 'Client Build',
      date: 'Oct 2026',
      title: 'Hostella — Hostel Management App',
      excerpt: 'Mobile hostel management app built for a client with partner access, QR codes, PDF records, and push notifications.',
      description:
        'A mobile hostel management application built and maintained directly for a client, covering day-to-day operational workflows, partner access controls, and renter records.',
      problem:
        'Streamlines recurring hostel management tasks — forms, partner access, QR check-ins, renter PDF records, and notification delivery — inside one mobile experience.',
      features: [
        'Built and maintained features for a mobile hostel management app, including partner access controls and management forms.',
        'Implemented QR code functionality, login and session persistence, and PDF renter record handling.',
        'Added configurable push notifications with delivery troubleshooting and user toggle controls.'
      ],
      technologies: ['Mobile App', 'Authentication', 'QR Codes', 'Push Notifications', 'PDF'],
      stackPreview: 'Mobile · Auth · QR · Push',
      screenshot: 'screenshots/hostella.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '02',
      slug: 'coderefiner',
      category: 'Full-Stack · AI',
      status: 'Completed',
      date: 'Academic / Personal',
      title: 'CodeRefiner — AI Code Review Tool',
      excerpt: 'Web app that analyzes pasted source code via Gemini API and returns bug fixes, optimisations, and readability improvements.',
      description:
        'A full-stack web application that accepts pasted source code and communicates with the Google Gemini API via backend REST endpoints to return actionable code feedback.',
      problem:
        'Helps developers quickly identify bugs, optimisations, and readability improvements in source code while keeping a persistent history of past refinements.',
      features: [
        'Built a web app that returns bug fixes, optimisations, and readability improvements for pasted source code.',
        'Integrated the Gemini API through backend REST APIs.',
        'Implemented user authentication, code history, and refinement records in SQL.'
      ],
      technologies: ['React.js', 'Node.js', 'Express.js', 'Java', 'SQL', 'Gemini API'],
      stackPreview: 'React · Node · SQL · Gemini',
      screenshot: 'screenshots/coderefiner.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '03',
      slug: 'airplane-ticket-booking',
      category: 'Full-Stack',
      status: 'Completed',
      date: 'Aug 2025',
      title: 'Airplane Ticket Booking System',
      excerpt: 'Full-stack flight booking platform covering search, seat selection, booking, cancellation, e-tickets, and live fare calculation.',
      description:
        'An end-to-end flight reservation system with REST APIs connecting a React frontend to a backend and SQL database for managing passengers, flights, and bookings.',
      problem:
        'Coordinates flight search, seat selection, booking, cancellation, and e-ticket generation with accurate real-time seat availability and fare calculation.',
      features: [
        'Developed a full-stack app for flight search, seat selection, booking, cancellation, and e-tickets.',
        'Designed REST APIs between frontend and backend, with user authentication.',
        'Managed passenger, flight, and booking data in SQL, with real-time seat availability and fare calculation.'
      ],
      technologies: ['React.js', 'Node.js', 'Express.js', 'Java', 'SQL'],
      stackPreview: 'React · Express · Java · SQL',
      screenshot: 'screenshots/airplane-booking.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '04',
      slug: 'renewable-energy-site-selection',
      category: 'AI · Geospatial',
      status: 'Completed',
      date: 'Academic / Personal',
      title: 'Renewable Energy Site Selection Tool',
      excerpt: 'AI-powered platform recommending renewable energy project sites with interactive weather and geospatial suitability heatmaps.',
      description:
        'An AI-powered platform combining weather and geospatial data with the Gemini API to recommend and visualize suitable sites for renewable energy projects.',
      problem:
        'Makes evaluating candidate renewable energy locations more intuitive by turning raw weather and geospatial signals into interactive suitability heatmaps.',
      features: [
        'Built an AI-powered platform that recommends sites for renewable energy projects.',
        'Created interactive heatmaps of site suitability from weather and geospatial data.',
        'Used Firebase for authentication and secure storage of generated data.'
      ],
      technologies: ['Gemini', 'OpenWeather', 'Stadia Maps', 'Firebase'],
      stackPreview: 'Gemini · Maps · Firebase',
      screenshot: 'screenshots/renewable-energy.svg?v=clean',
      github: '#',
      demo: ''
    },
    {
      num: '05',
      slug: 'portfolio-website',
      category: 'Web Development',
      status: 'Live',
      date: 'Dec 2026',
      title: 'Personal Portfolio Website',
      excerpt: 'Minimal software engineering portfolio with cylindrical 3D project drum, curved inline specs, and subtle noise-gradient lighting.',
      description:
        'A responsive personal software engineering portfolio built with semantic HTML, modern CSS, and vanilla JavaScript — zero external runtime dependencies.',
      problem:
        'Presents background, internship experience, client work, and engineering projects through a fast, accessible, and print-ready interface.',
      features: [
        'Designed a crisp white (#FAFAFA) software engineering layout with a strictly black (#111111) navbar, subtle monochrome noise-gradient lighting, and Manrope / Inter / IBM Plex Mono typography.',
        'Built a cylindrical 3D project carousel with curved inline README specification drawers and a receding pure-black Experience card stack.',
        'Added one-click email copying, accessible keyboard navigation, and a clean print stylesheet.'
      ],
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design'],
      stackPreview: 'HTML5 · CSS3 · JS',
      screenshot: 'screenshots/portfolio.svg?v=clean',
      github: '#',
      demo: '#top'
    }
  ];

  const cylFrame = document.getElementById('proj-cyl-frame');
  const cylViewport = document.getElementById('proj-cyl-viewport');
  const cylRing = document.getElementById('proj-cyl-ring');
  const cylTabsWrap = document.getElementById('proj-cyl-tabs');
  const cylPrevBtn = document.getElementById('proj-cyl-prev');
  const cylNextBtn = document.getElementById('proj-cyl-next');
  const cylCounter = document.getElementById('proj-cyl-counter');
  const projDrawer = document.getElementById('proj-drawer');
  const cylView = document.getElementById('proj-cyl-view');
  const railFillEl = document.getElementById('proj-rail-fill');
  const ambientGlowEl = document.getElementById('proj-ambient-glow');
  const speedLinesEl = document.getElementById('proj-speed-lines');
  const pageTitleEl = document.getElementById('proj-page-title');
  const drawerBackBtn = document.getElementById('proj-drawer-back');

  // Soft studio glow hues matched to each card's color theme
  const cardGlows = [
    'rgba(29, 78, 216, 0.16)',  // Hostella (Cobalt Blue)
    'rgba(234, 88, 12, 0.15)',  // CodeRefiner (Bold Orange)
    'rgba(15, 23, 42, 0.09)',   // Airplane Booking (Crisp White / Slate)
    'rgba(11, 25, 44, 0.17)',   // Renewable Energy (Deep Royal Blue)
    'rgba(17, 17, 17, 0.10)'    // Portfolio (Matte Black)
  ];

  if (cylFrame && cylRing && projDrawer) {
    const count = projectsData.length;
    const angleStep = 360 / count; // Exact 72deg for seamless infinite 360deg loop
    const desktopMq = window.matchMedia('(min-width: 901px)');
    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    let activeCyl = 0;
    let lastActiveShown = -1;
    let openSpecIdx = -1;

    // Real damped spring physics state
    let currentRot = 0;
    let targetRot = 0;
    let velRot = 0;
    let snapTimer = null;
    let flashTimer = null;
    let animRaf = null;

    // Drag & momentum throw tracking
    let isDragging = false;
    let dragStartX = 0;
    let dragStartRot = 0;
    let dragMoved = false;
    let dragSamples = [];

    // Smooth active front-card pointer tilt + gloss state
    let tiltTargetX = 0;
    let tiltTargetY = 0;
    let tiltCurX = 0;
    let tiltCurY = 0;
    let openSpreadCur = 0;
    let openSpreadTarget = 0;
    let hoveredCardIdx = -1;

    // Render cylinder cards
    cylRing.innerHTML = projectsData
      .map(
        (p, i) => `
          <button
            class="proj-cyl-card${i === 0 ? ' is-front' : ''}"
            type="button"
            data-cyl-index="${i}"
            aria-label="Open details for ${p.title}"
          >
            <div class="proj-cyl-media">
              <img src="${p.screenshot}" alt="${p.title} cover" class="proj-cyl-img" loading="lazy" />
              <img src="${p.screenshot}" alt="" class="proj-cyl-img-corner-blur" aria-hidden="true" loading="lazy" />
            </div>
            <div class="proj-cyl-body">
              <div class="proj-cyl-meta">
                <span>${p.category.split(' · ')[0]}</span>
                <span>${p.date}</span>
              </div>
              <h3 class="proj-cyl-title">${p.title}</h3>
              <p class="proj-cyl-desc">${p.excerpt}</p>
              <div class="proj-cyl-footer">
                <span class="proj-cyl-stack">${p.stackPreview}</span>
                <span class="proj-cyl-cta">Open &rarr;</span>
              </div>
            </div>
            <span class="proj-card-corner-blur" aria-hidden="true"></span>
          </button>`
      )
      .join('');

    // Render minimal dot indicators (no numbering)
    if (cylTabsWrap) {
      cylTabsWrap.innerHTML = projectsData
        .map(
          (p, i) =>
            `<button class="proj-cyl-tab${i === 0 ? ' active' : ''}" type="button" role="tab" data-cyl-jump="${i}" aria-label="${p.title}" aria-selected="${i === 0}"></button>`
        )
        .join('');
    }

    const cylCards = Array.from(cylRing.querySelectorAll('.proj-cyl-card'));
    const cylTabs = cylTabsWrap ? Array.from(cylTabsWrap.querySelectorAll('.proj-cyl-tab')) : [];

    // Reset dynamic motion effects cleanly (used on resize to mobile, reduced-motion, and README open)
    const resetMotionEffects = () => {
      cylCards.forEach((c) => {
        c.style.filter = '';
        c.style.setProperty('--corner-blur', '0');
      });
      if (speedLinesEl) {
        speedLinesEl.style.setProperty('--speed-opacity', '0');
        speedLinesEl.style.setProperty('--streak-x', '0px');
      }
      if (ambientGlowEl) {
        ambientGlowEl.style.transform = 'translate(-50%, -50%) scale(1)';
      }
    };

    // True while the intro animation (rotate -> file -> snap -> drop -> reveal) has not finished yet
    const isIntroRunning = () => cylFrame.hasAttribute('data-proj-intro');

    // Concave panoramic layout — cards curve FORWARD on both left & right wings facing inward toward the viewer
    const layoutCylinderFaces = () => {
      if (!desktopMq.matches || prefersReducedMotion) {
        resetMotionEffects();
        cylCards.forEach((c) => {
          c.style.transform = '';
          c.style.zIndex = '';
          c.style.filter = '';
          c.style.setProperty('--cyl-dim', '0');
          c.style.setProperty('--img-px', '0px');
          c.style.setProperty('--glint-opacity', '0');
          c.style.opacity = '1';
          c.style.pointerEvents = 'auto';
        });
        cylRing.style.transform = '';
        return;
      }
      if (isIntroRunning()) return;
      renderCylinder();
    };

    const setCylUI = (idx) => {
      activeCyl = ((idx % count) + count) % count;
      if (cylCounter) {
        cylCounter.textContent = `${String(activeCyl + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      }
      cylTabs.forEach((t, i) => {
        const active = i === activeCyl;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      cylCards.forEach((c, i) => {
        c.classList.toggle('is-front', i === activeCyl);
      });

      // Update studio color glow on active card change (no top metadata text, no watermark swap)
      if (activeCyl !== lastActiveShown) {
        const hadPrev = lastActiveShown !== -1;
        lastActiveShown = activeCyl;
        if (ambientGlowEl) {
          ambientGlowEl.style.setProperty('--proj-glow', cardGlows[activeCyl] || cardGlows[0]);
        }
        // Subtle one-shot light sweep across newly locked center card
        if (hadPrev && !prefersReducedMotion && cylCards[activeCyl]) {
          clearTimeout(flashTimer);
          cylCards.forEach((c) => c.classList.remove('is-snap-flash'));
          const activeCard = cylCards[activeCyl];
          void activeCard.offsetWidth;
          activeCard.classList.add('is-snap-flash');
          flashTimer = setTimeout(() => activeCard.classList.remove('is-snap-flash'), 600);
        }
      }
    };

    const updateRail = () => {
      if (!railFillEl) return;
      const rail = railFillEl.parentElement;
      if (!rail) return;
      const norm = (((-currentRot / 360) % 1) + 1) % 1;
      const maxShift = rail.offsetWidth - railFillEl.offsetWidth;
      railFillEl.style.transform = `translate3d(${(norm * maxShift).toFixed(1)}px, 0, 0)`;
    };

    const renderCylinder = () => {
      if (!desktopMq.matches || prefersReducedMotion || isIntroRunning()) return;
      cylRing.style.transform = '';

      const cardW = cylCards[0] ? cylCards[0].offsetWidth : 560;
      const R = Math.max(cardW * 2.05, 980);
      const speed = Math.min(20, Math.abs(velRot));
      const dynamicPitch = Math.max(-4.5, Math.min(4.5, velRot * 0.22));
      const dynamicSkew = Math.max(-2.6, Math.min(2.6, velRot * -0.14));
      const dynamicScaleX = 1 + speed * 0.0024;
      const dynamicScaleY = 1 - speed * 0.003;
      const expandedW = Math.min(900, window.innerWidth * 0.64);
      const wingBaseX = R * Math.sin((28 * Math.PI) / 180) * 1.06;
      const wingHalfW = (cardW * 0.88 * Math.cos((28 * Math.PI) / 180)) / 2;
      const wingExtraX = Math.max(0, expandedW * 0.5 + wingHalfW - 16 - wingBaseX);
      // Corner-only motion blur triggers strictly when rotational speed is very high (fast flicks / rapid spins)
      const highSpeedThreshold = 15;
      const cornerBlur = speed > highSpeedThreshold ? Math.min(1, (speed - highSpeedThreshold) / 14) : 0;

      // Flare thin horizontal speed streaks & breathe ambient glow proportionally to high flick speed
      if (speedLinesEl) {
        const streakOpacity = speed > 10 ? Math.min(1, (speed - 10) / 12) : 0;
        const streakShift = velRot * -14;
        speedLinesEl.style.setProperty('--speed-opacity', streakOpacity.toFixed(3));
        speedLinesEl.style.setProperty('--streak-x', `${streakShift.toFixed(1)}px`);
      }
      if (ambientGlowEl) {
        const glowScale = 1 + speed * 0.012;
        ambientGlowEl.style.transform = `translate(-50%, -50%) scale(${glowScale.toFixed(3)})`;
      }

      // Map unbounded rotation cleanly onto nearest card index (0..4)
      const nearestSteps = Math.round(-currentRot / angleStep);
      setCylUI(nearestSteps);
      updateRail();

      // True mathematical modulo handles infinite looping smoothly in BOTH left & right directions
      const normAngle = (deg) => ((deg % 360) + 360) % 360;
      cylCards.forEach((card, i) => {
        const deltaDeg = normAngle(i * angleStep + currentRot + 180) - 180; // -180..+180
        const slot = deltaDeg / angleStep;                                   // -2.5..+2.5
        const absSlot = Math.abs(slot);

        // Concave window math: center sits flat back (z=0), side wings curve FORWARD (z>0) and tilt INWARD
        const arcDeg = slot * 28;
        const rad = (arcDeg * Math.PI) / 180;
        const wingDir = slot < -0.15 ? -1 : slot > 0.15 ? 1 : 0;
        const x = R * Math.sin(rad) * 1.06 + wingDir * wingExtraX * openSpreadCur * Math.min(1, absSlot);
        const yArc = -(absSlot * absSlot) * 4.5; // delicate upward panoramic lift on outer wings
        const z = R * (1 - Math.cos(rad)) * 0.92 - speed * 1.3 - openSpreadCur * 45 * Math.min(1, absSlot);
        const baseRotY = -arcDeg * 1.04;

        // Apply pointer-parallax 3D tilt ONLY on the active center card when hovered (and closed)
        const isFront = i === activeCyl;
        const isOpenedCenter = openSpecIdx !== -1 ? i === openSpecIdx : isFront;
        const extraRx = isFront && openSpreadTarget === 0 ? tiltCurX : 0;
        const extraRy = isFront && openSpreadTarget === 0 ? tiltCurY : 0;
        const baseScale = isFront ? 1.015 : 1 - Math.min(0.06, absSlot * 0.025);
        const wingScale = isOpenedCenter ? 1 : 1 - 0.12 * openSpreadCur;

        card.style.transform = `perspective(1500px) translate3d(${x.toFixed(1)}px, ${yArc.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${(dynamicPitch * 0.35 + extraRx).toFixed(2)}deg) rotateY(${(baseRotY + extraRy).toFixed(2)}deg) skewY(${dynamicSkew.toFixed(2)}deg) scale(${(baseScale * wingScale * dynamicScaleX).toFixed(3)}, ${(baseScale * wingScale * dynamicScaleY).toFixed(3)})`;
        card.style.zIndex = String(Math.round(100 - absSlot * 25));

        // Inner camera-window image parallax shifts opposite concave travel
        card.style.setProperty('--img-px', `${(-slot * 14).toFixed(1)}px`);

        // Never blur the whole card — soften ONLY the 4 outer corners at high rotational speed
        card.style.filter = '';
        card.style.setProperty('--corner-blur', cornerBlur > 0.01 ? cornerBlur.toFixed(3) : '0');

        if (absSlot > 1.95) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          card.style.setProperty('--cyl-dim', '0.55');
        } else {
          const baseFade = absSlot > 1.45 ? Math.max(0, 1 - (absSlot - 1.45) / 0.5) : 1;
          const centerHide = isOpenedCenter ? 1 - openSpreadCur : 1;
          const fade = baseFade * centerHide;
          card.style.opacity = fade.toFixed(3);
          card.style.pointerEvents = fade > 0.25 ? 'auto' : 'none';
          card.style.setProperty('--cyl-dim', Math.min(0.28, absSlot * 0.11 + (isOpenedCenter ? 0 : openSpreadCur * 0.06)).toFixed(3));
        }
      });
    };

    // Real damped spring physics loop (velocity, stiffness, damping + smooth active card tilt)
    const tickAnimation = () => {
      if (isIntroRunning()) {
        animRaf = null;
        return;
      }
      const stiffness = isDragging ? 0.28 : 0.11;
      const damping = isDragging ? 0.62 : 0.78;
      const force = (targetRot - currentRot) * stiffness;
      velRot = (velRot + force) * damping;
      currentRot += velRot;

      // Smooth front-card tilt & wing-spread decay
      tiltCurX += (tiltTargetX - tiltCurX) * 0.14;
      tiltCurY += (tiltTargetY - tiltCurY) * 0.14;
      openSpreadCur += (openSpreadTarget - openSpreadCur) * 0.14;

      const settled =
        Math.abs(targetRot - currentRot) < 0.04 &&
        Math.abs(velRot) < 0.04 &&
        Math.abs(tiltTargetX - tiltCurX) < 0.03 &&
        Math.abs(tiltTargetY - tiltCurY) < 0.03 &&
        Math.abs(openSpreadTarget - openSpreadCur) < 0.004;

      if (settled) {
        currentRot = targetRot;
        velRot = 0;
        tiltCurX = tiltTargetX;
        tiltCurY = tiltTargetY;
        openSpreadCur = openSpreadTarget;
        renderCylinder();
        animRaf = null;
        return;
      }

      renderCylinder();
      animRaf = requestAnimationFrame(tickAnimation);
    };

    const scheduleAnimate = () => {
      if (isIntroRunning()) return;
      if (!animRaf) animRaf = requestAnimationFrame(tickAnimation);
    };

    const snapToNearest = () => {
      if (isIntroRunning()) return;
      targetRot = Math.round(targetRot / angleStep) * angleStep;
      scheduleAnimate();
    };

    // Exact hit-test against the two concave SVG border curves in viewBox="0 0 1440 760"
    // Top:    M 0 110 Q 720 185 1440 110  -> topY(u) = 110 + 150 * u * (1 - u)
    // Bottom: M 0 650 Q 720 575 1440 650  -> botY(u) = 650 - 150 * u * (1 - u)
    const isInsideCurvedBorder = (clientX, clientY) => {
      const r = cylFrame.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return false;
      const u = (clientX - r.left) / r.width;
      const ny = ((clientY - r.top) / r.height) * 760;
      const topY = 110 + 150 * u * (1 - u);
      const botY = 650 - 150 * u * (1 - u);
      return ny >= topY && ny <= botY;
    };

    // Rotate shortest way around the infinite 360° loop to target card index
    const rotateToIndex = (targetIdx) => {
      if (isIntroRunning()) return;
      const curMod = ((Math.round(-targetRot / angleStep) % count) + count) % count;
      let stepDelta = targetIdx - curMod;
      if (stepDelta > count / 2) stepDelta -= count;
      if (stepDelta < -count / 2) stepDelta += count;
      targetRot -= stepDelta * angleStep;
      if (prefersReducedMotion) {
        currentRot = targetRot;
        setCylUI(targetIdx);
        return;
      }
      scheduleAnimate();
    };

    const stepBy = (dir) => {
      if (isIntroRunning()) return;
      if (openSpecIdx !== -1) {
        const next = (openSpecIdx + dir + count) % count;
        rotateToIndex(next);
        openDrawer(next);
        return;
      }
      targetRot = Math.round(targetRot / angleStep) * angleStep - dir * angleStep;
      if (prefersReducedMotion) {
        currentRot = targetRot;
        setCylUI(Math.round(-targetRot / angleStep));
        return;
      }
      scheduleAnimate();
    };

    // Isolated wheel listener:
    // - Ignored while intro animation is running (cards won't scroll until intro completes)
    // - Works ONLY inside the concave curved border; outside it, the page scrolls normally
    cylFrame.addEventListener(
      'wheel',
      (e) => {
        if (!desktopMq.matches || prefersReducedMotion) return;
        if (isIntroRunning()) return;
        if (openSpecIdx !== -1) return; // allow normal scrolling inside open spec view
        if (!isInsideCurvedBorder(e.clientX, e.clientY)) return; // outside curved border -> page scrolls
        e.preventDefault();
        e.stopPropagation();

        // Support both vertical mouse wheel (deltaY) and horizontal trackpad swipe (deltaX)
        const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const clamped = Math.max(-180, Math.min(180, rawDelta));
        targetRot -= clamped * 0.36;
        scheduleAnimate();

        clearTimeout(snapTimer);
        snapTimer = setTimeout(snapToNearest, 145);
      },
      { passive: false }
    );

    // Mouse drag / swipe with real release momentum throw (only after intro & inside curved border)
    cylFrame.addEventListener('pointerdown', (e) => {
      if (!desktopMq.matches || prefersReducedMotion) return;
      if (isIntroRunning()) return;
      if (openSpecIdx !== -1) return;
      if (!isInsideCurvedBorder(e.clientX, e.clientY)) return;
      if (e.target.closest('.proj-cyl-topbar')) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartRot = targetRot;
      dragSamples = [{ x: e.clientX, t: performance.now() }];
      tiltTargetX = 0;
      tiltTargetY = 0;
      clearTimeout(snapTimer);
    });

    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        if (isIntroRunning()) {
          isDragging = false;
          dragMoved = false;
          return;
        }
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 6) dragMoved = true;
        targetRot = dragStartRot + dx * 0.34;
        const now = performance.now();
        dragSamples.push({ x: e.clientX, t: now });
        while (dragSamples.length > 2 && now - dragSamples[0].t > 90) {
          dragSamples.shift();
        }
        scheduleAnimate();
      }
    });

    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      if (isIntroRunning()) {
        dragMoved = false;
        return;
      }
      if (dragMoved) {
        // Compute release flick velocity and throw naturally before snapping to nearest project
        let throwRot = 0;
        if (dragSamples.length >= 2) {
          const first = dragSamples[0];
          const last = dragSamples[dragSamples.length - 1];
          const dt = Math.max(16, last.t - first.t);
          const vx = (last.x - first.x) / dt; // px/ms
          throwRot = Math.max(-190, Math.min(190, vx * 120));
        }
        targetRot += throwRot;
        snapToNearest();
      }
    });

    // Subtle 3D magnetic tilt + specular gloss glint on hovered active center card
    if (finePointerMq.matches && !prefersReducedMotion) {
      cylFrame.addEventListener('pointerleave', () => {
        cylFrame.classList.remove('is-in-curve');
        hoveredCardIdx = -1;
        tiltTargetX = 0;
        tiltTargetY = 0;
        cylCards.forEach((c) => c.style.setProperty('--glint-opacity', '0'));
        if (!isIntroRunning()) scheduleAnimate();
      });

      cylFrame.addEventListener('pointermove', (e) => {
        if (openSpecIdx !== -1 || isIntroRunning()) {
          cylFrame.classList.remove('is-in-curve');
          return;
        }
        const insideCurve = isInsideCurvedBorder(e.clientX, e.clientY);
        cylFrame.classList.toggle('is-in-curve', insideCurve);
        const overCard = insideCurve ? e.target.closest('.proj-cyl-card') : null;

        if (overCard && !isDragging) {
          const idx = Number(overCard.getAttribute('data-cyl-index'));
          hoveredCardIdx = idx;
          if (idx === activeCyl) {
            const r = overCard.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width;
            const ny = (e.clientY - r.top) / r.height;
            tiltTargetY = (nx - 0.5) * 7.2;
            tiltTargetX = (0.5 - ny) * 5.6;
            overCard.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`);
            overCard.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`);
            overCard.style.setProperty('--glint-opacity', '1');
          } else {
            tiltTargetX = 0;
            tiltTargetY = 0;
            cylCards[activeCyl].style.setProperty('--glint-opacity', '0');
          }
          scheduleAnimate();
        } else if (hoveredCardIdx !== -1) {
          hoveredCardIdx = -1;
          tiltTargetX = 0;
          tiltTargetY = 0;
          cylCards.forEach((c) => c.style.setProperty('--glint-opacity', '0'));
          scheduleAnimate();
        }
      });

      // Subtle tactile magnetic pull on ← / → arrows
      [cylPrevBtn, cylNextBtn].filter(Boolean).forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / r.width - 0.5) * 8;
          const my = ((e.clientY - r.top) / r.height - 0.5) * 8;
          btn.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('pointerleave', () => {
          btn.style.transform = '';
        });
      });
    }

    // Arrow key control when frame is focused (ignored during intro animation)
    cylFrame.addEventListener('keydown', (e) => {
      if (!desktopMq.matches || isIntroRunning()) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      }
    });

    // Seamless same-page project detail view (stays inside the exact same white Projects page)
    const openDrawer = (idx) => {
      openSpecIdx = ((idx % count) + count) % count;
      const p = projectsData[openSpecIdx];
      const hasLiveUrl = Boolean(p.demo && p.demo !== '#');
      const demoAttrs = hasLiveUrl && p.demo.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : '';
      const demoLabel = p.demo === '#top' ? 'Live Website ↑' : 'Live Website ↗';
      const liveBtn = hasLiveUrl
        ? `<a class="proj-link" href="${p.demo}" ${demoAttrs} data-drawer-link="Live Website" data-drawer-title="${p.title}">${demoLabel}</a>`
        : '';

      if (ambientGlowEl) {
        ambientGlowEl.style.setProperty('--proj-glow', cardGlows[openSpecIdx] || cardGlows[0]);
      }

      projDrawer.innerHTML = `
        <button class="proj-spec-x" type="button" data-drawer-close aria-label="Close project details">&times;</button>
        <div class="proj-spec-body">
          <div class="proj-spec-left">
            <div class="proj-spec-preview">
              <img src="${p.screenshot}" alt="${p.title} cover preview" />
            </div>

            <div class="proj-spec-meta">
              <div class="proj-spec-kv">
                <span class="proj-spec-k">Type</span>
                <span class="proj-spec-v">${p.category}</span>
              </div>
              <div class="proj-spec-kv">
                <span class="proj-spec-k">Timeline</span>
                <span class="proj-spec-v">${p.date}</span>
              </div>
              <div class="proj-spec-kv">
                <span class="proj-spec-k">Status</span>
                <span class="proj-spec-v">${p.status}</span>
              </div>
            </div>

            <div class="proj-spec-links">
              <a class="proj-link proj-link-primary" href="${p.github}" data-drawer-link="GitHub" data-drawer-title="${p.title}">GitHub Repo &nearr;</a>
              ${liveBtn}
            </div>
          </div>

          <div class="proj-spec-right">
            <h3 class="proj-spec-title">${p.title}</h3>

            <div class="proj-spec-section">
              <h4 class="proj-spec-heading">Overview</h4>
              <p>${p.description}</p>
            </div>

            <div class="proj-spec-section">
              <h4 class="proj-spec-heading">Problem It Solves</h4>
              <p>${p.problem}</p>
            </div>

            <div class="proj-spec-section">
              <h4 class="proj-spec-heading">Key Features</h4>
              <ul class="proj-spec-list">${p.features.map((f) => `<li>${f}</li>`).join('')}</ul>
            </div>

            <div class="proj-spec-section">
              <h4 class="proj-spec-heading">Technologies</h4>
              <ul class="proj-spec-tags">${p.technologies.map((t) => `<li>${t}</li>`).join('')}</ul>
            </div>
          </div>
        </div>`;

      // Keep the left & right wing cards visible on desktop, pushing them smoothly aside around the expanded card
      clearTimeout(snapTimer);
      resetMotionEffects();
      if (desktopMq.matches && !prefersReducedMotion) {
        if (cylView) cylView.hidden = false;
        openSpreadTarget = 1;
        rotateToIndex(openSpecIdx);
        scheduleAnimate();
      } else {
        if (cylView) cylView.hidden = true;
      }
      if (drawerBackBtn) drawerBackBtn.hidden = false;
      cylFrame.classList.add('is-spec-open');
      projDrawer.setAttribute('data-proj-theme', String(openSpecIdx));
      projDrawer.hidden = false;
      projDrawer.style.animation = 'none';
      void projDrawer.offsetWidth;
      projDrawer.style.animation = '';

      const closeX = projDrawer.querySelector('[data-drawer-close]');
      if (closeX) closeX.addEventListener('click', closeDrawer);

      projDrawer.querySelectorAll('a[data-drawer-link]').forEach((link) => {
        link.addEventListener('click', (e) => {
          if (link.getAttribute('href') === '#') {
            e.preventDefault();
            showToast(`Add your ${link.getAttribute('data-drawer-link')} URL for ${link.getAttribute('data-drawer-title')} in script.js`);
          }
        });
      });
    };

    const closeDrawer = () => {
      if (openSpecIdx === -1) return;
      openSpecIdx = -1;
      openSpreadTarget = 0;
      projDrawer.hidden = true;
      if (drawerBackBtn) drawerBackBtn.hidden = true;
      cylFrame.classList.remove('is-spec-open');
      if (cylView) cylView.hidden = false;
      scheduleAnimate();
    };

    if (drawerBackBtn) drawerBackBtn.addEventListener('click', closeDrawer);

    // Clicking front card opens expanded detail card in place; clicking flanking wing card rotates & switches smoothly
    cylCards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (isIntroRunning()) return;
        if (dragMoved) {
          dragMoved = false;
          return;
        }
        if (openSpecIdx !== -1 && desktopMq.matches) {
          openDrawer(i);
          return;
        }
        if (desktopMq.matches && !prefersReducedMotion && i !== activeCyl) {
          rotateToIndex(i);
          return;
        }
        openDrawer(i);
      });
    });

    cylTabs.forEach((tab, i) => tab.addEventListener('click', () => rotateToIndex(i)));
    if (cylPrevBtn) cylPrevBtn.addEventListener('click', () => stepBy(-1));
    if (cylNextBtn) cylNextBtn.addEventListener('click', () => stepBy(1));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openSpecIdx !== -1) {
        closeDrawer();
      }
    });

    layoutCylinderFaces();
    renderCylinder();

    // Silky 60fps intro sequence:
    // 1) Black obsidian PROJECTS card sits centered briefly (sheen sweeps across)
    // 2) Bottom-to-top uneven Thanos-snap disintegration: jagged wave eats the card upward
    //    while fine ash particles spawn along the exact eroding line and rise UP off the top of the page
    // 3) Once the card finishes disintegrating, upright 90deg stacked files peek RIGHT (LEFT side empty)
    // 4) Files flatten 90->0deg into the right-side fan (LEFT side still empty)
    // 5) All 5 cards sweep strictly RIGHT together, wrap off the right edge, and enter cleanly from the LEFT
    const projIntroOverlay = document.getElementById('proj-intro-overlay');
    const projIntroBox = document.getElementById('proj-intro-box');
    const projSnapCanvas = document.getElementById('proj-snap-canvas');
    let introRafId = null;
    let introRunId = 0;
    let projIntroObs = null;
    let projPlayedOnce = false;

    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const easeOutSine = (t) => Math.sin((t * Math.PI) / 2);
    const easeInOutCos = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
    const normDeg = (deg) => ((deg % 360) + 360) % 360;

    // Smooth deterministic multi-octave jagged noise across [0..1] for uneven Thanos-snap edge
    const snapNoise = (u) => {
      const w1 = 0.45 * Math.sin(u * Math.PI * 2.7 + 0.6);
      const w2 = 0.28 * Math.sin(u * Math.PI * 7.3 + 2.1);
      const w3 = 0.17 * Math.cos(u * Math.PI * 15.1 + 1.2);
      const w4 = 0.10 * Math.sin(u * Math.PI * 29.4 + 0.4);
      // Slight diagonal asymmetry so one bottom side crumbles ahead of the other
      const bias = (u - 0.35) * 0.26;
      return clamp01(0.48 + (w1 + w2 + w3 + w4) * 0.48 + bias);
    };

    const ASH_COLORS = ['#090909', '#141414', '#242424', '#383838', '#525252', '#737373', '#999999', '#bdbdbd'];

    const applyCardsHidden = () => {
      cylCards.forEach((card) => {
        card.style.filter = '';
        card.style.opacity = '0';
        card.style.transform = 'perspective(1500px) translate3d(0px, 0px, -40px) rotateY(0deg) rotateZ(90deg) scale(0.56)';
        card.style.zIndex = '80';
        card.style.pointerEvents = 'none';
      });
    };

    const triggerProjIntro = () => {
      if (!projIntroOverlay || !desktopMq.matches || prefersReducedMotion) {
        cylFrame.removeAttribute('data-proj-intro');
        if (pageTitleEl) pageTitleEl.classList.add('is-revealed');
        renderCylinder();
        return;
      }

      // Cancel any previous intro loop cleanly & reset all visuals so every replay starts fresh
      if (introRafId) {
        cancelAnimationFrame(introRafId);
        introRafId = null;
      }
      if (animRaf) {
        cancelAnimationFrame(animRaf);
        animRaf = null;
      }
      clearTimeout(snapTimer);
      const myRun = ++introRunId;

      if (openSpecIdx !== -1) {
        openSpecIdx = -1;
        openSpreadCur = 0;
        openSpreadTarget = 0;
        if (projDrawer) projDrawer.hidden = true;
        if (drawerBackBtn) drawerBackBtn.hidden = true;
        cylFrame.classList.remove('is-spec-open');
        if (cylView) cylView.hidden = false;
      }

      isDragging = false;
      dragMoved = false;
      hoveredCardIdx = -1;
      tiltTargetX = 0;
      tiltTargetY = 0;
      tiltCurX = 0;
      tiltCurY = 0;
      currentRot = 0;
      targetRot = 0;
      velRot = 0;
      openSpreadCur = 0;
      openSpreadTarget = 0;
      cylFrame.classList.remove('is-in-curve');
      resetMotionEffects();
      updateRail();

      if (pageTitleEl) {
        pageTitleEl.classList.remove('is-revealed');
        void pageTitleEl.offsetWidth;
      }
      if (projIntroBox) {
        projIntroBox.style.clipPath = '';
        projIntroBox.style.opacity = '';
      }
      cylFrame.removeAttribute('data-proj-intro');
      void cylFrame.offsetWidth;
      cylFrame.setAttribute('data-proj-intro', 'waiting');
      applyCardsHidden();

      // Prepare DPR-scaled ash particle canvas
      const ctx = projSnapCanvas ? projSnapCanvas.getContext('2d') : null;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let canvasW = 1;
      let canvasH = 1;
      let boxLeft = 0;
      let boxTop = 0;
      let boxW = 540;
      let boxH = 260;

      const syncSnapCanvas = () => {
        if (!ctx || !projSnapCanvas || !projIntroOverlay) return;
        const oRect = projIntroOverlay.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvasW = Math.max(1, oRect.width);
        canvasH = Math.max(1, oRect.height);
        projSnapCanvas.width = Math.round(canvasW * dpr);
        projSnapCanvas.height = Math.round(canvasH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (projIntroBox) {
          const bRect = projIntroBox.getBoundingClientRect();
          boxLeft = bRect.left - oRect.left;
          boxTop = bRect.top - oRect.top;
          boxW = bRect.width;
          boxH = bRect.height;
        }
      };
      syncSnapCanvas();

      const COLS = 46;
      const noiseCols = Array.from({ length: COLS + 1 }, (_, k) => snapNoise(k / COLS));
      const colPrevLocal = new Float32Array(COLS + 1);
      const particles = [];

      const spawnAsh = (x, y, countBoost = 1) => {
        const n = Math.round(countBoost);
        for (let k = 0; k < n; k++) {
          const isShard = Math.random() < 0.085;
          const isFine = !isShard && Math.random() < 0.62;
          const size = isShard ? 3.2 + Math.random() * 2.6 : isFine ? 1.1 + Math.random() * 1.1 : 1.9 + Math.random() * 1.6;
          particles.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.42) * 0.95,
            vy: -(0.85 + Math.random() * 1.9),
            ay: -(0.045 + Math.random() * 0.085),
            phase: Math.random() * Math.PI * 2,
            swirl: 0.042 + Math.random() * 0.075,
            size,
            isShard,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.14,
            color: ASH_COLORS[Math.floor(Math.random() * ASH_COLORS.length)],
            alpha: 0.62 + Math.random() * 0.38
          });
        }
      };

      const t0 = performance.now();
      let stage = 'waiting';
      let snapRectSynced = false;
      const setStage = (next) => {
        if (stage !== next) {
          stage = next;
          cylFrame.setAttribute('data-proj-intro', next);
        }
      };

      const cardW = cylCards[0] ? cylCards[0].offsetWidth : 560;
      const R = Math.max(cardW * 2.05, 980);

      // Exact 4.5s choreography (proportionally scaled from 3.5s):
      // 0.00–0.77s  rotate: Card enters & rotates upright (90deg CW)
      // 0.64–1.41s  file:   Other cards fan out upright behind it (right side only, left empty)
      // 1.16–2.83s  snap:   Front card disintegrates unevenly bottom->top; ash rises off top
      // 2.70–4.50s  reveal: Stack flattens & spreads into the concave carousel while cursive title writes
      const T_ROTATE_START = 16;    // start right on first painted frame so 0.00->0.77s rotate plays cleanly
      const T_FILE_START = 640;     // 0.64s
      const T_SNAP_START = 1160;    // 1.16s
      const T_SNAP_DUR = 1670;      // 1.16s..2.83s (finishes at 2830ms)
      const T_DROP_START = 2700;    // 2.70s: stack begins flattening & spreading into carousel
      const T_DROP_DUR = 620;       // 2.70s..3.32s: smooth 90->0deg flatten overlapped with spread
      const T_LOOP_START = 2700;    // 2.70s..4.50s: unified rightward spread into concave carousel + cursive title
      const T_LOOP_DUR = 1800;
      const T_HIDE_BOX = T_SNAP_START + T_SNAP_DUR; // 2830ms: hide box right after snap finishes
      const T_DONE = T_LOOP_START + T_LOOP_DUR + 20; // 4520ms

      const frame = (now) => {
        if (myRun !== introRunId) return;
        const ms = now - t0;

        if (ms >= T_ROTATE_START && ms < T_FILE_START) setStage('rotate');
        if (ms >= T_FILE_START && ms < T_SNAP_START) setStage('file');
        if (ms >= T_SNAP_START && ms < T_DROP_START) setStage('snap');
        if (ms >= T_DROP_START) {
          setStage('reveal');
          if (pageTitleEl && !pageTitleEl.classList.contains('is-revealed')) {
            pageTitleEl.classList.add('is-revealed');
          }
        }

        // ---- 1) Uneven screen-bottom -> screen-top Thanos snap on the 90deg-rotated black card (0.9s–2.2s) ----
        // Because the element is rotated 90deg CW:
        //   local +X (0->100%) runs screen TOP -> BOTTOM
        //   local +Y (0->100%) runs screen RIGHT -> LEFT
        // Eroding local X from 100% -> 0% dissolves screen bottom -> screen top cleanly!
        const snapP = clamp01((ms - T_SNAP_START) / T_SNAP_DUR);
        if (ms >= T_SNAP_START && !snapRectSynced) {
          snapRectSynced = true;
          syncSnapCanvas(); // Measures rotated vertical bounding box!
        }
        if (projIntroBox && ms >= T_SNAP_START && ms < T_HIDE_BOX) {
          const pts = ['0% 0%'];
          for (let c = 0; c <= COLS; c++) {
            const v = c / COLS; // local Y: 0 (screen right) -> 1 (screen left)
            const threshold = 0.04 + 0.42 * noiseCols[c];
            const localP = clamp01((snapP - threshold * 0.62) / 0.54);
            const remainX = Math.max(0, (1 - localP) * 100);
            pts.push(`${remainX.toFixed(2)}% ${(v * 100).toFixed(2)}%`);

            // Emit rising ash strictly from the exact screen pixel of the eroding edge
            const delta = localP - colPrevLocal[c];
            if (delta > 0.0014 && localP < 1) {
              const uScreen = 1 - v;
              const px = boxLeft + uScreen * boxW;
              const py = boxTop + (1 - localP) * boxH;
              spawnAsh(px, py, Math.max(1, delta * 36));
              if (Math.random() < 0.35) {
                spawnAsh(px + (Math.random() - 0.5) * 10, py + 8 + Math.random() * 14, 1);
              }
            }
            colPrevLocal[c] = localP;
          }
          pts.push('0% 100%');
          projIntroBox.style.clipPath = `polygon(${pts.join(', ')})`;
          projIntroBox.style.opacity = snapP > 0.82 ? (1 - (snapP - 0.82) / 0.18).toFixed(3) : '1';
        } else if (projIntroBox && ms >= T_HIDE_BOX) {
          projIntroBox.style.clipPath = '';
          projIntroBox.style.opacity = '0';
        }

        // Update & render rising ash particles leaving off the top of the page
        if (ctx) {
          ctx.clearRect(0, 0, canvasW, canvasH);
          for (let idx = particles.length - 1; idx >= 0; idx--) {
            const pt = particles[idx];
            pt.vy += pt.ay * 1.45;
            pt.vx += Math.sin(pt.y * 0.018 + pt.phase) * pt.swirl + 0.016;
            pt.vx *= 0.992;
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.rot += pt.vrot;

            // Fade softly only right as particles approach/exit top edge
            const edgeFade = pt.y < 70 ? clamp01((pt.y + 30) / 100) : 1;
            const a = pt.alpha * edgeFade;
            if (pt.y < -36 || a <= 0.01 || pt.x > canvasW + 40 || pt.x < -40) {
              particles.splice(idx, 1);
              continue;
            }
            ctx.globalAlpha = a;
            ctx.fillStyle = pt.color;
            if (pt.isShard) {
              ctx.save();
              ctx.translate(pt.x, pt.y);
              ctx.rotate(pt.rot);
              ctx.fillRect(-pt.size * 0.65, -pt.size * 0.36, pt.size * 1.3, pt.size * 0.72);
              ctx.restore();
            } else {
              ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
            }
          }
          ctx.globalAlpha = 1;
        }

        // ---- 2) Stack fans out RIGHT behind black card (0.5–1.1s), then flattens & spreads into carousel (2.1–3.5s) ----
        const dropP = easeInOutCos(clamp01((ms - T_DROP_START) / T_DROP_DUR));
        const loopP = clamp01((ms - T_LOOP_START) / T_LOOP_DUR);
        const rotAngle = easeInOutCos(loopP) * 360;
        const spreadP = easeInOutCos(clamp01(loopP * 1.55));

        if (ms >= T_FILE_START && ms < T_DONE) {
          currentRot = rotAngle;
          targetRot = rotAngle;
          velRot = 0;
          updateRail();

          const getTrackState = (deltaDeg) => {
            const slot = deltaDeg / angleStep;
            const absSlot = Math.abs(slot);
            const arcDeg = slot * 28;
            const rad = (arcDeg * Math.PI) / 180;
            return {
              slot,
              absSlot,
              x: R * Math.sin(rad) * 1.06,
              y: -(absSlot * absSlot) * 4.5,
              z: R * (1 - Math.cos(rad)) * 0.92,
              rotY: -arcDeg * 1.04,
              scale: 1 - Math.min(0.06, absSlot * 0.025),
              op: absSlot > 1.95 ? 0 : absSlot > 1.45 ? Math.max(0, 1 - (absSlot - 1.45) / 0.5) : 1
            };
          };

          cylCards.forEach((card, i) => {
            // Smooth fan-out strictly inside 0.64–1.41s (640 + 4*70 + 465 = 1385ms)
            const peekT = easeOutSine(clamp01((ms - (T_FILE_START + i * 70)) / 465));
            const fileX = (44 + i * 36) * peekT;
            const fileZ = -(16 + i * 16) * peekT;
            const fileScale = lerp(0.56, 0.66 - i * 0.02, peekT);

            const baseDeg = lerp(i * 10, i * angleStep, spreadP);
            const deltaDeg = normDeg(baseDeg + rotAngle + 180) - 180;
            const track = getTrackState(deltaDeg);

            // Continuous seam across T_DROP_START / T_LOOP_START (2.1s): blend smoothly from upright file -> carousel
            const x = ms < T_LOOP_START ? fileX : lerp(fileX, track.x, dropP);
            const y = ms < T_LOOP_START ? 0 : lerp(0, track.y, dropP);
            const z = ms < T_LOOP_START ? fileZ : lerp(fileZ, track.z - i * 10 * (1 - spreadP), dropP);
            const rotY = ms < T_LOOP_START ? -i * 3.5 : lerp(-i * 3.5, track.rotY, dropP);
            const rotZ = lerp(90, 0, dropP);
            const scale = ms < T_LOOP_START ? fileScale : lerp(fileScale, track.scale, dropP);
            const op = ms < T_LOOP_START ? peekT : lerp(peekT, track.op, dropP);

            card.style.filter = '';
            card.style.opacity = op.toFixed(3);
            card.style.transform = `perspective(1500px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
            card.style.zIndex = String(Math.round(100 - (dropP < 0.5 ? i * 0.25 : track.absSlot) * 25));
            card.style.setProperty('--img-px', `${(-track.slot * 14 * dropP).toFixed(1)}px`);
            card.style.setProperty('--cyl-dim', Math.min(0.22, lerp(i * 0.04, track.absSlot * 0.11, dropP)).toFixed(3));
            card.style.pointerEvents = 'none';
          });
        }

        if (ms >= T_DONE && cylFrame.hasAttribute('data-proj-intro')) {
          currentRot = 0;
          targetRot = 0;
          velRot = 0;
          cylFrame.removeAttribute('data-proj-intro');
          renderCylinder();
        }

        // Keep ticking until both the card loop AND any last rising ash particles exit the top edge
        if (ms < T_DONE || particles.length > 0) {
          introRafId = requestAnimationFrame(frame);
        } else {
          introRafId = null;
          if (ctx) ctx.clearRect(0, 0, canvasW, canvasH);
        }
      };

      introRafId = requestAnimationFrame(frame);
    };

    // Replay the full intro ONLY when clicking "Projects" in the navbar (normal scrolling plays once max)
    document.querySelectorAll('.tp-links a[href="#projects"]').forEach((link) => {
      link.addEventListener('click', () => {
        if (!projIntroOverlay || !desktopMq.matches || prefersReducedMotion) return;
        projPlayedOnce = true;
        if (projIntroObs) {
          projIntroObs.disconnect();
          projIntroObs = null;
        }
        requestAnimationFrame(() => triggerProjIntro());
      });
    });

    if (projIntroOverlay && desktopMq.matches && !prefersReducedMotion) {
      cylFrame.setAttribute('data-proj-intro', 'waiting');
      applyCardsHidden();
      if ('IntersectionObserver' in window) {
        projIntroObs = new IntersectionObserver(
          (entries, obs) => {
            if (!projPlayedOnce && entries.some((e) => e.isIntersecting)) {
              projPlayedOnce = true;
              obs.disconnect();
              projIntroObs = null;
              triggerProjIntro();
            }
          },
          { threshold: 0.2 }
        );
        projIntroObs.observe(cylFrame);
      } else {
        projPlayedOnce = true;
        triggerProjIntro();
      }
    } else if (pageTitleEl) {
      pageTitleEl.classList.add('is-revealed');
    }

    window.addEventListener(
      'resize',
      () => {
        layoutCylinderFaces();
        if (!isIntroRunning()) renderCylinder();
      },
      { passive: true }
    );

    // Non-visual jump helper so X-ray project links open the exact project inside #projects
    window.__focusPortfolioProject = (slug) => {
      const targetIdx = projectsData.findIndex((p) => p.slug === slug);
      if (targetIdx === -1) return;
      if (projIntroObs) {
        projIntroObs.disconnect();
        projIntroObs = null;
      }
      projPlayedOnce = true;
      if (introRafId) {
        cancelAnimationFrame(introRafId);
        introRafId = null;
      }
      ++introRunId;
      cylFrame.removeAttribute('data-proj-intro');
      if (pageTitleEl) pageTitleEl.classList.add('is-revealed');
      if (projIntroBox) {
        projIntroBox.style.clipPath = '';
        projIntroBox.style.opacity = '0';
      }
      const projSec = document.getElementById('projects');
      if (projSec) projSec.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        layoutCylinderFaces();
        rotateToIndex(targetIdx);
      }, 120);
    };
  }

  // ==================================================================
  // 01 / About Me — VS Code-Style Split Workbench
  // ==================================================================
  (() => {
    const ideWindow = document.getElementById('ide-window');
    if (!ideWindow) return;

    const tabs = Array.from(ideWindow.querySelectorAll('[data-ide-tab]'));
    const panels = Array.from(ideWindow.querySelectorAll('[data-ide-panel]'));
    const activeFileEl = document.getElementById('ide-active-file');
    const copyJsonBtn = document.getElementById('ide-copy-json');

    const skillsJsonText = JSON.stringify(
      {
        languages: ['Python', 'Java', 'C', 'C++', 'SQL'],
        webAndMobile: ['React.js', 'Node.js', 'Express.js', 'MySQL', 'Firebase'],
        ai: ['Gemini API'],
        apis: ['OpenWeather', 'Stadia Maps'],
        tools: ['Git', 'VS Code', 'PyCharm', 'Google Colab'],
        focus: ['Full-Stack', 'AI / LLM', 'Application Security'],
        featuredProjects: ['Hostella', 'CodeRefiner']
      },
      null,
      2
    );

    let currentIdx = 0;

    const activateTab = (key, moveFocus = false) => {
      const nextIdx = tabs.findIndex((t) => t.getAttribute('data-ide-tab') === key);
      if (nextIdx === -1) return;
      currentIdx = nextIdx;

      tabs.forEach((btn, i) => {
        const active = i === currentIdx;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (active && moveFocus) btn.focus();
      });

      panels.forEach((panel) => {
        const active = panel.getAttribute('data-ide-panel') === key;
        panel.hidden = !active;
        panel.classList.toggle('active', active);
      });

      if (activeFileEl) {
        activeFileEl.textContent = tabs[currentIdx].getAttribute('data-file') || 'about.md';
      }
      if (copyJsonBtn) {
        copyJsonBtn.hidden = key !== 'skills';
      }
    };

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => activateTab(btn.getAttribute('data-ide-tab')));
    });

    // Keyboard arrow switching (← / → everywhere in workbench, plus ↑ / ↓ inside sidebar)
    ideWindow.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const inTablist = Boolean(e.target.closest('.ide-tablist'));
      let delta = 0;
      if (e.key === 'ArrowRight' || (inTablist && e.key === 'ArrowDown')) delta = 1;
      else if (e.key === 'ArrowLeft' || (inTablist && e.key === 'ArrowUp')) delta = -1;
      else if (inTablist && e.key === 'Home') {
        e.preventDefault();
        activateTab(tabs[0].getAttribute('data-ide-tab'), true);
        return;
      } else if (inTablist && e.key === 'End') {
        e.preventDefault();
        activateTab(tabs[tabs.length - 1].getAttribute('data-ide-tab'), true);
        return;
      }
      if (delta !== 0) {
        e.preventDefault();
        const next = (currentIdx + delta + tabs.length) % tabs.length;
        activateTab(tabs[next].getAttribute('data-ide-tab'), true);
      }
    });

    // Open matching project inside #projects when clicking "Hostella" or "CodeRefiner" in skills.json
    ideWindow.querySelectorAll('a[data-open-project]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const slug = link.getAttribute('data-open-project');
        if (slug && typeof window.__focusPortfolioProject === 'function') {
          e.preventDefault();
          window.__focusPortfolioProject(slug);
        }
      });
    });

    // Copy JSON button on skills.json
    if (copyJsonBtn) {
      copyJsonBtn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(skillsJsonText);
          } else {
            const ta = document.createElement('textarea');
            ta.value = skillsJsonText;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
          copyJsonBtn.textContent = 'Copied';
          showToast('skills.json copied to clipboard');
          setTimeout(() => {
            copyJsonBtn.textContent = 'Copy JSON';
          }, 1500);
        } catch {
          showToast('Unable to copy skills.json');
        }
      });
    }

    // Activate matching tab when navigating via #about-skills or #education links
    const syncHashTab = () => {
      if (window.location.hash === '#about-skills') activateTab('skills');
      else if (window.location.hash === '#education') activateTab('education');
    };
    window.addEventListener('hashchange', syncHashTab);
    document.querySelectorAll('a[href="#about-skills"]').forEach((a) =>
      a.addEventListener('click', () => activateTab('skills'))
    );
    document.querySelectorAll('a[href="#education"]').forEach((a) =>
      a.addEventListener('click', () => activateTab('education'))
    );
    syncHashTab();
  })();

  // ==================================================================
  // 01 / About Me — Punch Video + Photorealistic WebGL Emerald Smoke
  // Volumetric domain-warped fBM billowing energy plume with
  // backlit self-shadowing, glowing core hotspots & wispy torn edges.
  // ==================================================================
  (() => {
    const aboutSection = document.getElementById('about');
    const video = document.getElementById('about-video');
    const runBtn = document.getElementById('about-run-btn');
    const canvas = document.getElementById('about-burst-canvas');
    const sigilCanvas = document.getElementById('about-sigil-canvas');
    const ideWindow = document.getElementById('ide-window');
    if (!aboutSection || !video || !runBtn || !canvas) return;
    const sigilCtx = sigilCanvas ? sigilCanvas.getContext('2d') : null;

    // Prepare the short, silent video as the visitor approaches the About section.
    // Loading/buffering never starts playback: the Run button is the only play trigger.
    // The clip is intentionally one-shot (no looping).
    video.autoplay = false;
    video.loop = false;
    video.removeAttribute('autoplay');
    video.removeAttribute('loop');
    let videoLoadStarted = false;
    const loadAboutVideo = () => {
      if (videoLoadStarted) return;
      const videoSrc = video.dataset.src;
      if (!videoSrc) return;
      videoLoadStarted = true;
      video.preload = 'auto';
      video.src = videoSrc;
      video.load();
    };

    if ('IntersectionObserver' in window) {
      const videoLoadObserver = new IntersectionObserver((entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadAboutVideo();
          observer.disconnect();
        }
      }, { rootMargin: '0px 0px', threshold: 0.01 });
      videoLoadObserver.observe(aboutSection);
    } else {
      loadAboutVideo();
    }

    // Prefetch on intent so the clip is ready the moment the visitor asks for it.
    runBtn.addEventListener('pointerenter', loadAboutVideo, { passive: true });
    runBtn.addEventListener('focus', loadAboutVideo, { once: true });

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const START_AT = 0.0; // Set to exact seconds timestamp when eyes open
    const BURST_AT = 5.9;
    const STOP_AT = 9.5;
    const WAVE_DUR = 0.88;
    const FIST_X = 0.47;
    const FIST_Y = 0.52;

    const createSmokeBurstGL = (el) => {
      const gl = el.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
      if (!gl) return null;

      const vertSrc = `
        attribute vec2 a_pos;
        void main() {
          gl_Position = vec4(a_pos, 0.0, 1.0);
        }
      `;

      const fragSrc = `
        precision highp float;
        uniform vec2 u_res;
        uniform vec2 u_origin;      // fist origin in WebGL bottom-up pixel coords
        uniform float u_maxR;       // distance to farthest corner in pixels
        uniform float u_elapsed;    // seconds since burst started
        uniform float u_fade;       // lingering fade out to 0 at 9.5s
        uniform float u_seed;       // per-click random seed
        uniform float u_reduced;    // 1.0 for prefers-reduced-motion

        float hash(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        // Smooth quintic value noise (zero grid artifacts, buttery smoke folds)
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        float fbm3(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            v += a * noise(p);
            p = rot * p * 2.04 + vec2(3.1, 1.7);
            a *= 0.50;
          }
          return v;
        }

        float fbm5(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.78, 0.62, -0.62, 0.78);
          for (int i = 0; i < 5; i++) {
            v += a * noise(p);
            p = rot * p * 2.07 + vec2(2.7, 5.3);
            a *= 0.50;
          }
          return v;
        }

        // Photographic billowing curl-warped smoke density field
        // Returns vec3(density, secondaryFineWisp, warpMag)
        vec3 smokeDensity(vec2 uv, float rNorm, float t, float front) {
          // Advect coordinates outward radially so smoke genuinely ROLLS & BILLOWS out from the fist
          vec2 dir = length(uv) > 0.0001 ? normalize(uv) : vec2(1.0, 0.0);
          float advect = rNorm * 0.65 - t * 0.42;
          vec2 sp = uv * 2.95 + dir * (advect * 0.85) + vec2(u_seed, u_seed * 0.71);

          // Double domain warp creates authentic Hollywood fluid smoke eddies & torn wisps
          vec2 q = vec2(
            fbm3(sp + vec2(t * 0.24, -t * 0.16)),
            fbm3(sp + vec2(5.2, 1.3) + vec2(-t * 0.18, t * 0.22))
          );
          vec2 r = vec2(
            fbm3(sp + 2.35 * q + vec2(1.7, 9.2) + vec2(t * 0.14, -t * 0.19)),
            fbm3(sp + 2.35 * q + vec2(8.3, 2.8) + vec2(-t * 0.15, t * 0.13))
          );

          // Main multi-scale smoke density + crisp fine torn-edge wisps
          float body = fbm5(sp + 2.15 * r);
          float fine = fbm3(sp * 2.9 + 1.8 * r - vec2(t * 0.35, t * 0.20));

          // Asymmetrical turbulent expanding shockwave envelope (never a circle!)
          float envNoise = (q.x - 0.5) * 0.34 + (r.y - 0.5) * 0.28;
          float outerR = rNorm + envNoise * smoothstep(0.04, 0.28, rNorm);

          // Billowing shockfront mask: violent surging wall stretching dramatically across the entire section
          float leadEdge = 1.0 - smoothstep(front - 0.24, front + 0.05, outerR);
          // Keep rich billowing green-and-black smoke trailing right across behind the editor (no weak fade-out!)
          float innerThin = mix(0.46, 1.0, smoothstep(front - 1.15, front - 0.14, outerR));
          float shape = leadEdge * innerThin;

          // Fierce turbulent shockwave pressure ridge ripping across the leading edge
          float shockRim = exp(-pow((outerR - (front - 0.035)) / 0.068, 2.0)) * smoothstep(0.02, 0.12, outerR);

          // Carve authentic feathered smoke billows & shredded outer tendrils
          float d = smoothstep(0.14, 0.80, body * 0.86 + fine * 0.38) * shape;
          float wisp = smoothstep(0.24, 0.86, fine) * (1.0 - smoothstep(front - 0.55, front + 0.18, outerR));

          return vec3(d, wisp, shockRim);
        }

        void main() {
          vec2 p = gl_FragCoord.xy;
          vec2 dVec = p - u_origin;
          float maxR = max(u_maxR, 1.0);
          vec2 uv = dVec / maxR;
          float rNorm = length(uv);
          float el = u_elapsed;

          // Reduced motion: calm single radial emerald mist fade (zero billowing/expansion)
          if (u_reduced > 0.5) {
            float rampIn = smoothstep(0.0, 0.35, el);
            float alpha = rampIn * pow(u_fade, 1.35) * 0.32;
            float glow = exp(-rNorm * rNorm * 2.2) * alpha;
            vec3 col = mix(vec3(0.09, 0.62, 0.34), vec3(0.88, 1.0, 0.92), exp(-rNorm * rNorm * 7.5) * 0.65);
            gl_FragColor = vec4(col * glow, glow);
            return;
          }

          // Explosive surge: blasts violently out of the fist to swallow the entire section in ~0.88s
          float waveT = clamp(el / 0.88, 0.0, 1.0);
          float easeOut = 1.0 - pow(1.0 - waveT, 3.6);
          float front = mix(0.08, 1.44, easeOut);
          float t = el * 0.95;

          // Cloud opacity lifecycle: slams in instantly, fills the entire section powerfully, fades by 9.5s
          float swellIn = smoothstep(0.0, 0.09, el);
          float cloudFade = pow(u_fade, 1.18);
          float envelopeAlpha = swellIn * cloudFade;

          // Sample main volumetric smoke density + 1 light-direction tap for realistic 3D self-shadowing!
          vec3 sm = smokeDensity(uv, rNorm, t, front);
          float dens = sm.x;
          float wisp = sm.y;
          float shockRim = sm.z * (1.0 - smoothstep(0.82, 1.95, el));

          vec2 toOrigin = rNorm > 0.001 ? normalize(uv) : vec2(1.0, 0.0);
          vec3 smLit = smokeDensity(uv - toOrigin * 0.055, max(0.0, rNorm - 0.055), t, front);
          // Beer-Lambert-style backlit scattering: inner facing folds blaze bright green, outer folds hold deep emerald-black depth
          float shadowDiff = clamp(smLit.x - dens, -0.45, 0.65);
          float scatter = exp(-max(0.0, shadowDiff) * 3.1);
          float forwardRim = clamp((1.0 - dens) * 0.68 + wisp * 0.58, 0.0, 1.0);

          // High-contrast GREEN & BLACK billowing smoke palette (zero washed-out milky fog):
          vec3 abyssBlack = vec3(0.004, 0.022, 0.012);  // heavy dark obsidian-green smoke folds
          vec3 darkJade = vec3(0.014, 0.175, 0.082);    // deep rich forest-black shadow core
          vec3 toxicEmerald = vec3(0.05, 0.72, 0.34);   // punchy saturated Doom green body
          vec3 brightMint = vec3(0.18, 0.96, 0.64);     // #2EF0A0 lit billowing ridges
          vec3 hotLime = vec3(0.50, 1.0, 0.62);         // fierce backlit vapor rim
          vec3 coreWhite = vec3(0.95, 1.0, 0.91);       // incandescent flash hotspot

          // Carve deep BLACK folds between blazing glowing green ridges
          float contrastDens = smoothstep(0.10, 0.88, dens);
          float litBand = smoothstep(0.20, 0.84, scatter * (0.50 + 0.50 * forwardRim));
          vec3 smokeCol = mix(abyssBlack, darkJade, smoothstep(0.06, 0.58, contrastDens));
          smokeCol = mix(smokeCol, toxicEmerald, litBand * (0.55 + 0.45 * wisp));
          smokeCol = mix(smokeCol, brightMint, clamp(smoothstep(0.36, 0.92, wisp * scatter) * 0.92, 0.0, 0.98));
          smokeCol = mix(smokeCol, hotLime, clamp(smoothstep(0.55, 0.96, wisp * scatter * (1.18 - contrastDens * 0.40)) * 0.78, 0.0, 0.82));

          // Tearing incandescent shockwave wall blazing right across the full width of the page!
          vec3 rimCol = mix(brightMint, hotLime, 0.45) * shockRim * 1.45
                      + coreWhite * pow(shockRim, 2.4) * 0.85;

          // Glowing incandescent energy pocket burning inside the churning green-black cloud
          vec2 pocketPos = vec2(0.06, -0.02) + toOrigin * (0.04 + easeOut * 0.24);
          float pDist = length(uv - pocketPos);
          float pocketGlow = exp(-pDist * pDist * mix(22.0, 8.5, waveT)) * (1.0 - smoothstep(0.50, 2.4, el)) * (0.62 + 0.38 * scatter);
          smokeCol += mix(brightMint, coreWhite, 0.72) * pocketGlow * 1.18;

          // Strong soft incandescent fist flash (ONE flash only, peaks smoothly, no strobing, no solid white screen)
          float flash = 0.0;
          if (el < 0.48) {
            float ft = el / 0.48;
            float fAmp = sin(min(1.0, ft / 0.12) * 1.5708) * pow(1.0 - ft, 1.9);
            flash = exp(-rNorm * rNorm * mix(26.0, 3.6, ft)) * fAmp * 1.0;
          }

          // Energetic floating emerald sparks sweeping all the way past the right edge of the terminal
          float moteN = noise(uv * 30.0 - toOrigin * (el * 2.8) + vec2(u_seed * 2.1, -el * 0.52));
          float motes = smoothstep(0.80, 0.91, moteN) * (wisp * 0.85 + shockRim * 0.65) * (1.0 - smoothstep(1.0, 3.3, el)) * envelopeAlpha;

          // Full-section glowing emerald aura lingering across the whole background (fades to 0 by 9.5s)
          float ambient = exp(-rNorm * rNorm * 0.72) * swellIn * pow(u_fade, 1.38) * 0.28;

          // Dense forceful smoke alpha covering the whole section cleanly behind text & video
          float smokeAlpha = clamp((dens * 1.05 + wisp * 0.36 + shockRim * 0.72) * envelopeAlpha, 0.0, 0.96);

          vec3 baseCol = mix(toxicEmerald, brightMint, 0.6) * ambient
                       + mix(hotLime, coreWhite, 0.68) * flash
                       + mix(brightMint, coreWhite, 0.60) * motes * 1.25
                       + rimCol;
          float baseA = clamp(ambient + flash + motes + shockRim * 0.85, 0.0, 1.0);

          // Combine volumetric green-black smoke cloud + tearing shockwave wall + core flash (strictly premultiplied alpha)
          float outA = clamp(smokeAlpha + baseA * (1.0 - smokeAlpha * 0.5), 0.0, 1.0);
          vec3 outRgb = smokeCol * smokeAlpha + rimCol * (0.78 + 0.22 * smokeAlpha) + baseCol * (1.0 - smokeAlpha * 0.58);
          outRgb += mix(hotLime, coreWhite, 0.76) * flash * 0.48 * smokeAlpha;
          outRgb = min(outRgb, vec3(outA));

          gl_FragColor = vec4(outRgb, outA);
        }
      `;

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };

      const vs = compile(gl.VERTEX_SHADER, vertSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
      if (!vs || !fs) return null;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(prog, 'a_pos');
      const uRes = gl.getUniformLocation(prog, 'u_res');
      const uOrigin = gl.getUniformLocation(prog, 'u_origin');
      const uMaxR = gl.getUniformLocation(prog, 'u_maxR');
      const uElapsed = gl.getUniformLocation(prog, 'u_elapsed');
      const uFade = gl.getUniformLocation(prog, 'u_fade');
      const uSeed = gl.getUniformLocation(prog, 'u_seed');
      const uReduced = gl.getUniformLocation(prog, 'u_reduced');

      const clear = () => {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      };

      const draw = (w, h, oxPx, oyPx, maxRPx, elapsed, fade, seed, reduced) => {
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(uRes, w, h);
        gl.uniform2f(uOrigin, oxPx, h - oyPx);
        gl.uniform1f(uMaxR, maxRPx);
        gl.uniform1f(uElapsed, elapsed);
        gl.uniform1f(uFade, fade);
        gl.uniform1f(uSeed, seed);
        gl.uniform1f(uReduced, reduced ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      return { clear, draw };
    };

    const glSmoke = createSmokeBurstGL(canvas);
    const ctx2d = glSmoke ? null : canvas.getContext('2d');
    if (!glSmoke && !ctx2d) return;

    let playing = false;
    let burstTriggered = false;
    let burstStartMs = 0;
    let burstSeed = 0;
    let rafId = 0;
    let secW = 1;
    let secH = 1;
    let scale = 1;

    const setEditorGlow = (val) => {
      if (!ideWindow) return;
      ideWindow.style.setProperty('--ide-glow', Math.max(0, Math.min(1, val)).toFixed(3));
    };

    let sigilDpr = 1;

    // Slightly soft internal resolution (<= 1.0 DPR) makes volumetric smoke silky & 60fps everywhere
    const resizeCanvas = () => {
      const rect = aboutSection.getBoundingClientRect();
      secW = Math.max(1, rect.width);
      secH = Math.max(1, rect.height);
      scale = glSmoke ? Math.min(1.0, Math.max(0.75, 960 / secW)) : Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.max(1, Math.round(secW * scale));
      const ch = Math.max(1, Math.round(secH * scale));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      if (ctx2d) ctx2d.setTransform(scale, 0, 0, scale, 0, 0);

      if (sigilCanvas && sigilCtx) {
        sigilDpr = Math.min(window.devicePixelRatio || 1, 2);
        const sw = Math.max(1, Math.round(secW * sigilDpr));
        const sh = Math.max(1, Math.round(secH * sigilDpr));
        if (sigilCanvas.width !== sw || sigilCanvas.height !== sh) {
          sigilCanvas.width = sw;
          sigilCanvas.height = sh;
        }
        sigilCtx.setTransform(sigilDpr, 0, 0, sigilDpr, 0, 0);
      }
    };

    // Sharp forged-light Doctor Doom spell mandala rendered cleanly INSIDE the swirling green-black smoke
    const SPELL_RUNES = [
      [[0, -1], [0, 1], [0, -0.78], [0.58, -0.22], [0, 0.28]],
      [[0, -1], [0, 1], [0, -0.88], [0.55, -0.4], [0, 0.02], [0.62, 0.9]],
      [[0, -1], [0, 1], [-0.55, -0.55], [0, 0.05], [0.55, -0.55]],
      [[-0.55, -0.78], [0.55, -0.78], [0, 0.9], [-0.55, -0.78]],
      [[0, -1], [0.6, 0], [0, 1], [-0.6, 0], [0, -1], [0, 1]],
      [[-0.5, -1], [0.5, 0], [-0.5, 1], [0.5, -1], [0.5, 1]],
      [[0, -1], [0.58, -0.35], [0, 0.22], [-0.58, -0.35], [0, -1], [0, 1]],
      [[-0.52, -1], [-0.52, 1], [-0.52, -0.08], [0.52, -0.08], [0.52, -1], [0.52, 1]]
    ];

    const tracePoly = (c, sides, r, rot) => {
      c.beginPath();
      for (let i = 0; i <= sides; i++) {
        const a = rot + (i / sides) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
    };

    const drawDoomSpellSymbol = (ox, oy, maxR, elapsed, fadeOut, reduced) => {
      if (!sigilCtx) return;
      const c = sigilCtx;
      c.clearRect(0, 0, secW, secH);
      if (reduced || elapsed > 2.95) return;

      const enter = Math.min(1, elapsed / 0.14);
      const easeOut = 1 - Math.pow(1 - Math.min(1, elapsed / 0.72), 3.1);
      const exit = Math.pow(Math.max(0, 1 - Math.max(0, elapsed - 0.95) / 2.0), 1.45);
      const alpha = enter * exit * Math.pow(fadeOut, 0.65);
      if (alpha < 0.01) return;

      const R = Math.min(maxR * 0.40, 290) * (0.20 + easeOut * 0.96);
      const rotCW = elapsed * 0.36;
      const rotCCW = -elapsed * 0.50;

      c.save();
      c.translate(ox, oy);
      c.globalCompositeOperation = 'lighter';
      c.lineCap = 'round';
      c.lineJoin = 'round';

      // Full-section radiating emerald lightning arcs blasting right past the editor window!
      if (elapsed < 1.25) {
        const boltWave = Math.min(1, elapsed / WAVE_DUR);
        const boltReach = maxR * 1.05 * (1 - Math.pow(1 - boltWave, 3.0));
        const boltAlpha = Math.pow(Math.max(0, 1 - elapsed / 1.25), 1.38) * fadeOut;
        if (boltAlpha > 0.02) {
          const boltCount = 14;
          for (let b = 0; b < boltCount; b++) {
            const ang = (b / boltCount) * Math.PI * 2 + Math.sin(burstSeed + b * 2.1) * 0.24;
            const cosA = Math.cos(ang);
            const sinA = Math.sin(ang);
            const px = -sinA;
            const py = cosA;
            const segs = 9;
            const traceArc = () => {
              c.beginPath();
              c.moveTo(0, 0);
              for (let s = 1; s <= segs; s++) {
                const frac = s / segs;
                const d = frac * boltReach * (0.68 + 0.34 * Math.abs(Math.sin(burstSeed + b * 1.7)));
                const jag = Math.sin(b * 5.3 + s * 4.1 + burstSeed * 2.0) * d * 0.13 * (1 - Math.abs(frac - 0.5));
                c.lineTo(cosA * d + px * jag, sinA * d + py * jag);
              }
            };
            traceArc();
            c.strokeStyle = `rgba(16, 200, 112, ${(boltAlpha * 0.42).toFixed(3)})`;
            c.lineWidth = 7.5;
            c.stroke();
            traceArc();
            c.strokeStyle = `rgba(46, 240, 160, ${(boltAlpha * 0.85).toFixed(3)})`;
            c.lineWidth = 2.6;
            c.stroke();
            traceArc();
            c.strokeStyle = `rgba(240, 255, 249, ${(boltAlpha * 0.92).toFixed(3)})`;
            c.lineWidth = 0.95;
            c.stroke();
          }
        }
      }

      // Soft forged-emerald halo behind the spell circle
      const halo = c.createRadialGradient(0, 0, R * 0.15, 0, 0, R * 1.32);
      halo.addColorStop(0, `rgba(46, 240, 160, ${(alpha * 0.32).toFixed(3)})`);
      halo.addColorStop(0.55, `rgba(14, 150, 82, ${(alpha * 0.22).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(14, 150, 82, 0)');
      c.fillStyle = halo;
      c.beginPath();
      c.arc(0, 0, R * 1.32, 0, Math.PI * 2);
      c.fill();

      // 1) Outer forged rune ring (rotates CW)
      c.save();
      c.rotate(rotCW);

      // Thick emerald glow band
      c.beginPath();
      c.arc(0, 0, R, 0, Math.PI * 2);
      c.strokeStyle = `rgba(46, 240, 160, ${(alpha * 0.42).toFixed(3)})`;
      c.lineWidth = 10;
      c.stroke();

      // Outer & inner razor borders
      c.beginPath();
      c.arc(0, 0, R * 1.04, 0, Math.PI * 2);
      c.strokeStyle = `rgba(220, 255, 238, ${(alpha * 0.78).toFixed(3)})`;
      c.lineWidth = 1.6;
      c.stroke();

      c.beginPath();
      c.arc(0, 0, R * 0.87, 0, Math.PI * 2);
      c.strokeStyle = `rgba(46, 240, 160, ${(alpha * 0.85).toFixed(3)})`;
      c.lineWidth = 1.8;
      c.stroke();

      // 16 glowing orbital occult runes carved inside the band
      const gR = R * 0.955;
      const gS = Math.max(4.5, R * 0.056);
      for (let i = 0; i < 16; i++) {
        const glyph = SPELL_RUNES[i % SPELL_RUNES.length];
        c.save();
        c.rotate((i / 16) * Math.PI * 2);
        c.translate(0, -gR);
        c.beginPath();
        for (let k = 0; k < glyph.length; k++) {
          const [gx, gy] = glyph[k];
          if (k === 0) c.moveTo(gx * gS, gy * gS);
          else c.lineTo(gx * gS, gy * gS);
        }
        c.strokeStyle = `rgba(46, 240, 160, ${(alpha * 0.72).toFixed(3)})`;
        c.lineWidth = 3.2;
        c.stroke();
        c.strokeStyle = `rgba(238, 255, 247, ${(alpha * 0.95).toFixed(3)})`;
        c.lineWidth = 1.1;
        c.stroke();
        c.restore();
      }
      c.restore();

      // 2) Counter-rotating mystic ward: segmented arcs + compass ticks + interlocking octagram
      c.save();
      c.rotate(rotCCW);

      const midR = R * 0.77;
      for (let s = 0; s < 4; s++) {
        const sa = s * (Math.PI / 2) + 0.16;
        const ea = sa + (Math.PI / 2) - 0.32;
        c.beginPath();
        c.arc(0, 0, midR, sa, ea);
        c.strokeStyle = `rgba(46, 240, 160, ${(alpha * 0.55).toFixed(3)})`;
        c.lineWidth = 5.2;
        c.stroke();
        c.strokeStyle = `rgba(232, 255, 244, ${(alpha * 0.85).toFixed(3)})`;
        c.lineWidth = 1.4;
        c.stroke();
      }

      for (let t = 0; t < 24; t++) {
        const ta = (t / 24) * Math.PI * 2;
        const major = t % 3 === 0;
        const r0 = midR * (major ? 0.88 : 0.935);
        const r1 = midR * (major ? 1.07 : 1.03);
        c.beginPath();
        c.moveTo(Math.cos(ta) * r0, Math.sin(ta) * r0);
        c.lineTo(Math.cos(ta) * r1, Math.sin(ta) * r1);
        c.strokeStyle = major
          ? `rgba(235, 255, 245, ${(alpha * 0.88).toFixed(3)})`
          : `rgba(46, 240, 160, ${(alpha * 0.62).toFixed(3)})`;
        c.lineWidth = major ? 1.5 : 0.95;
        c.stroke();
      }

      // Interlocking beveled octagram (2 rotated glowing squares)
      const sqR = R * 0.68;
      for (let k = 0; k < 2; k++) {
        tracePoly(c, 4, sqR, k * (Math.PI / 4));
        c.strokeStyle = `rgba(18, 200, 120, ${(alpha * 0.45).toFixed(3)})`;
        c.lineWidth = 7.5;
        c.stroke();
        c.strokeStyle = `rgba(46, 240, 160, ${(alpha * 0.82).toFixed(3)})`;
        c.lineWidth = 2.6;
        c.stroke();
        c.strokeStyle = `rgba(240, 255, 249, ${(alpha * 0.92).toFixed(3)})`;
        c.lineWidth = 1.1;
        c.stroke();
      }
      c.restore();

      // 3) Inner sacred hexagram + blazing core ring right on the fist
      c.save();
      c.rotate(rotCW * 1.45);
      const triR = R * 0.45;
      for (let k = 0; k < 2; k++) {
        tracePoly(c, 3, triR, k * (Math.PI / 3));
        c.strokeStyle = `rgba(46, 240, 160, ${(alpha * 0.70).toFixed(3)})`;
        c.lineWidth = 4.2;
        c.stroke();
        c.strokeStyle = `rgba(240, 255, 249, ${(alpha * 0.92).toFixed(3)})`;
        c.lineWidth = 1.15;
        c.stroke();
      }
      // 6 pinpoint vertex flares
      for (let v = 0; v < 6; v++) {
        const va = (v / 6) * Math.PI * 2;
        const vx = Math.cos(va) * triR;
        const vy = Math.sin(va) * triR;
        const vg = c.createRadialGradient(vx, vy, 0, vx, vy, R * 0.085);
        vg.addColorStop(0, `rgba(242, 255, 248, ${(alpha * 0.88).toFixed(3)})`);
        vg.addColorStop(0.35, `rgba(46, 240, 160, ${(alpha * 0.55).toFixed(3)})`);
        vg.addColorStop(1, 'rgba(46, 240, 160, 0)');
        c.fillStyle = vg;
        c.beginPath();
        c.arc(vx, vy, R * 0.085, 0, Math.PI * 2);
        c.fill();
      }

      c.beginPath();
      c.arc(0, 0, R * 0.21, 0, Math.PI * 2);
      c.strokeStyle = `rgba(240, 255, 249, ${(alpha * 0.92).toFixed(3)})`;
      c.lineWidth = 2.0;
      c.stroke();
      c.restore();

      c.restore();
    };

    const getOrigin = () => {
      const sRect = aboutSection.getBoundingClientRect();
      const vRect = video.getBoundingClientRect();
      const ox = (vRect.left - sRect.left) + vRect.width * FIST_X;
      const oy = (vRect.top - sRect.top) + vRect.height * FIST_Y;
      const maxR = Math.max(
        Math.hypot(ox, oy),
        Math.hypot(sRect.width - ox, oy),
        Math.hypot(ox, sRect.height - oy),
        Math.hypot(sRect.width - ox, sRect.height - oy)
      ) * 1.05;
      return { ox, oy, maxR, sRect };
    };

    const getEditorDist = (ox, oy, sRect) => {
      if (!ideWindow) return Infinity;
      const r = ideWindow.getBoundingClientRect();
      const nx = Math.max(r.left - sRect.left, Math.min(ox, r.right - sRect.left));
      const ny = Math.max(r.top - sRect.top, Math.min(oy, r.bottom - sRect.top));
      return Math.hypot(nx - ox, ny - oy);
    };

    const clearBurst = () => {
      if (glSmoke) glSmoke.clear();
      else if (ctx2d) ctx2d.clearRect(0, 0, secW, secH);
      if (sigilCtx) sigilCtx.clearRect(0, 0, secW, secH);
    };

    const renderFrame = (elapsed, videoTime) => {
      const { ox, oy, maxR, sRect } = getOrigin();
      const totalAfter = Math.max(0.1, STOP_AT - BURST_AT);
      const fadeOut = Math.max(0, Math.min(1, (STOP_AT - videoTime) / totalAfter));
      const reduced = reducedMotionQuery.matches;

      if (glSmoke) {
        glSmoke.draw(
          canvas.width,
          canvas.height,
          ox * scale,
          oy * scale,
          maxR * scale,
          elapsed,
          fadeOut,
          burstSeed,
          reduced
        );
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, secW, secH);
        const alpha = Math.min(1, elapsed / 0.28) * Math.pow(fadeOut, 1.35) * 0.34;
        const g = ctx2d.createRadialGradient(ox, oy, 8, ox, oy, maxR * 0.9);
        g.addColorStop(0, `rgba(232, 255, 245, ${(alpha * 0.85).toFixed(3)})`);
        g.addColorStop(0.35, `rgba(46, 240, 160, ${alpha.toFixed(3)})`);
        g.addColorStop(1, 'rgba(46, 240, 160, 0)');
        ctx2d.fillStyle = g;
        ctx2d.fillRect(0, 0, secW, secH);
      }

      // Layer the forged Doctor Doom spell mandala right on top of the green-black smoke
      drawDoomSpellSymbol(ox, oy, maxR, elapsed, fadeOut, reduced);

      if (reduced) {
        setEditorGlow(Math.min(1, elapsed / 0.35) * Math.pow(fadeOut, 1.35) * 0.55);
      } else {
        const waveT = Math.min(1, elapsed / WAVE_DUR);
        const currentR = (1 - Math.pow(1 - waveT, 3.6)) * maxR * 1.38;
        const edDist = getEditorDist(ox, oy, sRect);
        if (currentR >= edDist) {
          const hitProg = Math.min(1, (currentR - edDist) / Math.max(80, maxR * 0.24));
          const surge = Math.sin(hitProg * Math.PI * 0.5);
          const settle = 0.34 + 0.66 * Math.exp(-Math.max(0, elapsed - 0.5) * 1.35);
          setEditorGlow(surge * settle * Math.pow(fadeOut, 1.15));
        } else {
          setEditorGlow(0);
        }
      }
    };

    const resetClip = () => {
      playing = false;
      burstTriggered = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      video.pause();
      try {
        video.currentTime = START_AT;
      } catch {
        // Ignore seek errors before metadata is ready
      }
      clearBurst();
      setEditorGlow(0);
      runBtn.disabled = false;
      runBtn.setAttribute('aria-busy', 'false');
    };

    const tick = (now) => {
      if (!playing) return;
      const vt = video.currentTime;

      if (vt >= STOP_AT || video.ended) {
        resetClip();
        return;
      }

      if (vt >= BURST_AT && !burstTriggered) {
        burstTriggered = true;
        burstStartMs = now;
        burstSeed = Math.random() * 14.0;
        resizeCanvas();
      }

      if (burstTriggered) {
        const elapsed = Math.max(0, (now - burstStartMs) / 1000);
        renderFrame(elapsed, vt);
      }

      rafId = requestAnimationFrame(tick);
    };

    const primeFirstFrame = () => {
      if (!playing && video.readyState >= 1) {
        try {
          video.currentTime = START_AT === 0 ? 0.001 : START_AT;
        } catch {
          // Ignore if seek isn't ready yet
        }
      }
    };
    video.addEventListener('loadedmetadata', primeFirstFrame, { once: true });
    if (video.readyState >= 1) primeFirstFrame();

    video.addEventListener('ended', () => {
      if (playing) resetClip();
    });

    window.addEventListener('resize', () => {
      resizeCanvas();
      if (playing && burstTriggered) {
        renderFrame(Math.max(0, (performance.now() - burstStartMs) / 1000), video.currentTime);
      }
    }, { passive: true });

    resizeCanvas();

    runBtn.addEventListener('click', () => {
      if (playing) return;
      // Playback is user-initiated only. Loading the source above never calls play().
      // Covers clicks made before the preload observer has fired.
      loadAboutVideo();
      playing = true;
      burstTriggered = false;
      runBtn.disabled = true;
      runBtn.setAttribute('aria-busy', 'true');
      setEditorGlow(0);
      clearBurst();
      resizeCanvas();
      try {
        video.currentTime = START_AT;
      } catch {
        // Ignore if metadata hasn't finished yet
      }
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          resetClip();
          showToast('Unable to play me.mp4');
        });
      }
      rafId = requestAnimationFrame(tick);
    });
  })();

  // Ensure initial chrome contrast state matches scroll position on load
  syncChromeContrast();

  // Reveal cards on scroll
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  // Active section tracking for torn-paper navbar brush strokes + side dots
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  const navLinks = document.querySelectorAll('.tp-links a[href^="#"]');
  const dotLinks = document.querySelectorAll('.section-dots a[href^="#"]');
  let activeIndex = 0;

  const setActiveSection = (id) => {
    const idx = sections.findIndex((s) => s.id === id);
    if (idx !== -1) activeIndex = idx;

    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    dotLinks.forEach((dot) => {
      const match = dot.getAttribute('href') === `#${id}`;
      dot.classList.toggle('active', match);
      if (match) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );
    sections.forEach((section) => sectionObserver.observe(section));
    setActiveSection(sections[0].id);
  }

  // Silky 60fps half-viewport settle glide (custom rAF cubic-out curve + behavior:'instant'
  // so CSS scroll-behavior: smooth never fights or double-eases our animation)
  (() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const snapSections = Array.from(document.querySelectorAll('main > section[id]'));
    if (snapSections.length < 2) return;

    let idleTimer = null;
    let glideRaf = null;
    let cachedTops = [];

    const measureSections = () => {
      cachedTops = snapSections.map((el) => ({
        el,
        top: el.id === 'top' ? 0 : el.offsetTop,
        height: el.offsetHeight || window.innerHeight || 900
      }));
    };
    measureSections();

    const canSnapNow = () => {
      if (document.documentElement.hasAttribute('data-loader')) return false;
      if (navMenu && navMenu.classList.contains('open')) return false;
      const projDrawerEl = document.getElementById('proj-drawer');
      if (projDrawerEl && !projDrawerEl.hidden) return false;
      return true;
    };

    const stopGlide = () => {
      if (glideRaf) {
        cancelAnimationFrame(glideRaf);
        glideRaf = null;
      }
      clearTimeout(idleTimer);
    };

    // Smooth deceleration curve (starts gently with existing momentum, lands soft with zero bounce)
    const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

    const glideTo = (goal) => {
      stopGlide();
      const startY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      const dist = goal - startY;
      if (Math.abs(dist) <= 2) return;

      const vh = window.innerHeight || 900;
      const dur = Math.max(320, Math.min(580, 260 + (Math.abs(dist) / vh) * 520));
      const t0 = performance.now();

      const frame = (now) => {
        const u = Math.min(1, (now - t0) / dur);
        const y = startY + dist * easeOutQuart(u);
        window.scrollTo({ top: y, behavior: 'instant' });
        if (u < 1) {
          glideRaf = requestAnimationFrame(frame);
        } else {
          window.scrollTo({ top: goal, behavior: 'instant' });
          glideRaf = null;
        }
      };

      glideRaf = requestAnimationFrame(frame);
    };

    const snapToNearestHalf = () => {
      idleTimer = null;
      if (glideRaf || !canSnapNow()) return;

      const sy = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      const vh = window.innerHeight || 900;
      const midY = sy + vh * 0.5;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      if (sy >= maxScroll - 6) return;

      let targetSec = null;
      for (let i = 0; i < cachedTops.length; i++) {
        const s = cachedTops[i];
        if (midY >= s.top && midY < s.top + s.height) {
          targetSec = s;
          break;
        }
      }
      if (!targetSec) return;

      // Magnet cleanly INTO #experience when arriving from above (#projects),
      // but never pull back up once you've reached or scrolled past its top.
      if (targetSec.el.id === 'experience' && sy >= targetSec.top - 10) return;

      // Keep any other tall sections freely scrollable through their middle
      if (targetSec.height > vh + 40 && Math.abs(sy - targetSec.top) > vh * 0.48) return;

      const goal = Math.max(0, Math.min(maxScroll, targetSec.top));
      const diff = Math.abs(sy - goal);
      if (diff <= 10 || diff > vh * 0.56) return;

      glideTo(goal);
    };

    const onScroll = () => {
      if (glideRaf) return;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(snapToNearestHalf, 95);
    };

    window.addEventListener('wheel', stopGlide, { passive: true });
    window.addEventListener('touchstart', stopGlide, { passive: true });
    window.addEventListener('pointerdown', stopGlide, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      measureSections();
    }, { passive: true });
    window.addEventListener('load', measureSections, { once: true });
  })();

  // Subtle keyboard chapter navigation (j / k)
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (event.target && event.target.isContentEditable)) return;

    if (event.key === 'j' && activeIndex < sections.length - 1) {
      sections[activeIndex + 1].scrollIntoView({ behavior: 'smooth' });
    } else if (event.key === 'k' && activeIndex > 0) {
      sections[activeIndex - 1].scrollIntoView({ behavior: 'smooth' });
    }
  });
})();
