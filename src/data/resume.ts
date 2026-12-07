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

export type Localized<T> = { zh: T; en: T };

export type IconName =
  | 'sparkles'
  | 'message'
  | 'server'
  | 'terminal'
  | 'box'
  | 'monitor'
  | 'eye'
  | 'book';

export interface Project {
  /** 决定详情页地址：/projects/<slug>/ */
  slug: string;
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
  tech?: string[];
  highlights?: Localized<string[]>;
  links?: {
    live?: string;
    repo?: string;
  };
}

export interface ExperienceItem {
  company: string;
  role?: Localized<string>;
  period: string;
  points: Localized<string[]>;
}

export interface EducationItem {
  school: string;
  degree: Localized<string>;
  period: string;
  note?: Localized<string>;
}

export interface SkillGroup {
  name: Localized<string>;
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
    /** 终端风 UI 里的英文代号（打字机 hero 用） */
    handle: 'Kenken',
    role: { zh: '全栈开发者', en: 'Full-stack Developer' },
    openTo: { zh: '求职意向：全栈工程师', en: 'Open to full-stack roles' },
    location: { zh: '福建 · 福州', en: 'Fuzhou, China' },
    intro: {
      zh: '全栈 / AI 应用方向：Flutter 多端、React / Next.js、Vue3 都有实际项目落地。参与 AI 创作平台从 MVP 到商用上线（Agent 编排、媒体生成与商业化闭环），维护一个跨平台开源客户端。重视工程规范与隐私脱敏，日常用 AI 工具链提效。',
      en: 'Full-stack / AI application developer with real delivery across Flutter, React / Next.js and Vue3. Took an AI creation platform from MVP to commercial launch (agent orchestration, media generation and monetization), and maintain a cross-platform open-source client. I care about engineering discipline and privacy, and lean on AI tooling to move fast.',
    },
    strengths: {
      zh: [
        '方向：Flutter 多端与 React / Next.js 全栈，Vue3 企业后台也写过',
        '主导 AI 创作平台从 MVP 到商用上线（2026.09），在维护开源客户端 1Panel-Client',
        '习惯单向依赖、模块解耦，交付时补文档、补测试',
        '熟练把 AI 工具链（Cursor / Claude Code 等）融入日常开发流程',
      ],
      en: [
        'Focus: Flutter multi-platform plus React / Next.js full-stack; Vue3 admin panels too',
        'Shipped an AI creation platform from MVP to commercial launch (2026.09); maintaining the open-source 1Panel-Client',
        'Single-direction dependencies, decoupled modules, docs and tests as part of delivery',
        'Comfortable folding AI tooling (Cursor / Claude Code) into the daily workflow',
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
      items: {
        zh: ['React 19 / Next.js', 'Vue3 + Element Plus', 'Flutter 多端（Android / iOS / 鸿蒙）', 'Three.js'],
        en: ['React 19 / Next.js', 'Vue3 + Element Plus', 'Flutter (Android / iOS / HarmonyOS)', 'Three.js'],
      },
    },
    {
      name: { zh: '后端', en: 'Backend' },
      items: {
        zh: ['Node.js / Fastify', 'LangGraph / DeepAgents', 'Java / Spring Boot / MyBatis-Plus', 'Golang（了解）'],
        en: ['Node.js / Fastify', 'LangGraph / DeepAgents', 'Java / Spring Boot / MyBatis-Plus', 'Golang (basics)'],
      },
    },
    {
      name: { zh: '数据库与中间件', en: 'Data & Middleware' },
      items: {
        zh: ['MySQL / PostgreSQL / MongoDB', 'Redis 缓存', 'RabbitMQ（了解）'],
        en: ['MySQL / PostgreSQL / MongoDB', 'Redis caching', 'RabbitMQ (basics)'],
      },
    },
    {
      name: { zh: '工程化', en: 'Engineering' },
      items: {
        zh: [
          'Git 工作流',
          'Docker 部署',
          'GitHub Actions / Gitea Actions CI/CD',
          'Turborepo monorepo',
          'MCP 接入',
          'AI 辅助开发（Cursor / Claude Code）',
        ],
        en: [
          'Git workflow',
          'Docker deployment',
          'GitHub / Gitea Actions CI/CD',
          'Turborepo monorepo',
          'MCP integration',
          'AI-assisted development (Cursor / Claude Code)',
        ],
      },
    },
  ] satisfies SkillGroup[],

