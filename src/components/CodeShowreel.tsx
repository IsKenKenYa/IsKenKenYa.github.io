import { useEffect, useState } from 'react';
import type { Lang } from '../i18n/ui';

interface Scene {
  id: string;
  index: string;
  title: string;
  subtitle: { zh: string; en: string };
  badge: { zh: string; en: string };
  file: string;
  code: { text: string; highlight?: boolean }[];
  steps: { label: string; meta: string; status: 'done' | 'active' }[];
  metrics: { label: string; value: string }[];
  href: { zh: string; en: string };
}

const SCENES: Scene[] = [
  {
    id: 'woowuagent',
    index: '01',
    title: 'WoowuAgent',
    subtitle: {
      zh: '对话式 AI 创作平台 · LangGraph 持久化确认与无限画布',
      en: 'Conversational AI Creation · LangGraph Interrupt/Resume & Canvas',
    },
    badge: { zh: '商业上线 · v0.1.9', en: 'Commercial Live · v0.1.9' },
    file: 'agent/runtime/confirm-turn.ts',
    code: [
      { text: 'const state = await graph.invoke(turn, { threadId });' },
      { text: 'if (state.interrupted) {', highlight: true },
      { text: '  await ledger.reserveCredits(tx, turn.cost);', highlight: true },
      { text: '  return emitConfirmCard(state.checkpointId);' },
      { text: '}' },
      { text: 'const job = await mediaQueue.enqueue(state.assets);' },
      { text: 'await canvas.commitLayer(job.upstreamTaskId, rev + 1);', highlight: true },
    ],
    steps: [
      { label: 'ReAct Planner & Tool Routing', meta: 'LangGraph', status: 'done' },
      { label: 'Human Confirm Checkpoint', meta: 'Persisted', status: 'active' },
      { label: 'BullMQ Media Worker + Ledger Commit', meta: 'Atomic Tx', status: 'done' },
    ],
    metrics: [
      { label: 'Tests', value: '1,100+' },
      { label: 'Migrations', value: '545' },
      { label: 'Releases', value: '7 Cycles' },
    ],
    href: { zh: '/projects/woowuagent/', en: '/en/projects/woowuagent/' },
  },
  {
    id: 'visionflow',
    index: '02',
    title: 'VisionFlow',
    subtitle: {
      zh: '跨境电商多模态 AIGC SaaS · 预授权计费与熔断路由',
      en: 'Cross-border AIGC SaaS · Pre-auth Billing & Circuit Breaker',
    },
    badge: { zh: '多品牌 SaaS 上线', en: 'Multi-brand SaaS' },
    file: 'billing/preauth-engine.ts',
    code: [
      { text: 'const hold = await billing.freeze(userId, batchCost);', highlight: true },
      { text: 'try {' },
      { text: '  const out = await router.dispatchWithBreaker(jobs);', highlight: true },
      { text: '  await billing.confirm(hold.id, out.settledCost);' },
      { text: '} catch (err) {' },
      { text: '  await billing.release(hold.id);', highlight: true },
      { text: '  throw err;' },
      { text: '}' },
    ],
    steps: [
      { label: 'SKU Batch Prompt → n8n Workflow', meta: 'Queued', status: 'done' },
      { label: 'Freeze → Confirm → Release', meta: 'Zero Overcharge', status: 'active' },
      { label: 'Multi-provider Failover & Cache', meta: 'visionflow.im', status: 'done' },
    ],
    metrics: [
      { label: 'Domains', value: '2 Brands' },
      { label: 'Billing', value: 'Pre-auth' },
      { label: 'Engine', value: 'n8n + Queue' },
    ],
    href: { zh: '/projects/visionflow/', en: '/en/projects/visionflow/' },
  },
  {
    id: 'kenfutremote',
    index: '03',
    title: 'KenFutRemote',
    subtitle: {
      zh: '纯原生 GPU 零拷贝远控 · Rust 核心 + QUIC E2EE 满帧串流',
      en: 'Pure-native GPU Zero-Copy Remote · Rust + QUIC E2EE 144FPS',
    },
    badge: { zh: '开源 · AGPL-3.0', en: 'Open Source · AGPL-3.0' },
    file: 'crates/pipeline/src/frame_loop.rs',
    code: [
      { text: 'let surface = capture.next_gpu_texture()?;', highlight: true },
      { text: 'let packet = hw_encoder.encode_zero_copy(surface)?;', highlight: true },
      { text: 'let sealed = e2ee_cipher.seal(packet, nonce)?;' },
      { text: 'quic_stream.send_datagram(sealed).await?;', highlight: true },
      { text: '// Render: Metal P010 / D3D11 FLIP_DISCARD' },
      { text: 'telemetry.record_6stage(frame_id, now_us());' },
    ],
    steps: [
      { label: 'ScreenCaptureKit / D3D11 Capture', meta: 'GPU Surface', status: 'done' },
      { label: 'NVENC / VideoToolbox → QUIC E2EE', meta: 'Single Port', status: 'active' },
      { label: 'CAMetalLayer / DirectFlip Present', meta: '60 / 144 FPS+', status: 'done' },
    ],
    metrics: [
      { label: 'Target', value: '144 FPS+' },
      { label: 'Transport', value: 'QUIC + TLS 1.3' },
      { label: 'Shells', value: 'Pure Native' },
    ],
    href: { zh: '/projects/kenfutremote/', en: '/en/projects/kenfutremote/' },
  },
  {
    id: 'kenpanel',
    index: '04',
    title: 'KenPanel',
    subtitle: {
      zh: '1Panel 五端开源客户端 · 34 模块单向依赖与脱敏日志',
      en: '1Panel 5-Platform Open-source Client · 34 Modules & 425+ APIs',
    },
    badge: { zh: '开源 · 持续维护', en: 'Open Source · Active' },
    file: 'lib/core/network/sign_interceptor.dart',
    code: [
      { text: 'class PanelSignInterceptor extends Interceptor {' },
      { text: '  void onRequest(options, handler) {' },
      { text: '    options.headers["1Panel-Token"] = sign(ts, key);', highlight: true },
      { text: '    logger.info(maskPublicIp(options.uri));', highlight: true },
      { text: '    handler.next(options);' },
      { text: '  }' },
      { text: '}' },
    ],
    steps: [
      { label: 'Dio Auth / Retry / Sign Interceptors', meta: 'Dynamic Sign', status: 'done' },
      { label: '34 Single-direction API Modules', meta: '425+ Endpoints', status: 'active' },
      { label: 'Android · iOS · HarmonyOS · Desktop', meta: 'IP-Masked Logs', status: 'done' },
    ],
    metrics: [
      { label: 'Modules', value: '34' },
      { label: 'Endpoints', value: '425+' },
      { label: 'Platforms', value: '5 OS' },
    ],
    href: { zh: '/projects/1panel-client/', en: '/en/projects/1panel-client/' },
  },
];

