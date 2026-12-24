import { useEffect, useRef, useState } from 'react';
import { GlassButton } from './liquid-glass/glass-button';

interface Props {
  backToTopLabel: string;
}

/**
 * 零滚动重渲染的顶部阅读进度条与回到顶部液态玻璃圆钮：
 * - 进度条通过 ref 直接写 GPU transform: scaleX()，滚动期间零 React 重渲染、零布局回流；
 * - 附加 data-glass-skip，不触发液态玻璃 dom-snapshot 固定层扫描。
 */
export default function ScrollEnhancements({ backToTopLabel }: Props) {
  const barRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let ticking = false;
    let lastShow = false;

    const update = () => {
      ticking = false;
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      const bar = barRef.current;
      if (bar) {
        bar.style.transform = `scaleX(${ratio})`;
        bar.style.opacity = ratio > 0.02 ? '1' : '0';
      }
      const nextShow = scrollTop > 420;
      if (nextShow !== lastShow) {
        lastShow = nextShow;
        setShowTop(nextShow);
      }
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
      <div
        aria-hidden="true"
        data-glass-skip=""
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-0.5 bg-transparent print:hidden"
      >
        <div
          ref={barRef}
          className="h-full origin-left bg-accent opacity-0 will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {showTop && (
        <div data-glass-skip="" className="fixed right-5 bottom-24 z-30 print:hidden">
          <GlassButton
            size="md"
            material="tinted"
            aria-label={backToTopLabel}
            title={backToTopLabel}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-10 bg-neutral-900/85 !px-0 text-white dark:bg-white/90 dark:text-neutral-900"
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
