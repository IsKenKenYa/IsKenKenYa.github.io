import { useEffect, useState } from 'react';

interface Props {
  backToTopLabel: string;
}

export default function ScrollEnhancements({ backToTopLabel }: Props) {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      ticking = false;
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      setProgress(Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)));
      setShowTop(scrollTop > 420);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    // 液态玻璃主题下为卡片与顶栏注入指针镜面高光坐标
    const onPointerMove = (e: PointerEvent) => {
      if (document.documentElement.dataset.theme !== 'glass') return;
      document.documentElement.style.setProperty('--ptr-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--ptr-y', `${e.clientY}px`);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <>
      {/* 顶部极细阅读进度条 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-0.5 bg-transparent print:hidden"
      >
        <div
          className="h-full bg-accent transition-[width] duration-75 ease-out"
          style={{ width: `${progress}%`, opacity: progress > 2 ? 1 : 0 }}
        />
      </div>

      {/* 平滑回到顶部毛玻璃圆钮 */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={backToTopLabel}
          title={backToTopLabel}
          className="glass-bar fixed right-5 bottom-6 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full text-fg transition hover:text-accent active:scale-95 print:hidden"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>
      )}
    </>
  );
}
