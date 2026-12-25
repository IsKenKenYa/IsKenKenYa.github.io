import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '../i18n/ui';
import { notify } from '../lib/notify';
import { Link } from '../lib/router';
import { RangeSlider } from './liquid-glass/controls/RangeSlider';
import { Switch } from './liquid-glass/controls/Switch';
import { GlassButton } from './liquid-glass/glass-button';
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from './liquid-glass/glass-button-group';
import { GlassCard } from './liquid-glass/glass-card';
import { GlassCounter } from './liquid-glass/glass-counter';
import { GlassSelect } from './liquid-glass/glass-select';
import { GlassSurfaceProvider } from './liquid-glass/glass-surface';
import { GlassTabs } from './liquid-glass/glass-tabs';

export interface TvChannel {
  num: string;
  slug: string;
  title: string;
  tagline: string;
  status: string;
  tech: string[];
  detailUrl: string;
  liveUrl?: string;
  repoUrl?: string;
  videoUrl?: string;
  posterUrl?: string;
  accent: string;
}

interface Props {
  lang: Lang;
  channels: TvChannel[];
  homeUrl: string;
  playUrl: string;
  resumeUrl: string;
}

type FilterMode = 'crt' | 'vhs' | 'clean';

/**
 * 绘制各作品专属复古显像管（CRT）节目画面：
 * 支持主电视高分辨率（640×400）与四周副电视墙缩略画面（240×160）。
 */
function drawChannelFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  channel: TvChannel,
  compact: boolean,
) {
  if (channel.slug === 'signal-test') {
    const bars = ['#e5e5e5', '#facc15', '#22d3ee', '#4ade80', '#e879f9', '#f43f5e', '#3b82f6'];
    const bw = W / bars.length;
    bars.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i * bw, 0, bw + 1, H * 0.72);
    });
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
    ctx.fillStyle = '#4ade80';
    ctx.font = `bold ${compact ? 11 : 19}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(compact ? 'CH-00 TEST' : 'KENKEN BROADCAST · 1080P60', W / 2, H * 0.88);
    return;
  }

  const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, W * 0.05, W * 0.5, H * 0.5, W * 0.7);
  bg.addColorStop(0, `${channel.accent}40`);
  bg.addColorStop(1, '#060911');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 动态透视演播室网格
  const step = compact ? 22 : 34;
  ctx.strokeStyle = `${channel.accent}24`;
  ctx.lineWidth = 1;
  for (let x = ((t * 22) % step) - step; x < W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  if (channel.slug === 'woowuagent') {
    // 无限画布 + Agent 节点连线动态演示
    const s = compact ? 0.38 : 1;
    const boxes = [
      { x: 64 * s, y: 120 * s, w: 144 * s, h: 76 * s, lbl: 'ReAct Agent' },
      { x: 256 * s, y: (86 + Math.sin(t * 2.1) * 10) * s, w: 158 * s, h: 86 * s, lbl: 'Excalidraw' },
      { x: 438 * s, y: (212 + Math.cos(t * 1.9) * 8) * s, w: 144 * s, h: 74 * s, lbl: 'BullMQ + PG' },
    ];
    ctx.strokeStyle = channel.accent;
    ctx.lineWidth = compact ? 1.5 : 2.4;
    ctx.beginPath();
    ctx.moveTo(boxes[0].x + boxes[0].w, boxes[0].y + boxes[0].h / 2);
    ctx.lineTo(boxes[1].x, boxes[1].y + boxes[1].h / 2);
    ctx.lineTo(boxes[2].x, boxes[2].y + boxes[2].h / 2);
    ctx.stroke();
    boxes.forEach((b) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = `${channel.accent}dd`;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, compact ? 5 : 12);
      ctx.fill();
      ctx.stroke();
      if (!compact) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(b.lbl, b.x + b.w / 2, b.y + b.h / 2 + 4);
      }
    });
  } else if (channel.slug === 'kenfutremote') {
    // 144FPS GPU 零拷贝帧时间示波器
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = compact ? 1.8 : 2.6;
    ctx.beginPath();
    for (let x = W * 0.08; x < W * 0.92; x += compact ? 4 : 6) {
      const y =
        H * 0.62 +
        Math.sin(x * 0.05 + t * 9) * (H * 0.07) +
        Math.cos(x * 0.11 - t * 5) * (H * 0.03);
      if (x === W * 0.08) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.font = `bold ${compact ? 14 : 30}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(compact ? '144 FPS' : '144.0 FPS · 6.9 ms', W * 0.08, H * 0.34);
    if (!compact) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '13px ui-monospace, Menlo, monospace';
      ctx.fillText('GPU ZERO-COPY · QUIC + TLS 1.3 · E2EE', W * 0.08, H * 0.43);
    }
  } else if (channel.slug === '3d-storyboard') {
    // 旋转线框 3D 立方体分镜摄影机视角
    const cx = W * 0.5;
    const cy = H * 0.46;
    const size = Math.min(W, H) * 0.24;
    const verts = [
      [-1, -1, -1],
      [1, -1, -1],
      [1, 1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
      [1, -1, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ].map(([vx, vy, vz]) => {
      const rx = vx * Math.cos(t) - vz * Math.sin(t);
      const rz = vx * Math.sin(t) + vz * Math.cos(t);
      const ry = vy * Math.cos(t * 0.7) - rz * Math.sin(t * 0.7);
      const rz2 = vy * Math.sin(t * 0.7) + rz * Math.cos(t * 0.7);
      const scale = 3.2 / (3.8 - rz2);
      return [cx + rx * size * scale, cy + ry * size * scale];
    });
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    ctx.strokeStyle = channel.accent;
    ctx.lineWidth = compact ? 1.5 : 2.2;
    for (const [a, b] of edges) {
      ctx.beginPath();
      ctx.moveTo(verts[a][0], verts[a][1]);
      ctx.lineTo(verts[b][0], verts[b][1]);
      ctx.stroke();
    }
  } else {
    // 频谱条 + 项目标题演播卡
    const count = compact ? 5 : 7;
    const gap = W * 0.03;
    const totalW = W * 0.76;
    const bw = (totalW - gap * (count - 1)) / count;
    const startX = W * 0.12;
    for (let i = 0; i < count; i++) {
      const bh = H * (0.1 + Math.abs(Math.sin(t * 2.4 + i * 0.85)) * 0.24);
      ctx.fillStyle = `${channel.accent}99`;
      ctx.fillRect(startX + i * (bw + gap), H * 0.76 - bh, bw, bh);
    }
    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${compact ? 13 : 26}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(channel.title, W * 0.1, H * 0.34);
    if (!compact) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px sans-serif';
      ctx.fillText(channel.tagline.slice(0, 40), W * 0.1, H * 0.43);
    }
  }

  // 底部时间戳栏
  const barH = compact ? 22 : 36;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fillRect(0, H - barH, W, barH);
  ctx.fillStyle = '#4ade80';
  ctx.font = `${compact ? 9 : 12}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(`● ${channel.num} ${channel.title.slice(0, compact ? 11 : 22)}`, compact ? 8 : 18, H - (compact ? 7 : 13));
  if (!compact) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(channel.tech.slice(0, 3).join(' · '), W - 18, H - 13);
  }
}

function TvSignalCanvas({
  channel,
  tuning,
  powered,
  compact = false,
}: {
  channel: TvChannel;
  tuning: boolean;
  powered: boolean;
  compact?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = compact ? 240 : 640;
    const H = compact ? 160 : 400;
    let rafId = 0;
    let visible = false;

    const draw = (now: number) => {
      rafId = 0;
      const t = now * 0.001;
      if (!powered) {
        ctx.fillStyle = '#040507';
        ctx.fillRect(0, 0, W, H);
        return;
      }

      if (tuning) {
        const img = ctx.createImageData(W, H);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const v = Math.random() > 0.5 ? 215 : 22;
          d[i] = v;
          d[i + 1] = v;
          d[i + 2] = v;
          d[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
        if (visible && canvas.offsetWidth > 0) rafId = requestAnimationFrame(draw);
        return;
      }

      drawChannelFrame(ctx, W, H, t, channel, compact);
      if (visible && canvas.offsetWidth > 0) rafId = requestAnimationFrame(draw);
    };

    // 仅在屏幕实际可见（未隐藏且位于视口内）时运行逐帧动画
    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting) && canvas.offsetWidth > 0;
        if (visible && !rafId) {
          rafId = requestAnimationFrame(draw);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '80px' },
    );
    observer.observe(canvas);
    draw(performance.now());

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [channel, compact, powered, tuning]);

  return (
    <canvas
      ref={canvasRef}
      width={compact ? 240 : 640}
      height={compact ? 160 : 400}
      className="h-full w-full object-cover"
    />
  );
}

/** 墙面周围可点击的复古堆叠 CRT 电视机壳 */
function StackedMiniTv({
  channel,
  slotChannel,
  active,
  powered,
  tuning,
  filter,
  scanlineOpacity,
  glowLevel,
  tiltDeg,
  onSelect,
}: {
  channel: TvChannel;
  slotChannel: TvChannel;
  active: boolean;
  powered: boolean;
  tuning: boolean;
  filter: FilterMode;
  scanlineOpacity: number;
  glowLevel: number;
  tiltDeg: number;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        transform: `rotate(${tiltDeg}deg)`,
        boxShadow:
          powered
            ? `0 0 ${Math.round(glowLevel * 0.55)}px ${channel.accent}${active ? '55' : '22'}, inset 0 2px 1px rgba(255,255,255,0.16)`
            : 'inset 0 2px 1px rgba(255,255,255,0.1)',
      }}
      className={`group relative w-full cursor-pointer rounded-[1.45rem] border-2 bg-gradient-to-b from-[#292d38] to-[#12151c] p-2.5 text-left transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] ${
        active ? 'border-sky-400/80 ring-2 ring-sky-400/40' : 'border-white/15 hover:border-white/35'
      }`}
    >
      {/* 迷你显像管内屏 */}
      <div className="relative aspect-[3/2] overflow-hidden rounded-[0.95rem] border-[3px] border-[#090b10] bg-black">
        <div
          className="h-full w-full transition-all duration-300"
          style={{
            transform: powered ? 'scale(1, 1)' : 'scale(1, 0.01)',
            opacity: powered ? 1 : 0,
            filter:
              filter === 'vhs'
                ? 'contrast(1.18) saturate(1.35)'
                : filter === 'crt'
                  ? 'contrast(1.08) saturate(1.12)'
                  : 'none',
          }}
        >
          <TvSignalCanvas channel={channel} tuning={tuning} powered={powered} compact />
        </div>

        {/* 扫描线 */}
        {powered && filter !== 'clean' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              opacity: scanlineOpacity / 100,
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 1px, transparent 1px, transparent 3px)',
            }}
          />
        )}

        {/* 玻璃管曲率高光 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 26% 18%, rgba(255,255,255,0.16) 0%, transparent 48%), radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.58) 100%)',
          }}
        />
      </div>

      {/* 迷你电视底部指示灯与格栅 */}
      <div className="mt-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              powered
                ? active
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                  : 'bg-amber-400/75'
                : 'bg-rose-500/70'
            }`}
          />
          <span className="font-mono text-[10px] font-semibold text-white/75">{slotChannel.num}</span>
        </div>
        <span className="truncate font-mono text-[9px] text-white/45 group-hover:text-white/80">
          {slotChannel.title.split(' ')[0]}
        </span>
      </div>
    </button>
  );
}

