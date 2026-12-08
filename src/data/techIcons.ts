/**
 * 常用技术品牌内联 SVG 路径（24×24 viewBox）与主题自适应配色。
 * 零外部 CDN 依赖，构建期静态内联，支持暗色提亮与打印黑白输出。
 */

export interface TechIconMeta {
  /** 24×24 viewBox 下的 SVG 内部节点 */
  svg: string;
  /** 品牌主色（亮色主题使用） */
  color: string;
  /** 深色品牌在暗色主题下需要提亮 */
  lightOnDark?: boolean;
  /** 描边风格（默认填充） */
  stroke?: boolean;
}

const ICONS: Record<string, TechIconMeta> = {
  typescript: {
    color: '#3178C6',
    svg: '<rect x="2" y="2" width="20" height="20" rx="3" fill="currentColor"/><path d="M7.2 11.2h5.2v1.6h-1.8v5.7H8.9v-5.7H7.2v-1.6Zm9.9 1.3c-.4-.3-.9-.5-1.5-.5-.8 0-1.2.3-1.2.8 0 .5.4.7 1.4 1 1.5.4 2.4 1 2.4 2.4 0 1.5-1.2 2.5-3.1 2.5-1.2 0-2.2-.3-2.9-.9l.9-1.4c.5.4 1.2.7 2 .7.8 0 1.3-.3 1.3-.8s-.4-.8-1.5-1.1c-1.4-.4-2.3-1-2.3-2.3 0-1.4 1.1-2.4 2.9-2.4 1 0 1.9.3 2.5.7l-.9 1.3Z" fill="#fff"/>',
  },
  react: {
    color: '#087EA4',
    svg: '<circle cx="12" cy="12" r="2.1" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  },
  nextjs: {
    color: '#111827',
    lightOnDark: true,
    svg: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 16V8.5l8 9.8M15.5 8.5V13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  vue: {
    color: '#42B883',
    svg: '<path d="M2 4h4.2L12 14l5.8-10H22L12 21 2 4Z" fill="currentColor"/><path d="M6.2 4H9.6L12 8.2 14.4 4h3.4L12 14 6.2 4Z" fill="#35495E"/>',
  },
  flutter: {
    color: '#027DFD',
    svg: '<path d="M14.3 2 4.5 11.8l3.1 3.1L20.5 2h-6.2Zm0 9.4-5 5 3.1 3.1 3.1-3.1 4.9-5h-6.1Z" fill="currentColor"/><path d="m12.4 19.5 2.5 2.5h5.6l-5-5-3.1 2.5Z" fill="currentColor" opacity="0.72"/>',
  },
  electron: {
    color: '#2B7A9B',
    svg: '<circle cx="12" cy="12" r="1.9" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(30 12 12)" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-30 12 12)" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(90 12 12)" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  },
  threejs: {
    color: '#111827',
    lightOnDark: true,
    stroke: true,
    svg: '<path d="M4 20 9.5 4 20 14.5 4 20Z"/><path d="m9.5 4 2.8 8.2L4 20M12.3 12.2 20 14.5"/>',
  },
  nodejs: {
    color: '#339933',
    svg: '<path d="M12 2.2 3.5 7.1v9.8L12 21.8l8.5-4.9V7.1L12 2.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 15V9l5.6 6V9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  fastify: {
    color: '#111827',
    lightOnDark: true,
    stroke: true,
    svg: '<path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z"/>',
  },
  ai: {
    color: '#7C3AED',
    stroke: true,
    svg: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3.2"/>',
  },
  rust: {
    color: '#CE422B',
    svg: '<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 1.8"/><path d="M9 15.5v-7h3.8a2.2 2.2 0 0 1 0 4.4H9m3.4 0 2.6 2.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  swift: {
    color: '#F05138',
    svg: '<path d="M20.5 16.2c.6-2.4-.2-5.4-2.2-8.2 1 2.4.5 4.8-.9 6.2-2.4-1.5-5.6-4.5-8.4-7.8 1.5 2.7 3.8 5.4 6 7.2-2.7-.9-6-3.2-8.7-5.8 1.7 2.8 4.4 5.5 7.4 7-2.4.6-5.2.3-8-1.2 2.4 2.8 6.4 4.2 10.2 3.3 1.4-.3 2.5-.9 3.4-1.7.6.5 1.3 1.1 1.6 1.8.4-.3.5-.6-.4-.8Z" fill="currentColor"/>',
  },
  windows: {
    color: '#0078D4',
    svg: '<path d="M3 5.5 11.2 4.3v7H3v-5.8Zm9.4-1.4L21 2.8v8.5h-8.6V4.1ZM3 12.5h8.2v7.2L3 18.5v-6Zm9.4 0H21v8.7l-8.6-1.3v-7.4Z" fill="currentColor"/>',
  },
  database: {
    color: '#336791',
    stroke: true,
    svg: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-13"/><path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3"/>',
  },
  redis: {
    color: '#DC382D',
    stroke: true,
    svg: '<path d="m12 3 8.5 4.2L12 11.4 3.5 7.2 12 3Z"/><path d="m3.5 12 8.5 4.2 8.5-4.2"/><path d="m3.5 16.8 8.5 4.2 8.5-4.2"/>',
  },
  docker: {
    color: '#2496ED',
    stroke: true,
    svg: '<path d="M3 13h18c-.4 4-3.3 6.5-8 6.5S4.2 17.4 3 13Z"/><path d="M6 13v-3h3v3M9 13v-3h3v3M12 13v-3h3v3M9 10V7h3v3M12 10V7h3v3"/>',
  },
  java: {
    color: '#EA580C',
    stroke: true,
    svg: '<path d="M6 10h9v5a4.5 4.5 0 0 1-9 0v-5Z"/><path d="M15 11h2a2 2 0 0 1 0 4h-2"/><path d="M5 20h12"/><path d="M9 6.5c0-1 1-1.5 1-2.5M12.5 6.5c0-1 1-1.5 1-2.5"/>',
  },
  go: {
    color: '#00ADD8',
    stroke: true,
    svg: '<path d="M3 10h4M2 13h4M4 16h3"/><circle cx="13.5" cy="12" r="4.5"/><path d="M13.5 12h4.5"/>',
  },
  tailwind: {
    color: '#06B6D4',
    svg: '<path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.4 10.85 14.53 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.6 7.15 14.47 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.4 16.85 9.53 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.6 13.15 9.47 12 7 12Z" fill="currentColor"/>',
  },
  astro: {
    color: '#FF5D01',
    svg: '<path d="M8.3 18.2c-1-.9-1.3-2.8-.9-4.1.7.9 1.7 1.2 2.8 1.4 1.7.2 3.3.1 4.9-.6.2-.1.4-.2.6-.4.4 1.2.3 2.5-.5 3.4-.9 1.1-2.5 1.4-3.7 2.2-.2.1-.3.3-.4.5-.8-1-1.5-1.5-2.8-2.4Z" fill="currentColor"/><path d="M5.5 15.8 9.8 3.6c.2-.5.6-.8 1.1-.8h2.2c.5 0 .9.3 1.1.8l4.3 12.2c-1.5-.9-3.1-1.4-4.7-1.6l-1.5-5.3c-.1-.2-.4-.2-.5 0l-1.5 5.3c-1.7.2-3.3.7-4.8 1.6Z" fill="currentColor" opacity="0.85"/>',
  },
  workflow: {
    color: '#EA4B71',
    stroke: true,
    svg: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6.5" r="2.5"/><circle cx="19" cy="17.5" r="2.5"/><path d="M7.5 12h4l5-5.5M11.5 12l5 5.5"/>',
  },
  security: {
    color: '#059669',
    stroke: true,
    svg: '<path d="M12 2.5 4.5 5.5v6c0 4.7 3.2 8.7 7.5 10 4.3-1.3 7.5-5.3 7.5-10v-6L12 2.5Z"/><path d="m9 12 2 2 4-4"/>',
  },
  cicd: {
    color: '#2563EB',
    stroke: true,
    svg: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M8.5 6h7M18 8.5c0 4-3 5.5-9.5 5.5"/>',
  },
  terminal: {
    color: '#475569',
    lightOnDark: true,
    stroke: true,
    svg: '<path d="m4 17 6-5-6-5M12 18h8"/>',
  },
};

const RULES: [RegExp, keyof typeof ICONS][] = [
  [/typescript/i, 'typescript'],
  [/next\.?js/i, 'nextjs'],
  [/react/i, 'react'],
  [/vue/i, 'vue'],
  [/flutter|dio|provider|retrofit/i, 'flutter'],
  [/electron/i, 'electron'],
  [/three\.?js|excalidraw/i, 'threejs'],
  [/fastify/i, 'fastify'],
  [/node\.?js/i, 'nodejs'],
  [/langgraph|langchain|deepagents|agent|mcp|ai\s*工具|ai\s*tooling|cursor|claude|pandawiki/i, 'ai'],
  [/rust/i, 'rust'],
  [/swift|metal/i, 'swift'],
  [/winui|d3d11/i, 'windows'],
  [/postgres|mysql|mongo/i, 'database'],
  [/redis|bullmq|rabbit/i, 'redis'],
  [/docker/i, 'docker'],
  [/java|spring/i, 'java'],
  [/golang|\bgo\b/i, 'go'],
  [/tailwind/i, 'tailwind'],
  [/astro/i, 'astro'],
  [/n8n|openim/i, 'workflow'],
  [/auth|quic|tls|e2ee/i, 'security'],
  [/turbo|monorepo|github|gitea|ci\/cd|git/i, 'cicd'],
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
