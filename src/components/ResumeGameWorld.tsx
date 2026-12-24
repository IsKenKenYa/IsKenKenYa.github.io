import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '../i18n/ui';
import { notify } from '../lib/notify';
import { Link, useRouter } from '../lib/router';
import { GlassActionButton } from './liquid-glass/glass-action-button';
import { GlassButton } from './liquid-glass/glass-button';
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from './liquid-glass/glass-button-group';
import { GlassCard } from './liquid-glass/glass-card';
import { GlassCounter } from './liquid-glass/glass-counter';
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from './liquid-glass/glass-dialog';
import { GlassSurfaceProvider } from './liquid-glass/glass-surface';
import { GlassTabs } from './liquid-glass/glass-tabs';

interface Props {
  lang: Lang;
  homeUrl: string;
  resumeUrl: string;
  tvUrl: string;
}

type SpeedPreset = 'chill' | 'normal' | 'turbo';
type Phase = 'ready' | 'playing' | 'paused' | 'event' | 'goal' | 'gameover';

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
  tileIndex: number;
  tileName: { zh: string; en: string };
  tag: { zh: string; en: string };
  title: { zh: string; en: string };
  desc: { zh: string; en: string };
  choices: [MonopolyChoice, MonopolyChoice];
}

const BOARD_TILES = [
  { zh: '发版机遇', en: 'Release' },
  { zh: '容错突发', en: 'Failover' },
  { zh: '开源彩蛋', en: 'Stars' },
  { zh: '插件隔离', en: 'Kernel' },
  { zh: '电视信号', en: 'TV Warp' },
] as const;

const EVENTS: MonopolyEvent[] = [
  {
    id: 'woowu-release',
    tileIndex: 0,
    tileName: { zh: '机遇格 · 01', en: 'CHANCE · 01' },
    tag: { zh: '大富翁 · 发版机遇格', en: 'MONOPOLY · RELEASE CHANCE' },
    title: { zh: 'WoowuAgent 0.1.9 商用发布在即', en: 'WoowuAgent v0.1.9 Ready to Ship' },
    desc: {
      zh: '1,100+ 自动化测试全部通过，545 个前向迁移校验完毕，请决定你的部署策略：',
      en: '1,100+ tests passed and 545 forward migrations verified. Pick your move:',
    },
    choices: [
      {
        label: { zh: '双环境一键发布', en: 'Dual-env Deploy' },
        effectText: { zh: '+35 分 · 晶体 +2', en: '+35 pts · +2 Orbs' },
        score: 35,
        collect: 2,
      },
      {
        label: { zh: '海外节点护航上线', en: 'Enable Global Guard' },
        effectText: { zh: '能量护盾 · +20 分', en: 'Gain Shield · +20 pts' },
        score: 20,
        shield: true,
      },
    ],
  },
  {
    id: 'visionflow-breaker',
    tileIndex: 1,
    tileName: { zh: '突发格 · 02', en: 'INCIDENT · 02' },
    tag: { zh: '大富翁 · 线上突发格', en: 'MONOPOLY · INCIDENT TILE' },
    title: { zh: 'VisionFlow 上游生图供应商响应变慢', en: 'VisionFlow Upstream Latency Spike' },
    desc: {
      zh: '跨境电商批量生图队列正在高峰期，立即选择容错方案保护创作体验：',
      en: 'Batch e-commerce jobs are surging while an upstream provider slows down:',
    },
    choices: [
      {
        label: { zh: '触发多供应商熔断降级', en: 'Multi-provider Failover' },
        effectText: { zh: '+30 分 · 晶体 +1', en: '+30 pts · +1 Orb' },
        score: 30,
        collect: 1,
      },
      {
        label: { zh: '预授权额度自动释放', en: 'Auto-release Pre-auth' },
        effectText: { zh: '恢复 1 颗心 · +20 分', en: '+1 Heart · +20 pts' },
        score: 20,
        heal: true,
      },
    ],
  },
  {
    id: 'kenpanel-star',
    tileIndex: 2,
    tileName: { zh: '彩蛋格 · 03', en: 'BONUS · 03' },
    tag: { zh: '大富翁 · 开源社区格', en: 'MONOPOLY · COMMUNITY TILE' },
    title: { zh: 'KenPanel 五端开源客户端收获社区好评', en: 'KenPanel Community Surge' },
    desc: {
      zh: '34 个运维模块和 425+ 端点稳定覆盖五端，社区提来新贡献：',
      en: '34 ops modules and 425+ endpoints running across 5 OSes:',
    },
    choices: [
      {
        label: { zh: '发布新版本与脱敏日志', en: 'Ship Safe Logs Release' },
        effectText: { zh: '能量护盾 · +30 分', en: 'Gain Shield · +30 pts' },
        score: 30,
        shield: true,
      },
      {
        label: { zh: '合并多端适配 PR', en: 'Merge Multi-OS PR' },
        effectText: { zh: '晶体 +2 · +25 分', en: '+2 Orbs · +25 pts' },
        score: 25,
        collect: 2,
      },
    ],
  },
  {
    id: 'kenfutwork-plugin',
    tileIndex: 3,
    tileName: { zh: '架构格 · 04', en: 'KERNEL · 04' },
    tag: { zh: '大富翁 · 架构考验格', en: 'MONOPOLY · ARCHITECTURE TILE' },
    title: { zh: 'KenFutWork 迎来第三方插件接入', en: 'Third-party Plugin for KenFutWork' },
    desc: {
      zh: '第三方插件需要扩展工具和界面面板，如何守住核心与密钥边界？',
      en: 'A plugin asks to register tools and UI panels without touching the kernel:',
    },
    choices: [
      {
        label: { zh: '四面能力沙箱隔离', en: '4-Surface Isolation' },
        effectText: { zh: '+35 分 · 晶体 +1', en: '+35 pts · +1 Orb' },
        score: 35,
        collect: 1,
      },
      {
        label: { zh: 'BYOK AES-256 加密锁', en: 'BYOK AES-256 Vault' },
        effectText: { zh: '能量护盾 · +25 分', en: 'Gain Shield · +25 pts' },
        score: 25,
        shield: true,
      },
    ],
  },
  {
    id: 'tv-signal',
    tileIndex: 4,
    tileName: { zh: '传送格 · 05', en: 'PORTAL · 05' },
    tag: { zh: '隐藏频道 · 电视机信号格', en: 'HIDDEN SIGNAL · CRT PORTAL' },
    title: { zh: '前方发现「满屏复古电视机世界」信号！', en: 'CRT Television World Signal Found!' },
    desc: {
      zh: '星海深处浮现出一整面发光的 CRT 电视墙，正在轮播全部核心作品，要拿起遥控器换台看看吗？',
      en: 'A room stacked with glowing CRT televisions broadcasting every project appeared ahead:',
    },
    choices: [
      {
        label: { zh: '立即穿越进电视机世界', en: 'Warp to CRT TV World' },
        effectText: { zh: '手持液态玻璃遥控器换台', en: 'Grab the Liquid Glass remote' },
        goTv: true,
      },
      {
        label: { zh: '收下信号晶体继续跑酷', en: 'Collect Signal & Run' },
        effectText: { zh: '+45 分 · 晶体 +2', en: '+45 pts · +2 Orbs' },
        score: 45,
        collect: 2,
      },
    ],
  },
];

