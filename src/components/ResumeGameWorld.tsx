import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '../i18n/ui';
import { LiquidGlassButton } from './LiquidGlassControls';

interface Props {
  lang: Lang;
  homeUrl: string;
  resumeUrl: string;
  tvUrl: string;
}

interface MonopolyChoice {
  label: { zh: string; en: string };
  effectText: { zh: string; en: string };
  score?: number;
  collect?: number;
  shield?: boolean;
  heal?: boolean;
  goTv?: boolean;
}

interface MonopolyEvent {
  id: string;
  tag: { zh: string; en: string };
  title: { zh: string; en: string };
  desc: { zh: string; en: string };
  choices: [MonopolyChoice, MonopolyChoice];
}

const EVENTS: MonopolyEvent[] = [
  {
    id: 'woowu-release',
    tag: { zh: '🎲 大富翁 · 机遇格', en: '🎲 CHANCE CARD' },
    title: { zh: 'WoowuAgent 0.1.9 准备商用发版', en: 'WoowuAgent v0.1.9 Ready to Ship' },
    desc: {
      zh: '1,100+ 自动化测试全部通过，545 个前向迁移校验完毕，下一步怎么走？',
      en: '1,100+ tests green and 545 forward migrations verified. Choose your move:',
    },
    choices: [
      {
        label: { zh: '双环境一键发布', en: 'Deploy Dual Environments' },
        effectText: { zh: '+35 分 · 碎片 +2', en: '+35 pts · +2 Orbs' },
        score: 35,
        collect: 2,
      },
      {
        label: { zh: '开启海外节点护航', en: 'Enable Overseas Node' },
        effectText: { zh: '获得护盾 · +20 分', en: 'Gain Shield · +20 pts' },
        score: 20,
        shield: true,
      },
    ],
  },
  {
    id: 'visionflow-breaker',
    tag: { zh: '🎲 大富翁 · 突发事件', en: '🎲 PRODUCTION EVENT' },
    title: { zh: 'VisionFlow 上游生图供应商突发超时', en: 'VisionFlow Upstream Provider Timeout' },
    desc: {
      zh: '跨境电商批量任务正在排队中，上游接口响应变慢，立即切换容错策略：',
      en: 'Batch e-commerce jobs are queued while an upstream model slows down:',
    },
    choices: [
      {
        label: { zh: '触发多供应商熔断降级', en: 'Trigger Multi-provider Failover' },
        effectText: { zh: '+30 分 · 碎片 +1', en: '+30 pts · +1 Orb' },
        score: 30,
        collect: 1,
      },
      {
        label: { zh: '预授权余额自动释放退款', en: 'Auto-release Pre-auth Credits' },
        effectText: { zh: '恢复 1 颗心 · +20 分', en: '+1 Heart · +20 pts' },
        score: 20,
        heal: true,
      },
    ],
  },
  {
    id: 'kenpanel-star',
    tag: { zh: '🎲 大富翁 · 社区彩蛋', en: '🎲 COMMUNITY BONUS' },
    title: { zh: 'KenPanel 开源客户端收获社区好评', en: 'KenPanel Gains Open-source Stars' },
    desc: {
      zh: '34 个运维模块和 425+ 端点稳定运行在五端，社区提来新建议：',
      en: '34 ops modules & 425+ APIs running across 5 platforms:',
    },
    choices: [
      {
        label: { zh: '发布新版本与更新日志', en: 'Cut Release & Changelog' },
        effectText: { zh: '获得护盾 · +30 分', en: 'Gain Shield · +30 pts' },
        score: 30,
        shield: true,
      },
      {
        label: { zh: '合并多端适配优化 PR', en: 'Merge Cross-platform PR' },
        effectText: { zh: '碎片 +2 · +25 分', en: '+2 Orbs · +25 pts' },
        score: 25,
        collect: 2,
      },
    ],
  },
  {
    id: 'kenfutwork-plugin',
    tag: { zh: '🎲 大富翁 · 架构考验', en: '🎲 ARCHITECTURE CARD' },
    title: { zh: 'KenFutWork 收到第三方插件接入请求', en: 'New Third-party Plugin for KenFutWork' },
    desc: {
      zh: '第三方插件希望同时扩展工具与 UI 面板，如何守住安全边界？',
      en: 'A plugin wants to extend tools and UI panels without kernel access:',
    },
    choices: [
      {
        label: { zh: '启用四面能力隔离内核', en: 'Enforce 4-Surface Isolation' },
        effectText: { zh: '+35 分 · 碎片 +1', en: '+35 pts · +1 Orb' },
        score: 35,
        collect: 1,
      },
      {
        label: { zh: '开启 BYOK AES-256 加密', en: 'Lock BYOK with AES-256' },
        effectText: { zh: '获得护盾 · +25 分', en: 'Gain Shield · +25 pts' },
        score: 25,
        shield: true,
      },
    ],
  },
  {
    id: 'tv-signal',
    tag: { zh: '📡 隐藏频道信号', en: '📡 HIDDEN SIGNAL' },
    title: { zh: '侦测到「复古电视机世界」信号源！', en: 'Detected CRT TV World Signal!' },
    desc: {
      zh: '屏幕深处闪过一片发光的 CRT 电视墙，里面正在轮播全部作品频道，要现在切台过去吗？',
      en: 'A wall of glowing CRT TVs broadcasting every project just appeared ahead:',
    },
    choices: [
      {
        label: { zh: '📺 立即穿越电视机世界', en: '📺 Warp to TV World' },
        effectText: { zh: '拿起遥控器换台看作品', en: 'Grab the remote & surf channels' },
        goTv: true,
      },
      {
        label: { zh: '收下信号碎片继续跑酷', en: 'Collect Signal & Keep Running' },
        effectText: { zh: '+40 分 · 碎片 +2', en: '+40 pts · +2 Orbs' },
        score: 40,
        collect: 2,
      },
    ],
  },
];