  experience: [
    {
      company: '福建星美夸克数字科技有限公司',
      role: { zh: '核心开发（Node / Agent 平台方向）', en: 'Core Developer (Node / Agent Platform)' },
      period: '2026.06 – 至今',
      points: {
        zh: [
          '负责挖物（Woowu）旗下 WoowuAgent AI 创作平台的研发：约半年完成 7 期公开更新，2026.09 上线，版本从 v0.1.0 迭代到 v0.1.9',
          '主导对话式创作、生成确认、消息中心、电商技能、文档阅读、MCP / CLI 接入和中英文界面等用户可见能力',
          '与 Java 后台、产品、AIGC、测试协作，负责接口约定、数据迁移、发布验收和技术文档',
          '建设多应用 monorepo、自动化测试、数据库迁移校验和 CI / CD 发布体系，支撑高频迭代与双环境发布',
        ],
        en: [
          'Built WoowuAgent, Woowu’s AI creation platform: 7 public update cycles in about half a year, launched 2026.09, versions v0.1.0 → v0.1.9',
          'Led user-facing capabilities: conversational creation, generation confirmation, message center, e-commerce skills, document reading, MCP/CLI access, and zh/en i18n',
          'Worked with the Java backend, product, AIGC and QA teams on API contracts, data migrations, release acceptance and docs',
          'Built a multi-app monorepo, automated tests, migration checks and CI/CD to support frequent iteration and dual-environment releases',
        ],
      },
    },
    {
      company: '福州倍司网络科技有限公司',
      role: { zh: '全栈开发工程师', en: 'Full-stack Developer' },
      period: '2026.01 – 2026.05',
      points: {
        zh: [
          '全栈开发 visionflow.im 与 terln.com 跨境电商平台',
          '基于 n8n 搭建工作流自动化（配合 LangChain）',
        ],
        en: [
          'Full-stack development of the visionflow.im and terln.com cross-border e-commerce platforms',
          'Built workflow automation on n8n (with LangChain)',
        ],
      },
    },
    {
      company: '福州市骏拓数智科技有限公司',
      role: { zh: '全栈 AI 软件开发工程师（实习）', en: 'Full-stack AI Software Engineer (Intern)' },
      period: '2025.07 – 2025.12',
      points: {
        zh: [
          '参与 AI 标书生成系统前端开发（React 19 + TypeScript + Next.js）：实现 SSE 流式 Markdown 渲染、万级内容虚拟滚动与智能目录生成',
          '承接某车企的小型外包修复：解决 Flutter 应用鸿蒙适配中摄像头分辨率无法动态调整的问题（将修改后的 Flutter 包以本地仓库形式集成）',
          '独立重构企业级即时通讯系统前端（React + TypeScript）：引入虚拟滚动与缓存策略，优化大数据量会话场景',
          '为嵌入式团队提供 RK3588 OpenWrt 定制支持，搭建完整编译链路',
        ],
        en: [
          'Built parts of an AI bid-document system frontend (React 19 + TypeScript + Next.js): SSE streaming Markdown rendering, virtualized lists for 10k+ items, smart outline generation',
          'Shipped a small outsourced fix for a car maker: resolved a Flutter HarmonyOS camera issue (resolution not adjustable at runtime) by integrating the patched Flutter package as a local repository',
          'Rebuilt an enterprise IM web frontend (React + TypeScript) on my own, adding virtual scrolling and caching for large chat histories',
          'Provided RK3588 OpenWrt customization for an embedded team and set up the full build toolchain',
        ],
      },
    },
  ] satisfies ExperienceItem[],

  education: [
    {
      school: '福州软件职业技术学院',
      degree: { zh: '大专 · 软件技术', en: 'Associate degree · Software Technology' },
      period: '2023 – 2026',
      note: {
        zh: '主修：Java / Spring Boot / Vue.js / UML / 软件测试',
        en: 'Coursework: Java / Spring Boot / Vue.js / UML / software testing',
      },
    },
  ] satisfies EducationItem[],