export default function TvWorld({ lang, channels, homeUrl, playUrl, resumeUrl }: Props) {
  const [idx, setIdx] = useState(0);
  const [powered, setPowered] = useState(true);
  const [wallSync, setWallSync] = useState(false);
  const [tuning, setTuning] = useState(false);
  const [irFlash, setIrFlash] = useState(false);
  const [filter, setFilter] = useState<FilterMode>('crt');
  const [scanlineOpacity, setScanlineOpacity] = useState(55);
  const [glowLevel, setGlowLevel] = useState(64);
  const [osdVisible, setOsdVisible] = useState(true);

  const tuneTimerRef = useRef<number | null>(null);
  const osdTimerRef = useRef<number | null>(null);
  const irTimerRef = useRef<number | null>(null);

  const pulseIr = useCallback(() => {
    setIrFlash(true);
    if (irTimerRef.current) window.clearTimeout(irTimerRef.current);
    irTimerRef.current = window.setTimeout(() => setIrFlash(false), 180);
  }, []);

  const switchChannel = useCallback(
    (nextIdx: number) => {
      pulseIr();
      if (!powered) setPowered(true);
      const safeIdx = (nextIdx + channels.length) % channels.length;
      setIdx(safeIdx);
      setTuning(true);
      setOsdVisible(true);

      if (tuneTimerRef.current) window.clearTimeout(tuneTimerRef.current);
      if (osdTimerRef.current) window.clearTimeout(osdTimerRef.current);

      tuneTimerRef.current = window.setTimeout(() => setTuning(false), 260);
      osdTimerRef.current = window.setTimeout(() => setOsdVisible(false), 2600);
    },
    [channels.length, powered, pulseIr],
  );

  const togglePower = useCallback(
    (next: boolean) => {
      pulseIr();
      setPowered(next);
      notify.info(
        next
          ? lang === 'zh'
            ? 'CRT 电视墙已通电预热'
            : 'CRT TV Wall Powered On'
          : lang === 'zh'
            ? '电视墙进入待机'
            : 'TV Wall Standby',
      );
    },
    [lang, pulseIr],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'input, textarea, select, [contenteditable="true"], dialog, [role="slider"], [role="radiogroup"], [role="tablist"]',
        )
      ) {
        return;
      }
      if (document.querySelector('dialog[open]')) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        switchChannel(idx + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        switchChannel(idx - 1);
      } else if (e.key.toLowerCase() === 'p') {
        togglePower(!powered);
      } else if (e.key.toLowerCase() === 's') {
        pulseIr();
        setWallSync((v) => !v);
      } else if (e.key.toLowerCase() === 'f') {
        pulseIr();
        setFilter((cur) => (cur === 'crt' ? 'vhs' : cur === 'vhs' ? 'clean' : 'crt'));
      } else if (/^[0-9]$/.test(e.key)) {
        const n = Number(e.key);
        const found = channels.findIndex((c) => Number(c.num.replace(/\D/g, '')) === n);
        if (found >= 0) switchChannel(found);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [channels, idx, powered, pulseIr, switchChannel, togglePower]);

  const current = channels[idx];
  const currentNumInt = Number(current.num.replace(/\D/g, '')) || 0;

  // 周围堆叠电视机分配：左侧 3 台 + 底部架子 4 台，形成“满屏全是电视机”的演播室空间
  const leftStackIndices = [0, 1, 2].map((i) => i % channels.length);
  const bottomShelfIndices = [3, 4, 5, 6].map((i) => i % channels.length);

  return (
    <GlassSurfaceProvider surface="liquid">
      <div
        data-dark-stage=""
        className="dark relative min-h-dvh overflow-x-hidden bg-[#04060b] px-4 pt-16 pb-32 text-white sm:px-6"
        style={{
          backgroundImage: powered
            ? `radial-gradient(ellipse 70% 55% at 46% 38%, ${current.accent}${Math.round(glowLevel * 0.42)
                .toString(16)
                .padStart(2, '0')}, transparent 68%), radial-gradient(circle at 80% 80%, rgba(56, 189, 248, 0.14), transparent 55%)`
            : 'none',
        }}
      >
        <div className="relative z-10 mx-auto max-w-7xl space-y-4">
          {/* 顶部演播室标题栏（真实 GlassCard + GlassButtonGroup） */}
          <GlassCard surface="frosted" className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-4 py-2.5">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-emerald-300 uppercase">
                CRT TELEVISION ROOM · {channels.length} CHANNELS
              </p>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">
                {lang === 'zh'
                  ? '满屏复古电视机世界 · 手持液态玻璃遥控器换台'
                  : 'CRT Television World · Surf Channels with Liquid Glass Remote'}
              </h1>
            </div>

            <GlassButtonGroup size="sm" aria-label={lang === 'zh' ? '快捷跳转' : 'Quick Links'}>
              <GlassButtonGroupItem asChild>
                <Link href={playUrl}>{lang === 'zh' ? '跑酷游戏' : 'Play World'}</Link>
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem asChild>
                <Link href={resumeUrl}>{lang === 'zh' ? '标准简历' : 'Resume'}</Link>
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem asChild>
                <Link href={homeUrl}>{lang === 'zh' ? '回主页' : 'Home'}</Link>
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          </GlassCard>

          {/* 主演播室布局：左侧堆叠副电视 + 中央大型索尼显像管主电视 + 右侧手持液态玻璃遥控器 */}
          <div className="grid items-start gap-5 xl:grid-cols-12">
            {/* 左侧堆叠电视塔（桌面显示，每台实时发光且可点击换台） */}
            <div className="hidden flex-col gap-4 xl:col-span-3 xl:flex">
              {leftStackIndices.map((chIdx, stackPos) => {
                const slotCh = channels[chIdx];
                const displayCh = wallSync ? current : slotCh;
                return (
                  <StackedMiniTv
                    key={`left-${stackPos}`}
                    channel={displayCh}
                    slotChannel={slotCh}
                    active={wallSync || chIdx === idx}
                    powered={powered}
                    tuning={tuning && (wallSync || chIdx === idx)}
                    filter={filter}
                    scanlineOpacity={scanlineOpacity}
                    glowLevel={glowLevel}
                    tiltDeg={stackPos === 0 ? -1.4 : stackPos === 1 ? 0.9 : -0.8}
                    onSelect={() => {
                      if (wallSync) setWallSync(false);
                      switchChannel(chIdx);
                    }}
                  />
                );
              })}
            </div>

            {/* 中央主显像管大电视（Trinitron PVM 广电级监视器） */}
            <div className="xl:col-span-6">
              <div
                className="rounded-[2rem] border-2 border-white/18 bg-gradient-to-b from-[#2b303c] via-[#1b1f27] to-[#11141a] p-3.5 sm:p-4"
                style={{
                  boxShadow: powered
                    ? `0 0 ${Math.round(glowLevel * 1.15)}px ${current.accent}38, inset 0 2px 2px rgba(255,255,255,0.22), 0 32px 72px -18px rgba(0,0,0,0.92)`
                    : 'inset 0 2px 2px rgba(255,255,255,0.14), 0 32px 72px -18px rgba(0,0,0,0.92)',
                }}
              >
                {/* 顶部机壳透气槽与广电标牌 */}
                <div className="mb-2 flex items-center justify-between px-2">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.22em] text-white/45">
                    KENKEN PVM-20M4 · MASTER CRT
                  </span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-1 w-8 rounded-full bg-black/50" />
                    <span className="h-1 w-8 rounded-full bg-black/50" />
                    <span className="h-1 w-8 rounded-full bg-black/50" />
                  </div>
                </div>

                {/* 显像管弧面主屏幕 */}
                <div className="relative aspect-[16/9] overflow-hidden rounded-[1.35rem] border-[5px] border-[#080a0f] bg-black shadow-[inset_0_0_55px_rgba(0,0,0,0.92)]">
                  <div
                    className="h-full w-full transition-all duration-300 ease-out"
                    style={{
                      transform: powered ? 'scale(1, 1)' : 'scale(1, 0.008)',
                      opacity: powered ? 1 : 0,
                      filter:
                        filter === 'vhs'
                          ? 'contrast(1.22) saturate(1.42) hue-rotate(-5deg)'
                          : filter === 'crt'
                            ? 'contrast(1.1) saturate(1.18)'
                            : 'none',
                    }}
                  >
                    {current.videoUrl && !tuning ? (
                      <video
                        key={current.videoUrl}
                        src={current.videoUrl}
                        poster={current.posterUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <TvSignalCanvas channel={current} tuning={tuning} powered={powered} />
                    )}
                  </div>

                  {/* CRT 扫描线 + 荫罩光栅 */}
                  {powered && filter !== 'clean' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: scanlineOpacity / 100,
                        backgroundImage:
                          'repeating-linear-gradient(0deg, rgba(0,0,0,0.44) 0px, rgba(0,0,0,0.44) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(255,0,0,0.04) 0px, rgba(0,255,0,0.04) 1px, rgba(0,128,255,0.04) 2px, transparent 3px)',
                      }}
                    />
                  )}

                  {/* VHS 色差抖动边沿 */}
                  {powered && filter === 'vhs' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 shadow-[inset_4px_0_16px_rgba(255,0,96,0.34),inset_-4px_0_16px_rgba(0,224,255,0.34)]"
                    />
                  )}

                  {/* 显像管玻璃球面反光 + 四角暗角 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse at 26% 16%, rgba(255,255,255,0.16) 0%, transparent 45%), radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.62) 100%)',
                    }}
                  />

                  {/* 绿色荧光 OSD 叠加提示 */}
                  {powered && osdVisible && (
                    <div className="pointer-events-none absolute top-4 right-5 rounded-lg bg-black/60 px-3 py-1 font-mono text-sm font-bold tracking-wider text-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.55)]">
                      {current.num} · {filter.toUpperCase()}
                    </div>
                  )}

                  {!powered && (
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-xs tracking-wider text-white/35">
                      {lang === 'zh' ? 'STANDBY · 拨动遥控器电源开关开机' : 'STANDBY · FLIP POWER SWITCH ON REMOTE'}
                    </div>
                  )}
                </div>

                {/* 电视底座按钮行（真实 GlassButton） */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-3 w-3 rounded-full transition ${
                        powered
                          ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]'
                          : 'bg-rose-500 shadow-[0_0_10px_#f43f5e]'
                      }`}
                    />
                    <span className="font-mono text-xs text-white/65">
                      {powered ? `${current.num} · ${current.status}` : 'POWER OFF'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {current.liveUrl && (
                      <GlassButton asChild size="sm">
                        <a href={current.liveUrl} target="_blank" rel="noopener noreferrer">
                          {lang === 'zh' ? '在线体验 ↗' : 'Live ↗'}
                        </a>
                      </GlassButton>
                    )}
                    {current.repoUrl && (
                      <GlassButton asChild size="sm">
                        <a href={current.repoUrl} target="_blank" rel="noopener noreferrer">
                          GitHub ↗
                        </a>
                      </GlassButton>
                    )}
                    {current.slug !== 'signal-test' && (
                      <GlassButton asChild size="sm" material="tinted" className="bg-sky-600 text-white">
                        <Link href={current.detailUrl}>
                          {lang === 'zh' ? '查看项目详情 →' : 'Case Study →'}
                        </Link>
                      </GlassButton>
                    )}
                  </div>
                </div>
              </div>

              {/* 当前播映作品详情玻璃条 */}
              <GlassCard surface="frosted" className="mt-3 rounded-[24px] p-3.5 sm:p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-sm font-bold sm:text-base">{current.title}</h2>
                  <span className="font-mono text-xs text-emerald-300">{current.status}</span>
                </div>
                <p className="mt-1 text-xs leading-5 opacity-80 sm:text-sm">{current.tagline}</p>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {current.tech.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 font-mono text-[10px]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </div>

            {/* 右侧：手持真实 bilalgursen/liquid-glass 液态玻璃遥控器 */}
            <aside className="xl:col-span-3">
              <GlassCard
                surface="frosted"
                className="mx-auto max-w-sm rounded-[38px] p-5 sm:p-6"
              >
                {/* 顶部红外发射灯 + 滚轮频道显示屏 */}
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-full transition-all duration-150 ${
                        irFlash
                          ? 'scale-125 bg-rose-400 shadow-[0_0_14px_#fb7185]'
                          : 'bg-white/25'
                      }`}
                    />
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.2em] opacity-60">
                        LIQUID REMOTE
                      </p>
                      <p className="font-mono text-xl font-bold tabular-nums">
                        {powered ? (
                          <>
                            CH-0
                            <GlassCounter value={currentNumInt} />
                          </>
                        ) : (
                          'OFF'
                        )}
                      </p>
                      <p className="max-w-[140px] truncate text-[11px] opacity-75">
                        {powered ? current.title : 'STANDBY'}
                      </p>
                    </div>
                  </div>

                  {/* 真实液态玻璃电源 Switch */}
                  <Switch
                    theme="dark"
                    size="sm"
                    color="#34c759"
                    checked={powered}
                    onChange={togglePower}
                    labelSide="left"
                    label={lang === 'zh' ? '电源' : 'Power'}
                  />
                </div>

                {/* 上一台 / 下一台 统一液态玻璃按键组 */}
                <div className="mt-4 flex justify-center">
                  <GlassButtonGroup
                    size="md"
                    aria-label={lang === 'zh' ? '换台摇杆' : 'Channel Rocker'}
                    className="w-full justify-center"
                  >
                    <GlassButtonGroupItem onClick={() => switchChannel(idx - 1)}>
                      ◀ CH-
                    </GlassButtonGroupItem>
                    <GlassButtonGroupSeparator />
                    <GlassButtonGroupItem onClick={() => switchChannel(idx + 1)}>
                      CH+ ▶
                    </GlassButtonGroupItem>
                  </GlassButtonGroup>
                </div>

                {/* 复古电视遥控器数字频道按键矩阵 + 官方 GlassSelect 节目单直选 */}
                <div className="mt-4">
                  <GlassSelect
                    label={lang === 'zh' ? '频道节目单' : 'Channel Directory'}
                    placeholder={lang === 'zh' ? '选择频道' : 'Pick a channel'}
                    search={lang === 'zh' ? '搜索作品频道…' : 'Search channels…'}
                    empty={lang === 'zh' ? '未找到频道' : 'No channel found'}
                    value={current.slug}
                    onValueChange={(slug) => {
                      if (!slug) return;
                      const found = channels.findIndex((c) => c.slug === slug);
                      if (found >= 0) switchChannel(found);
                    }}
                    options={channels.map((ch) => ({
                      value: ch.slug,
                      label: `${ch.num} · ${ch.title}`,
                    }))}
                    className="mb-4 w-full"
                  />
                  <p className="mb-2 font-mono text-[10px] tracking-widest opacity-60 uppercase">
                    {lang === 'zh' ? '频道数字键' : 'CHANNEL PAD'}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {channels.map((ch, i) => {
                      const isActive = i === idx && powered;
                      const shortNum = ch.num.replace('CH-', '');
                      return (
                        <GlassButton
                          key={ch.slug}
                          size="sm"
                          title={`${ch.num} · ${ch.title}`}
                          aria-label={`${ch.num} ${ch.title}`}
                          material={isActive ? 'tinted' : 'clear'}
                          className={
                            isActive
                              ? 'justify-center bg-sky-500 !px-0 font-mono text-white'
                              : 'justify-center !px-0 font-mono'
                          }
                          onClick={() => switchChannel(i)}
                        >
                          {shortNum}
                        </GlassButton>
                      );
                    })}
                  </div>
                </div>

                {/* 电视滤镜模式（真实 GlassTabs 放大透镜滑块） */}
                <div className="mt-5 border-t border-white/15 pt-4">
                  <p className="mb-2.5 font-mono text-[10px] tracking-widest opacity-60 uppercase">
                    {lang === 'zh' ? '显像管滤镜' : 'CRT FILTER'}
                  </p>
                  <GlassTabs
                    aria-label={lang === 'zh' ? '电视滤镜' : 'Display Filter'}
                    size="sm"
                    value={filter}
                    onValueChange={(v) => {
                      pulseIr();
                      setFilter(v as FilterMode);
                    }}
                    options={[
                      { value: 'crt', label: 'CRT' },
                      { value: 'vhs', label: 'VHS' },
                      { value: 'clean', label: lang === 'zh' ? '高清' : 'HD' },
                    ]}
                    className="w-full"
                  />
                </div>

                {/* 真实 WebGL2 RangeSlider：扫描线浓度 & 荧光辉光 */}
                <div className="mt-5 space-y-4 border-t border-white/15 pt-4">
                  <RangeSlider
                    theme="dark"
                    size="sm"
                    color="#38bdf8"
                    label={lang === 'zh' ? '扫描线浓度' : 'Scanlines'}
                    value={scanlineOpacity}
                    min={0}
                    max={90}
                    onChange={setScanlineOpacity}
                  />
                  <RangeSlider
                    theme="dark"
                    size="sm"
                    color="#2dd4bf"
                    label={lang === 'zh' ? '显像管辉光' : 'CRT Glow'}
                    value={glowLevel}
                    min={10}
                    max={100}
                    onChange={setGlowLevel}
                  />
                </div>

                {/* 真实液态玻璃全墙同步开关 */}
                <div className="mt-5 border-t border-white/15 pt-4">
                  <Switch
                    theme="dark"
                    size="sm"
                    color="#38bdf8"
                    checked={wallSync}
                    onChange={(next) => {
                      pulseIr();
                      setWallSync(next);
                      notify(
                        next
                          ? lang === 'zh'
                            ? '全墙同步：所有电视机已同步当前频道'
                            : 'Wall Sync: All TVs tuned to master channel'
                          : lang === 'zh'
                            ? '画廊模式：每台电视独立展示不同作品'
                            : 'Gallery Mode: Each TV plays a distinct project',
                      );
                    }}
                    label={lang === 'zh' ? '全墙电视同步广播' : 'Sync All Wall TVs'}
                    description={
                      lang === 'zh'
                        ? '开启后房间内所有电视机同步切至当前频道'
                        : 'Mirror the master broadcast across every TV'
                    }
                  />
                </div>

                <p className="mt-4 text-center font-mono text-[10px] opacity-50">
                  {lang === 'zh'
                    ? '快捷键：方向键 · 0-6 选台 · P 电源 · F 滤镜 · S 同步'
                    : 'Keys: Arrows · 0-6 · P Power · F Filter · S Sync'}
                </p>
              </GlassCard>
            </aside>
          </div>

          {/* 底部陈列架：一排 4 台持续发光的可点击 CRT 电视机墙 */}
          <section aria-label={lang === 'zh' ? '底部电视机陈列架' : 'Lower CRT Television Shelf'}>
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="font-mono text-[11px] tracking-widest text-white/55 uppercase">
                {lang === 'zh'
                  ? 'STUDIO MONITOR WALL · 点击任意电视机直接换台'
                  : 'STUDIO MONITOR WALL · CLICK ANY TV TO TUNE'}
              </p>
              <span className="font-mono text-[11px] text-emerald-300/80">
                {wallSync ? 'SYNC BROADCAST' : 'MULTI-CHANNEL'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {bottomShelfIndices.map((chIdx, shelfPos) => {
                const slotCh = channels[chIdx];
                const displayCh = wallSync ? current : slotCh;
                return (
                  <StackedMiniTv
                    key={`shelf-${shelfPos}`}
                    channel={displayCh}
                    slotChannel={slotCh}
                    active={wallSync || chIdx === idx}
                    powered={powered}
                    tuning={tuning && (wallSync || chIdx === idx)}
                    filter={filter}
                    scanlineOpacity={scanlineOpacity}
                    glowLevel={glowLevel}
                    tiltDeg={shelfPos % 2 === 0 ? -0.9 : 0.9}
                    onSelect={() => {
                      if (wallSync) setWallSync(false);
                      switchChannel(chIdx);
                    }}
                  />
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </GlassSurfaceProvider>
  );
}
