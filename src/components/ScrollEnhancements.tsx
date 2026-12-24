import { useEffect, useState } from 'react';
import { GlassButton } from './liquid-glass/glass-button';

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

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      {/* 顶部阅读进度条 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-0.5 bg-transparent print:hidden"
      >
        <div
          className="h-full bg-accent transition-[width] duration-75 ease-out"
          style={{ width: `${progress}%`, opacity: progress > 2 ? 1 : 0 }}
        />
      </div>

      {/* 回到顶部液态玻璃圆形按钮（避开底部悬浮 GlassTabBar） */}
      {showTop && (
        <div className="fixed right-5 bottom-24 z-30 print:hidden">
          <GlassButton
            size="md"
            surface="liquid"
            aria-label={backToTopLabel}
            title={backToTopLabel}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-10 !px-0"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m18 15-6-6-6 6" />
            </svg>
          </GlassButton>
        </div>
      )}
    </>
  );
}