const TECH_LABELS = ['TS', 'Next', 'AI', 'MCP', 'PG', 'Flutter', 'Rust', 'Redis'];
const GOAL_ORBS = 8;
const GOAL_EVENTS = 2;
const GOAL_DIST = 260;

const SPEED_MULT: Record<SpeedPreset, number> = {
  chill: 0.84,
  normal: 1,
  turbo: 1.24,
};

interface Entity {
  x: number;
  y: number;
  r: number;
  kind: 'orb' | 'event' | 'spike';
  label?: string;
  phaseOffset: number;
  taken?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

const DARK_DIALOG_OPTICS = {
  tintColor: '#0c1322',
  dark: { tintColor: '#0c1322' },
};

export default function ResumeGameWorld({ lang, homeUrl, resumeUrl, tvUrl }: Props) {
  const { navigate } = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>('ready');
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>('normal');
  const [stats, setStats] = useState({
    score: 0,
    orbs: 0,
    events: 0,
    distance: 0,
    hearts: 3,
    shield: false,
    endless: false,
    lastDice: 0,
  });
  const [activeEvent, setActiveEvent] = useState<MonopolyEvent | null>(null);

  const phaseRef = useRef<Phase>('ready');
  const speedPresetRef = useRef<SpeedPreset>('normal');
  const statsRef = useRef(stats);
  const eventCursorRef = useRef(0);
  const goalShownRef = useRef(false);

  const playerRef = useRef({
    x: 180,
    y: 0,
    vy: 0,
    jumps: 0,
    invuln: 0,
    tilt: 0,
    trailTimer: 0,
  });

  const entitiesRef = useRef<Entity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const popupsRef = useRef<FloatingText[]>([]);
  const spawnTimerRef = useRef({ orb: 0.4, spike: 1.6, eventDist: 75 });

  useEffect(() => {
    speedPresetRef.current = speedPreset;
  }, [speedPreset]);

  const syncStats = useCallback((next: typeof stats) => {
    statsRef.current = next;
    setStats(next);
  }, []);

  const setGamePhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const computeGroundY = (height: number) => Math.max(180, Math.min(height - 64, height * 0.76));

  const resetGame = useCallback(() => {
    const groundY = computeGroundY(window.innerHeight);
    playerRef.current = {
      x: Math.min(220, window.innerWidth * 0.22),
      y: groundY - 22,
      vy: 0,
      jumps: 0,
      invuln: 0,
      tilt: 0,
      trailTimer: 0,
    };
    entitiesRef.current = [];
    particlesRef.current = [];
    popupsRef.current = [];
    spawnTimerRef.current = { orb: 0.35, spike: 1.7, eventDist: 75 };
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
      lastDice: 0,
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
      p.vy = p.jumps === 0 ? -620 : -540;
      p.jumps += 1;
      for (let i = 0; i < 10; i++) {
        particlesRef.current.push({
          x: p.x - 14,
          y: p.y + 8,
          vx: -80 - Math.random() * 110,
          vy: (Math.random() - 0.5) * 120,
          life: 1,
          size: 2.5 + Math.random() * 2,
          color: p.jumps === 2 ? '#38bdf8' : '#2dd4bf',
        });
      }
    }
  }, [resetGame]);

