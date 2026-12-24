// KEF-934 // Custom Pure WebGL 2.5D Normal-Mapped Lighting & FBO Post-Process Engine (v1.5)
// Zero external dependencies, static GitHub Pages compatible.

(function (global) {
  "use strict";

  const MAX_LIGHTS = 24;
  const MAX_CASTERS = 16;

  // --- PASS 1: 2.5D Normal-Mapped Lighting Shader ---
  const VERT_SRC = `
    precision mediump float;

    attribute vec2 a_pos;
    attribute vec2 a_uv;

    uniform vec2 u_resolution;
    uniform vec2 u_anchor;
    uniform vec4 u_localRect; // (ox, oy, w, h) relative to anchor
    uniform vec2 u_uvOffset;
    uniform vec2 u_uvScale;
    uniform float u_flipX;
    uniform float u_rotation;

    varying vec2 v_uv;
    varying vec2 v_screenPos;

    void main() {
      vec2 local = u_localRect.xy + a_pos * u_localRect.zw;
      local.x *= u_flipX;
      float c = cos(u_rotation);
      float s = sin(u_rotation);
      vec2 rotated = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
      vec2 screenPos = u_anchor + rotated;

      vec2 clip = (screenPos / u_resolution) * 2.0 - 1.0;
      clip.y = -clip.y;

      v_uv = u_uvOffset + a_uv * u_uvScale;
      v_screenPos = screenPos;
      gl_Position = vec4(clip, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision mediump float;

    #define MAX_LIGHTS ${MAX_LIGHTS}
    #define MAX_CASTERS ${MAX_CASTERS}

    uniform sampler2D u_diffuse;
    uniform sampler2D u_normal;
    uniform vec2 u_resolution;

    uniform float u_flipX;
    uniform float u_rotation;
    uniform float u_layerZ;
    uniform vec3 u_ambient;
    uniform float u_specStrength;
    uniform float u_shininess;
    uniform float u_emissiveBoost;
    uniform float u_alpha;
    uniform int u_debugMode; // 0 = LIT 2.5D, 1 = NORMAL BUFFER, 2 = UNLIT
    uniform int u_isBackgroundWall; // 1 = background wall receiving 2.5D projected shadows, 0 = other sprites
    uniform float u_rimStrength;
    uniform vec3 u_rimColor;
    uniform vec3 u_hazeColor;
    uniform float u_hazeAmount;
    uniform float u_bgContrast;

    uniform int u_lightCount;
    uniform vec4 u_lightPosRad[MAX_LIGHTS];   // xy: screen pos, z: depth Z, w: radius
    uniform vec4 u_lightColorInt[MAX_LIGHTS]; // rgb: color, a: intensity
    uniform vec4 u_lightSpot[MAX_LIGHTS];     // xy: spot dir (screen space), z: cosOuter, w: cosInner

    uniform int u_casterCount;
    uniform vec4 u_shadowCasters[MAX_CASTERS]; // xy: top-left screen pos, zw: width, height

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
        float ang = -u_rotation;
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

      // Mode 0: LIT 2.5D (Chiaroscuro Ambient + Lambert Diffuse + Blinn-Phong Specular + Rim + Depth Haze + Emissive)
      vec3 V = vec3(0.0, 0.0, 1.0);
      vec3 totalDiffuse = u_ambient;
      vec3 totalSpec = vec3(0.0);
      vec3 totalRimLight = vec3(0.0);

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

        // 2.5D projected shadows on background wall (plane Z = u_layerZ behind casters at Z = 0)
        float shadowFactor = 1.0;
        if (u_isBackgroundWall == 1 && u_casterCount > 0 && posRad.z > 2.0) {
          float denomZ = max(1.0, posRad.z - u_layerZ);
          float tPlane = clamp(posRad.z / denomZ, 0.05, 0.98);
          vec2 hitXY = mix(posRad.xy, v_screenPos, tPlane);
          float penumbra = clamp(10.0 + dist * 0.016, 10.0, 22.0);
          float maxOcc = 0.0;

          for (int cIdx = 0; cIdx < MAX_CASTERS; cIdx++) {
            if (cIdx >= u_casterCount) break;
            vec4 cRect = u_shadowCasters[cIdx];
            vec2 cHalf = cRect.zw * 0.5;
            vec2 cCenter = cRect.xy + cHalf;
            vec2 q = abs(hitXY - cCenter) - cHalf;
            float sDist = max(q.x, q.y);
            float occ = 1.0 - smoothstep(-penumbra * 0.30, penumbra * 0.85, sDist);
            maxOcc = max(maxOcc, occ);
          }
          // Weaken this light's contribution by ~80% inside shadow for deeper chiaroscuro contrast
          shadowFactor = 1.0 - maxOcc * 0.80;
        }

        vec3 L = normalize(vec3(dx, dy, dz));

        // Crisp industrial Lambert with tight wrap to preserve dark sculptural bevels
        float ndl = max(dot(N, L), 0.0);
        float wrapDiff = max((dot(N, L) + 0.08) / 1.08, 0.0);
        float diffTerm = mix(ndl, wrapDiff, 0.24);

        vec3 lightRGB = colInt.rgb * colInt.a * atten * shadowFactor;
        totalDiffuse += lightRGB * diffTerm;

        // Two-lobe metallic Blinn-Phong specular highlight on bevels, pipes, crates & SV-09 hull
        if (ndl > 0.0 && u_specStrength > 0.0) {
          vec3 H = normalize(L + V);
          float ndh = max(dot(N, H), 0.0);
          float broadSpec = pow(ndh, max(4.0, u_shininess * 0.55)) * 0.38;
          float sharpSpec = pow(ndh, u_shininess * 2.4) * 1.18;
          totalSpec += lightRGB * (broadSpec + sharpSpec) * u_specStrength;
        }

        // Grazing light accumulation for foreground rim separation
        if (u_rimStrength > 0.001) {
          vec3 edgeN = normalize(vec3(N.x, N.y, 0.22));
          float sideCatch = smoothstep(-0.10, 0.88, dot(edgeN, L));
          totalRimLight += lightRGB * sideCatch;
        }
      }

      // Emissive Pass: automatically preserve bright cyan/green optics, CRT screens, lamps & red beacons
      // while excluding matte off-white canisters, slate-blue paint, and hazard yellow stripes.
      float isCyan       = smoothstep(0.74, 0.92, diff.g) * smoothstep(0.74, 0.92, diff.b);
      float isCyanScreen = smoothstep(0.46, 0.72, diff.b) * smoothstep(0.42, 0.68, diff.g) * smoothstep(0.20, 0.36, diff.b - diff.r);
      float isGreenCRT   = smoothstep(0.42, 0.72, diff.g) * smoothstep(0.14, 0.30, diff.g - max(diff.r, diff.b));
      float isGreenGlow  = smoothstep(0.80, 0.95, diff.g) * smoothstep(0.10, 0.25, diff.g - diff.r);
      float isRedBeacon  = smoothstep(0.56, 0.84, diff.r) * smoothstep(0.18, 0.36, diff.r - max(diff.g, diff.b));
      float isRedCore    = smoothstep(0.84, 0.96, diff.r) * smoothstep(0.10, 0.26, diff.r - diff.b) * smoothstep(0.72, 0.42, diff.g);
      float isAmberCore  = smoothstep(0.88, 0.98, diff.r) * smoothstep(0.76, 0.94, diff.g) * smoothstep(0.42, 0.12, diff.b);
      float emissiveMask = clamp(max(max(max(isCyan, isCyanScreen), max(isGreenCRT, isGreenGlow)), max(max(isRedBeacon, isRedCore), isAmberCore)), 0.0, 1.0);

      float luma = dot(diff.rgb, vec3(0.299, 0.587, 0.114));
      float metalMask = 0.42 + 0.58 * smoothstep(0.04, 0.42, luma);
      float specFresnel = mix(0.74, 1.38, pow(clamp(1.0 - max(N.z, 0.0), 0.0, 1.0), 1.8));
      vec3 specTint = mix(vec3(0.82, 0.93, 1.0), diff.rgb * 1.15 + 0.24, 0.34);
      vec3 specColor = totalSpec * specTint * metalMask * specFresnel;

      // Chiaroscuro rim highlight (separates SV-09, drones, crates & stations cleanly from dark back wall)
      vec3 rimColorOut = vec3(0.0);
      if (u_rimStrength > 0.001) {
        float grazing = pow(clamp(1.0 - max(N.z, 0.0), 0.0, 1.0), 1.80);
        float topBias = smoothstep(-0.25, 0.78, N.y) * 0.68 + 0.32;
        vec3 baseRim = u_rimColor * (0.34 + 0.66 * topBias);
        vec3 dynRim = totalRimLight * 0.58;
        float rimLumaWeight = 0.55 + 0.45 * smoothstep(0.04, 0.55, luma);
        rimColorOut = (baseRim + dynRim) * grazing * u_rimStrength * rimLumaWeight;
      }

      vec3 diffLit = diff.rgb * totalDiffuse;

      // Deep indigo contrast dampening on background wall diffuse ONLY (preserves razor-sharp metallic speculars!)
      if (u_bgContrast < 0.999) {
        float bgLuma = dot(diffLit, vec3(0.299, 0.587, 0.114));
        vec3 muted = mix(vec3(bgLuma), diffLit, 0.88);
        diffLit = mix(vec3(0.008, 0.013, 0.028), muted, u_bgContrast);
      }

      vec3 lit = diffLit + specColor + rimColorOut;

      // Atmospheric depth haze weighted so deep shadows stay dense indigo-black instead of milky grey
      if (u_hazeAmount > 0.001) {
        float vFrac = clamp(v_screenPos.y / max(1.0, u_resolution.y), 0.0, 1.0);
        float litLuma = dot(lit, vec3(0.299, 0.587, 0.114));
        float shadowKeep = smoothstep(0.015, 0.24, litLuma) * 0.65 + 0.35;
        float hazeFactor = clamp(u_hazeAmount * (0.46 + 0.54 * vFrac) * shadowKeep, 0.0, 0.48);
        lit = mix(lit, u_hazeColor, hazeFactor);
      }

      // Guarantee emissive elements keep >= 100%+ of base brightness even in deep ambient shadow
      float eFactor = clamp(emissiveMask * u_emissiveBoost, 0.0, 1.0);
      vec3 selfLit = diff.rgb * max(1.02, u_emissiveBoost);
      vec3 finalRGB = mix(lit, max(lit, selfLit), eFactor);

      // Gentle pre-FBO shoulder so bright specular & emissive peaks trigger strong Pass-2 Bloom cleanly
      finalRGB = finalRGB / (1.0 + finalRGB * 0.06);

      gl_FragColor = vec4(finalRGB, outAlpha);
    }
  `;

  // --- PASS 2: Fullscreen Post-Process Shader (9-tap Bloom + Chromatic Aberration + ACES + Film Grain) ---
  const POST_VERT_SRC = `
    precision mediump float;

    attribute vec2 a_pos;
    attribute vec2 a_uv;

    varying vec2 v_uv;

    void main() {
      // Fullscreen quad covering clip space [-1, 1]; flip Y so FBO bottom-left (0,0) maps cleanly
      vec2 clip = a_pos * 2.0 - 1.0;
      v_uv = vec2(a_uv.x, 1.0 - a_uv.y);
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }
  `;

  const POST_FRAG_SRC = `
    precision mediump float;

    uniform sampler2D u_sceneTex;
    uniform vec2 u_resolution;
    uniform float u_time;
    uniform float u_alertIntensity; // 0.0 .. 1.0

    varying vec2 v_uv;

    vec3 extractBright(vec3 col) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      float mx = max(col.r, max(col.g, col.b));
      float sat = mx - min(col.r, min(col.g, col.b));
      float metric = max(lum, mx * 0.95) + sat * 0.14;
      float k = smoothstep(0.46, 0.88, metric);
      return col * k;
    }

    vec3 acesFilm(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    float hashGrain(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 texel = 1.0 / u_resolution;

      // 1) Dynamic radial chromatic aberration (subtle ~0.65 px at rest, rises with alert/escape)
      vec2 fromCenter = v_uv - 0.5;
      float radial = dot(fromCenter, fromCenter) * 4.0;
      float caPx = 0.65 + u_alertIntensity * 3.4;
      vec2 caOffset = fromCenter * radial * caPx * texel;

      float rCh = texture2D(u_sceneTex, clamp(v_uv + caOffset, 0.001, 0.999)).r;
      float gCh = texture2D(u_sceneTex, v_uv).g;
      float bCh = texture2D(u_sceneTex, clamp(v_uv - caOffset, 0.001, 0.999)).b;
      vec3 baseCol = vec3(rCh, gCh, bCh);

      // 2) Dual-radius 13-tap soft additive Bloom (crisp core + wide atmospheric halo)
      vec2 o1 = texel * 3.0;
      vec2 o2 = texel * 6.0;
      vec2 o3 = texel * 11.0;

      vec3 bloom = extractBright(baseCol) * 0.18;
      // Inner cross
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( o1.x,  0.0), 0.001, 0.999)).rgb) * 0.10;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2(-o1.x,  0.0), 0.001, 0.999)).rgb) * 0.10;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( 0.0,  o1.y), 0.001, 0.999)).rgb) * 0.10;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( 0.0, -o1.y), 0.001, 0.999)).rgb) * 0.10;
      // Mid diagonals
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( o2.x,  o2.y), 0.001, 0.999)).rgb) * 0.07;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2(-o2.x,  o2.y), 0.001, 0.999)).rgb) * 0.07;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( o2.x, -o2.y), 0.001, 0.999)).rgb) * 0.07;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2(-o2.x, -o2.y), 0.001, 0.999)).rgb) * 0.07;
      // Wide soft halo cross
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( o3.x,  0.0), 0.001, 0.999)).rgb) * 0.035;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2(-o3.x,  0.0), 0.001, 0.999)).rgb) * 0.035;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( 0.0,  o3.y), 0.001, 0.999)).rgb) * 0.035;
      bloom += extractBright(texture2D(u_sceneTex, clamp(v_uv + vec2( 0.0, -o3.y), 0.001, 0.999)).rgb) * 0.035;

      vec3 col = baseCol + bloom * (0.62 + 0.18 * u_alertIntensity);

      // 3) Filmic ACES tonemapping + cold indigo shadow toe for high-contrast noir depth
      vec3 mapped = acesFilm(col * 1.28);
      col = mix(col, mapped, 0.92);

      // Crush flat grey shadow haze into rich deep indigo-black while keeping highlights crisp
      float postLum = dot(col, vec3(0.299, 0.587, 0.114));
      float shadowMask = 1.0 - smoothstep(0.02, 0.26, postLum);
      col = max(col - vec3(0.014, 0.012, 0.006) * shadowMask, vec3(0.0));
      vec3 indigoToe = vec3(0.010, 0.017, 0.038);
      col = mix(col, max(col, indigoToe * smoothstep(0.0, 0.07, postLum)), shadowMask * 0.55);

      // Subtle midtone contrast & color richness
      col = clamp((col - 0.010) * 1.07, 0.0, 1.0);
      float finalLum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(finalLum), col, 1.12);

      // 4) Fine animated cinema Film Grain (~0.024 intensity)
      float grain = hashGrain(gl_FragCoord.xy + fract(u_time * 19.7) * 251.3) - 0.5;
      col += grain * (0.024 + 0.012 * u_alertIntensity);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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

        const gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
        const gy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr);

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
      this.postProgram = null;
      this.quadBuffer = null;
      this.uniforms = {};
      this.attribs = {};
      this.postUniforms = {};
      this.postAttribs = {};
      this.textures = {}; // key -> { diffuseTex, normalTex, hasCustomNormal, w, h }
      this.backdropTex = null;

      // Offscreen FBO state for Pass 1 -> Pass 2 post-processing
      this.fbo = null;
      this.fboTex = null;
      this.fboWidth = 0;
      this.fboHeight = 0;
      this.fboReady = false;
      this.usingFBOThisFrame = false;

      this.debugMode = 0; // 0 = LIT 2.5D, 1 = NORMAL BUFFER, 2 = UNLIT
      this.ambientTint = [1.0, 1.0, 1.0];
      this.clearRGB = [0.027, 0.039, 0.051];
      this.rimColor = [0.46, 0.78, 0.92];
      this.hazeColor = [0.042, 0.064, 0.084];

      this.posRadArr = new Float32Array(MAX_LIGHTS * 4);
      this.colIntArr = new Float32Array(MAX_LIGHTS * 4);
      this.spotArr = new Float32Array(MAX_LIGHTS * 4);
      this.lightCount = 0;
      this.casterArr = new Float32Array(MAX_CASTERS * 4);
      this.casterCount = 0;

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
        const postProg = createProgram(gl, POST_VERT_SRC, POST_FRAG_SRC);
        this.gl = gl;
        this.program = prog;
        this.postProgram = postProg;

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
          "u_resolution", "u_anchor", "u_localRect", "u_uvOffset", "u_uvScale",
          "u_flipX", "u_rotation", "u_diffuse", "u_normal", "u_layerZ",
          "u_ambient", "u_specStrength", "u_shininess", "u_emissiveBoost",
          "u_alpha", "u_debugMode", "u_isBackgroundWall", "u_lightCount",
          "u_lightPosRad", "u_lightColorInt", "u_lightSpot",
          "u_casterCount", "u_shadowCasters",
          "u_rimStrength", "u_rimColor", "u_hazeColor", "u_hazeAmount", "u_bgContrast",
        ];
        for (const name of uNames) {
          this.uniforms[name] = gl.getUniformLocation(prog, name);
        }

        this.postAttribs = {
          pos: gl.getAttribLocation(postProg, "a_pos"),
          uv: gl.getAttribLocation(postProg, "a_uv"),
        };
        this.postUniforms = {
          u_sceneTex: gl.getUniformLocation(postProg, "u_sceneTex"),
          u_resolution: gl.getUniformLocation(postProg, "u_resolution"),
          u_time: gl.getUniformLocation(postProg, "u_time"),
          u_alertIntensity: gl.getUniformLocation(postProg, "u_alertIntensity"),
        };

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

        this._ensureFBO();
      } catch (err) {
        this._fail(err.message || "WebGL shader initialization failed");
      }
    }

    _ensureFBO() {
      if (!this.available || !this.gl) return false;
      const gl = this.gl;
      const w = this.canvas.width;
      const h = this.canvas.height;
      if (w <= 0 || h <= 0) return false;

      if (this.fboReady && this.fbo && this.fboTex && this.fboWidth === w && this.fboHeight === h) {
        return true;
      }

      // Clean up previous FBO / texture on resize
      if (this.fbo) gl.deleteFramebuffer(this.fbo);
      if (this.fboTex) gl.deleteTexture(this.fboTex);
      this.fbo = null;
      this.fboTex = null;
      this.fboReady = false;

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, null);

      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        gl.deleteFramebuffer(fbo);
        gl.deleteTexture(tex);
        console.warn(`[KEF-934 WebGL] FBO incomplete (status ${status}); running single-pass without post-process.`);
        return false;
      }

      this.fbo = fbo;
      this.fboTex = tex;
      this.fboWidth = w;
      this.fboHeight = h;
      this.fboReady = true;
      return true;
    }

    _fail(reason) {
      this.available = false;
      this.fallbackReason = reason;
      if (this.canvas) {
        this.canvas.style.display = "none";
      }
      console.warn(`[KEF-934 WebGL] Falling back to 2D Canvas renderer: ${reason}`);
    }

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
        this._fail(`Texture upload blocked (${err.name || err.message})`);
        return false;
      }
    }

    hasSprite(key) {
      return this.available && !!this.textures[key];
    }

    // Upload a procedural 2D canvas (e.g. weathered wall stencils) as a lit WebGL sprite
    syncCanvasTexture(key, canvasEl) {
      if (!this.available || !canvasEl || !canvasEl.width || !canvasEl.height) return false;
      if (this.textures[key]) return true;
      const gl = this.gl;
      try {
        const diffTex = createGLTexture(gl, canvasEl);
        this.textures[key] = {
          diffuseTex: diffTex,
          normalTex: this.flatNormalTex,
          hasCustomNormal: true,
          w: canvasEl.width,
          h: canvasEl.height,
        };
        return true;
      } catch (err) {
        return false;
      }
    }

    setDebugMode(mode) {
      this.debugMode = ((mode % 3) + 3) % 3;
    }

    setSectorPalette(ambientTint, clearRGB, rimColor, hazeColor) {
      if (ambientTint && ambientTint.length === 3) {
        this.ambientTint = [ambientTint[0], ambientTint[1], ambientTint[2]];
      }
      if (clearRGB && clearRGB.length === 3) {
        this.clearRGB = [clearRGB[0], clearRGB[1], clearRGB[2]];
      }
      if (rimColor && rimColor.length === 3) {
        this.rimColor = [rimColor[0], rimColor[1], rimColor[2]];
      }
      if (hazeColor && hazeColor.length === 3) {
        this.hazeColor = [hazeColor[0], hazeColor[1], hazeColor[2]];
      }
    }

    handleResize() {
      if (!this.available || !this.gl || !this.canvas) return;
      const gl = this.gl;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      this.fboReady = false;
      this._ensureFBO();
    }

    beginFrame(lights, shadowCasters) {
      if (!this.available) return;
      const gl = this.gl;

      // Enable 2-pass FBO post-processing strictly in LIT 2.5D mode (debugMode === 0).
      // In NORMAL BUFFER (1) and UNLIT (2), render directly to screen with zero post-processing.
      this.usingFBOThisFrame = (this.debugMode === 0) && this._ensureFBO();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.usingFBOThisFrame ? this.fbo : null);

      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      if (this.debugMode === 1) {
        gl.clearColor(0.502, 0.502, 1.0, 1.0); // Clean #8080FF Normal Buffer backdrop
      } else {
        gl.clearColor(this.clearRGB[0], this.clearRGB[1], this.clearRGB[2], 1.0);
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
          this.spotArr[b + 2] = -2.0;
          this.spotArr[b + 3] = -2.0;
        }
      }

      gl.uniform1i(this.uniforms.u_lightCount, count);
      gl.uniform4fv(this.uniforms.u_lightPosRad, this.posRadArr);
      gl.uniform4fv(this.uniforms.u_lightColorInt, this.colIntArr);
      gl.uniform4fv(this.uniforms.u_lightSpot, this.spotArr);

      const cCount = Math.min(MAX_CASTERS, shadowCasters ? shadowCasters.length : 0);
      this.casterCount = cCount;
      this.casterArr.fill(0);
      for (let i = 0; i < cCount; i++) {
        const c = shadowCasters[i];
        const b = i * 4;
        this.casterArr[b]     = c.x;
        this.casterArr[b + 1] = c.y;
        this.casterArr[b + 2] = c.w;
        this.casterArr[b + 3] = c.h;
      }
      gl.uniform1i(this.uniforms.u_casterCount, cCount);
      gl.uniform4fv(this.uniforms.u_shadowCasters, this.casterArr);
      gl.uniform1i(this.uniforms.u_isBackgroundWall, 0);
    }

    drawBackdropCanvas(sourceCanvas) {
      if (!this.available || !sourceCanvas) return false;
      const gl = this.gl;
      try {
        if (!this.backdropTex) {
          this.backdropTex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, this.backdropTex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        } else {
          gl.bindTexture(gl.TEXTURE_2D, this.backdropTex);
        }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.backdropTex);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.flatNormalTex);

        gl.uniform1i(this.uniforms.u_debugMode, 2);
        gl.uniform1i(this.uniforms.u_isBackgroundWall, 0);
        gl.uniform2f(this.uniforms.u_anchor, 0, 0);
        gl.uniform4f(this.uniforms.u_localRect, 0, 0, this.canvas.width, this.canvas.height);
        gl.uniform2f(this.uniforms.u_uvOffset, 0.0, 0.0);
        gl.uniform2f(this.uniforms.u_uvScale, 1.0, 1.0);
        gl.uniform1f(this.uniforms.u_flipX, 1.0);
        gl.uniform1f(this.uniforms.u_rotation, 0.0);
        gl.uniform1f(this.uniforms.u_layerZ, -100.0);
        gl.uniform1f(this.uniforms.u_alpha, 1.0);
        gl.uniform1f(this.uniforms.u_rimStrength, 0.0);
        gl.uniform1f(this.uniforms.u_hazeAmount, 0.0);
        gl.uniform1f(this.uniforms.u_bgContrast, 1.0);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.uniform1i(this.uniforms.u_debugMode, this.debugMode);
        return true;
      } catch (err) {
        this._fail(`Backdrop texture upload failed (${err.name || err.message})`);
        return false;
      }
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
      const emissiveBoost = opts.emissiveBoost !== undefined
        ? opts.emissiveBoost
        : (opts.emissiveKeep !== undefined ? opts.emissiveKeep : 1.0);
      const alpha = opts.alpha !== undefined ? opts.alpha : 1.0;
      const rimStrength = opts.rimStrength !== undefined ? opts.rimStrength : 0.0;
      const rimColor = opts.rimColor || this.rimColor;
      const hazeColor = opts.hazeColor || this.hazeColor;
      const hazeAmount = opts.hazeAmount !== undefined ? opts.hazeAmount : 0.0;
      const bgContrast = opts.bgContrast !== undefined ? opts.bgContrast : 1.0;

      // Optional horizontal sprite-sheet UV sub-rect with half-texel inset to prevent neighbor bleed
      const frameCount = opts.frameCount && opts.frameCount > 1 ? Math.floor(opts.frameCount) : 1;
      let uvOffX = 0.0;
      let uvOffY = 0.0;
      let uvScaleX = 1.0;
      let uvScaleY = 1.0;
      if (opts.uvOffset && opts.uvScale) {
        uvOffX = opts.uvOffset[0];
        uvOffY = opts.uvOffset[1];
        uvScaleX = opts.uvScale[0];
        uvScaleY = opts.uvScale[1];
      } else if (frameCount > 1) {
        const idx = Math.max(0, Math.min(frameCount - 1, Math.floor(opts.frameIndex || 0)));
        const stepU = 1.0 / frameCount;
        const padU = entry.w > 0 ? (0.5 / entry.w) : 0.0;
        uvOffX = idx * stepU + padU;
        uvScaleX = Math.max(0.0001, stepU - padU * 2.0);
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, entry.diffuseTex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, entry.normalTex || this.flatNormalTex);

      gl.uniform2f(this.uniforms.u_anchor, anchorX, anchorY);
      gl.uniform4f(this.uniforms.u_localRect, ox, oy, opts.w, opts.h);
      gl.uniform2f(this.uniforms.u_uvOffset, uvOffX, uvOffY);
      gl.uniform2f(this.uniforms.u_uvScale, uvScaleX, uvScaleY);
      gl.uniform1f(this.uniforms.u_flipX, flipX);
      gl.uniform1f(this.uniforms.u_rotation, rotation);
      gl.uniform1f(this.uniforms.u_layerZ, layerZ);
      gl.uniform3f(
        this.uniforms.u_ambient,
        ambient[0] * this.ambientTint[0],
        ambient[1] * this.ambientTint[1],
        ambient[2] * this.ambientTint[2]
      );
      gl.uniform1f(this.uniforms.u_specStrength, specStrength);
      gl.uniform1f(this.uniforms.u_shininess, shininess);
      gl.uniform1f(this.uniforms.u_emissiveBoost, emissiveBoost);
      gl.uniform1f(this.uniforms.u_alpha, alpha);
      gl.uniform1i(this.uniforms.u_isBackgroundWall, opts.isBackgroundWall ? 1 : 0);
      gl.uniform1f(this.uniforms.u_rimStrength, rimStrength);
      gl.uniform3f(this.uniforms.u_rimColor, rimColor[0], rimColor[1], rimColor[2]);
      gl.uniform3f(this.uniforms.u_hazeColor, hazeColor[0], hazeColor[1], hazeColor[2]);
      gl.uniform1f(this.uniforms.u_hazeAmount, hazeAmount);
      gl.uniform1f(this.uniforms.u_bgContrast, bgContrast);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return true;
    }

    // PASS 2: Present FBO to screen with 9-tap Bloom + Chromatic Aberration + ACES + Film Grain
    endFrame(uTime, uAlertIntensity) {
      if (!this.available || !this.usingFBOThisFrame) return;
      const gl = this.gl;

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.disable(gl.BLEND);

      gl.useProgram(this.postProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
      gl.enableVertexAttribArray(this.postAttribs.pos);
      gl.vertexAttribPointer(this.postAttribs.pos, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(this.postAttribs.uv);
      gl.vertexAttribPointer(this.postAttribs.uv, 2, gl.FLOAT, false, 16, 8);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fboTex);
      gl.uniform1i(this.postUniforms.u_sceneTex, 0);
      gl.uniform2f(this.postUniforms.u_resolution, this.canvas.width, this.canvas.height);
      gl.uniform1f(this.postUniforms.u_time, uTime || 0.0);
      gl.uniform1f(this.postUniforms.u_alertIntensity, Math.max(0.0, Math.min(1.0, uAlertIntensity || 0.0)));

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.enable(gl.BLEND);
    }
  }

  global.WebGLLightingRenderer = WebGLLightingRenderer;
})(window);
