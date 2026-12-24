import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '../i18n/ui';
import { LiquidGlassButton, LiquidGlassSlider } from './LiquidGlassControls';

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
 * 复古显像管（CRT）节目画布：
 * - 换台时渲染 260ms 真实雪花噪点；
 * - 若该项目暂无 mp4 录屏，则按频道 slug 绘制对应的实时动态节目信号画面。
 */
function TvSignalCanvas({
  channel,
  tuning,
  powered,
}: {
  channel: TvChannel;
  tuning: boolean;
  powered: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 380;
    let rafId = 0;

    const draw = (now: number) => {
      const t = now * 0.001;
      if (!powered) {
        ctx.fillStyle = '#050608';
        ctx.fillRect(0, 0, W, H);
        return;
      }

      if (tuning) {
        // 换台雪花噪点（Static Noise）
        const img = ctx.createImageData(W, H);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const v = Math.random() > 0.5 ? 210 : 28;
          d[i] = v;
          d[i + 1] = v;
          d[i + 2] = v;
          d[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
        rafId = requestAnimationFrame(draw);
        return;
      }

      // 各频道专属实时信号画面
      if (channel.slug === 'signal-test') {
        const bars = ['#e5e5e5', '#facc15', '#22d3ee', '#4ade80', '#e879f9', '#f43f5e', '#3b82f6'];
        const bw = W / bars.length;
        bars.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(idx * bw, 0, bw + 1, H * 0.72);
        });
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, H * 0.72, W, H * 0.28);
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 20px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('KENKEN BROADCAST · 1080P60', W / 2, H * 0.85);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '13px ui-monospace, Menlo, monospace';
        ctx.fillText('PRESS 01-06 ON REMOTE TO SURF PROJECTS', W / 2, H * 0.93);
      } else {
        // 深色显像管演播室底色
        const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.5, W * 0.65);
        bg.addColorStop(0, `${channel.accent}33`);
        bg.addColorStop(1, '#070b12');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // 动态网格地板
        ctx.strokeStyle = `${channel.accent}24`;
        ctx.lineWidth = 1;
        for (let x = ((t * 24) % 32) - 32; x < W; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        if (channel.slug === 'woowuagent') {
          // 无限画布 + Agent 节点连线动态演示
          const boxes = [
            { x: 110, y: 120, w: 130, h: 78, lbl: 'ReAct Agent' },
            { x: 300, y: 85 + Math.sin(t * 2) * 8, w: 148, h: 86, lbl: 'Excalidraw Canvas' },
            { x: 420, y: 215 + Math.cos(t * 1.8) * 6, w: 150, h: 74, lbl: 'BullMQ + Ledger' },
          ];
          ctx.strokeStyle = channel.accent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(240, 159);
          ctx.lineTo(300, boxes[1].y + 43);
          ctx.lineTo(420, boxes[2].y + 37);
          ctx.stroke();
          boxes.forEach((b) => {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.strokeStyle = `${channel.accent}cc`;
            ctx.beginPath();
            ctx.roundRect(b.x, b.y, b.w, b.h, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 12px ui-monospace, Menlo, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(b.lbl, b.x + b.w / 2, b.y + b.h / 2 + 4);
          });
        } else if (channel.slug === 'kenfutremote') {
          // 144FPS 帧时间波形示波器
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let x = 40; x < W - 40; x += 6) {
            const y = 210 + Math.sin(x * 0.04 + t * 8) * 18 + Math.cos(x * 0.09 - t * 5) * 8;
            if (x === 40) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.fillStyle = '#4ade80';
          ctx.font = 'bold 28px ui-monospace, Menlo, monospace';
          ctx.textAlign = 'left';
          ctx.fillText('144.0 FPS · 6.9 ms', 48, 130);
          ctx.fillStyle = '#94a3b8';
          ctx.font = '13px ui-monospace, Menlo, monospace';
          ctx.fillText('GPU ZERO-COPY · QUIC + TLS 1.3 · E2EE', 48, 158);
        } else {
          // 通用实时数据脉冲波与项目标题卡
          for (let i = 0; i < 6; i++) {
            const bh = 28 + Math.abs(Math.sin(t * 2.2 + i * 0.9)) * 72;
            ctx.fillStyle = `${channel.accent}88`;
            ctx.fillRect(72 + i * 86, 290 - bh, 52, bh);
          }
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 26px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(channel.title, 72, 130);
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '14px sans-serif';
          ctx.fillText(channel.tagline.slice(0, 38), 72, 162);
        }

        // 底部录制时间戳条
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, H - 34, W, 34);
        ctx.fillStyle = '#4ade80';
        ctx.font = '12px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`● PLAY  ${channel.num}  ${channel.title.toUpperCase()}`, 18, H - 12);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(channel.tech.slice(0, 3).join(' · '), W - 18, H - 12);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [channel, powered, tuning]);

  return <canvas ref={canvasRef} width={640} height={380} className="h-full w-full object-cover" />;
}

export default function TvWorld({ lang, channels, homeUrl, playUrl, resumeUrl }: Props) {
  const [idx, setIdx] = useState(0);
  const [powered, setPowered] = useState(true);
  const [tuning, setTuning] = useState(false);
  const [filter, setFilter] = useState<FilterMode>('crt');
  const [scanlineOpacity, setScanlineOpacity] = useState(55);
  const [osdVisible, setOsdVisible] = useState(true);

  const tuneTimerRef = useRef<number | null>(null);
  const osdTimerRef = useRef<number | null>(null);

  const switchChannel = useCallback(
    (nextIdx: number) => {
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
    [channels.length, powered],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        switchChannel(idx + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        switchChannel(idx - 1);
      } else if (e.key.toLowerCase() === 'p') {
        setPowered((v) => !v);
      } else if (e.key.toLowerCase() === 'f') {
        setFilter((cur) => (cur === 'crt' ? 'vhs' : cur === 'vhs' ? 'clean' : 'crt'));
      } else if (/^[0-9]$/.test(e.key)) {
        const n = Number(e.key);
        const found = channels.findIndex((c) => Number(c.num.replace(/\D/g, '')) === n);
        if (found >= 0) switchChannel(found);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [channels, idx, switchChannel]);

  const current = channels[idx];

  // 背景氛围副电视墙（6 台隐约微亮的 CRT 轮廓）
  const ambientScreens = channels.slice(0, 6);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#05070d] px-4 pt-20 pb-14 text-white sm:px-6">
      {/* 背景：全是电视机的深邃演播室氛围墙 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 grid grid-cols-2 gap-6 p-8 opacity-20 blur-[1px] sm:grid-cols-3"
      >
        {ambientScreens.map((sc, i) => (
          <div
            key={sc.slug}
            className="flex items-center justify-center rounded-3xl border border-white/15 bg-slate-900/70 p-4"
            style={{
              transform: `rotate(${i % 2 === 0 ? -2 : 2}deg)`,
              boxShadow: `inset 0 0 40px ${sc.accent}35`,
            }}
          >
            <div className="h-full w-full rounded-2xl border border-white/10 bg-black/70 p-3 font-mono text-[10px] text-white/40">
              <span>{sc.num}</span>
              <p className="mt-2 truncate">{sc.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl space-y-6">
        {/* 顶栏信息 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/6 px-5 py-3.5 backdrop-blur-xl">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-emerald-300 uppercase">
              CRT TELEVISION WORLD
            </p>
            <h1 className="text-lg font-bold sm:text-xl">
              {lang === 'zh' ? '复古电视机世界 · 拿起遥控器换台看作品' : 'Retro CRT TV World · Surf Project Channels'}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LiquidGlassButton href={playUrl} size="sm">
              <span>✈</span>
              <span>{lang === 'zh' ? '返回跑酷游戏' : 'Play World'}</span>
            </LiquidGlassButton>
            <LiquidGlassButton href={resumeUrl} size="sm">
              <span>{lang === 'zh' ? '标准简历' : 'Resume'}</span>
            </LiquidGlassButton>
            <LiquidGlassButton href={homeUrl} size="sm">
              <span>{lang === 'zh' ? '回主页' : 'Home'}</span>
            </LiquidGlassButton>
          </div>
        </div>

        {/* 主舞台：左侧显像管大电视 + 右侧手持液态玻璃遥控器 */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* 显像管主电视机 */}
          <div className="lg:col-span-8">
            <div className="rounded-[2rem] border-2 border-white/15 bg-gradient-to-b from-[#232730] to-[#13161c] p-4 shadow-[inset_0_2px_2px_rgba(255,255,255,0.22),0_30px_70px_-15px_rgba(0,0,0,0.85)] sm:p-6">
              {/* 显像管内框 */}
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.4rem] border-4 border-[#0a0c10] bg-black shadow-[inset_0_0_50px_rgba(0,0,0,0.9)]">
                {/* 画面内容（支持真实视频或动态 Canvas，开机/关机带老电视白线收缩特效） */}
                <div
                  className="h-full w-full transition-all duration-300 ease-out"
                  style={{
                    transform: powered ? 'scale(1, 1)' : 'scale(1, 0.008)',
                    opacity: powered ? 1 : 0,
                    filter:
                      filter === 'vhs'
                        ? 'contrast(1.18) saturate(1.35) hue-rotate(-4deg)'
                        : filter === 'crt'
                          ? 'contrast(1.08) saturate(1.15)'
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

                {/* CRT 扫描线滤镜层 */}
                {powered && filter !== 'clean' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      opacity: scanlineOpacity / 100,
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(0,0,0,0.42) 0px, rgba(0,0,0,0.42) 1px, transparent 1px, transparent 3px)',
                    }}
                  />
                )}

                {/* VHS 色差边缘微光 */}
                {powered && filter === 'vhs' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 shadow-[inset_3px_0_12px_rgba(255,0,90,0.28),inset_-3px_0_12px_rgba(0,220,255,0.28)]"
                  />
                )}

                {/* 显像管玻璃弧面高光 + 四角暗角 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[1.2rem]"
                  style={{
                    background:
                      'radial-gradient(ellipse at 28% 18%, rgba(255,255,255,0.14) 0%, transparent 45%), radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.58) 100%)',
                  }}
                />

                {/* 绿色 OSD 频道叠加提示 */}
                {powered && osdVisible && (
                  <div className="pointer-events-none absolute top-4 right-5 rounded bg-black/55 px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]">
                    {current.num} · {filter.toUpperCase()}
                  </div>
                )}

                {/* 关机指示提示 */}
                {!powered && (
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-white/35">
                    {lang === 'zh' ? 'STANDBY · 点击遥控器电源键开机' : 'STANDBY · PRESS POWER ON REMOTE'}
                  </div>
                )}
              </div>

              {/* 电视机底壳铭牌与电源指示灯 */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-2">
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition ${
                      powered
                        ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                        : 'bg-rose-500/80 shadow-[0_0_8px_#f43f5e]'
                    }`}
                  />
                  <span className="font-mono text-xs tracking-widest text-white/55">
                    KENKEN TRINITRON · {current.num}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {current.liveUrl && (
                    <LiquidGlassButton href={current.liveUrl} target="_blank" rel="noopener noreferrer" size="sm">
                      <span>{lang === 'zh' ? '在线体验 ↗' : 'Live ↗'}</span>
                    </LiquidGlassButton>
                  )}
                  {current.repoUrl && (
                    <LiquidGlassButton href={current.repoUrl} target="_blank" rel="noopener noreferrer" size="sm">
                      <span>GitHub ↗</span>
                    </LiquidGlassButton>
                  )}
                  {current.slug !== 'signal-test' && (
                    <LiquidGlassButton href={current.detailUrl} tone="accent" size="sm">
                      <span>{lang === 'zh' ? '作品详情 →' : 'Case Study →'}</span>
                    </LiquidGlassButton>
                  )}
                </div>
              </div>
            </div>

            {/* 当前频道作品简介栏 */}
            <div className="mt-4 rounded-2xl border border-white/15 bg-white/6 p-4 backdrop-blur-md">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-white">{current.title}</h2>
                <span className="font-mono text-xs text-emerald-300">{current.status}</span>
              </div>
              <p className="mt-1.5 text-sm text-white/75">{current.tagline}</p>
            </div>
          </div>

          {/* 右侧：手持液态玻璃遥控器 */}
          <aside className="lg:col-span-4">
            <div className="mx-auto max-w-xs rounded-[2.2rem] border border-white/25 bg-white/10 p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_26px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
              {/* 红外发射窗 + 电源键 */}
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-white/50">REMOTE CTRL</p>
                  <p className="font-mono text-xs font-semibold text-white/90">
                    {powered ? current.num : 'OFF'}
                  </p>
                </div>
                <LiquidGlassButton
                  onClick={() => setPowered((v) => !v)}
                  tone={powered ? 'danger' : 'accent'}
                  size="sm"
                  ariaLabel={lang === 'zh' ? '电视电源开关' : 'Toggle TV Power'}
                >
                  <span>⏻</span>
                  <span>{powered ? (lang === 'zh' ? '关机' : 'OFF') : lang === 'zh' ? '开机' : 'ON'}</span>
                </LiquidGlassButton>
              </div>

              {/* CH+ / CH- 换台摇杆 */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <LiquidGlassButton onClick={() => switchChannel(idx - 1)} size="sm">
                  <span>◀ CH-</span>
                </LiquidGlassButton>
                <LiquidGlassButton onClick={() => switchChannel(idx + 1)} size="sm">
                  <span>CH+ ▶</span>
                </LiquidGlassButton>
              </div>

              {/* 数字频道矩阵 */}
              <div className="mt-4">
                <p className="mb-2 font-mono text-[10px] tracking-wider text-white/50 uppercase">
                  {lang === 'zh' ? '频道直选' : 'CHANNELS'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {channels.map((ch, i) => (
                    <LiquidGlassButton
                      key={ch.slug}
                      onClick={() => switchChannel(i)}
                      active={i === idx && powered}
                      size="sm"
                      className="justify-start text-left"
                    >
                      <span className="font-mono text-[10px] opacity-70">{ch.num}</span>
                      <span className="truncate">{ch.title.split(' ')[0]}</span>
                    </LiquidGlassButton>
                  ))}
                </div>
              </div>

              {/* 滤镜模式切换 */}
              <div className="mt-5 border-t border-white/15 pt-4">
                <p className="mb-2 font-mono text-[10px] tracking-wider text-white/50 uppercase">
                  {lang === 'zh' ? '电视滤镜' : 'DISPLAY FILTER'}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['crt', 'vhs', 'clean'] as FilterMode[]).map((mode) => (
                    <LiquidGlassButton
                      key={mode}
                      onClick={() => setFilter(mode)}
                      active={filter === mode}
                      size="sm"
                    >
                      <span>{mode === 'clean' ? (lang === 'zh' ? '高清' : 'HD') : mode.toUpperCase()}</span>
                    </LiquidGlassButton>
                  ))}
                </div>
              </div>

              {/* 弹簧液态玻璃扫描线滑块 */}
              <div className="mt-4">
                <LiquidGlassSlider
                  label={lang === 'zh' ? '扫描线浓度' : 'Scanline Intensity'}
                  value={scanlineOpacity}
                  min={0}
                  max={90}
                  onChange={setScanlineOpacity}
                />
              </div>

              <p className="mt-4 text-center font-mono text-[10px] text-white/45">
                {lang === 'zh' ? '快捷键：方向键换台 · 0-6 选台 · P 开关 · F 滤镜' : 'Keys: Arrows · 0-6 · P Power · F Filter'}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