  const pickChoice = (choice: MonopolyChoice) => {
    if (choice.goTv) {
      navigate(tvUrl);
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
    notify.success(choice.label[lang], { description: choice.effectText[lang] });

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
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"], dialog')) return;
      if (document.querySelector('dialog[open]')) return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'ready') {
          e.preventDefault();
          jump();
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (phaseRef.current === 'playing') setGamePhase('paused');
        else if (phaseRef.current === 'paused') setGamePhase('playing');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jump, setGamePhase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let GROUND_Y = computeGroundY(H);
    let rafId = 0;
    let last = performance.now();
    let scrollBg = 0;
    let hudAccum = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      GROUND_Y = computeGroundY(H);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      playerRef.current.x = Math.min(220, W * 0.2);
      if (playerRef.current.y === 0 || playerRef.current.y > GROUND_Y - 22) {
        playerRef.current.y = GROUND_Y - 22;
      }
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const stars = Array.from({ length: 84 }, (_, i) => ({
      x: (i * 173) % 1800,
      y: 36 + ((i * 89) % 420),
      r: 1 + (i % 3) * 0.7,
      twinkle: i * 0.7,
    }));

    const buildings = Array.from({ length: 24 }, (_, i) => ({
      x: i * 110,
      w: 54 + (i % 4) * 18,
      h: 60 + ((i * 47) % 130),
    }));

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      const timeSec = now * 0.001;
      last = now;

      // 全屏深蓝极光夜空渐变
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#040814');
      sky.addColorStop(0.52, '#0a1628');
      sky.addColorStop(1, '#0e223a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 动态极光彩带（供上方 live GlassCard 折射色彩）
      const a1 = ctx.createRadialGradient(
        W * 0.28 + Math.sin(timeSec * 0.4) * 80,
        H * 0.2,
        24,
        W * 0.28,
        H * 0.2,
        W * 0.42,
      );
      a1.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
      a1.addColorStop(0.55, 'rgba(14, 165, 233, 0.1)');
      a1.addColorStop(1, 'transparent');
      ctx.fillStyle = a1;
      ctx.fillRect(0, 0, W, H);

      const a2 = ctx.createRadialGradient(
        W * 0.78 + Math.cos(timeSec * 0.35) * 70,
        H * 0.26,
        20,
        W * 0.78,
        H * 0.26,
        W * 0.38,
      );
      a2.addColorStop(0, 'rgba(45, 212, 191, 0.24)');
      a2.addColorStop(0.55, 'rgba(245, 158, 11, 0.08)');
      a2.addColorStop(1, 'transparent');
      ctx.fillStyle = a2;
      ctx.fillRect(0, 0, W, H);

      // 闪烁星点
      for (const s of stars) {
        const sx = (s.x - scrollBg * 0.08 + 18000) % Math.max(W, 1200);
        const alpha = 0.35 + 0.45 * Math.abs(Math.sin(timeSec * 1.4 + s.twinkle));
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, Math.min(s.y, GROUND_Y - 40), s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 远景城市天际线剪影（视差滚动）
      const citySpan = buildings.length * 110;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      for (const b of buildings) {
        let bx = (b.x - scrollBg * 0.24) % citySpan;
        if (bx < -120) bx += citySpan;
        ctx.fillRect(bx, GROUND_Y - b.h, b.w, b.h);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        for (let wy = GROUND_Y - b.h + 12; wy < GROUND_Y - 14; wy += 18) {
          ctx.fillRect(bx + 10, wy, b.w - 20, 4);
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      }

      // 发光玻璃跑道地面
      const floor = ctx.createLinearGradient(0, GROUND_Y, 0, H);
      floor.addColorStop(0, 'rgba(12, 24, 44, 0.96)');
      floor.addColorStop(1, '#040812');
      ctx.fillStyle = floor;
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(W, GROUND_Y);
      ctx.stroke();

      // 透视跑道标线
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.lineWidth = 1;
      for (let gx = -((scrollBg * 1.15) % 64); gx < W + 64; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, GROUND_Y);
        ctx.lineTo(gx - 56, H);
        ctx.stroke();
      }

      const p = playerRef.current;

      if (phaseRef.current === 'ready') {
        scrollBg += 70 * dt;
        p.y = GROUND_Y - 70 + Math.sin(timeSec * 3) * 14;
        p.tilt = Math.cos(timeSec * 3) * 6;
      }

      if (phaseRef.current === 'playing') {
        const cur = statsRef.current;
        const speed = Math.min(540, (320 + cur.distance * 0.28) * SPEED_MULT[speedPresetRef.current]);
        scrollBg += speed * dt;

        // 玩家物理
        p.vy += 1640 * dt;
        p.y += p.vy * dt;
        if (p.y >= GROUND_Y - 22) {
          p.y = GROUND_Y - 22;
          p.vy = 0;
          p.jumps = 0;
        }
        p.tilt = Math.max(-28, Math.min(26, p.vy * 0.042));
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

        // 连续飞行微粒尾迹
        p.trailTimer += dt;
        if (p.trailTimer >= 0.045) {
          p.trailTimer = 0;
          particlesRef.current.push({
            x: p.x - 16,
            y: p.y + (Math.random() - 0.5) * 6,
            vx: -speed * 0.45,
            vy: (Math.random() - 0.5) * 16,
            life: 0.7,
            size: 2.2,
            color: '#7dd3fc',
          });
        }

        const nextDist = cur.distance + speed * dt * 0.068;
        statsRef.current = { ...cur, distance: nextDist };

        // 生成技术能量晶体
        spawnTimerRef.current.orb -= dt;
        if (spawnTimerRef.current.orb <= 0) {
          spawnTimerRef.current.orb = 0.72 + Math.random() * 0.58;
          const label = TECH_LABELS[Math.floor(Math.random() * TECH_LABELS.length)];
          entitiesRef.current.push({
            x: W + 40,
            y: GROUND_Y - 62 - Math.random() * 140,
            r: 22,
            kind: 'orb',
            label,
            phaseOffset: Math.random() * Math.PI * 2,
          });
        }

        // 生成低矮红光故障障碍
        spawnTimerRef.current.spike -= dt;
        if (spawnTimerRef.current.spike <= 0) {
          spawnTimerRef.current.spike = (1.55 + Math.random() * 1.1) / SPEED_MULT[speedPresetRef.current];
          entitiesRef.current.push({
            x: W + 40,
            y: GROUND_Y - 20,
            r: 18,
            kind: 'spike',
            phaseOffset: 0,
          });
        }

        // 按里程触发大富翁骰子机遇门
        if (nextDist >= spawnTimerRef.current.eventDist) {
          spawnTimerRef.current.eventDist += 92;
          entitiesRef.current.push({
            x: W + 60,
            y: GROUND_Y - 108,
            r: 28,
            kind: 'event',
            label: '🎲',
            phaseOffset: Math.random() * Math.PI * 2,
          });
        }

        // 实体更新与碰撞
        for (const ent of entitiesRef.current) {
          ent.x -= speed * dt;
          if (ent.taken) continue;
          const hoverY =
            ent.kind === 'spike' ? ent.y : ent.y + Math.sin(timeSec * 4 + ent.phaseOffset) * 7;
          const dist = Math.hypot(ent.x - p.x, hoverY - p.y);
          if (dist < ent.r + 22) {
            ent.taken = true;
            if (ent.kind === 'orb') {
              statsRef.current = {
                ...statsRef.current,
                score: statsRef.current.score + 10,
                orbs: statsRef.current.orbs + 1,
              };
              popupsRef.current.push({
                x: ent.x,
                y: hoverY - 16,
                text: `+10 ${ent.label}`,
                life: 1,
                color: '#7dd3fc',
              });
              for (let i = 0; i < 10; i++) {
                particlesRef.current.push({
                  x: ent.x,
                  y: hoverY,
                  vx: (Math.random() - 0.5) * 200,
                  vy: (Math.random() - 0.5) * 200,
                  life: 1,
                  size: 3,
                  color: '#38bdf8',
                });
              }
            } else if (ent.kind === 'event') {
              const ev = EVENTS[eventCursorRef.current % EVENTS.length];
              const dice = 1 + (eventCursorRef.current % 6);
              eventCursorRef.current += 1;
              setActiveEvent(ev);
              syncStats({
                ...statsRef.current,
                distance: Math.floor(statsRef.current.distance),
                lastDice: dice,
              });
              setGamePhase('event');
              break;
            } else if (ent.kind === 'spike' && p.invuln <= 0) {
              if (statsRef.current.shield) {
                statsRef.current = { ...statsRef.current, shield: false };
                p.invuln = 1.1;
                popupsRef.current.push({
                  x: p.x,
                  y: p.y - 26,
                  text: 'SHIELD!',
                  life: 1,
                  color: '#2dd4bf',
                });
                notify.info(lang === 'zh' ? '护盾抵挡了一次故障！' : 'Shield blocked a glitch!');
              } else {
                const nextHearts = statsRef.current.hearts - 1;
                statsRef.current = { ...statsRef.current, hearts: nextHearts };
                p.invuln = 1.25;
                popupsRef.current.push({
                  x: p.x,
                  y: p.y - 26,
                  text: '-1 ♥',
                  life: 1,
                  color: '#fb7185',
                });
                if (nextHearts <= 0) {
                  syncStats({ ...statsRef.current, distance: Math.floor(statsRef.current.distance) });
                  setGamePhase('gameover');
                  break;
                }
              }
            }
          }
        }

        entitiesRef.current = entitiesRef.current.filter((e) => e.x > -80 && !e.taken);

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
        if (hudAccum >= 0.14) {
          hudAccum = 0;
          syncStats({ ...statsRef.current, distance: Math.floor(statsRef.current.distance) });
        }
      }

      // 绘制粒子
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt * 2.1;
        if (pt.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 绘制场景实体
      for (const ent of entitiesRef.current) {
        const ey =
          ent.kind === 'spike' ? ent.y : ent.y + Math.sin(timeSec * 4 + ent.phaseOffset) * 7;

        if (ent.kind === 'orb') {
          const glow = ctx.createRadialGradient(ent.x, ey, 4, ent.x, ey, ent.r + 12);
          glow.addColorStop(0, 'rgba(125, 211, 252, 0.55)');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(ent.x, ey, ent.r + 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.92)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(ent.x, ey, ent.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px ui-monospace, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ent.label ?? 'AI', ent.x, ey);
        } else if (ent.kind === 'event') {
          const halo = ctx.createRadialGradient(ent.x, ey, 6, ent.x, ey, ent.r + 18);
          halo.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
          halo.addColorStop(1, 'transparent');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(ent.x, ey, ent.r + 18, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(254, 243, 199, 0.24)';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(ent.x - 24, ey - 24, 48, 48, 14);
          ctx.fill();
          ctx.stroke();

          ctx.font = '22px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🎲', ent.x, ey + 1);
        } else if (ent.kind === 'spike') {
          ctx.fillStyle = 'rgba(251, 113, 133, 0.95)';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(ent.x, ey - 20);
          ctx.lineTo(ent.x + 17, GROUND_Y);
          ctx.lineTo(ent.x - 17, GROUND_Y);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // 飘字反馈
      for (let i = popupsRef.current.length - 1; i >= 0; i--) {
        const pop = popupsRef.current[i];
        pop.y -= 48 * dt;
        pop.life -= dt * 1.3;
        if (pop.life <= 0) {
          popupsRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = pop.life;
        ctx.fillStyle = pop.color;
        ctx.font = 'bold 13px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      // 绘制主角（液态发光纸飞机）
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.tilt * Math.PI) / 180);
      if (p.invuln > 0 && Math.floor(now / 80) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }
      if (statsRef.current.shield) {
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.9)';
        ctx.fillStyle = 'rgba(45, 212, 191, 0.16)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.shadowColor = 'rgba(56, 189, 248, 0.7)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-18, -15);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-18, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [lang, setGamePhase, syncStats]);

  const orbDone = stats.orbs >= GOAL_ORBS;
  const evDone = stats.events >= GOAL_EVENTS;
  const distDone = stats.distance >= GOAL_DIST;

  return (
    <GlassSurfaceProvider surface="liquid">
      <div data-dark-stage="" className="dark relative min-h-dvh w-full overflow-hidden bg-[#040814] text-white">
        {/* 全屏实时互动跑酷舞台 */}
        <canvas
          ref={canvasRef}
          onPointerDown={jump}
          className="fixed inset-0 z-0 h-full w-full cursor-pointer select-none touch-none"
        />

        {/* 顶部悬浮真实液态玻璃 HUD 控制台 */}
        <div className="pointer-events-none relative z-10 mx-auto max-w-6xl px-4 pt-20 pb-28 sm:px-6">
          <div className="pointer-events-auto grid gap-3 lg:grid-cols-[1.4fr_1fr]">
            {/* 左侧：滚轮计数器得分 / 晶体 / 里程 + 目标条 */}
            <GlassCard surface="frosted" className="rounded-[28px] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-5">
                  <div>
                    <p className="font-mono text-[10px] tracking-widest opacity-65 uppercase">
                      {lang === 'zh' ? '当前得分' : 'SCORE'}
                    </p>
                    <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums">
                      <GlassCounter value={stats.score} />
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-widest opacity-65 uppercase">
                      {lang === 'zh' ? '飞行里程' : 'DISTANCE'}
                    </p>
                    <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums">
                      <GlassCounter value={stats.distance} />
                      <span className="ml-0.5 text-sm opacity-65">m</span>
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-widest opacity-65 uppercase">
                      {lang === 'zh' ? '生命 / 护盾' : 'VITALS'}
                    </p>
                    <p className="mt-1 text-base tracking-wider">
                      {'♥'.repeat(Math.max(0, stats.hearts))}
                      {stats.shield ? ' 🛡' : ''}
                    </p>
                  </div>
                </div>

                {/* 三个简单目标进度条 */}
                <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:min-w-[290px]">
                  <div className={`rounded-2xl border px-3 py-1.5 ${orbDone ? 'border-teal-400/60 bg-teal-400/20' : 'border-white/15 bg-white/8'}`}>
                    <p className="text-[10px] opacity-75">{lang === 'zh' ? '技能晶体' : 'Orbs'}</p>
                    <p className="font-mono text-xs font-bold">
                      {Math.min(stats.orbs, GOAL_ORBS)}/{GOAL_ORBS} {orbDone ? '✓' : ''}
                    </p>
                  </div>
                  <div className={`rounded-2xl border px-3 py-1.5 ${evDone ? 'border-amber-400/60 bg-amber-400/20' : 'border-white/15 bg-white/8'}`}>
                    <p className="text-[10px] opacity-75">{lang === 'zh' ? '大富翁' : 'Events'}</p>
                    <p className="font-mono text-xs font-bold">
                      {Math.min(stats.events, GOAL_EVENTS)}/{GOAL_EVENTS} {evDone ? '✓' : ''}
                    </p>
                  </div>
                  <div className={`rounded-2xl border px-3 py-1.5 ${distDone ? 'border-sky-400/60 bg-sky-400/20' : 'border-white/15 bg-white/8'}`}>
                    <p className="text-[10px] opacity-75">{lang === 'zh' ? '飞行目标' : 'Goal'}</p>
                    <p className="font-mono text-xs font-bold">
                      {Math.min(stats.distance, GOAL_DIST)}m {distDone ? '✓' : ''}
                    </p>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* 右侧：游戏操控与速度档位玻璃组 */}
            <GlassCard surface="frosted" className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] p-4 sm:p-5">
              <GlassTabs
                aria-label={lang === 'zh' ? '跑酷速度' : 'Run Speed'}
                size="sm"
                value={speedPreset}
                onValueChange={(v) => setSpeedPreset(v as SpeedPreset)}
                options={[
                  { value: 'chill', label: lang === 'zh' ? '轻松' : 'Chill' },
                  { value: 'normal', label: lang === 'zh' ? '标准' : 'Normal' },
                  { value: 'turbo', label: lang === 'zh' ? '极速' : 'Turbo' },
                ]}
              />

              <GlassButtonGroup size="sm" aria-label={lang === 'zh' ? '游戏控制' : 'Game Controls'}>
                <GlassButtonGroupItem
                  onClick={() => {
                    if (phase === 'playing') setGamePhase('paused');
                    else if (phase === 'paused') setGamePhase('playing');
                    else resetGame();
                  }}
                >
                  {phase === 'playing'
                    ? lang === 'zh'
                      ? '暂停'
                      : 'Pause'
                    : lang === 'zh'
                      ? '继续'
                      : 'Play'}
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem onClick={resetGame}>
                  {lang === 'zh' ? '重开' : 'Reset'}
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem asChild>
                  <Link href={tvUrl}>{lang === 'zh' ? '电视墙' : 'TV Room'}</Link>
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </GlassCard>
          </div>

          {/* 起飞准备面板（悬浮于实时极光画布中央的真实 GlassCard） */}
          {(phase === 'ready' || phase === 'paused') && (
            <div className="pointer-events-auto mx-auto mt-14 max-w-xl sm:mt-20">
              <GlassCard surface="frosted" className="rounded-[34px] p-7 text-center sm:p-9">
                <p className="font-mono text-xs font-semibold tracking-[0.2em] text-sky-300 uppercase">
                  {phase === 'paused' ? 'PAUSED' : 'PAPER PLANE PARKOUR · MONOPOLY'}
                </p>
                <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  {phase === 'paused'
                    ? lang === 'zh'
                      ? '飞行已暂停'
                      : 'Flight Paused'
                    : lang === 'zh'
                      ? '收集技能晶体 · 触发大富翁事件'
                      : 'Collect Tech Orbs · Trigger Monopoly Tiles'}
                </h1>
                <p className="mt-2.5 text-sm leading-6 opacity-80">
                  {lang === 'zh'
                    ? '点击屏幕任意处或按空格 / ↑ 起跳（支持二段跳）。撞击金色 🎲 骰子门会暂停并弹出大富翁抉择卡，达成三项小目标后可自由继续无尽模式、穿越进电视机世界或回主页。'
                    : 'Tap anywhere or press Space / Up to jump (double jump enabled). Hit golden 🎲 dice gates for Monopoly decision cards; clear the 3 goals to continue endless mode, enter the CRT TV world, or return home.'}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <GlassButton
                    size="lg"
                    material="tinted"
                    className="bg-sky-600 text-white"
                    onClick={() => (phase === 'paused' ? setGamePhase('playing') : resetGame())}
                  >
                    {phase === 'paused'
                      ? lang === 'zh'
                        ? '继续飞行'
                        : 'Resume Flight'
                      : lang === 'zh'
                        ? '起飞开始跑酷'
                        : 'Launch Run'}
                  </GlassButton>
                  <GlassButton asChild size="lg">
                    <Link href={tvUrl}>{lang === 'zh' ? '直达电视机世界' : 'Enter CRT TV World'}</Link>
                  </GlassButton>
                  <GlassButton asChild size="lg">
                    <Link href={resumeUrl}>{lang === 'zh' ? '标准简历' : 'Resume'}</Link>
                  </GlassButton>
                </div>
              </GlassCard>
            </div>
          )}
        </div>

        {/* 大富翁随机事件真实 GlassDialog 弹窗 */}
        <GlassDialog alert open={phase === 'event' && Boolean(activeEvent)}>
          <GlassDialogContent
            data-dark-stage=""
            optics={DARK_DIALOG_OPTICS}
            className="dark w-[min(32rem,calc(100vw-2rem))] border-white/20 bg-[#0c1322]/92 text-white"
          >
            {activeEvent && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-amber-400/20 px-3 py-1 font-mono text-[11px] font-semibold text-amber-300">
                    {activeEvent.tag[lang]}
                  </span>
                  <span className="font-mono text-xs text-white/70">
                    🎲 {stats.lastDice || 6}
                  </span>
                </div>

                {/* 大富翁棋盘格进度条 */}
                <ol className="grid grid-cols-5 gap-1.5">
                  {BOARD_TILES.map((tile, i) => {
                    const current = i === activeEvent.tileIndex;
                    return (
                      <li
                        key={tile.en}
                        className={`rounded-xl border px-1.5 py-1.5 text-center font-mono text-[10px] transition ${
                          current
                            ? 'border-amber-300 bg-amber-400/25 font-bold text-amber-200'
                            : 'border-white/15 bg-white/6 text-white/55'
                        }`}
                      >
                        {tile[lang]}
                      </li>
                    );
                  })}
                </ol>

                <GlassDialogTitle className="text-white">{activeEvent.title[lang]}</GlassDialogTitle>
                <GlassDialogDescription className="text-white/80">
                  {activeEvent.desc[lang]}
                </GlassDialogDescription>

                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {activeEvent.choices.map((choice, idx) => (
                    <GlassButton
                      key={choice.label.en}
                      size="lg"
                      material={idx === 0 ? 'tinted' : 'clear'}
                      className={
                        idx === 0
                          ? 'h-auto min-h-14 flex-col items-start rounded-2xl bg-sky-600 px-4 py-3 text-left text-white'
                          : 'h-auto min-h-14 flex-col items-start rounded-2xl px-4 py-3 text-left'
                      }
                      onClick={() => pickChoice(choice)}
                    >
                      <span className="text-sm font-semibold">{choice.label[lang]}</span>
                      <span className="mt-0.5 font-mono text-[11px] opacity-85">
                        {choice.effectText[lang]}
                      </span>
                    </GlassButton>
                  ))}
                </div>
              </>
            )}
          </GlassDialogContent>
        </GlassDialog>

        {/* 目标达成通关真实 GlassDialog 弹窗 */}
        <GlassDialog alert open={phase === 'goal'}>
          <GlassDialogContent
            data-dark-stage=""
            optics={DARK_DIALOG_OPTICS}
            className="dark w-[min(32rem,calc(100vw-2rem))] border-white/20 bg-[#0c1322]/92 text-white"
          >
            <span className="inline-block w-fit rounded-full bg-teal-400/20 px-3 py-1 font-mono text-[11px] font-semibold text-teal-300">
              MISSION COMPLETE
            </span>
            <GlassDialogTitle className="text-white">
              {lang === 'zh' ? '三项通关目标已全部达成！' : 'All Mission Goals Cleared!'}
            </GlassDialogTitle>
            <GlassDialogDescription className="text-white/80">
              {lang === 'zh'
                ? `本次获得 ${stats.score} 分，收集 ${stats.orbs} 枚技能晶体并完成 ${stats.events} 次大富翁事件。接下来想去哪？`
                : `Scored ${stats.score} pts with ${stats.orbs} tech orbs and ${stats.events} Monopoly events. Choose your next stop:`}
            </GlassDialogDescription>

            <div className="mt-2 flex flex-col gap-2.5">
              <GlassActionButton
                size="lg"
                material="tinted"
                className="w-full justify-center bg-emerald-600 text-white"
                pendingLabel={lang === 'zh' ? '正在调频' : 'Tuning'}
                successLabel={lang === 'zh' ? '已接入电视墙' : 'Connected'}
                onAction={() =>
                  new Promise<void>((resolve) => {
                    window.setTimeout(() => {
                      resolve();
                      window.setTimeout(() => {
                        navigate(tvUrl);
                      }, 280);
                    }, 220);
                  })
                }
              >
                {lang === 'zh' ? '穿越进满屏电视机世界' : 'Enter CRT TV World'}
              </GlassActionButton>

              <div className="grid grid-cols-2 gap-2.5">
                <GlassButton
                  size="lg"
                  onClick={() => {
                    syncStats({ ...statsRef.current, endless: true });
                    setGamePhase('playing');
                  }}
                >
                  {lang === 'zh' ? '继续无尽跑酷' : 'Keep Running'}
                </GlassButton>
                <GlassButton asChild size="lg">
                  <Link href={homeUrl}>{lang === 'zh' ? '回到主页' : 'Back Home'}</Link>
                </GlassButton>
              </div>
            </div>
          </GlassDialogContent>
        </GlassDialog>

        {/* 生命耗尽重开真实 GlassDialog 弹窗 */}
        <GlassDialog alert open={phase === 'gameover'}>
          <GlassDialogContent
            data-dark-stage=""
            optics={DARK_DIALOG_OPTICS}
            className="dark w-[min(28rem,calc(100vw-2rem))] border-white/20 bg-[#0c1322]/92 text-white"
          >
            <GlassDialogTitle className="text-white">
              {lang === 'zh' ? '纸飞机能量耗尽啦' : 'Paper Plane Out of Power'}
            </GlassDialogTitle>
            <GlassDialogDescription className="font-mono text-white/75">
              SCORE {stats.score} · {stats.distance}m · {stats.orbs} ORBS
            </GlassDialogDescription>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <GlassButton
                size="lg"
                material="tinted"
                className="bg-sky-600 text-white"
                onClick={resetGame}
              >
                {lang === 'zh' ? '再来一局' : 'Play Again'}
              </GlassButton>
              <GlassButton asChild size="lg">
                <Link href={tvUrl}>{lang === 'zh' ? '逛电视机世界' : 'Visit TV World'}</Link>
              </GlassButton>
            </div>
            <GlassButton asChild size="md" className="w-full">
              <Link href={homeUrl}>{lang === 'zh' ? '回到主页' : 'Back Home'}</Link>
            </GlassButton>
          </GlassDialogContent>
        </GlassDialog>
      </div>
    </GlassSurfaceProvider>
  );
}
