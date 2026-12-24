/**
 * ============================================================
 *  简历数据 —— 日常只需要编辑这个文件
 * ============================================================
 * 个人信息、技能、经历、教育、荣誉、项目全部集中在这里。
 * 带 zh / en 两个字段的分别是中文版和英文版，两边都要改。
 *
 * 内容口径：只写可验证的事实（如开源仓库里数得出的模块数、
 * 端点数），不写无法核实的百分比与业务指标。
 */

import type { IconName } from './icons';

export type Localized<T> = { zh: T; en: T };

/** HR 岗位视角标签：AI Agent / 全栈 Web / 跨端与系统原生 */
export type TrackId = 'ai' | 'fullstack' | 'native';

export interface ArchitectureLayer {
  label: Localized<string>;
  nodes: string[];
}

export interface TradeoffItem {
  topic: Localized<string>;
  decision: Localized<string>;
}

export interface ProjectMedia {
  /** 演示视频（推荐放 public/media/<slug>/demo.mp4） */
  video?: string;
  /** 视频封面图（可选） */
  poster?: string;
  /** 界面截图（支持点击放大灯箱预览） */
  screenshots?: { src: string; alt: Localized<string> }[];
}


export interface MetricItem {
  value: Localized<string>;
  label: Localized<string>;
  detail: Localized<string>;
}

export interface Project {
  /** 决定详情页地址：/projects/<slug>/ */
  slug: string;
  /** 是否在首页以核心精选卡片展示 */
  featured?: boolean;
  /** 是否出现在标准简历页与机器可读简历中（默认 true） */
  showInResume?: boolean;
  /** 所属岗位视角，供 HR 按方向筛选 */
  tracks: TrackId[];
  /** 卡片图标（没有 logo 图片时的兜底） */
  icon: IconName;
  /** 图片 logo（优先于 icon 显示，放 public/logos/ 下） */
  logo?: string;
  /** 暗色主题用的 logo 变体（不传则亮暗共用 logo） */
  logoDark?: string;
  period?: Localized<string>;
  status?: Localized<string>;
  title: Localized<string>;
  tagline: Localized<string>;
  description: Localized<string>;
  /** 首页精选卡片与 PDF 导出的精简亮点（2-3 条） */
  summaryPoints?: Localized<string[]>;
  tech?: string[];
  highlights?: Localized<string[]>;
  /** 系统分层架构图数据（详情页自动渲染矢量图） */
  architecture?: ArchitectureLayer[];
  /** 面向技术面试官的关键设计权衡 */
  tradeoffs?: TradeoffItem[];
  /** 演示视频与界面截图（无在线部署时也可直观展示产品） */
  media?: ProjectMedia;
  links?: {
    live?: string;
    repo?: string;
  };
}

export interface ExperienceItem {
  company: Localized<string>;
  role?: Localized<string>;
  period: Localized<string>;
  /** 直观展示在职时长或性质 */
  duration?: Localized<string>;
  /** 是否为当前在职经历 */
  current?: boolean;
  tracks: TrackId[];
  /** 该段经历核心使用的技术标签 */
  tech?: string[];
  /** 关联的代表项目详情页 slug */
  projectSlug?: string;
  points: Localized<string[]>;
}

export interface EducationItem {
  school: Localized<string>;
  degree: Localized<string>;
  period: Localized<string>;
  note?: Localized<string>;
}

export interface SkillGroup {
  name: Localized<string>;
  icon: IconName;
  tracks: TrackId[];
  items: Localized<string[]>;
}

export interface HonorGroup {
  label: Localized<string>;
  items: Localized<string[]>;
}

