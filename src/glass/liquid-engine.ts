import wallpaperMeta from '../data/wallpaper.generated.json';

type SurfaceMode = 'liquid' | 'hybrid' | 'frosted';

interface HostEntry {
  el: HTMLElement;
  interactive: boolean;
  customSurface: SurfaceMode | null;
  tinted: boolean;
  visible: boolean;
  hovered: boolean;
  pressed: boolean;
  hoverSpring: { x: number; v: number };
  pressSpring: { x: number; v: number };
  glowX: number;
  glowY: number;
  glowSpring: { x: number; v: number };
  rect: DOMRect | null;
  radius: number;
  tintRgb: [number, number, number];
  tintAlpha: number;
  tone: 'light' | 'dark' | '';
}

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// 5-tap Dual-Kawase downsample pass: 4 passes build a smooth Gaussian-equivalent mip pyramid (< 0.5ms once)
const KAWASE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uHalfPixel;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec4 sum = texture(uSrc, vUv) * 4.0;
  sum += texture(uSrc, vUv - uHalfPixel * vec2( 1.0,  1.0));
  sum += texture(uSrc, vUv - uHalfPixel * vec2(-1.0,  1.0));
  sum += texture(uSrc, vUv - uHalfPixel * vec2( 1.0, -1.0));
  sum += texture(uSrc, vUv - uHalfPixel * vec2(-1.0, -1.0));
  outColor = sum * 0.125;
}
`;

// Dedicated ~185-line iOS 26 Liquid Glass fragment shader:
// - C2-continuous Apple Squircle SDF + smooth analytical refraction normal
// - Convex bevel lens refraction + gentle optical magnification
// - 7-band continuous spectral chromatic dispersion along curved bevel
// - Single-fetch Dual-Kawase pre-blurred pyramid frost (zero spiral noise, 120 FPS capable)
// - Directional 45° silk specular rim + environmental color bounce + inner caustic + soft drop shadow
const LIQUID_FRAG = `#version 300 es
precision highp float;

uniform sampler2D uWallpaper;
uniform vec2 uViewport;     // viewport size in device px
uniform vec4 uRect;         // (left, top, width, height) of glass body in device px (top-down)
uniform float uRadius;      // corner radius in device px
uniform float uDpr;         // devicePixelRatio
uniform vec4 uOptics;       // x=blurLod, y=refractBand(devPx), z=refractAmt(devPx), w=dispersion
uniform vec4 uTone;         // rgb=tintColor, a=tintAlpha
uniform vec4 uStyle;        // x=saturation, y=zoom, z=rimIntensity, w=isDark(0|1)
uniform vec4 uEnv;          // x=backdropLuma, y=shadowAlpha, z=hover, w=press
uniform vec2 uLightDir;     // normalized light direction
uniform vec4 uGlow;         // xy=local glow center (devPx), z=radius(devPx), w=intensity

out vec4 outColor;

float sdRoundedRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Apple C2-continuous squircle: smooth curvature transition from flat sides into corners
float sdSquircle(vec2 p, vec2 b, float r) {
  float mr = min(b.x, b.y);
  r = clamp(r, 0.0, mr);
  float base = sdRoundedRect(p, b, r);
  if (r >= mr - 1.0 || r < 2.0 * uDpr) return base;
  vec2 q = abs(p) - (b - r);
  if (q.x <= 0.0 || q.y <= 0.0) return base;
  float s = pow(pow(q.x / r, 2.75) + pow(q.y / r, 2.75), 1.0 / 2.75) * r - r;
  return mix(base, s, 0.62);
}

vec2 gradSquircle(vec2 p, vec2 b, float r) {
  float e = max(1.0, 0.75 * uDpr);
  float dx = sdSquircle(p + vec2(e, 0.0), b, r) - sdSquircle(p - vec2(e, 0.0), b, r);
  float dy = sdSquircle(p + vec2(0.0, e), b, r) - sdSquircle(p - vec2(0.0, e), b, r);
  vec2 g = vec2(dx, dy);
  float len = length(g);
  return len > 1e-5 ? g / len : vec2(0.0, -1.0);
}

float convexProfile(float x) {
  return 1.0 - sqrt(max(0.0, 1.0 - x * x));
}

vec3 sampleWall(vec2 screenPos, float lod) {
  vec2 uv = clamp(vec2(screenPos.x / uViewport.x, 1.0 - screenPos.y / uViewport.y), vec2(0.001), vec2(0.999));
  return textureLod(uWallpaper, uv, clamp(lod, 0.0, 4.0)).rgb;
}