  honors: [
    {
      label: { zh: '竞赛获奖', en: 'Competition awards' },
      items: {
        zh: [
          '2025 年福建省职业院校技能大赛「网络系统管理」赛项 · 三等奖',
          '2024 一带一路暨金砖国家技能发展与技术创新大赛 · 首届鸿蒙端云智能应用开发赛项（华东、华南选拔赛）',
        ],
        en: [
          '2025 Fujian Vocational College Skills Competition, Network System Management — 3rd Prize',
          '2024 Belt & Road and BRICS Skills Competition — 1st HarmonyOS Cloud-Device Intelligent App Development (East & South China trials)',
        ],
      },
    },
    {
      label: { zh: '证书', en: 'Certificates' },
      items: {
        zh: ['计算机一级（NCRE）', '计算机二级（NCRE）'],
        en: ['NCRE Level 1', 'NCRE Level 2'],
      },
    },
  ] satisfies HonorGroup[],

  projects: [
    {
      slug: 'visionflow',
      icon: 'sparkles',
      logo: '/logos/visionflow-light.png',
      logoDark: '/logos/visionflow-dark.png',
      period: { zh: '2025.11 – 2026.04', en: '2025.11 – 2026.04' },
      status: { zh: '已上线 · SaaS 多域名', en: 'Live · SaaS, multiple domains' },
      title: { zh: 'VisionFlow — AI 生图生视频平台', en: 'VisionFlow — AI Image & Video Platform' },
      tagline: {
        zh: '从 0 到 1 的跨境电商 AIGC 平台，已上线运营',
        en: 'A cross-border e-commerce AIGC platform, from zero to production',
      },
      description: {
        zh: '参与从 0 到 1 构建多模态 AIGC 平台（文生图 / 文生视频 / 工作流编排），面向跨境电商场景：商品主图 / 详情页批量生图。平台已上线，以多域名、多品牌 SaaS 形式运营（另一品牌为图灵 Terln）。',
        en: 'Took part in building a multimodal AIGC platform (text-to-image / text-to-video / workflow orchestration) from zero to launch, aimed at cross-border e-commerce: batch generation of product main images and detail pages. It now runs as a multi-domain, multi-brand SaaS (another brand: Terln).',
      },
      tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Redis', 'n8n'],
      highlights: {
        zh: [
          '跨境电商场景：商品主图 / 详情页批量生图，官方工作流开箱即用，支持发布社区工作流',
          '工作流编排：基于 n8n 构建工作流体系，画布为自研实现',
          '任务调度：将任务提交与执行异步解耦，基于分布式队列实现分级调度与优先级控制',
          '计费引擎：实现「冻结 – 确认 – 释放」的余额预授权模型，支撑批量任务计费与异常回滚',
          '模型接入：多供应商智能路由与熔断降级，配合密钥轮询与结果缓存控制调用成本',
          '工程实践：后台监控面板、接口规范与部署文档，支持灰度发布与快速回滚',
        ],
        en: [
          'E-commerce focus: batch generation of product main images and detail pages; official workflows out of the box, community workflows publishable',
          'Workflow orchestration: built on n8n, with a self-developed canvas',
          'Task scheduling: decoupled submission from execution with a distributed queue for tiered, prioritized dispatch',
          'Billing engine: a freeze-confirm-release balance pre-authorization model supporting batch billing and rollback on failure',
          'Model integration: multi-provider routing with circuit breakers; key rotation and result caching to keep costs down',
          'Engineering: admin monitoring dashboard, API specs and deploy docs, canary releases with fast rollback',
        ],
      },
      links: {
        live: 'https://visionflow.im',
      },
    },
    {
      slug: 'woowuagent',
      icon: 'sparkles',
      logo: '/logos/woowuagent.png',
      period: { zh: '2026.06 – 至今', en: '2026.06 – present' },
      status: { zh: '2026.09 正式上线 · 持续迭代', en: 'Launched 2026.09 · in active development' },
      title: { zh: 'WoowuAgent — AI 创意工作台', en: 'WoowuAgent — AI Creative Workbench' },
      tagline: {
        zh: '挖物（Woowu）旗下 · 基于 Agent 的 AIGC 创作平台',
        en: 'Woowu’s agent-based AIGC creation platform',
      },
      description: {
        zh: '挖物（Woowu）旗下对话驱动的 AI 创作平台（内部商业项目，已上线 wa.woowuclub.com）：在无限画布上与 Agent 对话，完成图片 / 视频生成、素材管理、画布排版和导出；同时提供电商创作技能、消息中心、文档阅读、桌面客户端、MCP / CLI 开放接入、海外独立部署与运营后台。',
        en: 'Woowu’s dialogue-driven AI creation platform (internal commercial product, live at wa.woowuclub.com): talk to an agent on an infinite canvas to generate images / videos, manage assets, arrange the canvas and export — plus e-commerce skills, a message center, document reading, a desktop client, MCP / CLI access, an overseas deployment and an admin console.',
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
    },
    {
      slug: '3d-storyboard',
      icon: 'box',
      period: { zh: '2026.10 – 2026.12', en: '2026.10 – 2026.12' },
      status: { zh: '进行中', en: 'In progress' },
      title: { zh: '3D 导演台与分镜预演', en: '3D Director Suite & Storyboard Previz' },
      tagline: {
        zh: 'Web 端 Three.js 3D 场景编辑与分镜预演',
        en: 'Web-based Three.js scene editing and storyboard previz',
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
      slug: 'kenfutwork',
      icon: 'terminal',
      logo: '/logos/kenfutwork.png',
      period: { zh: '2026 – 至今', en: '2026 – present' },
      status: { zh: '开发中 · GPL-3.0', en: 'In development · GPL-3.0' },
      title: { zh: 'KenFutWork — BYOK Agent 工作台', en: 'KenFutWork — BYOK Agent Workbench' },
      tagline: {
        zh: '插件化的 Agent 工作台：模型、供应商、技能、插件、MCP 全由自己接',
        en: 'A pluginized agent workbench: bring your own models, providers, skills, plugins and MCP',
      },
      description: {
        zh: '插件化的 BYOK Agent 工作台。Code（编码 Agent，工作目录即项目）与 Design（无限画布）双模式；服务端为插件内核，第三方插件可贡献工具 / 提示段 / HTTP 路由 / UI 面板四类能力。支持本地桌面包（内嵌 Postgres 与运行时，免安装）、Docker 自托管与多租户云端三种部署形态。',
        en: 'A pluginized BYOK agent workbench. Code (coding agent, working directory as project) and Design (infinite canvas) modes; the server is a plugin kernel where third-party plugins contribute tools / prompt fragments / HTTP routes / UI panels. Ships as a local desktop bundle (embedded Postgres + runtimes, zero install), Docker self-hosting, or a multi-tenant cloud.',
      },
      tech: ['Next.js 16', 'React 19', 'Fastify 5', 'LangChain', 'PostgreSQL'],
      links: {
        repo: 'https://github.com/IsKenKenYa/KenFutWork',
      },
      highlights: {
        zh: [
          '插件内核：第三方插件以 tools / systemPrompt / routes / ui 四面能力扩展平台，且拿不到内核服务',
          'BYOK 安全：API Key 只写不读，AES-256-GCM 加密落库、日志脱敏、按工作区隔离',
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
      slug: 'kenfutremote',
      icon: 'monitor',
      logo: '/logos/kenfutremote.svg',
      period: { zh: '2026.12 – 至今', en: '2026.12 – present' },
      status: { zh: '开源 · AGPL-3.0', en: 'Open source · AGPL-3.0' },
      title: { zh: 'KenFutRemote — 跨平台原生远控', en: 'KenFutRemote — Cross-platform Native Remote Control' },
      tagline: {
        zh: '纯原生、真满帧的双向远控与串流平台（无 WebView / Electron）',
        en: 'Pure-native, ultra-low-latency remote desktop & game streaming (no WebView/Electron)',
      },
      description: {
        zh: '纯原生、无 WebView / Electron 的开源全能远控与串流平台（AGPL-3.0），客户端目标覆盖 macOS / Windows / Android / iOS / 鸿蒙：GPU 零拷贝管线做到真 60 / 144FPS+，Rust 共享核心 + 原生 UI 壳，单端口 QUIC 传输与 E2EE 媒体流，自托管多租户服务端。理念上融合 Sunshine / Apollo + EasyTier + RustDesk。',
        en: 'A pure-native open-source remote desktop and game-streaming platform (AGPL-3.0, no WebView / Electron) targeting macOS, Windows, Android, iOS and HarmonyOS clients: a GPU zero-copy pipeline for true 60 / 144FPS+, a shared Rust core with authentic native UI shells, single-port QUIC transport with E2EE media, and a self-hostable multi-tenant server. Ideas merged from Sunshine / Apollo + EasyTier + RustDesk.',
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
    },
    {
      slug: 'agentwatch',
      icon: 'eye',
      logo: '/logos/agentwatch.png',
      period: { zh: '2026.11 – 至今', en: '2026.11 – present' },
      status: { zh: '开发中 · GPL-3.0', en: 'In development · GPL-3.0' },
      title: {
        zh: 'AgentWatch — Coding Agent 观察与调度台',
        en: 'AgentWatch — Coding-Agent Watchtower & Scheduler',
      },
      tagline: {
        zh: '手机提醒 + 多 Agent 团队 + 三层隐私，一个控制面',
        en: 'Phone alerts, multi-agent teamwork and tiered privacy in one control plane',
      },
      description: {
        zh: 'Agent 在电脑上干活，AgentWatch 把提醒送到手机：把同一台电脑上的多个 coding Agent 连成一个可调度团队。支持 Claude Code、Codex、ZCode、Grok Build、OpenCode 等 14 款 harness；它本身不是 harness——只做观察、消息中转、任务调度与共享记忆，不发模型请求、不碰 API Key。',
        en: 'Agents work on your computer; AgentWatch pushes the alerts to your phone and wires multiple coding agents on one machine into a schedulable team. Supports 14 harnesses (Claude Code, Codex, ZCode, Grok Build, OpenCode and more) — it is not a harness itself: observation, message relay, task scheduling and shared memory only, with no model requests and no API-key handling.',
      },
      tech: ['Agent 编排', 'MCP', 'PTY / ConPTY', 'E2EE'],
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
      slug: '1panel-client',
      icon: 'server',
      logo: '/logos/kenpanel.png',
      period: { zh: '2025.12 – 至今', en: '2025.12 – present' },
      status: { zh: '开源 · 持续维护', en: 'Open source · in active development' },
      title: {
        zh: 'KenPanel — 1Panel 第三方跨平台客户端',
        en: 'KenPanel — Unofficial 1Panel Multi-platform Client',
      },
      tagline: {
        zh: '开源 · 34 个运维模块 · 425+ API 端点（原名 1Panel-Client）',
        en: 'Open source · 34 modules · 425+ API endpoints (formerly 1Panel-Client)',
      },
      description: {
        zh: '面向 1Panel 服务器运维面板的第三方跨平台客户端（开源），支持 Android / iOS / 鸿蒙 / Windows / macOS，覆盖 34 个运维模块、425+ API 端点。',
        en: 'An unofficial cross-platform open-source client for the 1Panel server management panel, covering Android / iOS / HarmonyOS / Windows / macOS with 34 modules and 425+ API endpoints.',
      },
      tech: ['Flutter', 'Dio', 'Provider', 'Retrofit'],
      highlights: {
        zh: [
          '统一网络层：Dio + 认证 / 日志 / 重试 / 业务多层拦截器，实现面板 API 动态签名',
          '按单向依赖拆分 34 个 API 模块，支持自动代码生成与类型安全校验',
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
    },
    {
      slug: 'kenfutwiki',
      icon: 'book',
      logo: '/logos/kenfutwiki.png',
      period: { zh: '2026.11 – 至今', en: '2026.11 – present' },
      status: { zh: '开源 · PandaWiki 发行版', en: 'Open source · PandaWiki distro' },
      title: {
        zh: 'KenFutWiki — AI 知识库（PandaWiki 发行版）',
        en: 'KenFutWiki — AI Knowledge Base (PandaWiki distro)',
      },
      tagline: {
        zh: '基于 PandaWiki 持续维护与加固的开源知识库',
        en: 'An open-source knowledge base — a maintained, hardened PandaWiki fork',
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
      icon: 'mail',
      period: { zh: '2025.07 – 2025.11', en: '2025.07 – 2025.11' },
      status: { zh: '已上线 · 已移交', en: 'Live · handed over' },
      title: { zh: 'Meiiwo 觅我 — 匿名社交 App', en: 'Meiiwo — Anonymous Social App' },
      tagline: {
        zh: '纸条匹配 + 限时问答的轻社交',
        en: 'Note-matching & timed Q&A social app',
      },
      description: {
        zh: '基于 OpenIM 的聊天交友 App（Android / iOS）：以「纸条消息」和「限时问答」做无压力社交（匿名 / 半匿名）。我负责 Flutter 客户端与前端项目管理：基于 OpenIM demo 按客户设计稿深度修改（含 uniapp → Flutter 全栈迁移），对接客户提供的接口——适配过程相当曲折。这是我第一个用 vibe coding 完整交付的产品，项目已移交。',
        en: 'An OpenIM-based chat & friendship app for Android and iOS, built around "note messages" and timed Q&A for low-pressure, semi-anonymous socializing. I owned the Flutter client and frontend PM: the OpenIM demo deeply reworked to the client’s design drafts (including the uniapp → Flutter migration), integrating APIs provided by the client — a bumpy road. My first product shipped end-to-end in a vibe-coding style, since handed over.',
      },
      tech: ['Flutter', 'OpenIM'],
      highlights: {
        zh: [
          '产品形态：纸条匹配（遇见未知的缘分）+ 限时问答社区，匿名 / 半匿名无压力社交',
          'Flutter 客户端（Android / iOS）：基于 OpenIM demo 按客户设计稿深度修改，完成 uniapp → Flutter 全栈迁移；后端接口由客户提供，前端适配过程相当曲折',
          '我的第一个 vibe coding 产物，也是项目管理与 Flutter 工程管理的一次完整练手；项目现已移交',
        ],
        en: [
          'Product: note-matching + timed Q&A community for low-pressure, semi-anonymous socializing',
          'Flutter client (Android / iOS): OpenIM demo deeply reworked to the client’s design drafts, completing the uniapp → Flutter migration; backend APIs were provided by the client and the frontend adaptation was a bumpy road',
          'My first vibe-coding product and a complete exercise in PM & Flutter engineering management; since handed over',
        ],
      },
      links: {
        live: 'https://www.meiiwo.com/',
      },
    },
    {
      slug: 'personal-website',
      icon: 'terminal',
      period: { zh: '2026.09', en: '2026.09' },
      title: { zh: '个人简历网站（本站）', en: 'Personal Website (this site)' },
      tagline: { zh: '你正在看的这个网站', en: 'The site you are looking at' },
      description: {
        zh: '本站：Astro + React + Tailwind CSS 构建的静态简历站，中英双语、终端风界面、支持打印导出 PDF，部署在 GitHub Pages。',
        en: 'This very site: a bilingual static resume built with Astro + React + Tailwind CSS, terminal-style UI, print-to-PDF support, deployed on GitHub Pages.',
      },
      tech: ['Astro', 'React', 'Tailwind CSS', 'TypeScript'],
      highlights: {
        zh: [
          '中英双语路由（Astro 内建 i18n，默认中文、英文挂 /en/）',
          '打印样式表：浏览器「打印 → 存为 PDF」直接导出简历',
          'GitHub Actions 推送即自动构建发布',
        ],
        en: [
          'Bilingual routing via Astro built-in i18n (Chinese default, English under /en/)',
          'Print stylesheet: export to PDF straight from the browser print dialog',
          'Automatic build & deploy on every push via GitHub Actions',
        ],
      },
      links: {
        repo: 'https://github.com/IsKenKenYa/IsKenKenYa.github.io',
      },
    },
  ] satisfies Project[],
};