export const resume = {
  profile: {
    // ⬅️ 对外展示名（真名不上站）
    name: { zh: '啃啃', en: 'Ken' },
    /** 终端风 UI 里的英文代号 */
    handle: 'Kenken',
    role: { zh: '全栈 / AI 应用工程师', en: 'Full-stack & AI Application Engineer' },
    openTo: { zh: '求职意向：全栈工程师 · AI 应用开发', en: 'Open to: Full-stack & AI Application Engineer' },
    location: { zh: '福建 · 福州', en: 'Fuzhou, China' },
    graduation: { zh: '2026 届 · 大专（软件技术）', en: 'Class of 2026 · Software Technology' },
    // ⬅️ 如需公开年龄，取消下方注释即可自动显示在简历顶部信息栏
    age: undefined as Localized<string> | undefined,
    intro: {
      zh: '专注全栈与 AI 应用研发，具备从 0 到 1 交付商业级 AIGC 平台（Agent 编排、异步媒体管线、计费与多端客户端）的完整经历；覆盖 React / Next.js、Vue 3、Flutter 多端及 Rust / 原生桌面开发，重视工程规范、测试体系与可维护性。',
      en: 'Full-stack and AI application engineer with end-to-end delivery of commercial AIGC platforms (agent orchestration, async media pipelines, billing and multi-platform clients). Experienced across React / Next.js, Vue 3, Flutter and Rust / native desktop, with a focus on clean architecture, automated testing and maintainability.',
    },
    metrics: [
      {
        value: { zh: '2 款', en: '2' },
        label: { zh: '商业 AI 平台上线', en: 'Commercial AI Platforms' },
        detail: { zh: 'WoowuAgent · VisionFlow', en: 'WoowuAgent · VisionFlow' },
      },
      {
        value: { zh: '1,100+', en: '1,100+' },
        label: { zh: '自动化测试文件', en: 'Automated Test Files' },
        detail: { zh: '多应用 Monorepo · CI/CD', en: 'Multi-app Monorepo · CI/CD' },
      },
      {
        value: { zh: '34 模块', en: '34 Modules' },
        label: { zh: '开源客户端 KenPanel', en: 'Open-source KenPanel' },
        detail: { zh: '425+ API · 五端适配', en: '425+ APIs · 5 Platforms' },
      },
      {
        value: { zh: '多端', en: 'Cross' },
        label: { zh: 'Web / 移动 / 原生桌面', en: 'Web · Mobile · Native' },
        detail: { zh: 'Next.js · Flutter · Rust', en: 'Next.js · Flutter · Rust' },
      },
    ] satisfies MetricItem[],
    strengths: {
      zh: [
        '具备完整产品交付闭环：覆盖需求建模、前后端实现、计费对账、CI/CD 发布与跨团队协同验收',
        '单向依赖与模块解耦习惯：在大型 Monorepo 与 34 模块开源项目中坚持文档、测试与类型校验同步交付',
        '熟练整合 AI 开发工作流（Cursor / Claude Code / MCP），同时关注隐私隔离与密钥脱敏等安全边界',
      ],
      en: [
        'End-to-end product delivery: from domain modeling and full-stack implementation to billing reconciliation, CI/CD and cross-team acceptance',
        'Disciplined architecture: single-direction dependencies, decoupled modules, docs and tests shipped alongside code',
        'Fluent with AI engineering workflows (Cursor / Claude Code / MCP), while enforcing privacy isolation and secret-masking boundaries',
      ],
    },
    contacts: {
      // ⬅️ 对外公开邮箱
      email: 'contact@iskenkenya.com',
      github: 'https://github.com/IsKenKenYa',
    },
  },

  skillGroups: [
    {
      name: { zh: '前端与跨端', en: 'Frontend & Cross-platform' },
      icon: 'layers',
      tracks: ['fullstack', 'native'],
      items: {
        zh: [
          'TypeScript',
          'React 19 / Next.js',
          'Vue 3 + Element Plus',
          'Flutter（Android / iOS / 鸿蒙）',
          'Electron',
          'Excalidraw / Three.js',
        ],
        en: [
          'TypeScript',
          'React 19 / Next.js',
          'Vue 3 + Element Plus',
          'Flutter (Android / iOS / HarmonyOS)',
          'Electron',
          'Excalidraw / Three.js',
        ],
      },
    },
    {
      name: { zh: '后端与 AI Agent', en: 'Backend & AI Agent' },
      icon: 'sparkles',
      tracks: ['ai', 'fullstack'],
      items: {
        zh: [
          'Node.js / Fastify',
          'LangGraph / DeepAgents',
          'MCP / Streamable HTTP',
          'BullMQ 异步队列',
          'Better Auth',
          'Java / Spring Boot / MyBatis-Plus',
        ],
        en: [
          'Node.js / Fastify',
          'LangGraph / DeepAgents',
          'MCP / Streamable HTTP',
          'BullMQ Queues',
          'Better Auth',
          'Java / Spring Boot / MyBatis-Plus',
        ],
      },
    },
    {
      name: { zh: '系统原生与网络', en: 'Systems & Native' },
      icon: 'cpu',
      tracks: ['native'],
      items: {
        zh: ['Rust（axum / sqlx / quinn）', 'SwiftUI / Metal', 'WinUI 3 / D3D11', 'QUIC / TLS 1.3 / E2EE', 'Golang（了解）'],
        en: ['Rust (axum / sqlx / quinn)', 'SwiftUI / Metal', 'WinUI 3 / D3D11', 'QUIC / TLS 1.3 / E2EE', 'Golang (basics)'],
      },
    },
    {
      name: { zh: '数据库与工程化', en: 'Data & Engineering' },
      icon: 'database',
      tracks: ['ai', 'fullstack'],
      items: {
        zh: [
          'PostgreSQL / MySQL / MongoDB',
          'Redis / RabbitMQ（了解）',
          'Turborepo Monorepo',
          'Docker 部署',
          'GitHub / Gitea Actions CI/CD',
          'AI 工具链（Cursor / Claude Code）',
        ],
        en: [
          'PostgreSQL / MySQL / MongoDB',
          'Redis / RabbitMQ (basics)',
          'Turborepo Monorepo',
          'Docker Deployment',
          'GitHub / Gitea Actions CI/CD',
          'AI Tooling (Cursor / Claude Code)',
        ],
      },
    },
  ] satisfies SkillGroup[],

  experience: [
    {
      company: { zh: '福建星美夸克数字科技有限公司', en: 'Fujian Xingmei Quark Digital Tech Co., Ltd.' },
      role: { zh: '核心开发（Node / AI Agent 平台方向）', en: 'Core Developer (Node / AI Agent Platform)' },
      period: { zh: '2026.06 – 至今', en: '2026.06 – Present' },
      duration: { zh: '在职 · 6 个月+', en: 'Current · 6m+' },
      current: true,
      tracks: ['ai', 'fullstack'],
      tech: ['Next.js 15', 'Fastify 5', 'LangGraph', 'BullMQ', 'PostgreSQL', 'Electron', 'MCP'],
      projectSlug: 'woowuagent',
      points: {
        zh: [
          '负责挖物（Woowu）旗下 WoowuAgent AI 创作平台核心研发：半年完成 7 期公开更新，2026.09 正式商用上线（v0.1.0 → v0.1.9）',
          '主导 Agent 对话式创作、可持久化人工确认（LangGraph interrupt/resume）、消息中心、电商创作技能、文档多模态阅读、MCP / CLI 开放接入与中英文界面',
          '与 Java 后台、产品、AIGC、测试协同推进接口约定、商业计费流水对账、数据迁移、发布验收及技术文档建设',
          '搭建 Web / API / Worker / Admin / Desktop / CLI 多应用 Monorepo、1,100+ 自动化测试文件、545 个前向迁移校验及 Gitea Actions 双环境发布体系',
        ],
        en: [
          'Core developer of WoowuAgent, Woowu’s AI creation platform: delivered 7 public update cycles in 6 months, launched commercially in 2026.09 (v0.1.0 → v0.1.9)',
          'Led conversational creation, persistent human-in-the-loop confirmation (LangGraph interrupt/resume), message center, e-commerce skills, multimodal document reading, MCP/CLI access and zh/en i18n',
          'Collaborated with Java backend, product, AIGC and QA teams on API contracts, billing ledger reconciliation, data migrations, release acceptance and documentation',
          'Built a multi-app monorepo (Web / API / Worker / Admin / Desktop / CLI), 1,100+ automated test files, 545 forward migration checks and Gitea Actions dual-environment CI/CD',
        ],
      },
    },
    {
      company: { zh: '福州倍司网络科技有限公司', en: 'Fuzhou Beisi Network Tech Co., Ltd.' },
      role: { zh: '全栈开发工程师', en: 'Full-stack Developer' },
      period: { zh: '2025.12 – 2026.05', en: '2025.12 – 2026.05' },
      duration: { zh: '6 个月', en: '6 mos' },
      tracks: ['ai', 'fullstack'],
      tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Redis'],
      projectSlug: 'visionflow',
      points: {
        zh: [
          '全栈参与 visionflow.im 与 terln.com 跨境电商多模态 AIGC 平台从 0 到 1 上线（Next.js + TypeScript + PostgreSQL + Redis）',
          '构建可视化工作流编排与自研画布体系，支撑跨境电商商品主图与详情页批量生成及社区工作流发布',
          '设计高并发异步队列调度与「冻结 – 确认 – 释放」余额预授权计费模型，配合多供应商熔断降级与失败自动退款优化上游异常体验',
        ],
        en: [
          'Full-stack delivery of visionflow.im and terln.com cross-border e-commerce multimodal AIGC platforms from zero to production (Next.js + TypeScript + PostgreSQL + Redis)',
          'Built a visual workflow orchestration engine and custom canvas for batch product-image generation and community workflow publishing',
          'Implemented high-concurrency async queue scheduling, freeze-confirm-release balance pre-authorization billing, and multi-provider failover with automatic refund handling',
        ],
      },
    },
    {
      company: { zh: '福州市骏拓数智科技有限公司', en: 'Fuzhou Juntuo Digital Intelligence Tech Co., Ltd.' },
      role: { zh: '全栈 AI 软件开发工程师（实习）', en: 'Full-stack AI Software Engineer (Intern)' },
      period: { zh: '2025.07 – 2025.12', en: '2025.07 – 2025.12' },
      duration: { zh: '6 个月 · 实习', en: '6 mos · Intern' },
      tracks: ['fullstack', 'native', 'ai'],
      tech: ['React 19', 'Next.js', 'TypeScript', 'Flutter'],
      points: {
        zh: [
          '参与 AI 标书生成系统前端开发（React 19 + TypeScript + Next.js）：实现 SSE 流式 Markdown 渲染、万级内容虚拟滚动与智能目录生成',
          '承接车企外包专项修复：解决 Flutter 鸿蒙适配中摄像头分辨率无法动态调整的问题（以本地仓形式集成修改后的 Flutter 插件）',
          '独立重构企业级即时通讯系统前端（React + TypeScript）：引入虚拟滚动与缓存策略，优化大数据量会话渲染体验',
          '为嵌入式团队提供 RK3588 OpenWrt 定制支持，搭建完整编译链路',
        ],
        en: [
          'Developed frontend modules for an AI bid-document system (React 19 + TypeScript + Next.js): SSE streaming Markdown rendering, virtualized lists for 10k+ items, and smart outline generation',
          'Delivered an outsourced fix for an automaker: resolved runtime camera resolution adjustment on Flutter HarmonyOS via a locally vendored patched package',
          'Independently rebuilt an enterprise IM web frontend (React + TypeScript) with virtual scrolling and caching for large chat histories',
          'Provided RK3588 OpenWrt customization for the embedded team and set up the end-to-end build toolchain',
        ],
      },
    },
  ] satisfies ExperienceItem[],

  education: [
    {
      school: { zh: '福州软件职业技术学院', en: 'Fuzhou Software Technology Vocational College' },
      degree: { zh: '大专 · 软件技术', en: 'Associate Degree · Software Technology' },
      period: { zh: '2023 – 2026', en: '2023 – 2026' },
      note: {
        zh: '主修：Java / Spring Boot / Vue.js / UML / 软件测试',
        en: 'Coursework: Java / Spring Boot / Vue.js / UML / Software Testing',
      },
    },
  ] satisfies EducationItem[],

  honors: [
    {
      label: { zh: '竞赛获奖', en: 'Competition Awards' },
      items: {
        zh: [
          '2025 年福建省职业院校技能大赛「网络系统管理」赛项 · 三等奖',
          '2024 一带一路暨金砖国家技能发展与技术创新大赛 · 首届鸿蒙端云智能应用开发赛项（华东、华南选拔赛）',
        ],
        en: [
          '2025 Fujian Vocational College Skills Competition, Network System Management — 3rd Prize',
          '2024 Belt & Road and BRICS Skills Competition — 1st HarmonyOS Cloud-Device Intelligent App Development (East & South China Trials)',
        ],
      },
    },
    {
      label: { zh: '证书', en: 'Certificates' },
      items: {
        zh: ['全国计算机等级考试一级（NCRE）', '全国计算机等级考试二级（NCRE）'],
        en: ['NCRE Level 1', 'NCRE Level 2'],
      },
    },
  ] satisfies HonorGroup[],

  projects: [
    {
      slug: 'woowuagent',
      featured: true,
      tracks: ['ai', 'fullstack'],
      icon: 'sparkles',
      logo: '/logos/woowuagent.webp',
      period: { zh: '2026.06 – 至今', en: '2026.06 – Present' },
      status: { zh: '商业上线 · 持续迭代', en: 'Commercial Live · Active' },
      title: { zh: 'WoowuAgent — AI 创意工作台', en: 'WoowuAgent — AI Creative Workbench' },
      tagline: {
        zh: '挖物（Woowu）旗下 · 基于 Agent 与无限画布的商业 AIGC 创作平台',
        en: 'Woowu’s commercial agent-based AIGC creation platform with infinite canvas',
      },
      description: {
        zh: '挖物（Woowu）旗下对话驱动的 AI 创作平台（内部商业项目，已上线 wa.woowuclub.com）：在无限画布上与 Agent 对话，完成图片 / 视频生成、素材管理、画布排版和导出；同时提供电商创作技能、消息中心、文档阅读、桌面客户端、MCP / CLI 开放接入、海外独立部署与运营后台。',
        en: 'Woowu’s dialogue-driven AI creation platform (internal commercial product, live at wa.woowuclub.com): talk to an agent on an infinite canvas to generate images / videos, manage assets, arrange the canvas and export — plus e-commerce skills, a message center, document reading, a desktop client, MCP / CLI access, an overseas deployment and an admin console.',
      },
      summaryPoints: {
        zh: [
          '无限画布与并发架构：基于 Excalidraw 实现 Asset / Placement / Layer 分离与 revision 并发控制，集成抠图、高清、扩图、消除与长图合成等 AI 工具',
          '电商 Skill 与 Agent 运行时：主导亚马逊主图套系 / A+ 详情页 / UGC 视频等电商创作技能，基于 LangGraph interrupt/resume 实现可持久化人工确认',
          '开放接入与商业规模：自研 Streamable HTTP MCP 服务、CLI 与 Electron 桌面端；多供应商异步媒体管线与账务同事务提交，沉淀 1,100+ 自动化测试文件',
        ],
        en: [
          'Infinite canvas & concurrency: separated Excalidraw into Asset / Placement / Layer with revision control, shipping unified AI tools (matting, upscale, outpaint, stitching)',
          'E-commerce skills & agent runtime: built Amazon main-image / A+ page / UGC video skills and persistent human-in-the-loop confirmation via LangGraph interrupt/resume',
          'Open access & production scale: Streamable HTTP MCP server, CLI and Electron desktop client; transactional credits ledger and 1,100+ automated test files',
        ],
      },
      tech: [
        'TypeScript',
        'Next.js 15',
        'React 19',
        'Fastify 5',
        'LangGraph',
        'DeepAgents',
        'Excalidraw',
        'BullMQ',
        'PostgreSQL',
        'Vue 3',
        'Electron',
        'MCP',
        'Better Auth',
      ],
      highlights: {
        zh: [
          'Agent 运行时：ReAct 循环、工具注册与模型路由、父子 Agent 任务委派；LangGraph interrupt / resume 实现可持久化人工确认，刷新或重启后可恢复未完成回合；上下文压缩与长期记忆',
          '媒体生成：图片 / 视频异步任务管线，接入 Seedream、GPT Image、Nano Banana 2、Seedance、MiniMax Hailuo 等多供应商；持久化上游任务号，失败或重启后继续执行；超时、失败分类、自动重试、退款与终态对账',
          '画布与素材：基于 Excalidraw 实现 Asset / Placement / Layer 分离与 revision 并发控制；抠图、高清、扩图、消除、长图合成等画布 AI 工具，统一计费与输出',
          '商业域与后台：会员、积分（挖豆）、订单、支付、退款、发票、签到、邀请与佣金结算，余额变更与不可变流水同事务提交；Vue 3 + Element Plus 运营后台；SearXNG 联网搜索与 OSS / MinIO 存储',
          '产品交付：7 期公开更新——生成确认卡、电商技能（亚马逊主图套系 / A+ 详情页 / 营销套图 / UGC 视频）、消息中心、文档多模态输入、中英文界面',
          '多端与开放接入：Electron 桌面客户端（登录接力、本地文件、下载、通知、本地执行沙箱，macOS / Windows 打包与更新向导）；Streamable HTTP MCP 服务与 CLI（OAuth、凭据存储、平台 Agent 委派、会话续接）；海外独立部署（Better Auth + Google 登录、独立数据库与 Worker，商业接口不依赖国内服务）',
          '工程与发布：Web / API / Worker / Admin / Desktop / CLI 多应用 monorepo；1,100+ 自动化测试文件；545 个前向数据库迁移（SHA-256 校验）；Gitea Actions CI / CD，一次构建、双环境部署',
        ],
        en: [
          'Agent runtime: ReAct loop, tool registration and model routing, parent-child agent delegation; LangGraph interrupt/resume for persistent human confirmation that survives refreshes and restarts; context compaction and long-term memory',
          'Media generation: async image / video pipelines across providers (Seedream, GPT Image, Nano Banana 2, Seedance, MiniMax Hailuo and more); persisted upstream task IDs survive failures and restarts; timeouts, failure classification, auto-retry, refunds and terminal-state reconciliation',
          'Canvas & assets: Asset / Placement / Layer separation with revision concurrency control on Excalidraw; canvas AI tools (matting, upscaling, outpainting, removal, long-image stitching) with unified billing and output',
          'Commerce & admin: memberships, credits, orders, payments, refunds, invoices, check-ins, referrals and commission settlement — balance changes and immutable ledger committed in one transaction; Vue 3 + Element Plus admin console; SearXNG web search and OSS / MinIO storage',
          'Product delivery: 7 public update cycles — generation confirmation cards, e-commerce skills (Amazon main-image sets / A+ pages / marketing bundles / UGC video), message center, multimodal document input, zh/en i18n',
          'Multi-platform & open access: Electron desktop client (login handoff, local files, downloads, notifications, local sandbox; macOS / Windows packaging and update wizards), Streamable HTTP MCP service and CLI (OAuth, credential storage, platform-agent delegation, session continuation), and an overseas standalone deployment (Better Auth + Google login, isolated database and worker)',
          'Engineering & release: multi-app monorepo (Web / API / Worker / Admin / Desktop / CLI); 1,100+ automated test files; 545 forward database migrations with SHA-256 checks; Gitea Actions CI/CD, one build deployed to two environments',
        ],
      },
      links: {
        live: 'https://wa.woowuclub.com',
      },
      architecture: [
        {
          label: { zh: '接入与客户端层', en: 'Client & Access Layer' },
          nodes: ['Next.js 15 + Excalidraw Canvas', 'Electron Desktop', 'Streamable HTTP MCP / CLI', 'Vue 3 Admin'],
        },
        {
          label: { zh: '编排与服务层', en: 'Orchestration & API Layer' },
          nodes: ['Fastify 5 API', 'LangGraph / DeepAgents ReAct', 'Interrupt / Resume State', 'Better Auth / OAuth'],
        },
        {
          label: { zh: '异步与商业域', en: 'Async & Commerce Layer' },
          nodes: ['BullMQ Media Workers', 'Upstream Task ID Persistence', 'Immutable Credit Ledger', 'Multi-provider Routing'],
        },
        {
          label: { zh: '存储与基础设施', en: 'Storage & Infrastructure' },
          nodes: ['PostgreSQL (545 Migrations)', 'OSS / MinIO', 'SearXNG', 'Gitea Actions CI/CD'],
        },
      ],
      tradeoffs: [
        {
          topic: { zh: '长周期生成与人工确认恢复', en: 'Long-running Generation & Human Confirmation' },
          decision: {
            zh: '通过 LangGraph interrupt / resume 持久化会话中断点，并在外部媒体接口调用时持久化上游任务号，确保页面刷新或 Worker 重启后可续接而不重复扣费。',
            en: 'Persisted LangGraph interrupt/resume checkpoints alongside upstream media task IDs, allowing turns to recover after refresh or worker restart without double-charging.',
          },
        },
        {
          topic: { zh: '画布并发编辑与商业账务一致性', en: 'Canvas Concurrency & Billing Consistency' },
          decision: {
            zh: '将 Excalidraw 画布按 Asset / Placement / Layer 分离并引入 revision 版本控制；积分余额变更与不可变流水在同一数据库事务中提交，避免并发竞态导致账实不符。',
            en: 'Separated Excalidraw data into Asset / Placement / Layer with revision control; committed credit balance updates and immutable ledger rows in a single DB transaction.',
          },
        },
      ],
    },
    {
      slug: 'visionflow',
      featured: true,
      tracks: ['ai', 'fullstack'],
      icon: 'sparkles',
      logo: '/logos/visionflow-light.webp',
      logoDark: '/logos/visionflow-dark.webp',
      period: { zh: '2025.11 – 2026.04', en: '2025.11 – 2026.04' },
      status: { zh: '商业上线 · 多品牌 SaaS', en: 'Commercial Live · Multi-brand SaaS' },
      title: { zh: 'VisionFlow — AI 生图生视频平台', en: 'VisionFlow — AI Image & Video Platform' },
      tagline: {
        zh: '从 0 到 1 交付的跨境电商多模态 AIGC SaaS 平台',
        en: 'Cross-border e-commerce multimodal AIGC SaaS built from zero to production',
      },
      description: {
        zh: '参与从 0 到 1 构建多模态 AIGC 平台（文生图 / 文生视频 / 工作流编排），面向跨境电商场景：商品主图 / 详情页批量生图。平台已上线，以多域名、多品牌 SaaS 形式运营（另一品牌为图灵 Terln）。',
        en: 'Took part in building a multimodal AIGC platform (text-to-image / text-to-video / workflow orchestration) from zero to launch, aimed at cross-border e-commerce: batch generation of product main images and detail pages. It now runs as a multi-domain, multi-brand SaaS (another brand: Terln).',
      },
      summaryPoints: {
        zh: [
          '高并发异步调度：任务提交与执行彻底解耦，基于分布式队列实现分级优先级调度，支撑跨境电商商品主图 / 详情页批量生图',
          '上游失败体验优化与高可用：多供应商智能路由、熔断降级、密钥轮询与结果缓存，自动重试并兜底失败态反馈，降低上游波动对创作流程的中断',
          '预授权计费与自研画布：设计「冻结 – 确认 – 释放」余额预授权模型支持批量异常回滚；自研可视化工作流画布，开箱即用并支持社区发布',
        ],
        en: [
          'High-concurrency async dispatch: decoupled task submission from execution with tiered priority queues for batch e-commerce product image generation',
          'Upstream failure resilience & UX: multi-provider smart routing, circuit breakers, key rotation, result caching and graceful failure recovery',
          'Pre-auth billing & custom canvas: freeze-confirm-release balance engine with batch rollback on failure, paired with a self-developed workflow canvas',
        ],
      },
      tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Redis'],
      highlights: {
        zh: [
          '跨境电商场景：商品主图 / 详情页批量生图，官方工作流开箱即用，支持发布社区工作流',
          '可视化工作流与自研画布：参考主流节点编排范式自研工作流引擎与画布交互',
          '高并发任务调度：将任务提交与执行异步解耦，基于分布式队列实现分级调度与优先级控制',
          '计费引擎：实现「冻结 – 确认 – 释放」的余额预授权模型，支撑批量任务计费与异常回滚',
          '上游失败体验优化：多供应商智能路由与熔断降级，配合密钥轮询、自动重试与结果缓存提升成功率并控制调用成本',
          '工程实践：后台监控面板、接口规范与部署文档，支持灰度发布与快速回滚',
        ],
        en: [
          'E-commerce focus: batch generation of product main images and detail pages; official workflows out of the box, community workflows publishable',
          'Visual workflow & custom canvas: self-developed node workflow engine and interactive canvas',
          'High-concurrency scheduling: decoupled submission from execution with a distributed queue for tiered, prioritized dispatch',
          'Billing engine: a freeze-confirm-release balance pre-authorization model supporting batch billing and rollback on failure',
          'Upstream failure UX & resilience: multi-provider routing with circuit breakers, key rotation, auto-retry and result caching to keep reliability high and costs down',
          'Engineering: admin monitoring dashboard, API specs and deploy docs, canary releases with fast rollback',
        ],
      },
      links: {
        live: 'https://visionflow.im',
      },
      architecture: [
        {
          label: { zh: '多品牌 SaaS 入口', en: 'Multi-brand SaaS Frontends' },
          nodes: ['visionflow.im', 'terln.com', 'Custom Workflow Canvas', 'Admin Monitor'],
        },
        {
          label: { zh: '工作流与高并发调度层', en: 'Workflow & Dispatch Layer' },
          nodes: ['Next.js API', 'Self-built Workflow Engine', 'Priority Distributed Queue'],
        },
        {
          label: { zh: '计费与模型路由层', en: 'Billing & Provider Routing' },
          nodes: ['Pre-auth Freeze / Confirm / Release', 'Multi-provider Circuit Breaker', 'Key Rotation & Result Cache'],
        },
        {
          label: { zh: '数据层', en: 'Data Layer' },
          nodes: ['PostgreSQL', 'Redis Cache & Queue'],
        },
      ],
      tradeoffs: [
        {
          topic: { zh: '批量 AIGC 生图的扣费安全', en: 'Safe Billing for Batch AIGC Jobs' },
          decision: {
            zh: '采用「冻结 – 确认 – 释放」预授权余额模型，提交批量任务时先冻结额度，按单张最终状态结算并在上游失败时自动释放，兼顾并发吞吐与资金准确。',
            en: 'Adopted a freeze-confirm-release pre-authorization model: reserve credits on submission, settle per finished item, and automatically release on upstream failure.',
          },
        },
        {
          topic: { zh: '多模型供应商稳定性与成本控制', en: 'Provider Stability & Cost Control' },
          decision: {
            zh: '在统一路由层接入多供应商熔断降级、密钥轮询与结果缓存，避免单一供应商限流或故障导致跨境电商批量任务中断。',
            en: 'Combined circuit breakers, key rotation and result caching in the routing layer so single-provider rate limits or outages never stall batch pipelines.',
          },
        },
      ],
    },
    {
      slug: 'kenfutremote',
      featured: false,
      tracks: ['native'],
      icon: 'monitor',
      logo: '/logos/kenfutremote.svg',
      period: { zh: '2026.12 – 至今', en: '2026.12 – Present' },
      status: { zh: '开源 · AGPL-3.0', en: 'Open Source · AGPL-3.0' },
      title: { zh: 'KenFutRemote — 跨平台原生远控', en: 'KenFutRemote — Cross-platform Native Remote Control' },
      tagline: {
        zh: '纯原生、零拷贝满帧的双向远控与串流平台（无 WebView / Electron）',
        en: 'Pure-native, GPU zero-copy remote desktop & streaming platform (no WebView / Electron)',
      },
      description: {
        zh: '纯原生、无 WebView / Electron 的开源全能远控与串流平台（AGPL-3.0），客户端目标覆盖 macOS / Windows / Android / iOS / 鸿蒙：GPU 零拷贝管线做到真 60 / 144FPS+，Rust 共享核心 + 原生 UI 壳，单端口 QUIC 传输与 E2EE 媒体流，自托管多租户服务端。理念上融合 Sunshine / Apollo + EasyTier + RustDesk。',
        en: 'A pure-native open-source remote desktop and game-streaming platform (AGPL-3.0, no WebView / Electron) targeting macOS, Windows, Android, iOS and HarmonyOS clients: a GPU zero-copy pipeline for true 60 / 144FPS+, a shared Rust core with authentic native UI shells, single-port QUIC transport with E2EE media, and a self-hostable multi-tenant server. Ideas merged from Sunshine / Apollo + EasyTier + RustDesk.',
      },
      summaryPoints: {
        zh: [
          'GPU 零拷贝管线：Windows（D3D11 + NVENC/AMF/QSV）与 macOS（ScreenCaptureKit + VideoToolbox + 10-bit Metal）硬编 H.264/HEVC/AV1',
          '传输与多租户服务端：单端口 QUIC + TLS 1.3 + E2EE 媒体流；Rust（axum + sqlx + quinn BBR）自托管中继、ACL、TOTP 2FA 与内嵌管理台',
          '纯原生多端壳：macOS SwiftUI + AppKit + CAMetalLayer，Windows WinUI 3 + D3D11 DirectFlip，移动与鸿蒙端同步推进',
        ],
        en: [
          'GPU zero-copy pipeline: hardware H.264/HEVC/AV1 on Windows (D3D11 + NVENC/AMF/QSV) and macOS (ScreenCaptureKit + VideoToolbox + 10-bit Metal)',
          'Transport & server: single-port QUIC + TLS 1.3 + E2EE media; Rust (axum + sqlx + quinn BBR) multi-tenant server with ACL, TOTP 2FA and embedded /admin',
          'Pure native shells: macOS SwiftUI + CAMetalLayer, Windows WinUI 3 + D3D11 DirectFlip, plus mobile & HarmonyOS clients in progress',
        ],
      },
      tech: ['Rust', 'SwiftUI', 'WinUI 3', 'QUIC', 'D3D11 / Metal'],
      highlights: {
        zh: [
          '零拷贝管线：Windows（D3D11 + NVENC / AMF / QSV）与 macOS（ScreenCaptureKit + VideoToolbox）硬编 H.264 / HEVC / AV1，真 60 / 144FPS+；macOS 客户端含 10-bit P010 Metal 渲染路径',
          '传输与安全：单端口 QUIC + TLS 1.3，ALPN 多路复用认证、E2EE 媒体流与 TCP 端口转发；Windows Session 0 / SAS / 隐私屏与 macOS 虚拟显示器',
          '自托管多租户服务端（axum + sqlx + quinn BBR 中继）：租户 / 用户 / 设备 / 好友共享 ACL、云地址簿、TOTP 2FA、审计日志、令牌桶限速与内嵌零依赖 /admin 控制台',
          '原生多端壳：macOS 纯 SwiftUI + AppKit + 独立 CAMetalLayer（Swift 6）；Windows WinUI 3 + Win32 HWND + D3D11 FLIP_DISCARD 保 DirectFlip 零延迟；Android / iOS / 鸿蒙客户端（ArkTS 等）同步推进',
          '协作扩展：文件剪贴板、双栏文件浏览器、真 PTY 终端、端口转发、6 阶段遥测 HUD',
        ],
        en: [
          'Zero-copy pipeline: hardware encode H.264 / HEVC / AV1 on Windows (D3D11 + NVENC / AMF / QSV) and macOS (ScreenCaptureKit + VideoToolbox) for true 60 / 144FPS+; the macOS client ships a 10-bit P010 Metal render path',
          'Transport & security: single-port QUIC + TLS 1.3 with ALPN-multiplexed auth, E2EE media and TCP port forwarding; Windows Session 0 / SAS / privacy screen and macOS virtual display',
          'Self-hostable multi-tenant Rust server (axum + sqlx + quinn BBR relay): tenant / user / device / friend-share ACL, cloud address book, TOTP 2FA, audit logs, token-bucket rate limiting and an embedded zero-dependency /admin console',
          'Authentic native shells: pure SwiftUI + AppKit + dedicated CAMetalLayer on macOS (Swift 6); WinUI 3 + Win32 HWND + D3D11 FLIP_DISCARD on Windows; Android / iOS / HarmonyOS clients (ArkTS and more) in progress',
          'Collaborative extensions: delayed-materialization file clipboard, dual-pane file browser, real PTY terminal, authenticated port forwarding, 6-stage telemetry HUD',
        ],
      },
      links: {
        repo: 'https://github.com/IsKenKenYa/KenFutRemote',
      },
      architecture: [
        {
          label: { zh: '纯原生客户端壳', en: 'Pure Native UI Shells' },
          nodes: ['macOS SwiftUI + CAMetalLayer', 'Windows WinUI 3 + DirectFlip', 'Android / iOS / HarmonyOS'],
        },
        {
          label: { zh: 'GPU 零拷贝媒体管线', en: 'GPU Zero-copy Media Pipeline' },
          nodes: ['ScreenCaptureKit / D3D11', 'VideoToolbox / NVENC / AMF / QSV', 'H.264 / HEVC / AV1 (10-bit P010)'],
        },
        {
          label: { zh: 'Rust 共享传输核心', en: 'Shared Rust Transport Core' },
          nodes: ['Single-port QUIC + TLS 1.3', 'ALPN Multiplexing', 'E2EE Media & PTY / Port Forward'],
        },
        {
          label: { zh: '自托管多租户服务端', en: 'Self-hosted Multi-tenant Server' },
          nodes: ['axum + sqlx', 'quinn BBR Relay', 'ACL / TOTP 2FA / Embedded /admin'],
        },
      ],
      tradeoffs: [
        {
          topic: { zh: '坚持纯原生方案而非 Electron / WebView', en: 'Pure Native Over Electron / WebView' },
          decision: {
            zh: '远程串流对帧率与端到端延迟极度敏感，采用 Rust 共享核心配合 macOS Metal / Windows D3D11 FLIP_DISCARD 零拷贝路径，规避浏览器合成层的额外拷贝与抖动。',
            en: 'Remote streaming is latency-bound; pairing a shared Rust core with Metal and D3D11 FLIP_DISCARD zero-copy paths avoids browser compositor copies and jitter.',
          },
        },
        {
          topic: { zh: '单端口 QUIC 复用与弱网穿透', en: 'Single-port QUIC Multiplexing' },
          decision: {
            zh: '通过 ALPN 在单一端口复用认证、媒体流、文件与端口转发通道，配合 quinn BBR 中继简化企业防火墙部署与自托管运维。',
            en: 'Multiplexed auth, media, file transfer and port forwarding over one QUIC port via ALPN with a quinn BBR relay, simplifying firewall traversal and self-hosting.',
          },
        },
      ],
    },
    {
      slug: '1panel-client',
      featured: true,
      tracks: ['native', 'fullstack'],
      icon: 'server',
      logo: '/logos/kenpanel.webp',
      period: { zh: '2025.12 – 至今', en: '2025.12 – Present' },
      status: { zh: '开源 · 持续维护', en: 'Open Source · Active' },
      title: {
        zh: 'KenPanel — 1Panel 跨平台客户端',
        en: 'KenPanel — Unofficial 1Panel Client',
      },
      tagline: {
        zh: '覆盖 34 个运维模块、425+ API 端点的五端开源运维客户端',
        en: 'Open-source 5-platform ops client covering 34 modules and 425+ API endpoints',
      },
      description: {
        zh: '面向 1Panel 服务器运维面板的第三方跨平台客户端（开源，原名 1Panel-Client），支持 Android / iOS / 鸿蒙 / Windows / macOS，覆盖 34 个运维模块、425+ API 端点。',
        en: 'An unofficial cross-platform open-source client for the 1Panel server management panel (formerly 1Panel-Client), covering Android / iOS / HarmonyOS / Windows / macOS with 34 modules and 425+ API endpoints.',
      },
      summaryPoints: {
        zh: [
          '统一网络层与架构：Dio 多层拦截器实现动态签名、重试与认证；按单向依赖划分 34 个 API 模块并配合自动代码生成',
          '安全与多端兼容：内置公网 IP 自动脱敏的分级日志导出，完成桌面系统托盘、原生桥接与鸿蒙等多端适配',
        ],
        en: [
          'Unified networking & architecture: Dio interceptor chain for dynamic signing, retries and auth; 34 API modules organized by single-direction dependencies with codegen',
          'Privacy & cross-platform: public-IP masking in exportable logs, desktop system tray, native bridging and HarmonyOS support',
        ],
      },
      tech: ['Flutter', 'Dio', 'Provider', 'Retrofit'],
      highlights: {
        zh: [
          '统一网络层：Dio + 认证 / 日志 / 重试 / 业务多层拦截器，实现面板 API 动态签名',
          '按单向依赖划分 34 个 API 模块，支持自动代码生成与类型安全校验',
          '隐私保护日志：自动脱敏公网 IP、按环境分级输出、支持导出',
          '多端适配：原生桥接、桌面系统托盘、Web CORS 等兼容性处理',
        ],
        en: [
          'Unified networking: Dio with auth / logging / retry / business interceptors and dynamic API signing',
          '34 API modules split by single-direction dependencies, with codegen and type-safe validation',
          'Privacy-first logging: public-IP masking, environment-level output control, export support',
          'Multi-platform fixes: native bridging, desktop system tray, Web CORS and more',
        ],
      },
      links: {
        repo: 'https://github.com/IsKenKenYa/1Panel-Client',
      },
      architecture: [
        {
          label: { zh: '五端统一表现层', en: '5-Platform Presentation' },
          nodes: ['Android / iOS', 'HarmonyOS', 'Windows / macOS System Tray'],
        },
        {
          label: { zh: '34 个单向依赖业务模块', en: '34 Single-direction Feature Modules' },
          nodes: ['Provider State', 'Codegen Models', '425+ Typed Endpoints'],
        },
        {
          label: { zh: '统一网络与安全层', en: 'Unified Networking & Privacy' },
          nodes: ['Dio Interceptors', 'Dynamic API Signing', 'IP-masked Exportable Logs'],
        },
      ],
      tradeoffs: [
        {
          topic: { zh: '34 模块与 425+ 端点的长期可维护性', en: 'Long-term Maintainability Across 34 Modules' },
          decision: {
            zh: '强制按单向依赖划分模块并采用 Retrofit 自动代码生成，避免跨模块循环引用与手写序列化漂移；同时在日志层统一脱敏公网 IP，防止运维排障导出泄露服务器信息。',
            en: 'Enforced single-direction module boundaries with Retrofit codegen to eliminate cyclic dependencies, and masked public IPs centrally in exportable logs.',
          },
        },
      ],
    },
    {
      slug: 'kenfutwork',
      featured: true,
      tracks: ['ai', 'fullstack'],
      icon: 'terminal',
      logo: '/logos/kenfutwork.webp',
      period: { zh: '2026 – 至今', en: '2026 – Present' },
      status: { zh: '开源 · GPL-3.0', en: 'Open Source · GPL-3.0' },
      title: { zh: 'KenFutWork — BYOK Agent 工作台', en: 'KenFutWork — BYOK Agent Workbench' },
      tagline: {
        zh: '插件化 BYOK Agent 工作台：Code / Design 双模式与三种部署形态',
        en: 'Pluginized BYOK agent workbench with Code / Design modes and 3 deployment targets',
      },
      description: {
        zh: '插件化的 BYOK Agent 工作台。Code（编码 Agent，工作目录即项目）与 Design（无限画布）双模式；服务端为插件内核，第三方插件可贡献工具 / 提示段 / HTTP 路由 / UI 面板四类能力。支持本地桌面包（内嵌 Postgres 与运行时，免安装）、Docker 自托管与多租户云端三种部署形态。',
        en: 'A pluginized BYOK agent workbench. Code (coding agent, working directory as project) and Design (infinite canvas) modes; the server is a plugin kernel where third-party plugins contribute tools / prompt fragments / HTTP routes / UI panels. Ships as a local desktop bundle (embedded Postgres + runtimes, zero install), Docker self-hosting, or a multi-tenant cloud.',
      },
      summaryPoints: {
        zh: [
          '插件内核架构：第三方插件按 tools / systemPrompt / routes / ui 四面能力安全扩展，严格隔离内核服务权限',
          'BYOK 安全边界：API Key 只写不读、AES-256-GCM 加密存储、日志脱敏并按工作区隔离',
          '双模式与多形态部署：覆盖 Code 编码目录模式与 Design 无限画布模式，支持免装桌面包、Docker 自托管与多租户云端',
        ],
        en: [
          'Plugin kernel architecture: third-party plugins extend tools / systemPrompt / routes / ui while remaining isolated from core kernel services',
          'BYOK security boundary: write-only API keys encrypted with AES-256-GCM, log-masked and workspace-isolated',
          'Dual modes & 3 deployment targets: Code (workspace) + Design (infinite canvas) across zero-install desktop bundle, Docker and multi-tenant cloud',
        ],
      },
      tech: ['Next.js 16', 'React 19', 'Fastify 5', 'PostgreSQL', 'MCP'],
      links: {
        repo: 'https://github.com/IsKenKenYa/KenFutWork',
      },
      highlights: {
        zh: [
          '插件内核：第三方插件以 tools / systemPrompt / routes / ui 四面能力扩展平台，且隔离内核服务',
          'BYOK 安全：API Key 只写不读，AES-256-GCM 加密存储、日志脱敏、按工作区隔离',
          '双模式与六档执行方式：Code（对话 + 工作目录）与 Design（无限画布创作）',
          '三种部署形态：Windows 桌面包免装 Docker/Node、Docker 自托管、多租户云端（默认禁止第三方插件）',
        ],
        en: [
          'Plugin kernel: third-party plugins extend the platform via tools / systemPrompt / routes / ui, with no access to kernel services',
          'BYOK safety: API keys are write-only — AES-256-GCM encrypted at rest, masked in logs, isolated per workspace',
          'Two modes, six execution styles: Code (chat + working directory) and Design (infinite canvas)',
          'Three deployment forms: zero-install Windows desktop bundle, Docker self-hosting, multi-tenant cloud (third-party plugins off by default)',
        ],
      },
    },
    {
      slug: 'agentwatch',
      showInResume: false,
      tracks: ['ai', 'native'],
      icon: 'eye',
      logo: '/logos/agentwatch.webp',
      period: { zh: '2026.11 – 至今', en: '2026.11 – Present' },
      status: { zh: '开发中 · GPL-3.0', en: 'In Development · GPL-3.0' },
      title: {
        zh: 'AgentWatch — Coding Agent 观察与调度台',
        en: 'AgentWatch — Coding-Agent Watchtower & Scheduler',
      },
      tagline: {
        zh: '14 款 Coding Agent 统一观察、多 Agent 调度与三层 E2EE 隐私控制面',
        en: 'Unified watchtower, multi-agent scheduling & 3-tier E2EE privacy for 14 coding harnesses',
      },
      description: {
        zh: 'Agent 在电脑上干活，AgentWatch 把提醒送到手机：把同一台电脑上的多个 coding Agent 连成一个可调度团队。支持 Claude Code、Codex、ZCode、Grok Build、OpenCode 等 14 款 harness；只做观察、消息中转、任务调度与共享记忆，不发模型请求、不接触 API Key。',
        en: 'Agents work on your computer; AgentWatch pushes alerts to your phone and wires multiple coding agents on one machine into a schedulable team. Supports 14 harnesses (Claude Code, Codex, ZCode, Grok Build, OpenCode and more) — observation, message relay, task scheduling and shared memory only, with no model requests and no API-key handling.',
      },
      tech: ['Agent Orchestration', 'MCP', 'PTY / ConPTY', 'E2EE'],
      highlights: {
        zh: [
          '14 款 harness 接入：Claude Code、Codex、ZCode、Grok Build、OpenCode 等保留各自 Agent 循环与登录态；观察模式读 hooks / 插件 / 本地会话日志，受管模式以 PTY / ConPTY / stream-json 持有会话',
          '三层隐私模型：L0 平台只见固定标题 + 不透明 ID + 脱敏计数；L1 完整数据留本机 SQLite 与 127.0.0.1 控制台；L2 手机端仅收 E2EE 密文——平台永远拿不到密钥；local_only 模式禁用一切外联',
          '多 Agent 团队：共享记忆、任务调度与消息中转；Agent 经 MCP 加入（消息 / 任务 / 共享记忆），手机系统推送 + PWA 收件箱与控制台',
        ],
        en: [
          '14-harness support: Claude Code, Codex, ZCode, Grok Build, OpenCode and more keep their own agent loops and logins; observe mode reads hooks / plugins / local session logs, managed mode owns sessions via PTY / ConPTY / stream-json',
          'Three-tier privacy: L0 shows the platform only fixed titles, opaque IDs and masked counts; L1 keeps full data in local SQLite and a 127.0.0.1 console; L2 delivers E2EE ciphertext to the paired phone — the platform never sees keys; local_only mode disables every outbound channel',
          'Multi-agent team: shared memory, task scheduling and message relay; agents join via MCP (messages / tasks / shared memory), with phone push notifications plus a PWA inbox and console',
        ],
      },
    },
    {
      slug: '3d-storyboard',
      tracks: ['fullstack'],
      icon: 'box',
      period: { zh: '2026.10 – 2026.12', en: '2026.10 – 2026.12' },
      status: { zh: '进行中', en: 'In Progress' },
      title: { zh: '3D 导演台与分镜预演', en: '3D Director Suite & Storyboard Previz' },
      tagline: {
        zh: 'Web 端 Three.js 3D 场景编辑、关键帧预演与分镜交付包导出',
        en: 'Browser-based Three.js 3D scene editor, keyframe previz and shot-list export',
      },
      description: {
        zh: '面向短剧 / 视频创作的 3D 导演台：在 Web 端完成 3D 场景编辑与分镜预演——白模、地形笔刷、素材库、关节人偶、灯光、相机与毫秒级关键帧；支持剧本一键预演、日夜切换、路径动画与遮挡避让，并可导出 PNG / MP4 与 ZIP 交付包（含镜头表与剪辑表）。',
        en: 'A 3D director suite for short-drama / video creation: edit 3D scenes in the browser (gray-box models, terrain brushes, asset library, jointed mannequins, lights, cameras, millisecond keyframes), preview scripts in one click, and export PNG / MP4 plus a ZIP delivery package with shot and edit lists.',
      },
      tech: ['Three.js', 'TypeScript'],
      highlights: {
        zh: [
          '3D 场景编辑：白模、地形笔刷、素材库、关节人偶、灯光、相机与毫秒级关键帧',
          '预演系统：剧本一键预演、场次日夜切换、路径动画与遮挡避让',
          '文档模型与原子编辑命令：撤销 / 重做、运行时钟与保存隔离；取景窗、时间轴、机位平面图、分镜板与镜头表',
          '导出：PNG / MP4 本地导出与 ZIP 交付包，含带截图的镜头表与剪辑表',
        ],
        en: [
          '3D scene editing: gray-box models, terrain brushes, asset library, jointed mannequins, lights, cameras and millisecond keyframes',
          'Previz system: one-click script preview, day/night scene switching, path animation and occlusion avoidance',
          'Document model with atomic edit commands: undo / redo, runtime clock and save isolation; viewfinder, timeline, camera plan, storyboard board and shot list',
          'Export: local PNG / MP4 and ZIP delivery packages with screenshot-annotated shot and edit lists',
        ],
      },
    },
    {
      slug: 'kenfutwiki',
      showInResume: false,
      tracks: ['ai', 'fullstack'],
      icon: 'book',
      logo: '/logos/kenfutwiki.webp',
      period: { zh: '2026.11 – 至今', en: '2026.11 – Present' },
      status: { zh: '开源 · PandaWiki 发行版', en: 'Open Source · PandaWiki Distro' },
      title: {
        zh: 'KenFutWiki — AI 知识库',
        en: 'KenFutWiki — AI Knowledge Base',
      },
      tagline: {
        zh: '基于 PandaWiki 持续跟进安全修复与管理端加固的开源知识库发行版',
        en: 'Maintained & hardened open-source PandaWiki distribution for docs and FAQs',
      },
      description: {
        zh: '基于开源项目 PandaWiki 维护的发行版：AI 大模型驱动的知识库 / 产品文档 / FAQ 系统。持续合入上游安全修复，并叠加自有加固与管理端优化。',
        en: 'A maintained distribution of PandaWiki (an AI-powered knowledge base for product docs / FAQs): continuously merging upstream security fixes plus our own hardening and admin improvements.',
      },
      tech: ['TypeScript', 'PandaWiki'],
      highlights: {
        zh: [
          '上游维护：跟踪并合入 PandaWiki 上游修复（v3.87.7 文件上传加固与静态文件响应头、RAG 幂等加固），剔除 SaaS 推广横幅',
          '自有加固：管理端强化文章与文档的区分；阻止密码管理器误填模型与存储密钥',
          '品牌化与文档：KenFutWiki 品牌 LOGO，README 重写为部署文档；prune 脚本带自定义 UA',
        ],
        en: [
          'Upstream maintenance: tracking and merging PandaWiki fixes (v3.87.7 upload hardening and static-file response headers, RAG idempotency), with SaaS promo banners stripped',
          'Our own hardening: clearer admin separation of articles vs documents; password managers blocked from autofilling model and storage secrets',
          'Branding & docs: KenFutWiki logo, README rewritten as a deployment guide, custom-UA prune script',
        ],
      },
      links: {
        repo: 'https://github.com/IsKenKenYa/KenFutWiki',
      },
    },
    {
      slug: 'meiiwo',
      showInResume: false,
      tracks: ['native'],
      icon: 'mail',
      period: { zh: '2025.07 – 2025.11', en: '2025.07 – 2025.11' },
      status: { zh: '已上线 · 已移交', en: 'Live · Handed Over' },
      title: { zh: 'Meiiwo 觅我 — 轻社交 App', en: 'Meiiwo — Anonymous Social App' },
      tagline: {
        zh: '基于 OpenIM 的双端轻社交 App（完成 uniapp → Flutter 迁移交付）',
        en: 'OpenIM-based Android/iOS social app migrated from uniapp to Flutter',
      },
      description: {
        zh: '基于 OpenIM 的聊天交友 App（Android / iOS）：围绕「纸条消息」和「限时问答」构建无压力轻社交体验。独立负责 Flutter 双端开发与前端交付管理，完成从 uniapp 到 Flutter 的架构迁移、OpenIM 深度定制及第三方业务接口联调，最终稳定上线并完成项目移交。',
        en: 'An OpenIM-based chat & friendship app for Android and iOS centered on "note messages" and timed Q&A for low-pressure socializing. Owned the Flutter client and frontend delivery: migrated the codebase from uniapp to Flutter, customized OpenIM to match client designs, integrated third-party backend APIs, and completed production handover.',
      },
      tech: ['Flutter', 'OpenIM'],
      highlights: {
        zh: [
          '产品形态：纸条匹配 + 限时问答社区，面向匿名 / 半匿名无压力轻社交场景',
          '客户端重构与迁移：独立负责 Android / iOS 双端，完成 uniapp → Flutter 全量迁移及 OpenIM SDK 深度定制',
          '异构接口联调与交付：梳理并封装客户既有后端接口的兼容层，按期完成多轮验收与完整工程移交',
        ],
        en: [
          'Product: note-matching and timed Q&A community for low-pressure, semi-anonymous socializing',
          'Migration & customization: owned Android/iOS delivery, migrated uniapp → Flutter, and deeply customized the OpenIM SDK',
          'Integration & handover: built compatibility adapters for client-provided backend APIs and completed acceptance and handover on schedule',
        ],
      },
      links: {
        live: 'https://www.meiiwo.com/',
      },
    },
    {
      slug: 'personal-website',
      showInResume: false,
      tracks: ['fullstack'],
      icon: 'terminal',
      period: { zh: '2026.09 – 至今', en: '2026.09 – Present' },
      status: { zh: '开源 · 本站', en: 'Open Source · This Site' },
      title: { zh: '个人简历网站（本站）', en: 'Personal Resume Site (This Site)' },
      tagline: { zh: 'Astro 静态双语简历：多主题切换与一键打印 PDF', en: 'Bilingual Astro static resume with multi-theme switcher & print-to-PDF' },
      description: {
        zh: '本站：基于 Astro + React + Tailwind CSS 构建的纯静态双语简历站，提供主流极简、深色、纸质编辑与终端极客四套主题切换，支持浏览器直接打印导出清晰排版 PDF，部署在 GitHub Pages。',
        en: 'This site: a static bilingual resume built with Astro + React + Tailwind CSS, featuring four switchable themes (Minimal, Slate, Paper, Terminal) and clean print-to-PDF layout, deployed on GitHub Pages.',
      },
      tech: ['Astro', 'React', 'Tailwind CSS', 'TypeScript'],
      highlights: {
        zh: [
          '多主题体系：默认现代极简风适配 HR 阅读，支持一键切换暗色、纸质编辑风与终端极客风',
          '中英双语与打印排版：共享页面组件消除双语模板重复，打印态保留核心经历与项目要点',
          '自动化发布：GitHub Actions 推送主分支即自动构建并部署至 GitHub Pages',
        ],
        en: [
          'Multi-theme system: clean editorial default for recruiters, with one-click switching to Slate, Paper and Terminal themes',
          'Bilingual & print layout: shared page components without duplication; print stylesheet preserves core experience and project highlights',
          'Automated deploy: builds and deploys to GitHub Pages automatically on push via GitHub Actions',
        ],
      },
      links: {
        repo: 'https://github.com/IsKenKenYa/IsKenKenYa.github.io',
      },
    },
  ] satisfies Project[],
};