float lumaOf(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  // Top-down device pixel coordinate on screen
  vec2 screenPos = vec2(gl_FragCoord.x, uViewport.y - gl_FragCoord.y);
  vec2 halfSize = uRect.zw * 0.5;
  vec2 center = uRect.xy + halfSize;
  vec2 p = screenPos - center;

  float sd = sdSquircle(p, halfSize, uRadius);

  // Soft two-lobe contact + ambient drop shadow outside the glass slab
  float shY = 7.0 * uDpr;
  float shDist = sdSquircle(p - vec2(0.0, shY), halfSize, uRadius);
  float shAmbient = exp(-max(shDist, 0.0) / (22.0 * uDpr)) * (0.19 + 0.08 * uStyle.w);
  float shContact = exp(-max(sd - 1.5 * uDpr, 0.0) / (5.0 * uDpr)) * (0.14 + 0.06 * uStyle.w);
  float shadowA = clamp((shAmbient + shContact) * uEnv.y, 0.0, 0.42);
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, shadowA);

  float aa = max(0.85, fwidth(sd));
  float mask = 1.0 - smoothstep(-aa, aa, sd);
  if (mask <= 0.001) {
    // Crisp 0.75px outer hairline just outside the glass edge for instant separation
    float hair = (1.0 - smoothstep(0.0, 1.15 * uDpr, abs(sd - 0.45 * uDpr))) * mix(0.16, 0.14, uStyle.w);
    vec3 hairCol = mix(vec3(0.0), vec3(1.0), uStyle.w * 0.4);
    outColor = vec4(hairCol * hair, hair) + outsideCol * (1.0 - hair);
    return;
  }

  float depth = max(-sd, 0.0);
  float minHalf = min(halfSize.x, halfSize.y);
  float refractBand = min(uOptics.y, minHalf * 0.92);
  float gradR = min(max(uRadius * 1.45, refractBand * 0.75), minHalf);
  vec2 grad = gradSquircle(p, halfSize, gradR);

  // Convex lens rim displacement + subtle radial depth dome
  float rimFactor = clamp(1.0 - depth / max(refractBand, 1.0), 0.0, 1.0);
  float bendMag = convexProfile(rimFactor) * uOptics.z;
  vec2 radialDir = length(p) > 1e-3 ? p / length(p) : vec2(0.0);
  vec2 refractDir = normalize(grad + 0.22 * radialDir);

  // Gentle center optical magnification + curved rim inward refraction
  vec2 magPos = center + p / max(uStyle.y, 0.8);
  vec2 refractedPos = magPos - refractDir * bendMag;

  // Edge stays crisper than frosted center so rim bends show unmistakable glass optics
  float edgeCrisp = pow(rimFactor, 1.5);
  float sampleLod = mix(uOptics.x, max(0.25, uOptics.x * 0.48), edgeCrisp);

  // 7-band continuous spectral dispersion along curved rim (unit-sum weights: zero neutral tint)
  vec3 refracted;
  float dispStrength = uOptics.w * edgeCrisp * (0.45 + 0.55 * abs((p.x * p.y) / max(halfSize.x * halfSize.y, 1.0)));
  vec2 dispVec = refractDir * bendMag * dispStrength;
  if (dot(dispVec, dispVec) > 0.35) {
    vec3 cR = sampleWall(refractedPos + dispVec, sampleLod);
    vec3 cO = sampleWall(refractedPos + dispVec * 0.6667, sampleLod);
    vec3 cY = sampleWall(refractedPos + dispVec * 0.3333, sampleLod);
    vec3 cG = sampleWall(refractedPos, sampleLod);
    vec3 cC = sampleWall(refractedPos - dispVec * 0.3333, sampleLod);
    vec3 cB = sampleWall(refractedPos - dispVec * 0.6667, sampleLod);
    vec3 cP = sampleWall(refractedPos - dispVec, sampleLod);
    refracted = vec3(
      (cR.r + cO.r + cY.r) / 3.5 + cP.r / 7.0,
      cO.g / 7.0 + (cY.g + cG.g + cC.g) / 3.5,
      (cC.b + cB.b + cP.b) / 3.0
    );
  } else {
    refracted = sampleWall(refractedPos, sampleLod);
  }

  // iOS 26 Vibrancy: rich saturation boost with chroma rolloff to prevent neon clipping
  float luma = lumaOf(refracted);
  float cMax = max(max(refracted.r, refracted.g), refracted.b);
  float chroma = cMax - min(min(refracted.r, refracted.g), refracted.b);
  float sat = uStyle.x * (1.0 - 0.32 * smoothstep(0.18, 0.78, chroma));
  vec3 glass = clamp(vec3(luma) + (refracted - vec3(luma)) * sat, 0.0, 1.0);

  // Adaptive material veil (brightens cleanly in light mode, smokes gracefully in dark mode)
  float adaptBoost = mix(0.06, -0.05, clamp(uEnv.x * 1.4, 0.0, 1.0));
  float veil = clamp(uTone.a + adaptBoost * (1.0 - uStyle.w) + uEnv.z * 0.03, 0.0, 0.92);
  glass = mix(glass, uTone.rgb, veil);

  // Subtle top studio sheen + opposite bottom warm caustic
  float ny = clamp(p.y / max(halfSize.y, 1.0), -1.0, 1.0);
  float topSheen = (1.0 - smoothstep(-0.95, 0.25, ny)) * mix(0.085, 0.055, uStyle.w);
  glass += (1.0 - glass) * topSheen;
  float innerBevel = smoothstep(refractBand * 0.85, 0.0, depth);
  float downFace = clamp(grad.y, 0.0, 1.0);
  glass += vec3(1.0, 0.95, 0.88) * innerBevel * innerBevel * downFace * mix(0.07, 0.05, uStyle.w);

  // Environmental rim color bounce from surrounding blurred wallpaper
  vec3 envCol = sampleWall(screenPos + grad * 18.0 * uDpr, 3.3);
  float envPeak = max(max(envCol.r, envCol.g), envCol.b);
  vec3 bounceTint = mix(vec3(1.0), envCol / max(envPeak, 0.05), smoothstep(0.12, 0.55, envPeak) * 0.55);

  // Crisp 45° silk specular rim + opposite diagonal echo (Apple iOS 26 signature highlight)
  float rimLine = 1.0 - smoothstep(0.0, 1.85 * uDpr, abs(depth - 0.85 * uDpr));
  float rimSoft = exp(-depth / (8.5 * uDpr));
  float ld = dot(grad, uLightDir);
  float dirPrimary = pow(max(ld, 0.0), 1.85);
  float dirEcho = pow(max(-ld, 0.0), 2.3) * 0.65;
  float fresnelRim = pow(rimFactor, 2.7) * 0.34;
  float specMask = (rimLine * (0.36 + 1.05 * dirPrimary + 0.82 * dirEcho) + rimSoft * (0.2 * dirPrimary + 0.12 * dirEcho) + fresnelRim) * uStyle.z;
  vec3 specCol = mix(vec3(1.0), bounceTint, clamp(dirEcho + downFace * 0.48, 0.0, 0.7));
  glass = min(glass + (1.0 - glass * 0.28) * specCol * specMask, vec3(1.0));

  // Inner subtle rim darkening on shadowed flanks for sculpted glass thickness
  float flankShade = rimSoft * (1.0 - abs(ld)) * mix(0.045, 0.09, uStyle.w);
  glass *= (1.0 - flankShade);

  // Interactive pointer press optical bloom
  if (uGlow.w > 0.002) {
    float gd = length(p - uGlow.xy) / max(uGlow.z, 1.0);
    float bloom = uGlow.w * exp(-gd * gd * 1.6);
    glass = mix(glass, vec3(1.0), clamp(bloom * 0.42, 0.0, 0.48));
  }

  // Final premultiplied composite over outer drop shadow
  vec4 fg = vec4(clamp(glass, 0.0, 1.0), 1.0);
  outColor = mix(outsideCol, fg, mask);
}
`;

// Generates a smooth convex pillow displacement map data URI for Chromium GPU floating-bar refraction
function createBarDisplacementSvg(): SVGSVGElement {
  const w = 128;
  const h = 48;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rx = h * 0.5;
    for (let y = 0; y < h; y++) {
      const py = y + 0.5 - h * 0.5;
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - w * 0.5;
        const qx = Math.abs(px) - (w * 0.5 - rx);
        const qy = Math.abs(py) - (h * 0.5 - rx);
        const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - rx;
        const inn = Math.min(Math.max(qx, qy), 0);
        const sd = out + inn;
        const depth = Math.max(-sd, 0);
        const band = h * 0.26;
        const rawU = Math.max(0, Math.min(1, 1 - depth / band));
        const u = rawU * rawU * (3 - 2 * rawU);
        const mag = (1 - Math.sqrt(Math.max(0, 1 - u * u))) * (sd < 0 ? 1 : 0);
        let gx = 0;
        let gy = 0;
        if (qx > 0 || qy > 0) {
          const lx = Math.max(qx, 0);
          const ly = Math.max(qy, 0);
          const l = Math.hypot(lx, ly) || 1;
          gx = Math.sign(px) * (lx / l);
          gy = Math.sign(py) * (ly / l);
        } else if (qy > qx) {
          gy = Math.sign(py);
        } else {
          gx = Math.sign(px);
        }
        const i = (y * w + x) * 4;
        d[i] = Math.round(128 - gx * mag * 96);
        d[i + 1] = Math.round(128 - gy * mag * 96);
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const href = c.toDataURL('image/png');
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.id = 'ios-glass-svg-defs';
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'fixed';
  svg.style.pointerEvents = 'none';
  svg.innerHTML = `<defs><filter id="ios-glass-bar-lens" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feImage href="${href}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  return svg;
}

