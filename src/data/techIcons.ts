/**
 * 技术标签 → 品牌图标映射。品牌图标来自 Iconify simple-icons 单色集，
 * 用品牌主色着色；暗色主题下深色品牌提亮，Code 主题统一染成强调色。
 */

export interface TechIconMeta {
  /** Iconify 图标类名（必须是完整字面量，Tailwind 才能扫描生成） */
  icon: string;
  /** 品牌主色（亮色主题使用） */
  color: string;
  /** 深色品牌在暗色主题下需要提亮 */
  lightOnDark?: boolean;
}

const ICONS = {
  typescript: { icon: 'icon-[simple-icons--typescript]', color: '#3178C6' },
  react: { icon: 'icon-[simple-icons--react]', color: '#087EA4' },
  nextjs: { icon: 'icon-[simple-icons--nextdotjs]', color: '#111111', lightOnDark: true },
  vue: { icon: 'icon-[simple-icons--vuedotjs]', color: '#42B883' },
  flutter: { icon: 'icon-[simple-icons--flutter]', color: '#02569B' },
  electron: { icon: 'icon-[simple-icons--electron]', color: '#47848F' },
  threejs: { icon: 'icon-[simple-icons--threedotjs]', color: '#111111', lightOnDark: true },
  excalidraw: { icon: 'icon-[simple-icons--excalidraw]', color: '#6965DB' },
  fastify: { icon: 'icon-[simple-icons--fastify]', color: '#111111', lightOnDark: true },
  nodejs: { icon: 'icon-[simple-icons--nodedotjs]', color: '#5FA04E' },
  langgraph: { icon: 'icon-[simple-icons--langgraph]', color: '#1C3C3C', lightOnDark: true },
  langchain: { icon: 'icon-[simple-icons--langchain]', color: '#1C3C3C', lightOnDark: true },
  mcp: { icon: 'icon-[simple-icons--modelcontextprotocol]', color: '#111111', lightOnDark: true },
  claude: { icon: 'icon-[simple-icons--claude]', color: '#D97757' },
  cursor: { icon: 'icon-[simple-icons--cursor]', color: '#111111', lightOnDark: true },
  ai: { icon: 'icon-[lucide--sparkles]', color: '#7C3AED' },
  betterauth: { icon: 'icon-[simple-icons--betterauth]', color: '#111111', lightOnDark: true },
  rust: { icon: 'icon-[simple-icons--rust]', color: '#CE422B' },
  swift: { icon: 'icon-[simple-icons--swift]', color: '#F05138' },
  windows: { icon: 'icon-[simple-icons--windows]', color: '#0078D4' },
  harmonyos: { icon: 'icon-[simple-icons--harmonyos]', color: '#111111', lightOnDark: true },
  postgresql: { icon: 'icon-[simple-icons--postgresql]', color: '#4169E1' },
  mysql: { icon: 'icon-[simple-icons--mysql]', color: '#4479A1' },
  mongodb: { icon: 'icon-[simple-icons--mongodb]', color: '#47A248' },
  redis: { icon: 'icon-[simple-icons--redis]', color: '#DC382D' },
  rabbitmq: { icon: 'icon-[simple-icons--rabbitmq]', color: '#FF6600' },
  docker: { icon: 'icon-[simple-icons--docker]', color: '#2496ED' },
  java: { icon: 'icon-[simple-icons--openjdk]', color: '#EA580C' },
  spring: { icon: 'icon-[simple-icons--springboot]', color: '#6DB33F' },
  go: { icon: 'icon-[simple-icons--go]', color: '#00ADD8' },
  tailwind: { icon: 'icon-[simple-icons--tailwindcss]', color: '#06B6D4' },
  astro: { icon: 'icon-[simple-icons--astro]', color: '#BC52EE' },
  n8n: { icon: 'icon-[simple-icons--n8n]', color: '#EA4B71' },
  im: { icon: 'icon-[lucide--message-circle]', color: '#2563EB' },
  security: { icon: 'icon-[lucide--shield-check]', color: '#059669' },
  turborepo: { icon: 'icon-[simple-icons--turborepo]', color: '#EF4444' },
  githubactions: { icon: 'icon-[simple-icons--githubactions]', color: '#2088FF' },
  gitea: { icon: 'icon-[simple-icons--gitea]', color: '#609926' },
  terminal: { icon: 'icon-[lucide--terminal]', color: '#475569', lightOnDark: true },
} satisfies Record<string, TechIconMeta>;

/** 按顺序匹配，越具体的规则越靠前 */
const RULES: [RegExp, keyof typeof ICONS][] = [
  [/typescript/i, 'typescript'],
  [/next\.?js/i, 'nextjs'],
  [/react/i, 'react'],
  [/vue/i, 'vue'],
  [/flutter|dio|provider|retrofit/i, 'flutter'],
  [/harmony|鸿蒙/i, 'harmonyos'],
  [/electron/i, 'electron'],
  [/three\.?js/i, 'threejs'],
  [/excalidraw/i, 'excalidraw'],
  [/fastify/i, 'fastify'],
  [/node\.?js/i, 'nodejs'],
  [/langgraph/i, 'langgraph'],
  [/langchain/i, 'langchain'],
  [/\bmcp\b/i, 'mcp'],
  [/cursor/i, 'cursor'],
  [/claude/i, 'claude'],
  [/better\s*auth/i, 'betterauth'],
  [/deepagents|agent|ai\s*工具|ai\s*tooling|pandawiki/i, 'ai'],
  [/rust/i, 'rust'],
  [/swift|metal/i, 'swift'],
  [/winui|d3d11/i, 'windows'],
  [/postgres/i, 'postgresql'],
  [/mysql/i, 'mysql'],
  [/mongo/i, 'mongodb'],
  [/rabbit/i, 'rabbitmq'],
  [/redis|bullmq/i, 'redis'],
  [/docker/i, 'docker'],
  [/spring/i, 'spring'],
  [/java/i, 'java'],
  [/golang|\bgo\b/i, 'go'],
  [/tailwind/i, 'tailwind'],
  [/astro/i, 'astro'],
  [/n8n/i, 'n8n'],
  [/openim/i, 'im'],
  [/auth|quic|tls|e2ee/i, 'security'],
  [/turbo|monorepo/i, 'turborepo'],
  [/github|ci\/cd/i, 'githubactions'],
  [/gitea/i, 'gitea'],
  [/pty|cli/i, 'terminal'],
];

export function resolveTechIcon(label: string): TechIconMeta | undefined {
  for (const [pattern, key] of RULES) {
    if (pattern.test(label)) {
      return ICONS[key];
    }
  }
  return undefined;
}