const TECH_LABELS = ['TS', 'Next', 'AI', 'MCP', 'PG', 'Flutter', 'Rust', 'Redis'];

const GOAL_ORBS = 8;
const GOAL_EVENTS = 2;
const GOAL_DIST = 260;

type Phase = 'ready' | 'playing' | 'event' | 'goal' | 'gameover';

interface Entity {
  x: number;
  y: number;
  r: number;
  kind: 'orb' | 'event' | 'spike';
  label?: string;
  color?: string;
  taken?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export default function ResumeGameWorld({ lang, homeUrl, resumeUrl, tvUrl }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>('ready');
  const [stats, setStats] = useState({
    score: 0,
    orbs: 0,
    events: 0,
    distance: 0,
    hearts: 3,
    shield: false,
    endless: false,
  });
  const [activeEvent, setActiveEvent] = useState<MonopolyEvent | null>(null);
  const [toast, setToast] = useState('');

  const phaseRef = useRef<Phase>('ready');
  const statsRef = useRef(stats);
  const eventCursorRef = useRef(0);
  const goalShownRef = useRef(false);

  const playerRef = useRef({
    x: 150,
    y: 310,
    vy: 0,
    jumps: 0,
    invuln: 0,
    tilt: 0,
  });

  const entitiesRef = useRef<Entity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const spawnTimerRef = useRef({ orb: 0, spike: 0, eventDist: 85 });

  const syncStats = useCallback((next: typeof stats) => {
    statsRef.current = next;
    setStats(next);
  }, []);

  const setGamePhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? '' : cur));
    }, 1800);
  }, []);

  const resetGame = useCallback(() => {
    playerRef.current = { x: 150, y: 310, vy: 0, jumps: 0, invuln: 0, tilt: 0 };
    entitiesRef.current = [];
    particlesRef.current = [];
    spawnTimerRef.current = { orb: 0.4, spike: 1.5, eventDist: 80 };
    goalShownRef.current = false;
    setActiveEvent(null);
    syncStats({
      score: 0,
      orbs: 0,
      events: 0,
      distance: 0,
      hearts: 3,
      shield: false,
      endless: false,
    });
    setGamePhase('playing');
  }, [setGamePhase, syncStats]);

  const jump = useCallback(() => {
    if (phaseRef.current === 'ready') {
      resetGame();
      return;
    }
    if (phaseRef.current !== 'playing') return;
    const p = playerRef.current;
    if (p.jumps < 2) {
      p.vy = p.jumps === 0 ? -570 : -500;
      p.jumps += 1;
      for (let i = 0; i < 6; i++) {
        particlesRef.current.push({
          x: p.x - 10,
          y: p.y + 12,
          vx: -60 - Math.random() * 80,
          vy: (Math.random() - 0.5) * 90,
          life: 1,
          color: p.jumps === 2 ? '#38bdf8' : '#2dd4bf',
        });
      }
    }
  }, [resetGame]);

  const pickChoice = (choice: MonopolyChoice) => {
    if (choice.goTv) {
      window.location.href = tvUrl;
      return;
    }
    const cur = statsRef.current;
    const next = {
      ...cur,
      score: cur.score + (choice.score ?? 0),
      orbs: cur.orbs + (choice.collect ?? 0),
      events: cur.events + 1,
      hearts: choice.heal ? Math.min(3, cur.hearts + 1) : cur.hearts,
      shield: choice.shield ? true : cur.shield,
    };
    syncStats(next);
    setActiveEvent(null);
    flashToast(choice.effectText[lang]);

    if (
      !goalShownRef.current &&
      next.orbs >= GOAL_ORBS &&
      next.events >= GOAL_EVENTS &&
      next.distance >= GOAL_DIST
    ) {
      goalShownRef.current = true;
      setGamePhase('goal');
    } else {
      setGamePhase('playing');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'ready') {
          e.preventDefault();
          jump();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 960;
    const H = 400;
    const GROUND_Y = 328;
    let rafId = 0;
    let last = performance.now();
    let scrollBg = 0;
    let hudAccum = 0;

    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 97) % W,
      y: 26 + ((i * 53) % 190),
      r: 1 + (i % 2) * 0.8,
    }));

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // 背景天空渐变
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070c18');
      sky.addColorStop(0.6, '#0d1a2e');
      sky.addColorStop(1, '#102438');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 极光柔带
      const aurora = ctx.createRadialGradient(W * 0.72, 70, 20, W * 0.72, 70, 320);
      aurora.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
      aurora.addColorStop(0.5, 'rgba(56, 189, 248, 0.12)');
      aurora.addColorStop(1, 'transparent');
      ctx.fillStyle = aurora;
      ctx.fillRect(0, 0, W, H);

      // 星点
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (const s of stars) {
        const sx = (s.x - scrollBg * 0.12 + W * 100) % W;
        ctx.beginPath();
        ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 地面发光轨道
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(W, GROUND_Y);
      ctx.stroke();

      // 轨道网格透视线
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = -((scrollBg * 1.1) % 48); gx < W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, GROUND_Y);
        ctx.lineTo(gx - 28, H);
        ctx.stroke();
      }

      const p = playerRef.current;

      if (phaseRef.current === 'playing') {
        const cur = statsRef.current;
        const speed = Math.min(430, 290 + cur.distance * 0.25);
        scrollBg += speed * dt;

        // 玩家物理
        p.vy += 1520 * dt;
        p.y += p.vy * dt;
        if (p.y >= GROUND_Y - 18) {
          p.y = GROUND_Y - 18;
          p.vy = 0;
          p.jumps = 0;
        }
        p.tilt = Math.max(-28, Math.min(26, p.vy * 0.045));
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

        // 距离推进
        const nextDist = cur.distance + speed * dt * 0.065;
        statsRef.current = { ...cur, distance: nextDist };

        // 生成技术能量球
        spawnTimerRef.current.orb -= dt;
        if (spawnTimerRef.current.orb <= 0) {
          spawnTimerRef.current.orb = 0.85 + Math.random() * 0.65;
          const label = TECH_LABELS[Math.floor(Math.random() * TECH_LABELS.length)];
          entitiesRef.current.push({
            x: W + 30,
            y: GROUND_Y - 52 - Math.random() * 118,
            r: 19,
            kind: 'orb',
            label,
            color: '#38bdf8',
          });
        }

        // 生成低矮故障障碍
        spawnTimerRef.current.spike -= dt;
        if (spawnTimerRef.current.spike <= 0) {
          spawnTimerRef.current.spike = 1.65 + Math.random() * 1.15;
          entitiesRef.current.push({
            x: W + 30,
            y: GROUND_Y - 16,
            r: 16,
            kind: 'spike',
            color: '#fb7185',
          });
        }

        // 按里程触发大富翁事件格
        if (nextDist >= spawnTimerRef.current.eventDist) {
          spawnTimerRef.current.eventDist += 95;
          entitiesRef.current.push({
            x: W + 40,
            y: GROUND_Y - 92,
            r: 24,
            kind: 'event',
            label: '🎲',
            color: '#f59e0b',
          });
        }

        // 更新实体碰撞
        for (const ent of entitiesRef.current) {
          ent.x -= speed * dt;
          if (ent.taken) continue;
          const dist = Math.hypot(ent.x - p.x, ent.y - p.y);
          if (dist < ent.r + 18) {
            ent.taken = true;
            if (ent.kind === 'orb') {
              statsRef.current = {
                ...statsRef.current,
                score: statsRef.current.score + 10,
                orbs: statsRef.current.orbs + 1,
              };
              for (let i = 0; i < 8; i++) {
                particlesRef.current.push({
                  x: ent.x,
                  y: ent.y,
                  vx: (Math.random() - 0.5) * 180,
                  vy: (Math.random() - 0.5) * 180,
                  life: 1,
                  color: '#38bdf8',
                });
              }
            } else if (ent.kind === 'event') {
              const ev = EVENTS[eventCursorRef.current % EVENTS.length];
              eventCursorRef.current += 1;
              setActiveEvent(ev);
              syncStats({ ...statsRef.current, distance: Math.floor(statsRef.current.distance) });
              setGamePhase('event');
              break;
            } else if (ent.kind === 'spike' && p.invuln <= 0) {
              if (statsRef.current.shield) {
                statsRef.current = { ...statsRef.current, shield: false };
                p.invuln = 1.1;
                flashToast(lang === 'zh' ? '护盾抵挡了一次故障！' : 'Shield blocked glitch!');
              } else {
                const nextHearts = statsRef.current.hearts - 1;
                statsRef.current = { ...statsRef.current, hearts: nextHearts };
                p.invuln = 1.2;
                if (nextHearts <= 0) {
                  syncStats({ ...statsRef.current, distance: Math.floor(statsRef.current.distance) });
                  setGamePhase('gameover');
                  break;
                }
              }
            }
          }
        }

        entitiesRef.current = entitiesRef.current.filter((e) => e.x > -60 && !e.taken);

        // 检查目标达成
        const sNow = statsRef.current;
        if (
          !goalShownRef.current &&
          sNow.orbs >= GOAL_ORBS &&
          sNow.events >= GOAL_EVENTS &&
          sNow.distance >= GOAL_DIST
        ) {
          goalShownRef.current = true;
          syncStats({ ...sNow, distance: Math.floor(sNow.distance) });
          setGamePhase('goal');
        }

        hudAccum += dt;
        if (hudAccum >= 0.12) {
          hudAccum = 0;
          syncStats({ ...statsRef.current, distance: Math.floor(statsRef.current.distance) });
        }
      }

      // 绘制粒子
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt * 2.4;
        if (pt.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 绘制场景实体
      for (const ent of entitiesRef.current) {
        if (ent.kind === 'orb') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
          ctx.beginPath();
          ctx.arc(ent.x, ent.y, ent.r + 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(ent.x, ent.y, ent.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px ui-monospace, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ent.label ?? 'AI', ent.x, ent.y);
        } else if (ent.kind === 'event') {
          ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
          ctx.beginPath();
          ctx.arc(ent.x, ent.y, ent.r + 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(254, 243, 199, 0.25)';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(ent.x - 20, ent.y - 20, 40, 40, 11);
          ctx.fill();
          ctx.stroke();

          ctx.font = '18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🎲', ent.x, ent.y + 1);
        } else if (ent.kind === 'spike') {
          ctx.fillStyle = 'rgba(251, 113, 133, 0.9)';
          ctx.beginPath();
          ctx.moveTo(ent.x, ent.y - 18);
          ctx.lineTo(ent.x + 15, GROUND_Y);
          ctx.lineTo(ent.x - 15, GROUND_Y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 绘制主角（液态玻璃纸飞机）
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.tilt * Math.PI) / 180);
      if (p.invuln > 0 && Math.floor(now / 80) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }
      if (statsRef.current.shield) {
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.85)';
        ctx.fillStyle = 'rgba(45, 212, 191, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-16, -13);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-16, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [flashToast, lang, setGamePhase, syncStats]);

  const orbDone = stats.orbs >= GOAL_ORBS;
  const evDone = stats.events >= GOAL_EVENTS;
  const distDone = stats.distance >= GOAL_DIST;

  return (
    <div className="min-h-dvh bg-[#060b16] px-4 pt-20 pb-12 text-white sm:px-6">
      <div className="mx-auto max-w-5xl space-y-5">
        {/* 顶部液态玻璃 HUD 状态栏 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-sky-300 uppercase">
              KENKEN PLAY WORLD
            </p>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">
              {lang === 'zh' ? '纸飞机跑酷 · 大富翁简历漫游' : 'Paper Plane Parkour · Monopoly Adventure'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LiquidGlassButton href={tvUrl} tone="accent" size="sm">
              <span>📺</span>
              <span>{lang === 'zh' ? '电视机世界' : 'TV World'}</span>
            </LiquidGlassButton>
            <LiquidGlassButton href={resumeUrl} size="sm">
              <span>{lang === 'zh' ? '标准简历' : 'Resume'}</span>
            </LiquidGlassButton>
            <LiquidGlassButton href={homeUrl} size="sm">
              <span>{lang === 'zh' ? '回主页' : 'Home'}</span>
            </LiquidGlassButton>
          </div>
        </div>

        {/* 关卡目标与实时数值条 */}
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/15 bg-white/6 px-4 py-3 backdrop-blur-md">
            <p className="text-[11px] text-white/60">{lang === 'zh' ? '得分 / 生命' : 'Score / Hearts'}</p>
            <p className="mt-1 flex items-center justify-between font-mono text-base font-bold">
              <span>{stats.score}</span>
              <span className="text-sm">{'❤️'.repeat(Math.max(0, stats.hearts))}{stats.shield ? ' 🛡️' : ''}</span>
            </p>
          </div>
          <div
            className={`rounded-2xl border px-4 py-3 backdrop-blur-md ${
              orbDone ? 'border-teal-400/50 bg-teal-400/15' : 'border-white/15 bg-white/6'
            }`}
          >
            <p className="text-[11px] text-white/70">{lang === 'zh' ? '目标 1 · 收集碎片' : 'Goal 1 · Collect Orbs'}</p>
            <p className="mt-1 font-mono text-base font-bold">
              {Math.min(stats.orbs, GOAL_ORBS)} / {GOAL_ORBS} {orbDone ? '✓' : ''}
            </p>
          </div>
          <div
            className={`rounded-2xl border px-4 py-3 backdrop-blur-md ${
              evDone ? 'border-amber-400/50 bg-amber-400/15' : 'border-white/15 bg-white/6'
            }`}
          >
            <p className="text-[11px] text-white/70">{lang === 'zh' ? '目标 2 · 大富翁事件' : 'Goal 2 · Chance Cards'}</p>
            <p className="mt-1 font-mono text-base font-bold">
              {Math.min(stats.events, GOAL_EVENTS)} / {GOAL_EVENTS} {evDone ? '✓' : ''}
            </p>
          </div>
          <div
            className={`rounded-2xl border px-4 py-3 backdrop-blur-md ${
              distDone ? 'border-sky-400/50 bg-sky-400/15' : 'border-white/15 bg-white/6'
            }`}
          >
            <p className="text-[11px] text-white/70">{lang === 'zh' ? '目标 3 · 飞行里程' : 'Goal 3 · Distance'}</p>
            <p className="mt-1 font-mono text-base font-bold">
              {stats.distance}m / {GOAL_DIST}m {distDone ? '✓' : ''}
            </p>
          </div>
        </div>

        {/* 游戏主画布舞台 */}
        <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-[#070c18] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
          <canvas
            ref={canvasRef}
            width={960}
            height={400}
            onPointerDown={jump}
            className="block aspect-[12/5] w-full cursor-pointer select-none touch-none"
          />

          {/* 实时事件反馈 Toast */}
          {toast && (
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full border border-white/30 bg-black/55 px-4 py-1.5 text-xs font-medium text-sky-200 backdrop-blur-md">
              {toast}
            </div>
          )}

          {/* 开始覆盖层 */}
          {phase === 'ready' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-6 text-center backdrop-blur-xs">
              <p className="font-mono text-xs text-sky-300">
                {lang === 'zh' ? 'SPACE / ↑ / 点击画面跳跃（支持二段跳）' : 'SPACE / ↑ / TAP TO JUMP (DOUBLE JUMP)'}
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                {lang === 'zh' ? '收集技术碎片 · 撞击 🎲 触发大富翁事件' : 'Collect Tech Orbs · Hit 🎲 for Monopoly Events'}
              </h2>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <LiquidGlassButton onClick={resetGame} tone="accent">
                  <span>✈</span>
                  <span>{lang === 'zh' ? '起飞开始跑酷' : 'Launch Run'}</span>
                </LiquidGlassButton>
                <LiquidGlassButton href={tvUrl}>
                  <span>📺</span>
                  <span>{lang === 'zh' ? '直接逛电视机世界' : 'Go to TV World'}</span>
                </LiquidGlassButton>
              </div>
            </div>
          )}

          {/* 大富翁随机事件液态玻璃弹窗 */}
          {phase === 'event' && activeEvent && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <div className="w-full max-w-lg rounded-3xl border border-white/30 bg-slate-900/80 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                <span className="inline-block rounded-full bg-amber-400/20 px-3 py-0.5 font-mono text-xs font-semibold text-amber-300">
                  {activeEvent.tag[lang]}
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">{activeEvent.title[lang]}</h3>
                <p className="mt-1.5 text-sm leading-6 text-white/75">{activeEvent.desc[lang]}</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {activeEvent.choices.map((ch, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => pickChoice(ch)}
                      className="rounded-2xl border border-white/25 bg-white/10 p-3.5 text-left transition duration-200 hover:scale-[1.02] hover:border-sky-400/70 hover:bg-white/15 active:scale-[0.97]"
                    >
                      <p className="text-sm font-semibold text-white">{ch.label[lang]}</p>
                      <p className="mt-1 font-mono text-xs text-sky-300">{ch.effectText[lang]}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 目标达成通关面板 */}
          {phase === 'goal' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
              <div className="w-full max-w-lg rounded-3xl border border-teal-300/40 bg-slate-900/85 p-6 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-xl">
                <p className="font-mono text-xs font-semibold tracking-widest text-teal-300">
                  MISSION COMPLETE
                </p>
                <h3 className="mt-2 text-2xl font-bold text-white">
                  {lang === 'zh' ? '🎉 全部目标已达成！' : '🎉 All Goals Cleared!'}
                </h3>
                <p className="mt-2 text-sm text-white/75">
                  {lang === 'zh'
                    ? `总分 ${stats.score} · 已收集 ${stats.orbs} 枚技术碎片 · 触发 ${stats.events} 次大富翁事件。下一步去哪？`
                    : `Score ${stats.score} · ${stats.orbs} Orbs · ${stats.events} Events. Choose your next stop:`}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <LiquidGlassButton href={tvUrl} tone="accent">
                    <span>📺</span>
                    <span>{lang === 'zh' ? '进入电视机世界' : 'Enter TV World'}</span>
                  </LiquidGlassButton>
                  <LiquidGlassButton
                    onClick={() => {
                      syncStats({ ...statsRef.current, endless: true });
                      setGamePhase('playing');
                    }}
                  >
                    <span>▶</span>
                    <span>{lang === 'zh' ? '继续无尽跑酷' : 'Keep Running'}</span>
                  </LiquidGlassButton>
                  <LiquidGlassButton href={homeUrl}>
                    <span>{lang === 'zh' ? '回到主页' : 'Back Home'}</span>
                  </LiquidGlassButton>
                </div>
              </div>
            </div>
          )}

          {/* 生命归零快速重开 */}
          {phase === 'gameover' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-3xl border border-white/25 bg-slate-900/85 p-6 text-center backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white">
                  {lang === 'zh' ? '纸飞机电量耗尽啦' : 'Paper Plane Out of Battery'}
                </h3>
                <p className="mt-2 font-mono text-xs text-white/70">
                  SCORE {stats.score} · {stats.distance}m · {stats.orbs} ORBS
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <LiquidGlassButton onClick={resetGame} tone="accent">
                    <span>↻</span>
                    <span>{lang === 'zh' ? '再来一局' : 'Play Again'}</span>
                  </LiquidGlassButton>
                  <LiquidGlassButton href={tvUrl}>
                    <span>📺</span>
                    <span>{lang === 'zh' ? '去电视机世界' : 'Visit TV World'}</span>
                  </LiquidGlassButton>
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="text-center font-mono text-xs text-white/50">
          {lang === 'zh'
            ? '提示：按空格 / 方向键上 / 点击屏幕可二段跳 · 达成 3 项小目标即可解锁下一站或继续无尽模式'
            : 'Tip: Space / Up / Tap for double jump · Complete all 3 goals to unlock the next world or play endlessly'}
        </p>
      </div>
    </div>
  );
}