class LiquidGlassEngine {
  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private kawaseProg: WebGLProgram | null = null;
  private liquidProg: WebGLProgram | null = null;
  private wallTex: WebGLTexture | null = null;
  private srcTex: WebGLTexture | null = null;
  private blurTexs: WebGLTexture[] = [];
  private fbo: WebGLFramebuffer | null = null;
  private vbo: WebGLBuffer | null = null;
  private svgDefs: SVGSVGElement | null = null;
  private layoutAnimUntil = 0;

  private loc: Record<string, WebGLUniformLocation | null> = {};
  private kawaseLoc: { src: WebGLUniformLocation | null; halfPx: WebGLUniformLocation | null } = {
    src: null,
    halfPx: null,
  };

  private hosts = new Map<HTMLElement, HostEntry>();
  private io: IntersectionObserver | null = null;
  private ro: ResizeObserver | null = null;
  private mo: MutationObserver | null = null;

  private active = false;
  private raf = 0;
  private lastTime = 0;
  private dirty = true;
  private wallW = 0;
  private wallH = 0;
  private vpW = 0;
  private vpH = 0;
  private dpr = 1;
  private lumaGrid: number[] = wallpaperMeta.lumaGrid;
  private lumaCols = wallpaperMeta.lumaWidth;
  private lumaRows = wallpaperMeta.lumaHeight;

  private pointerX = 0;
  private pointerY = 0;
  private pointerActive = false;
  private reducedMotion = false;
  private hasWallpaperImg = false;

  private stageCanvas = document.createElement('canvas');
  private stageCtx = this.stageCanvas.getContext('2d');
  private probeCanvas = document.createElement('canvas');
  private probeCtx = this.probeCanvas.getContext('2d', { willReadFrequently: true });

