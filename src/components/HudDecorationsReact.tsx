import { useEffect, useRef } from 'react';

const HEX = [...'Kenken']
  .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
  .join('')
  .toUpperCase();

export default function HudDecorationsReact() {
  const clockRef = useRef<HTMLSpanElement>(null);
  const xyRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const isTerminal = () => {
      const th = document.documentElement.dataset.theme;
      return th === 'code-light' || th === 'code-dark';
    };

    const start = Date.now();
    const timer = window.setInterval(() => {
      if (!isTerminal() || !clockRef.current) return;
      const s = Math.floor((Date.now() - start) / 1000);
      clockRef.current.textContent = `T+ ${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
    }, 1000);

    const onMove = (e: MouseEvent) => {
      if (!isTerminal() || !xyRef.current) return;
      xyRef.current.textContent = `X: ${String(e.clientX).padStart(4, '0')} · Y: ${String(e.clientY).padStart(4, '0')}`;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-glass-skip=""
      className="terminal-only pointer-events-none fixed inset-0 z-[5] hidden font-mono text-[11px] text-accent/80 md:block print:hidden"
    >
      <span className="absolute top-16 left-3">SYSTEM: ONLINE</span>
      <span ref={clockRef} className="absolute top-16 right-3">
        T+ 00:00:00
      </span>
      <span ref={xyRef} className="absolute bottom-3 left-3">
        X: 0000 · Y: 0000
      </span>
      <span className="absolute right-3 bottom-3">DATA: 0x{HEX}</span>
    </div>
  );
}
