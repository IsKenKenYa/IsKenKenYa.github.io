import { useEffect, useRef, useState } from 'react';

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

/**
 * WebGL2 物理折射液态玻璃片元着色器：
 * - 基于有符号距离场（SDF）圆角透镜计算法线与斯涅耳（Snell）折射偏移
 * - 边缘 R / G / B 三通道色散（Chromatic Aberration）与菲涅耳（Fresnel）镜面高光
 * - 随鼠标弹簧阻尼实时响应，自动适配亮色 / 暗色系统主题
 */
const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_time;
uniform float u_dark;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec3 sampleBackdrop(vec2 uv, float t, float isDark) {
  vec2 p = uv - 0.5;
  float w1 = sin(p.x * 3.2 + t * 0.35) * cos(p.y * 2.8 - t * 0.25);
  float w2 = sin((p.x + p.y) * 4.0 - t * 0.3);
  float blend = clamp(0.5 + 0.28 * w1 + 0.18 * w2, 0.0, 1.0);

  vec3 lightA = vec3(0.89, 0.94, 0.99);
  vec3 lightB = vec3(0.78, 0.93, 0.97);
  vec3 lightC = vec3(0.85, 0.96, 0.92);
  vec3 colLight = mix(mix(lightA, lightB, blend), lightC, smoothstep(0.1, 0.9, uv.x));

  vec3 darkA = vec3(0.05, 0.07, 0.11);
  vec3 darkB = vec3(0.06, 0.14, 0.20);
  vec3 darkC = vec3(0.05, 0.15, 0.15);
  vec3 colDark = mix(mix(darkA, darkB, blend), darkC, smoothstep(0.1, 0.9, uv.x));

  return mix(colLight, colDark, isDark);
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 uv = v_uv;
  vec2 p = (uv - u_mouse) * vec2(aspect, 1.0);

  // 随指针跟随的隐形液态透镜（圆角胶囊 SDF）
  float d = sdRoundBox(p, vec2(0.18, 0.11), 0.09);
  float lensMask = smoothstep(0.035, -0.025, d);

  // 边缘曲率梯度与折射方向
  vec2 eps = vec2(0.004, 0.0);
  vec2 grad = normalize(vec2(
    sdRoundBox(p + eps.xy, vec2(0.18, 0.11), 0.09) - sdRoundBox(p - eps.xy, vec2(0.18, 0.11), 0.09),
    sdRoundBox(p + eps.yx, vec2(0.18, 0.11), 0.09) - sdRoundBox(p - eps.yx, vec2(0.18, 0.11), 0.09)
  ) + 1e-5);

  // 边缘折射强度（中心平缓、边缘弯曲最强）
  float rim = smoothstep(-0.07, 0.0, d) * lensMask;
  float refractAmt = rim * 0.042;

  // R / G / B 三通道轻微色散偏移
  vec2 uvR = uv - grad * refractAmt * 1.18;
  vec2 uvG = uv - grad * refractAmt * 1.00;
  vec2 uvB = uv - grad * refractAmt * 0.82;

  vec3 baseCol = sampleBackdrop(uv, u_time, u_dark);
  vec3 lensCol = vec3(
    sampleBackdrop(uvR, u_time, u_dark).r,
    sampleBackdrop(uvG, u_time, u_dark).g,
    sampleBackdrop(uvB, u_time, u_dark).b
  );

  // 菲涅耳镜面高光与柔和边缘反光
  float fresnel = pow(rim, 2.2);
  float topLight = clamp(-grad.y * 0.6 + 0.4, 0.0, 1.0);
  vec3 specular = vec3(1.0) * fresnel * (0.35 + 0.45 * topLight) * mix(0.95, 0.45, u_dark);

  vec3 col = mix(baseCol, lensCol + specular, lensMask * 0.85);
  fragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function LiquidGlassCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const sync = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setEnabled(!reduced && document.documentElement.dataset.theme === 'glass');
    };
    sync();
    window.addEventListener('resume-theme-change', sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      window.removeEventListener('resume-theme-change', sync);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const resLoc = gl.getUniformLocation(program, 'u_res');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const darkLoc = gl.getUniformLocation(program, 'u_dark');

    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const target = { x: 0.5, y: 0.5 };
    const current = { x: 0.5, y: 0.5 };
    let rafId = 0;
    const start = performance.now();

    const resize = () => {
      // 0.75 倍 DPR 渲染保证视网膜屏清晰同时保持极低 GPU 占用
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75;
      canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onPointerMove = (e: PointerEvent) => {
      target.x = e.clientX / Math.max(window.innerWidth, 1);
      target.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    const render = (now: number) => {
      if (document.visibilityState === 'visible') {
        // 弹簧阻尼平滑跟随指针
        current.x += (target.x - current.x) * 0.08;
        current.y += (target.y - current.y) * 0.08;
        const isDark = document.documentElement.classList.contains('dark') ? 1.0 : 0.0;
        gl.uniform2f(resLoc, canvas.width, canvas.height);
        gl.uniform2f(mouseLoc, current.x, current.y);
        gl.uniform1f(timeLoc, (now - start) * 0.001);
        gl.uniform1f(darkLoc, isDark);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      rafId = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 h-full w-full print:hidden"
    />
  );
}
