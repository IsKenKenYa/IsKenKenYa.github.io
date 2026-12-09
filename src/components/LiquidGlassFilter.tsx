import { useEffect, useState } from 'react';

/**
 * 在离屏 Canvas 上按 2D 圆角矩形 SDF + 球面圆弧曲线（1 - sqrt(1 - x^2)）
 * 生成真实的液态玻璃四周与四角折射位移贴图，仅在“液态玻璃”主题下生成一次（< 1ms）。
 */
function buildBevelDisplacementMap(width: number, height: number, radius: number, bevel: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const hx = width * 0.5;
  const hy = height * 0.5;
  const gradRadius = Math.min(radius * 1.4, Math.min(hx, hy));

  const sdRoundedRect = (x: number, y: number, r: number) => {
    const qx = Math.abs(x) - (hx - r);
    const qy = Math.abs(y) - (hy - r);
    const ox = Math.max(qx, 0);
    const oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
  };

  for (let py = 0; py < height; py++) {
    const cy = py + 0.5 - hy;
    for (let px = 0; px < width; px++) {
      const cx = px + 0.5 - hx;
      const idx = (py * width + px) * 4;
      const sd = sdRoundedRect(cx, cy, radius);

      // 中心平坦区域保持纯中性 (128, 128)，确保文字绝对清晰不发糊
      if (-sd >= bevel || sd > 0) {
        data[idx] = 128;
        data[idx + 1] = 128;
        data[idx + 2] = 128;
        data[idx + 3] = 255;
        continue;
      }

      // 球面圆弧倒角折射曲线：内缘平缓过渡，外缘陡峭弯曲
      const t = Math.max(0, Math.min(1, 1 - -sd / bevel));
      const mag = 1 - Math.sqrt(Math.max(0, 1 - t * t));

      // 2D 圆角矩形外法线梯度（四边与四角平滑过渡）
      const qx = Math.abs(cx) - (hx - gradRadius);
      const qy = Math.abs(cy) - (hy - gradRadius);
      let gx = 0;
      let gy = 0;
      if (qx >= 0 || qy >= 0) {
        const mx = Math.max(qx, 0);
        const my = Math.max(qy, 0);
        const len = Math.hypot(mx, my) || 1;
        gx = Math.sign(cx) * (mx / len);
        gy = Math.sign(cy) * (my / len);
      } else if (qx >= qy) {
        gx = Math.sign(cx);
      } else {
        gy = Math.sign(cy);
      }

      data[idx] = Math.round(128 + gx * mag * 127);
      data[idx + 1] = Math.round(128 + gy * mag * 127);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export default function LiquidGlassFilter() {
  const [mapUrl, setMapUrl] = useState('');

  useEffect(() => {
    const sync = () => {
      if (document.documentElement.dataset.theme === 'glass' && !mapUrl) {
        // 贴合宽顶栏真实长宽比（512×52，圆角 24px，光滑球面倒角 18px），避免左右圆角被拉伸变形
        setMapUrl(buildBevelDisplacementMap(512, 52, 24, 18));
      }
    };
    sync();
    window.addEventListener('resume-theme-change', sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      window.removeEventListener('resume-theme-change', sync);
      observer.disconnect();
    };
  }, [mapUrl]);

  if (!mapUrl) return null;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden print:hidden"
    >
      <defs>
        <filter
          id="liquid-glass-refract"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={mapUrl}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="bezelMap"
          />
          {/* R / G / B 三通道真实光学色散：先轻模糊再按球面曲率弯折，让边缘折射清晰可见不糊成一团 */}
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="softBg" />
          <feDisplacementMap
            in="softBg"
            in2="bezelMap"
            scale="24"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispR"
          />
          <feColorMatrix
            in="dispR"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redOnly"
          />
          <feDisplacementMap
            in="softBg"
            in2="bezelMap"
            scale="21"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispG"
          />
          <feColorMatrix
            in="dispG"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenOnly"
          />
          <feDisplacementMap
            in="softBg"
            in2="bezelMap"
            scale="18"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispB"
          />
          <feColorMatrix
            in="dispB"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueOnly"
          />
          <feBlend in="redOnly" in2="greenOnly" mode="screen" result="rg" />
          <feBlend in="rg" in2="blueOnly" mode="screen" />
        </filter>
      </defs>
    </svg>
  );
}