const SCENE_MS = 4500;
const TICK_MS = 50;

interface Props {
  lang: Lang;
}

export default function CodeShowreel({ lang }: Props) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (TICK_MS / SCENE_MS) * 100;
        if (next >= 100) {
          setSceneIdx((idx) => (idx + 1) % SCENES.length);
          return 0;
        }
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const selectScene = (idx: number) => {
    setSceneIdx(idx);
    setProgress(0);
  };

  const scene = SCENES[sceneIdx];
  const totalSec = Math.round((SCENES.length * SCENE_MS) / 1000);
  const currentSec = Math.min(
    totalSec,
    Math.floor(((sceneIdx + progress / 100) * SCENE_MS) / 1000),
  );
  const fmt = (s: number) => `00:${String(s).padStart(2, '0')}`;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg print:hidden">
      {/* 播放器顶栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/60 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-fg/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-fg/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-fg/20" />
          </span>
          <span className="font-mono text-xs font-medium text-fg">
            {scene.index} / 0{SCENES.length} · {scene.title}
          </span>
          <span className="hidden rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent sm:inline">
            {scene.badge[lang]}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-muted">
            {fmt(currentSec)} / {fmt(totalSec)}
          </span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={
              playing
                ? lang === 'zh'
                  ? '暂停演示'
                  : 'Pause reel'
                : lang === 'zh'
                  ? '播放演示'
                  : 'Play reel'
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 text-xs font-medium text-fg transition hover:border-accent hover:text-accent"
          >
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            )}
            <span>{playing ? (lang === 'zh' ? '暂停' : 'Pause') : lang === 'zh' ? '播放' : 'Play'}</span>
          </button>
        </div>
      </div>

      {/* 主舞台：左侧实时代码（自动跟随当前明暗主题） + 右侧运行链路 */}
      <div className="grid gap-0 lg:grid-cols-12">
        {/* 代码画布 */}
        <div
          className="border-b border-line p-4 sm:p-5 lg:col-span-7 lg:border-r lg:border-b-0"
          style={{ backgroundColor: 'var(--code-bg)', color: 'var(--code-fg)' }}
        >
          <div
            className="mb-3 flex items-center justify-between font-mono text-[11px]"
            style={{ color: 'var(--code-muted)' }}
          >
            <span>{scene.file}</span>
            <span className="text-accent">{playing ? '● LIVE' : '❚❚ PAUSED'}</span>
          </div>
          <pre className="overflow-x-auto font-mono text-xs leading-6 sm:text-[13px]">
            <code>
              {scene.code.map((line, i) => (
                <div
                  key={`${scene.id}-${i}`}
                  className="flex gap-3 rounded px-2 py-0.5 transition-colors"
                  style={line.highlight ? { backgroundColor: 'var(--code-hl)' } : undefined}
                >
                  <span
                    className="w-4 shrink-0 select-none text-right"
                    style={{ color: 'var(--code-muted)' }}
                  >
                    {i + 1}
                  </span>
                  <span className="whitespace-pre">{line.text}</span>
                </div>
              ))}
            </code>
          </pre>
        </div>

        {/* 右侧运行态与指标面板 */}
        <div className="flex flex-col justify-between bg-surface/40 p-4 sm:p-5 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-muted">{scene.subtitle[lang]}</p>

            <ol className="mt-4 space-y-2.5">
              {scene.steps.map((step, i) => (
                <li
                  key={`${scene.id}-step-${i}`}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs transition ${
                    step.status === 'active'
                      ? 'border-accent/45 bg-accent-soft/70 text-fg'
                      : 'border-line bg-card text-fg/90'
                  }`}
                >
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${
                        step.status === 'active' ? 'bg-accent' : 'bg-muted/50'
                      }`}
                    />
                    {step.label}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-accent">{step.meta}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <dl className="grid grid-cols-3 gap-2">
              {scene.metrics.map((m) => (
                <div key={m.label} className="rounded-lg border border-line bg-card px-2.5 py-2 text-center">
                  <dt className="text-[10px] text-muted">{m.label}</dt>
                  <dd className="mt-0.5 font-mono text-xs font-semibold text-fg">{m.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex justify-end">
              <a
                href={scene.href[lang]}
                className="inline-flex items-center gap-1 text-xs font-medium text-accent transition hover:underline"
              >
                <span>{lang === 'zh' ? `查看 ${scene.title} 架构详情` : `Open ${scene.title} case study`}</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 底部章节进度条 */}
      <div className="grid grid-cols-2 border-t border-line bg-surface/60 sm:grid-cols-4">
        {SCENES.map((item, idx) => {
          const isCurrent = idx === sceneIdx;
          const isPast = idx < sceneIdx;
          const widthPct = isCurrent ? progress : isPast ? 100 : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectScene(idx)}
              className={`relative px-3.5 py-2.5 text-left transition hover:bg-card/80 ${
                isCurrent ? 'bg-card text-fg' : 'text-muted'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-0.5 bg-line"
              >
                <span
                  className="block h-full bg-accent transition-[width] duration-75 ease-linear"
                  style={{ width: `${widthPct}%` }}
                />
              </span>
              <span className="block font-mono text-[10px] text-accent">{item.index}</span>
              <span className="block truncate text-xs font-semibold">{item.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
