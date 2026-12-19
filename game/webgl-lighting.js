// KEF-934 // Custom Pure WebGL 2.5D Normal-Mapped Lighting Renderer
// Zero external dependencies, static GitHub Pages compatible.

(function (global) {
  "use strict";

  const MAX_LIGHTS = 24;

  const VERT_SRC = `
    precision mediump float;

    attribute vec2 a_pos;
    attribute vec2 a_uv;

    uniform vec2 u_resolution;
    uniform vec2 u_anchor;
    uniform vec4 u_localRect; // (ox, oy, w, h) relative to anchor
    uniform float u_flipX;
    uniform float u_rotation;

    varying vec2 v_uv;
    varying vec2 v_screenPos;

    void main() {
      vec2 local = u_localRect.xy + a_pos * u_localRect.zw;
      float c = cos(u_rotation);
      float s = sin(u_rotation);
      vec2 rotated = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
      vec2 screenPos = u_anchor + vec2(rotated.x * u_flipX, rotated.y);

      vec2 clip = (screenPos / u_resolution) * 2.0 - 1.0;
      clip.y = -clip.y;

      v_uv = a_uv;
      v_screenPos = screenPos;
      gl_Position = vec4(clip, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision mediump float;

    #define MAX_LIGHTS ${MAX_LIGHTS}

    uniform sampler2D u_diffuse;
    uniform sampler2D u_normal;

    uniform float u_flipX;
    uniform float u_rotation;
    uniform float u_layerZ;
    uniform vec3 u_ambient;
    uniform float u_specStrength;
    uniform float u_shininess;
    uniform float u_emissiveKeep;
    uniform float u_alpha;
    uniform int u_debugMode; // 0 = LIT 2.5D, 1 = NORMAL BUFFER, 2 = UNLIT

    uniform int u_lightCount;
    uniform vec4 u_lightPosRad[MAX_LIGHTS];   // xy: screen pos, z: depth Z, w: radius
    uniform vec4 u_lightColorInt[MAX_LIGHTS]; // rgb: color, a: intensity
    uniform vec4 u_lightSpot[MAX_LIGHTS];     // xy: spot dir (screen space), z: cosOuter, w: cosInner

    varying vec2 v_uv;
    varying vec2 v_screenPos;

    void main() {
      vec4 diff = texture2D(u_diffuse, v_uv);
      float outAlpha = diff.a * u_alpha;
      if (outAlpha < 0.01) discard;

      // Mode 2: UNLIT (flat classic render for Before/After comparison)
      if (u_debugMode == 2) {
        gl_FragColor = vec4(diff.rgb, outAlpha);
        return;
      }

      // Decode Blender Camera-Space Normal (+X right, +Y up, +Z toward camera)
      vec3 N = texture2D(u_normal, v_uv).rgb * 2.0 - 1.0;
      N.x *= u_flipX;
      if (abs(u_rotation) > 0.0001) {
        float ang = -u_rotation * u_flipX;
        float rc = cos(ang);
        float rs = sin(ang);
        N.xy = vec2(N.x * rc - N.y * rs, N.x * rs + N.y * rc);
      }
      N = normalize(N);

      // Mode 1: NORMAL BUFFER (pure camera-space normals #8080FF)
      if (u_debugMode == 1) {
        gl_FragColor = vec4(N * 0.5 + 0.5, outAlpha);
        return;
      }

      // Mode 0: LIT 2.5D (Ambient + Lambert Diffuse + Blinn-Phong Specular)
      vec3 V = vec3(0.0, 0.0, 1.0);
      vec3 totalDiffuse = u_ambient;
      vec3 totalSpec = vec3(0.0);

      for (int i = 0; i < MAX_LIGHTS; i++) {
        if (i >= u_lightCount) break;

        vec4 posRad = u_lightPosRad[i];
        float radius = posRad.w;
        if (radius <= 0.0) continue;

        vec4 colInt = u_lightColorInt[i];
        vec4 spot = u_lightSpot[i];

        // Screen space (+Y down) -> Camera space (+Y up): invert Y
        float dx = posRad.x - v_screenPos.x;
        float dy = -(posRad.y - v_screenPos.y);
        float dz = posRad.z - u_layerZ;

        float dist = length(vec3(dx, dy, dz * 0.6));
        if (dist >= radius) continue;

        float dNorm = clamp(1.0 - dist / radius, 0.0, 1.0);
        float atten = dNorm * dNorm * (3.0 - 2.0 * dNorm);

        // Spot light angular attenuation when cosOuter > -0.99
        if (spot.z > -0.99) {
          vec2 toFrag = v_screenPos - posRad.xy;
          float toFragLen = length(toFrag);
          if (toFragLen > 0.001) {
            float spotCos = dot(toFrag / toFragLen, spot.xy);
            atten *= smoothstep(spot.z, spot.w, spotCos);
          }
        }

        if (atten <= 0.0005) continue;

        vec3 L = normalize(vec3(dx, dy, dz));

        // Soft industrial Lambert with tiny wrap to preserve dark bevel readability
        float ndl = max(dot(N, L), 0.0);
        float wrapDiff = max((dot(N, L) + 0.10) / 1.10, 0.0);
        float diffTerm = mix(ndl, wrapDiff, 0.30);

        vec3 lightRGB = colInt.rgb * colInt.a * atten;
        totalDiffuse += lightRGB * diffTerm;

        // Blinn-Phong specular highlight on bevels & cylindrical pipes
        if (ndl > 0.0 && u_specStrength > 0.0) {
          vec3 H = normalize(L + V);
          float specPow = pow(max(dot(N, H), 0.0), u_shininess);
          totalSpec += lightRGB * specPow * u_specStrength;
        }
      }

      // Preserve crisp self-illuminated pixels (cyan optics, green CRT screens, red beacons — excluding matte yellow/off-white)
      float isCyan  = smoothstep(0.78, 0.94, diff.g) * smoothstep(0.78, 0.94, diff.b);
      float isGreen = smoothstep(0.76, 0.92, diff.g) * smoothstep(0.75, 0.45, diff.r);
      float isRed   = smoothstep(0.84, 0.96, diff.r) * smoothstep(0.65, 0.35, diff.g);
      float emissiveMask = clamp(max(isCyan, max(isGreen, isRed)), 0.0, 1.0) * u_emissiveKeep;

      // Subtle metallic tint on specular
      float luma = dot(diff.rgb, vec3(0.299, 0.587, 0.114));
      vec3 specColor = totalSpec * mix(vec3(0.75, 0.88, 0.96), diff.rgb + 0.35, 0.45) * (0.45 + 0.55 * smoothstep(0.05, 0.45, luma));

      vec3 lit = diff.rgb * totalDiffuse + specColor;
      vec3 finalRGB = mix(lit, max(lit, diff.rgb * 1.15), emissiveMask);

      // Gentle soft shoulder to prevent harsh clipping under overlapping lights
      finalRGB = finalRGB / (1.0 + finalRGB * 0.14);

      gl_FragColor = vec4(finalRGB, outAlpha);
    }
  `;

  function compileShader(gl, type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${log}`);
    }
    return shader;
  }

  function createProgram(gl, vertSrc, fragSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error(`Program link error: ${log}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  function createGLTexture(gl, source) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return tex;
  }

  // Procedural soft Sobel Normal Map from diffuse luminance (used for Hero Station KEF-934-02)
  function generateSobelNormalCanvas(img, strength) {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, w, h);

    const srcData = octx.getImageData(0, 0, w, h);
    const data = srcData.data;

    // Luminance buffer + subtle 3x3 box pre-blur for smooth bevel-like normals
    const lumaRaw = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const p = i * 4;
      const a = data[p + 3] / 255;
      lumaRaw[i] = ((0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255) * a;
    }

    const luma = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - 1);
      const y2 = Math.min(h - 1, y + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - 1);
        const x2 = Math.min(w - 1, x + 1);
        luma[y * w + x] = (
          lumaRaw[y0 * w + x0] + lumaRaw[y0 * w + x] + lumaRaw[y0 * w + x2] +
          lumaRaw[y  * w + x0] + lumaRaw[y  * w + x] * 2.0 + lumaRaw[y  * w + x2] +
          lumaRaw[y2 * w + x0] + lumaRaw[y2 * w + x] + lumaRaw[y2 * w + x2]
        ) / 10.0;
      }
    }

    const outImg = octx.createImageData(w, h);
    const out = outImg.data;
    const str = strength || 2.1;

    for (let y = 0; y < h; y++) {
      const ym = Math.max(0, y - 1);
      const yp = Math.min(h - 1, y + 1);
      for (let x = 0; x < w; x++) {
        const xm = Math.max(0, x - 1);
        const xp = Math.min(w - 1, x + 1);

        const tl = luma[ym * w + xm];
        const tc = luma[ym * w + x];
        const tr = luma[ym * w + xp];
        const ml = luma[y  * w + xm];
        const mr = luma[y  * w + xp];
        const bl = luma[yp * w + xm];
        const bc = luma[yp * w + x];
        const br = luma[yp * w + xp];

        // Sobel gradients in screen space (+X right, +Y down)
        const gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
        const gy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr);

        // Camera space (+X right, +Y up, +Z toward camera):
        // Brighter to the left -> normal points left (-gx); brighter above -> normal points up (+gy)
        let nx = -gx * str;
        let ny = gy * str;
        let nz = 1.0;
        const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        const p = (y * w + x) * 4;
        out[p]     = Math.max(0, Math.min(255, Math.round((nx * 0.5 + 0.5) * 255)));
        out[p + 1] = Math.max(0, Math.min(255, Math.round((ny * 0.5 + 0.5) * 255)));
        out[p + 2] = Math.max(0, Math.min(255, Math.round((nz * 0.5 + 0.5) * 255)));
        out[p + 3] = data[p + 3];
      }
    }

    octx.putImageData(outImg, 0, 0);
    return off;
  }

  class WebGLLightingRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = null;
      this.available = false;
      this.fallbackReason = "";
      this.program = null;
      this.quadBuffer = null;
      this.uniforms = {};
      this.attribs = {};
      this.textures = {}; // key -> { diffuseTex, normalTex, hasCustomNormal, w, h }
      this.debugMode = 0; // 0 = LIT 2.5D, 1 = NORMAL BUFFER, 2 = UNLIT

      // Pre-allocated light uniform arrays
      this.posRadArr = new Float32Array(MAX_LIGHTS * 4);
      this.colIntArr = new Float32Array(MAX_LIGHTS * 4);
      this.spotArr = new Float32Array(MAX_LIGHTS * 4);
      this.lightCount = 0;

      this._init();
    }

    _init() {
      if (!this.canvas) {
        this._fail("glCanvas element not found");
        return;
      }
      const opts = { alpha: false, antialias: true, premultipliedAlpha: false };
      let gl = null;
      try {
        gl = this.canvas.getContext("webgl", opts) || this.canvas.getContext("experimental-webgl", opts);
      } catch (err) {
        this._fail(err.message || "WebGL context creation failed");
        return;
      }
      if (!gl) {
        this._fail("WebGL is not supported by this browser");
        return;
      }

      try {
        const prog = createProgram(gl, VERT_SRC, FRAG_SRC);
        this.gl = gl;
        this.program = prog;

        // Interleaved unit quad: (x, y, u, v)
        const verts = new Float32Array([
          0, 0, 0, 0,
          1, 0, 1, 0,
          0, 1, 0, 1,
          0, 1, 0, 1,
          1, 0, 1, 0,
          1, 1, 1, 1,
        ]);
        this.quadBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

        this.attribs = {
          pos: gl.getAttribLocation(prog, "a_pos"),
          uv: gl.getAttribLocation(prog, "a_uv"),
        };

        const uNames = [
          "u_resolution", "u_anchor", "u_localRect", "u_flipX", "u_rotation",
          "u_diffuse", "u_normal", "u_layerZ", "u_ambient", "u_specStrength",
          "u_shininess", "u_emissiveKeep", "u_alpha", "u_debugMode",
          "u_lightCount", "u_lightPosRad", "u_lightColorInt", "u_lightSpot",
        ];
        for (const name of uNames) {
          this.uniforms[name] = gl.getUniformLocation(prog, name);
        }

        // Neutral flat fallback normal texture (1x1 #8080FF)
        const flat = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, flat);
        gl.texImage2D(
          gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
          new Uint8Array([128, 128, 255, 255])
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        this.flatNormalTex = flat;

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        this.available = true;
      } catch (err) {
        this._fail(err.message || "WebGL shader initialization failed");
      }
    }

    _fail(reason) {
      this.available = false;
      this.fallbackReason = reason;
      if (this.canvas) {
        this.canvas.style.display = "none";
      }
      console.warn(`[KEF-934 WebGL] Falling back to 2D Canvas renderer: ${reason}`);
    }

    // Upload diffuse + normal pair (or generate Sobel normal map if normalImg is null)
    syncSprite(key, diffuseImg, normalImg, sobelStrength) {
      if (!this.available) return false;
      if (!diffuseImg || !diffuseImg.complete || diffuseImg.naturalWidth <= 0) return false;

      const existing = this.textures[key];
      const hasReadyNormal = !!(normalImg && normalImg.complete && normalImg.naturalWidth > 0);
      if (existing && (existing.hasCustomNormal || !hasReadyNormal)) {
        return true;
      }

      const gl = this.gl;
      try {
        const diffTex = existing ? existing.diffuseTex : createGLTexture(gl, diffuseImg);
        let normTex = existing ? existing.normalTex : null;

        if (hasReadyNormal) {
          if (normTex && normTex !== this.flatNormalTex) {
            gl.deleteTexture(normTex);
          }
          normTex = createGLTexture(gl, normalImg);
        } else if (!normTex) {
          // Generate soft procedural Sobel normal map from diffuse luminance
          const sobelCanvas = generateSobelNormalCanvas(diffuseImg, sobelStrength || 2.1);
          normTex = createGLTexture(gl, sobelCanvas);
        }

        this.textures[key] = {
          diffuseTex: diffTex,
          normalTex: normTex,
          hasCustomNormal: hasReadyNormal,
          w: diffuseImg.naturalWidth,
          h: diffuseImg.naturalHeight,
        };
        return true;
      } catch (err) {
        // SecurityError when opening directly via file:// -> clean automatic 2D fallback
        this._fail(`Texture upload blocked (${err.name || err.message})`);
        return false;
      }
    }

    hasSprite(key) {
      return this.available && !!this.textures[key];
    }

    setDebugMode(mode) {
      this.debugMode = ((mode % 3) + 3) % 3;
    }

    beginFrame(lights) {
      if (!this.available) return;
      const gl = this.gl;

      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      if (this.debugMode === 1) {
        gl.clearColor(0.502, 0.502, 1.0, 1.0); // Neutral #8080FF backdrop for Normal Buffer inspection
      } else {
        gl.clearColor(0.035, 0.047, 0.062, 1.0);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(this.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
      gl.enableVertexAttribArray(this.attribs.pos);
      gl.vertexAttribPointer(this.attribs.pos, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(this.attribs.uv);
      gl.vertexAttribPointer(this.attribs.uv, 2, gl.FLOAT, false, 16, 8);

      gl.uniform2f(this.uniforms.u_resolution, this.canvas.width, this.canvas.height);
      gl.uniform1i(this.uniforms.u_diffuse, 0);
      gl.uniform1i(this.uniforms.u_normal, 1);
      gl.uniform1i(this.uniforms.u_debugMode, this.debugMode);

      // Pack up to MAX_LIGHTS lights
      const count = Math.min(MAX_LIGHTS, lights ? lights.length : 0);
      this.lightCount = count;
      this.posRadArr.fill(0);
      this.colIntArr.fill(0);
      this.spotArr.fill(0);

      for (let i = 0; i < count; i++) {
        const l = lights[i];
        const b = i * 4;
        this.posRadArr[b]     = l.x;
        this.posRadArr[b + 1] = l.y;
        this.posRadArr[b + 2] = l.z !== undefined ? l.z : 90;
        this.posRadArr[b + 3] = l.radius || 260;

        this.colIntArr[b]     = l.r;
        this.colIntArr[b + 1] = l.g;
        this.colIntArr[b + 2] = l.b;
        this.colIntArr[b + 3] = l.intensity !== undefined ? l.intensity : 1.0;

        if (l.spot) {
          const dLen = Math.hypot(l.dirX, l.dirY) || 1;
          this.spotArr[b]     = l.dirX / dLen;
          this.spotArr[b + 1] = l.dirY / dLen;
          this.spotArr[b + 2] = Math.cos(l.outerAngle);
          this.spotArr[b + 3] = Math.cos(l.innerAngle);
        } else {
          this.spotArr[b]     = 0;
          this.spotArr[b + 1] = 0;
          this.spotArr[b + 2] = -2.0; // Flag: omni point light
          this.spotArr[b + 3] = -2.0;
        }
      }

      gl.uniform1i(this.uniforms.u_lightCount, count);
      gl.uniform4fv(this.uniforms.u_lightPosRad, this.posRadArr);
      gl.uniform4fv(this.uniforms.u_lightColorInt, this.colIntArr);
      gl.uniform4fv(this.uniforms.u_lightSpot, this.spotArr);
    }

    drawSprite(key, opts) {
      if (!this.available) return false;
      const entry = this.textures[key];
      if (!entry) return false;

      const gl = this.gl;
      const anchorX = opts.anchorX !== undefined ? opts.anchorX : opts.x;
      const anchorY = opts.anchorY !== undefined ? opts.anchorY : opts.y;
      const ox = opts.ox !== undefined ? opts.ox : 0;
      const oy = opts.oy !== undefined ? opts.oy : 0;
      const flipX = opts.flipX !== undefined ? opts.flipX : 1.0;
      const rotation = opts.rotation !== undefined ? opts.rotation : 0.0;
      const layerZ = opts.layerZ !== undefined ? opts.layerZ : 0.0;
      const ambient = opts.ambient || [0.28, 0.32, 0.36];
      const specStrength = opts.specStrength !== undefined ? opts.specStrength : 0.42;
      const shininess = opts.shininess !== undefined ? opts.shininess : 28.0;
      const emissiveKeep = opts.emissiveKeep !== undefined ? opts.emissiveKeep : 1.0;
      const alpha = opts.alpha !== undefined ? opts.alpha : 1.0;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, entry.diffuseTex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, entry.normalTex || this.flatNormalTex);

      gl.uniform2f(this.uniforms.u_anchor, anchorX, anchorY);
      gl.uniform4f(this.uniforms.u_localRect, ox, oy, opts.w, opts.h);
      gl.uniform1f(this.uniforms.u_flipX, flipX);
      gl.uniform1f(this.uniforms.u_rotation, rotation);
      gl.uniform1f(this.uniforms.u_layerZ, layerZ);
      gl.uniform3f(this.uniforms.u_ambient, ambient[0], ambient[1], ambient[2]);
      gl.uniform1f(this.uniforms.u_specStrength, specStrength);
      gl.uniform1f(this.uniforms.u_shininess, shininess);
      gl.uniform1f(this.uniforms.u_emissiveKeep, emissiveKeep);
      gl.uniform1f(this.uniforms.u_alpha, alpha);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return true;
    }
  }

  global.WebGLLightingRenderer = WebGLLightingRenderer;
})(window);