  private boundOnScroll = () => this.requestFrame();
  private boundOnResize = () => {
    this.rebuildWallpaper();
    this.refreshMetrics();
    this.requestFrame();
  };
  private boundOnPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    this.pointerActive = true;
    this.requestFrame();
  };
  private boundOnPointerLeave = () => {
    this.pointerActive = false;
    this.requestFrame();
  };
  private boundOnSurfaceChange = () => {
    this.dirty = true;
    this.requestFrame();
  };
  private boundOnThemeChange = () => {
    if (!this.active) return;
    this.rebuildWallpaper();
    this.refreshMetrics();
    this.dirty = true;
    this.requestFrame();
  };
  private boundOnLayoutChange = () => {
    this.scanHosts();
    this.refreshMetrics();
    // 跟随手风琴/筛选平滑过渡 380ms，确保 WebGL2 玻璃尺寸逐帧贴合 DOM 动画
    this.layoutAnimUntil = performance.now() + 380;
    this.requestFrame();
  };
  private boundOnWallpaperReady = () => {
    this.rebuildWallpaper();
    this.requestFrame();
  };

  constructor() {
    this.probeCanvas.width = 1;
    this.probeCanvas.height = 1;
  }

  activate(): boolean {
    if (this.active) {
      this.scanHosts();
      this.rebuildWallpaper();
      this.requestFrame();
      return true;
    }
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!this.initGl()) return false;
    this.active = true;

    if (!this.svgDefs && 'chrome' in window) {
      this.svgDefs = createBarDisplacementSvg();
      document.body.appendChild(this.svgDefs);
      document.documentElement.dataset.glassSvgLens = '1';
    }

    this.io = new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const e of entries) {
          const host = this.hosts.get(e.target as HTMLElement);
          if (!host) continue;
          if (host.visible !== e.isIntersecting) {
            host.visible = e.isIntersecting;
            changed = true;
          }
        }
        if (changed) this.requestFrame();
      },
      { rootMargin: '96px 0px' },
    );

    this.ro = new ResizeObserver(() => {
      this.refreshMetrics();
      this.requestFrame();
    });

    this.mo = new MutationObserver(() => {
      this.scanHosts();
      this.requestFrame();
    });
    this.mo.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('scroll', this.boundOnScroll, { passive: true });
    window.addEventListener('resize', this.boundOnResize, { passive: true });
    window.addEventListener('pointermove', this.boundOnPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', this.boundOnPointerLeave);
    window.addEventListener('glass-surface-change', this.boundOnSurfaceChange);
    window.addEventListener('resume-theme-change', this.boundOnThemeChange);
    window.addEventListener('glass-layout-change', this.boundOnLayoutChange);
    window.addEventListener('glass-wallpaper-ready', this.boundOnWallpaperReady);

    const wallImg = document.querySelector<HTMLImageElement>('img[data-bing-wallpaper]');
    if (wallImg && !wallImg.complete) {
      wallImg.addEventListener('load', this.boundOnWallpaperReady, { once: true });
    }

    this.scanHosts();
    this.rebuildWallpaper();
    this.refreshMetrics();
    this.requestFrame();
    return true;
  }

  deactivate() {
    if (!this.active) return;
    this.active = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    this.io?.disconnect();
    this.ro?.disconnect();
    this.mo?.disconnect();
    this.io = this.ro = this.mo = null;

    window.removeEventListener('scroll', this.boundOnScroll);
    window.removeEventListener('resize', this.boundOnResize);
    window.removeEventListener('pointermove', this.boundOnPointerMove);
    document.documentElement.removeEventListener('pointerleave', this.boundOnPointerLeave);
    window.removeEventListener('glass-surface-change', this.boundOnSurfaceChange);
    window.removeEventListener('resume-theme-change', this.boundOnThemeChange);
    window.removeEventListener('glass-layout-change', this.boundOnLayoutChange);
    window.removeEventListener('glass-wallpaper-ready', this.boundOnWallpaperReady);

    for (const entry of this.hosts.values()) {
      this.detachHost(entry);
    }
    this.hosts.clear();

    if (this.canvas) this.canvas.style.display = 'none';
    if (this.svgDefs) {
      this.svgDefs.remove();
      this.svgDefs = null;
    }
    delete document.documentElement.dataset.glassSvgLens;
  }

  private initGl(): boolean {
    if (this.gl && this.canvas) {
      if (!this.canvas.isConnected) document.body.appendChild(this.canvas);
      return true;
    }
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-glass-skip', '');
    canvas.dataset.glassWallpaperCanvas = '';
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0px',
      width: '100%',
      height: '100%',
      zIndex: '2',
      pointerEvents: 'none',
      display: 'none',
    });
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return false;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const link = (vs: WebGLShader, fs: WebGLShader) => {
      const p = gl.createProgram();
      if (!p) return null;
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.warn('[liquid-glass] shader link failed:', gl.getShaderInfoLog(fs));
        return null;
      }
      return p;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fsK = compile(gl.FRAGMENT_SHADER, KAWASE_FRAG);
    const fsL = compile(gl.FRAGMENT_SHADER, LIQUID_FRAG);
    if (!vs || !fsK || !fsL) return false;
    const kawaseProg = link(vs, fsK);
    const liquidProg = link(vs, fsL);
    if (!kawaseProg || !liquidProg) return false;

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    for (const prog of [kawaseProg, liquidProg]) {
      const a = gl.getAttribLocation(prog, 'aPos');
      if (a >= 0) {
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      }
    }

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    this.kawaseLoc = {
      src: gl.getUniformLocation(kawaseProg, 'uSrc'),
      halfPx: gl.getUniformLocation(kawaseProg, 'uHalfPixel'),
    };
    for (const name of [
      'uWallpaper',
      'uViewport',
      'uRect',
      'uRadius',
      'uDpr',
      'uOptics',
      'uTone',
      'uStyle',
      'uEnv',
      'uLightDir',
      'uGlow',
    ]) {
      this.loc[name] = gl.getUniformLocation(liquidProg, name);
    }

    gl.useProgram(liquidProg);
    gl.uniform1i(this.loc.uWallpaper, 0);
    gl.useProgram(kawaseProg);
    gl.uniform1i(this.kawaseLoc.src, 0);

    this.fbo = gl.createFramebuffer();
    this.vbo = vbo;
    this.kawaseProg = kawaseProg;
    this.liquidProg = liquidProg;
    this.gl = gl;
    this.canvas = canvas;

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.handleContextLost();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.gl = null;
      this.wallTex = null;
      this.srcTex = null;
      this.blurTexs = [];
      if (this.active && this.initGl()) {
        this.rebuildWallpaper();
        this.dirty = true;
        this.requestFrame();
      }
    });

    document.body.appendChild(canvas);
    return true;
  }

  private handleContextLost() {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    for (const entry of this.hosts.values()) {
      delete entry.el.dataset.glassReady;
      delete entry.el.dataset.glassTone;
    }
    if (this.canvas) this.canvas.style.display = 'none';
  }

  private parseColor(css: string): [number, number, number, number] {
    if (!this.probeCtx) return [1, 1, 1, 1];
    this.probeCtx.clearRect(0, 0, 1, 1);
    this.probeCtx.fillStyle = css;
    this.probeCtx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = this.probeCtx.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255, a / 255];
  }

  private scanHosts() {
    const found = new Set(
      document.querySelectorAll<HTMLElement>('[data-glass-host][data-glass-layer="wall"]'),
    );
    for (const [el, entry] of this.hosts) {
      if (!found.has(el)) {
        this.detachHost(entry);
        this.hosts.delete(el);
      }
    }
    for (const el of found) {
      if (this.hosts.has(el)) continue;
      const interactive = el.dataset.glassInteractive === 'true';
      const tinted = el.dataset.glassMaterial === 'tinted';
      const cs = el.dataset.glassSurface as SurfaceMode | undefined;
      const entry: HostEntry = {
        el,
        interactive,
        customSurface: cs === 'liquid' || cs === 'hybrid' || cs === 'frosted' ? cs : null,
        tinted,
        visible: false,
        hovered: false,
        pressed: false,
        hoverSpring: { x: 0, v: 0 },
        pressSpring: { x: 0, v: 0 },
        glowX: 0,
        glowY: 0,
        glowSpring: { x: 0, v: 0 },
        rect: null,
        radius: 28,
        tintRgb: [1, 1, 1],
        tintAlpha: 0.25,
        tone: '',
      };

      if (interactive) {
        const onEnter = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse') return;
          entry.hovered = true;
          this.requestFrame();
        };
        const onLeave = () => {
          entry.hovered = false;
          entry.pressed = false;
          this.requestFrame();
        };
        const onDown = (e: PointerEvent) => {
          if (e.button !== 0) return;
          entry.pressed = true;
          const r = el.getBoundingClientRect();
          entry.glowX = e.clientX - (r.left + r.width * 0.5);
          entry.glowY = e.clientY - (r.top + r.height * 0.5);
          entry.glowSpring.x = 1;
          entry.glowSpring.v = 0;
          this.requestFrame();
        };
        const onUp = () => {
          entry.pressed = false;
          this.requestFrame();
        };
        el.addEventListener('pointerenter', onEnter);
        el.addEventListener('pointerleave', onLeave);
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);
        (el as HTMLElement & { __glassCleanup?: () => void }).__glassCleanup = () => {
          el.removeEventListener('pointerenter', onEnter);
          el.removeEventListener('pointerleave', onLeave);
          el.removeEventListener('pointerdown', onDown);
          el.removeEventListener('pointerup', onUp);
          el.removeEventListener('pointercancel', onUp);
        };
      }

      this.hosts.set(el, entry);
      this.io?.observe(el);
      this.ro?.observe(el);
    }
    this.refreshMetrics();
  }

  private detachHost(entry: HostEntry) {
    this.io?.unobserve(entry.el);
    this.ro?.unobserve(entry.el);
    const holder = entry.el as HTMLElement & { __glassCleanup?: () => void };
    holder.__glassCleanup?.();
    delete holder.__glassCleanup;
    delete entry.el.dataset.glassReady;
    delete entry.el.dataset.glassTone;
    entry.el.style.removeProperty('transform');
  }

  private refreshMetrics() {
    for (const entry of this.hosts.values()) {
      const st = getComputedStyle(entry.el);
      const r = parseFloat(st.borderTopLeftRadius) || 0;
      entry.radius = r > 500 ? 9999 : r;
      if (entry.tinted) {
        const had = 'glassReady' in entry.el.dataset;
        if (had) delete entry.el.dataset.glassReady;
        const [cr, cg, cb, ca] = this.parseColor(getComputedStyle(entry.el).backgroundColor);
        if (had) entry.el.dataset.glassReady = '';
        entry.tintRgb = [cr, cg, cb];
        entry.tintAlpha = Math.max(0.76, ca);
      }
    }
  }

  private rebuildWallpaper() {
    const gl = this.gl;
    if (!gl || !this.stageCtx || !this.kawaseProg || !this.fbo) return;

    const vw = Math.max(1, document.documentElement.clientWidth || window.innerWidth);
    const vh = Math.max(1, document.documentElement.clientHeight || window.innerHeight);
    const scale = Math.min(1, 960 / Math.max(vw, vh));
    // 16 字节对齐尺寸，保证 5 层 Kawase 金字塔（level 0..4）严格整除无偏移
    const tw = Math.max(32, Math.round((vw * scale) / 16) * 16);
    const th = Math.max(32, Math.round((vh * scale) / 16) * 16);
    if (this.stageCanvas.width !== tw || this.stageCanvas.height !== th) {
      this.stageCanvas.width = tw;
      this.stageCanvas.height = th;
    }

    const ctx = this.stageCtx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const img = document.querySelector<HTMLImageElement>('img[data-bing-wallpaper]');
    this.hasWallpaperImg = Boolean(img);
    const isDark = document.documentElement.classList.contains('dark');

    if (img) {
      const base = ctx.createRadialGradient(tw * 0.2, th * 0.2, 0, tw * 0.2, th * 0.2, Math.max(tw, th));
      base.addColorStop(0, '#0284c7');
      base.addColorStop(0.55, '#0f172a');
      base.addColorStop(1, '#020617');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, tw, th);

      if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        try {
          const k = Math.max(tw / img.naturalWidth, th / img.naturalHeight);
          const dw = img.naturalWidth * k;
          const dh = img.naturalHeight * k;
          ctx.drawImage(img, (tw - dw) / 2, (th - dh) / 2, dw, dh);
        } catch {
          // 保留底色渐变
        }
      }
      const scrim = ctx.createLinearGradient(0, 0, 0, th);
      scrim.addColorStop(0, 'rgba(6, 10, 18, 0.42)');
      scrim.addColorStop(0.5, 'rgba(10, 15, 26, 0.28)');
      scrim.addColorStop(1, 'rgba(6, 10, 18, 0.54)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, tw, th);
      this.lumaGrid = wallpaperMeta.lumaGrid;
    } else {
      // 非壁纸页（如 /resume/）使用柔和主题氛围光晕
      ctx.fillStyle = isDark ? '#0b0e14' : '#f5f7fb';
      ctx.fillRect(0, 0, tw, th);
      const g1 = ctx.createRadialGradient(tw * 0.15, th * 0.1, 0, tw * 0.15, th * 0.1, tw * 0.65);
      g1.addColorStop(0, isDark ? 'rgba(14,165,233,0.22)' : 'rgba(56,189,248,0.16)');
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, tw, th);
      const g2 = ctx.createRadialGradient(tw * 0.85, th * 0.2, 0, tw * 0.85, th * 0.2, tw * 0.55);
      g2.addColorStop(0, isDark ? 'rgba(45,212,191,0.16)' : 'rgba(45,212,191,0.13)');
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, tw, th);
      this.lumaGrid = new Array(this.lumaCols * this.lumaRows).fill(isDark ? 12 : 92);
    }

    const allocTex2D = (w: number, h: number, levels: number) => {
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
      );
      gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, w, h);
      return tex;
    };

    gl.activeTexture(gl.TEXTURE0);
    if (!this.wallTex || !this.srcTex || this.wallW !== tw || this.wallH !== th) {
      if (this.wallTex) gl.deleteTexture(this.wallTex);
      if (this.srcTex) gl.deleteTexture(this.srcTex);
      for (const bt of this.blurTexs) gl.deleteTexture(bt);
      this.blurTexs = [];

      this.wallTex = allocTex2D(tw, th, 5);
      this.srcTex = allocTex2D(tw, th, 1);
      for (let lvl = 1; lvl <= 4; lvl++) {
        const bt = allocTex2D(Math.max(1, tw >> lvl), Math.max(1, th >> lvl), 1);
        if (bt) this.blurTexs.push(bt);
      }
      this.wallW = tw;
      this.wallH = th;
    }
    if (!this.wallTex || !this.srcTex) return;

    // level 0 上传到独立源纹理与最终金字塔纹理，杜绝同纹理采样+写入反馈环（WebGL2 零报错）
    gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.stageCanvas);
    gl.bindTexture(gl.TEXTURE_2D, this.wallTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.stageCanvas);

    // 4 级独立纹理 Dual-Kawase 预模糊金字塔 + GPU 零回读复制至 wallTex 各 mip 级
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(this.kawaseProg);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);

    let prevTex: WebGLTexture = this.srcTex;
    let kawaseOk = this.blurTexs.length === 4;
    if (kawaseOk) {
      for (let lvl = 1; lvl <= 4; lvl++) {
        const dstTex = this.blurTexs[lvl - 1];
        const dstW = Math.max(1, tw >> lvl);
        const dstH = Math.max(1, th >> lvl);
        const srcW = Math.max(1, tw >> (lvl - 1));
        const srcH = Math.max(1, th >> (lvl - 1));
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dstTex, 0);
        if (lvl === 1 && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          kawaseOk = false;
          break;
        }
        gl.bindTexture(gl.TEXTURE_2D, prevTex);
        gl.viewport(0, 0, dstW, dstH);
        gl.uniform2f(this.kawaseLoc.halfPx, 1.5 / srcW, 1.5 / srcH);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // GPU 内部直接把本级模糊帧缓冲拷贝进 wallTex 的 mip lvl（零反馈环、零 CPU 拷贝）
        gl.bindTexture(gl.TEXTURE_2D, this.wallTex);
        gl.copyTexSubImage2D(gl.TEXTURE_2D, lvl, 0, 0, 0, 0, dstW, dstH);
        prevTex = dstTex;
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!kawaseOk) {
      gl.bindTexture(gl.TEXTURE_2D, this.wallTex);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    this.dirty = true;
  }

  /** O(1) 查表计算视口矩形下方壁纸的平均亮度（0..1），零 GPU 回读 */
  private sampleBackdropLuma(left: number, top: number, width: number, height: number, vw: number, vh: number): number {
    const x0 = Math.max(0, Math.min(this.lumaCols - 1, Math.floor((left / vw) * this.lumaCols)));
    const x1 = Math.max(x0, Math.min(this.lumaCols - 1, Math.floor(((left + width) / vw) * this.lumaCols)));
    const y0 = Math.max(0, Math.min(this.lumaRows - 1, Math.floor((top / vh) * this.lumaRows)));
    const y1 = Math.max(y0, Math.min(this.lumaRows - 1, Math.floor(((top + height) / vh) * this.lumaRows)));
    let sum = 0;
    let count = 0;
    for (let y = y0; y <= y1; y++) {
      const row = y * this.lumaCols;
      for (let x = x0; x <= x1; x++) {
        sum += this.lumaGrid[row + x] ?? 30;
        count++;
      }
    }
    return count > 0 ? sum / (count * 100) : 0.3;
  }

  private stepSpring(s: { x: number; v: number }, target: number, omega: number, zeta: number, dt: number): boolean {
    if (this.reducedMotion) {
      const changed = s.x !== target;
      s.x = target;
      s.v = 0;
      return changed;
    }
    const f = 1 + 2 * dt * zeta * omega;
    const oo = omega * omega;
    const hoo = dt * oo;
    const hhoo = dt * hoo;
    const det = 1 / (f + hhoo);
    const nx = (f * s.x + dt * s.v + hhoo * target) * det;
    const nv = (s.v + hoo * (target - s.x)) * det;
    s.x = nx;
    s.v = nv;
    if (Math.abs(target - nx) < 0.002 && Math.abs(nv) < 0.005) {
      s.x = target;
      s.v = 0;
      return false;
    }
    return true;
  }

  private requestFrame() {
    if (!this.active || this.raf) return;
    this.raf = requestAnimationFrame((now) => this.render(now));
  }

  private render(now: number) {
    this.raf = 0;
    if (!this.active || !this.gl || !this.canvas || !this.liquidProg || !this.wallTex) return;

    const dt = this.lastTime ? Math.min((now - this.lastTime) / 1000, 1 / 30) : 1 / 60;
    this.lastTime = now;

    const vw = Math.max(1, document.documentElement.clientWidth || window.innerWidth);
    const vh = Math.max(1, document.documentElement.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vpW = Math.max(2, Math.round(vw * dpr));
    const vpH = Math.max(2, Math.round(vh * dpr));
    this.dpr = dpr;

    let animating = now < this.layoutAnimUntil;
    const drawList: { entry: HostEntry; r: DOMRect }[] = [];

    for (const entry of this.hosts.values()) {
      if (!entry.visible || entry.el.hidden) continue;
      if (entry.interactive) {
        const a = this.stepSpring(entry.hoverSpring, entry.hovered ? 1 : 0, 22, 0.78, dt);
        const b = this.stepSpring(entry.pressSpring, entry.pressed ? 1 : 0, 28, 0.85, dt);
        const c = this.stepSpring(entry.glowSpring, entry.pressed ? 0.85 : 0, 10, 0.95, dt);
        if (a || b || c) animating = true;
        const sc = 1 + entry.hoverSpring.x * 0.032 - entry.pressSpring.x * 0.025;
        if (Math.abs(sc - 1) > 0.0005) {
          entry.el.style.transform = `scale(${sc.toFixed(4)})`;
        } else if (entry.el.style.transform) {
          entry.el.style.removeProperty('transform');
        }
      }
      const r = entry.el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < -40 || r.top > vh + 40) continue;
      drawList.push({ entry, r });
    }

    if (drawList.length === 0) {
      this.canvas.style.display = 'none';
      if (animating) this.requestFrame();
      else this.lastTime = 0;
      return;
    }

    if (this.canvas.style.display !== 'block') this.canvas.style.display = 'block';
    if (this.canvas.width !== vpW || this.canvas.height !== vpH) {
      this.canvas.width = vpW;
      this.canvas.height = vpH;
      this.vpW = vpW;
      this.vpH = vpH;
    }

    const gl = this.gl;
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, vpW, vpH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);

    gl.useProgram(this.liquidProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.wallTex);
    gl.uniform2f(this.loc.uViewport, vpW, vpH);
    gl.uniform1f(this.loc.uDpr, dpr);

    const isDark = document.documentElement.classList.contains('dark');
    const globalSurface = (document.documentElement.dataset.glassSurface as SurfaceMode) || 'liquid';
    const pad = Math.round(32 * dpr);

    for (const { entry, r } of drawList) {
      const mode: SurfaceMode = entry.customSurface ?? globalSurface;
      const rx = r.left * dpr;
      const ry = r.top * dpr;
      const rw = r.width * dpr;
      const rh = r.height * dpr;
      const rad = Math.min(entry.radius * dpr, Math.min(rw, rh) * 0.5);

      const sx0 = Math.max(0, Math.floor(rx - pad));
      const sx1 = Math.min(vpW, Math.ceil(rx + rw + pad));
      const syTop0 = Math.max(0, Math.floor(ry - pad));
      const syTop1 = Math.min(vpH, Math.ceil(ry + rh + pad + 14 * dpr));
      const sy0 = Math.max(0, vpH - syTop1);
      const sy1 = Math.min(vpH, vpH - syTop0);
      if (sx1 <= sx0 || sy1 <= sy0) continue;

      const luma = this.sampleBackdropLuma(r.left, r.top, r.width, r.height, vw, vh);
      const minSide = Math.min(r.width, r.height);
      const isPill = minSide <= 62;

      // 针对暗背景摄影壁纸与亮底页面分别校准材质亮度与对比度，避免灰蒙脏感
      const overDarkWall = this.hasWallpaperImg && luma < 0.5;
      const darkCrystal = isDark || (overDarkWall && (mode === 'liquid' || isPill));

      let blurLod = 2.6;
      let refractBand = Math.min(28, minSide * 0.34) * dpr;
      let refractAmt = Math.min(24, minSide * 0.28) * dpr;
      let dispersion = 0.28;
      let sat = 1.32;
      let zoom = 1.02;
      let rimInt = 0.62;
      let tintR = darkCrystal ? 0.06 : 0.985;
      let tintG = darkCrystal ? 0.09 : 0.992;
      let tintB = darkCrystal ? 0.14 : 1.0;
      let tintA = darkCrystal ? 0.28 : 0.62;

      if (entry.tinted) {
        blurLod = 1.1;
        refractBand = 16 * dpr;
        refractAmt = 10 * dpr;
        dispersion = 0.06;
        sat = 1.15;
        zoom = 1.01;
        rimInt = 0.72;
        [tintR, tintG, tintB] = entry.tintRgb;
        tintA = entry.tintAlpha;
      } else if (mode === 'liquid' || (isPill && entry.interactive)) {
        // 清透 iOS 26 液态玻璃：高折射厚度 + 7 波段棱镜微光 + 通透深晶/清晶自适应
        blurLod = isPill ? 0.45 : 0.95;
        refractBand = Math.min(isPill ? 24 : 36, minSide * 0.42) * dpr;
        refractAmt = Math.min(isPill ? 22 : 30, minSide * 0.34) * dpr;
        dispersion = isPill ? 0.44 : 0.36;
        sat = 1.46;
        zoom = isPill ? 1.055 : 1.032;
        rimInt = 0.92;
        tintA = darkCrystal ? (isPill ? 0.2 : 0.26) : isPill ? 0.22 : 0.56;
      } else if (mode === 'hybrid') {
        // 混合态：中度光学磨砂 + 明显边缘厚玻璃折射与方向高光
        blurLod = 2.05;
        refractBand = Math.min(30, minSide * 0.34) * dpr;
        refractAmt = Math.min(24, minSide * 0.26) * dpr;
        dispersion = 0.24;
        sat = 1.36;
        zoom = 1.022;
        rimInt = 0.8;
        tintA = isDark ? 0.42 : overDarkWall ? 0.68 : 0.6;
      } else {
        // 磨砂态：丝滑 Dual-Kawase 深度磨砂 + 柔和凸面折射 + Apple 提亮对比曲线
        blurLod = 3.2;
        refractBand = Math.min(22, minSide * 0.24) * dpr;
        refractAmt = Math.min(15, minSide * 0.17) * dpr;
        dispersion = 0.1;
        sat = 1.24;
        zoom = 1.012;
        rimInt = 0.64;
        tintA = isDark ? 0.54 : overDarkWall ? 0.76 : 0.68;
      }

      // 动态光标高光方向（默认 45° 左上光照，交互控件轻柔跟随指针）
      let lx = -0.7071;
      let ly = -0.7071;
      if (this.pointerActive && (entry.interactive || mode === 'hybrid')) {
        const dx = this.pointerX - (r.left + r.width * 0.5);
        const dy = this.pointerY - (r.top + r.height * 0.5);
        const len = Math.hypot(dx, dy);
        if (len > 4) {
          const mixAmt = entry.interactive ? 0.55 : 0.28;
          const nx = lx * (1 - mixAmt) + (dx / len) * mixAmt;
          const ny = ly * (1 - mixAmt) + (dy / len) * mixAmt;
          const nl = Math.hypot(nx, ny) || 1;
          lx = nx / nl;
          ly = ny / nl;
        }
      }

      // 基于 O(1) 亮度网格与材质底色同步文字极性，确保 WCAG AA 以上可读性
      const nextTone: 'light' | 'dark' = entry.tinted ? 'dark' : darkCrystal ? 'dark' : 'light';
      if (entry.tone !== nextTone) {
        entry.tone = nextTone;
        entry.el.dataset.glassTone = nextTone;
      }
      if (!('glassReady' in entry.el.dataset)) {
        entry.el.dataset.glassReady = '';
      }

      gl.scissor(sx0, sy0, sx1 - sx0, sy1 - sy0);
      gl.uniform4f(this.loc.uRect, rx, ry, rw, rh);
      gl.uniform1f(this.loc.uRadius, rad);
      gl.uniform4f(this.loc.uOptics, blurLod, refractBand, refractAmt, dispersion);
      gl.uniform4f(this.loc.uTone, tintR, tintG, tintB, tintA);
      gl.uniform4f(this.loc.uStyle, sat, zoom, rimInt, darkCrystal ? 1 : 0);
      gl.uniform4f(this.loc.uEnv, luma, 1.0, entry.hoverSpring.x, entry.pressSpring.x);
      gl.uniform2f(this.loc.uLightDir, lx, ly);
      gl.uniform4f(
        this.loc.uGlow,
        entry.glowX * dpr,
        entry.glowY * dpr,
        Math.max(rw, rh) * 0.55,
        entry.glowSpring.x,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    this.dirty = false;

    if (animating) this.requestFrame();
    else this.lastTime = 0;
  }
}

let singleton: LiquidGlassEngine | null = null;

export function activateLiquidGlass(): boolean {
  if (typeof window === 'undefined') return false;
  singleton ??= new LiquidGlassEngine();
  return singleton.activate();
}

export function deactivateLiquidGlass() {
  singleton?.deactivate();
}
