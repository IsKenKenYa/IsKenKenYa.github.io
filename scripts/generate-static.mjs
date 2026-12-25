import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { resume } from '../src/data/resume.ts';
import { ui } from '../src/i18n/ui.ts';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const DIST_SSR = path.join(ROOT, 'dist-ssr');
const SITE = 'https://iskenkenya.github.io';
const baseHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const manifestPath = path.join(DIST, '.vite', 'manifest.json');
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {};
const { renderRoute } = await import(pathToFileURL(path.join(DIST_SSR, 'entry-server.js')).href);

const ROUTE_CHUNK_MAP = {
  overview: 'src/components/LandingWorks.tsx',
  resume: 'src/components/ResumeView.tsx',
  project: 'src/components/ProjectDetailView.tsx',
  play: 'src/components/ResumeGameWorld.tsx',
  tv: 'src/components/TvWorld.tsx',
};

function collectRoutePreloads(world) {
  const entryKey = ROUTE_CHUNK_MAP[world];
  if (!entryKey || !manifest[entryKey]) return [];
  const files = new Set();
  const visited = new Set();
  const walk = (key) => {
    if (visited.has(key)) return;
    visited.add(key);
    const item = manifest[key];
    if (!item) return;
    if (item.file && !baseHtml.includes(`/${item.file}`)) {
      files.add(`/${item.file}`);
    }
    for (const imp of item.imports ?? []) {
      walk(imp);
    }
  };
  walk(entryKey);
  return [...files];
}

function escapeAttr(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildRouteHtml({ route, world, lang, title, description, altRoute, preloadWallpaper = false }) {
  const canonical = `${SITE}${route}`;
  const altCanonical = altRoute ? `${SITE}${altRoute}` : '';
  const htmlLang = lang === 'zh' ? 'zh-CN' : 'en';
  const locale = lang === 'zh' ? 'zh_CN' : 'en_US';
  const { profile } = resume;
  const routePreloads = collectRoutePreloads(world);
  // 404.html 会被 GitHub Pages 复用给任意不存在路径，保持空白由客户端按实际 pathname 与语言渲染，避免水合不匹配
  const appHtml = route === '/404.html' ? '' : renderRoute(route);

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name[lang],
    jobTitle: profile.role[lang],
    email: `mailto:${profile.contacts.email}`,
    url: `${SITE}/`,
    sameAs: [profile.contacts.github],
    address: { '@type': 'PostalAddress', addressLocality: profile.location[lang] },
  });

  const extraHead = [
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
    altCanonical
      ? `<link rel="alternate" hreflang="${htmlLang}" href="${escapeAttr(canonical)}" />\n    <link rel="alternate" hreflang="${lang === 'zh' ? 'en' : 'zh-CN'}" href="${escapeAttr(altCanonical)}" />`
      : '',
    preloadWallpaper
      ? `<link rel="preload" as="image" type="image/avif" imagesrcset="/wallpaper/today-828.avif 828w, /wallpaper/today-1280.avif 1280w, /wallpaper/today-1920.avif 1920w" imagesizes="100vw" fetchpriority="high" />`
      : '',
    ...routePreloads.map((href) => `<link rel="modulepreload" crossorigin href="${escapeAttr(href)}" />`),
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${locale}" />`,
    `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');

  return baseHtml
    .replace(/<html lang="[^"]*"/, `<html lang="${htmlLang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeAttr(description)}" />`,
    )
    .replace('<!--ROUTE_META-->', extraHead)
    .replace('<!--APP_HTML-->', () => appHtml);
}

function writeRoute(route, html) {
  if (route === '/404.html') {
    fs.writeFileSync(path.join(DIST, '404.html'), html);
    return;
  }
  const clean = route.replace(/^\/|\/$/g, '');
  const dir = clean ? path.join(DIST, clean) : DIST;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

function writeLlmsTxt() {
  const { profile, experience, projects, skillGroups, education, honors } = resume;
  const lines = [
    `# ${profile.name.en} (${profile.name.zh}) — ${profile.role.en}`,
    '',
    `> ${profile.intro.en}`,
    `> ${profile.intro.zh}`,
    '',
    '## Quick Links',
    `- Chinese Overview / Showcase: ${SITE}/`,
    `- Chinese Standard Resume (Printable): ${SITE}/resume/`,
    `- English Overview / Showcase: ${SITE}/en/`,
    `- English Standard Resume (Printable): ${SITE}/en/resume/`,
    `- Machine-Readable JSON Resume: ${SITE}/resume.json`,
    `- GitHub: ${profile.contacts.github}`,
    `- Email: ${profile.contacts.email}`,
    `- Location: ${profile.location.en} (${profile.location.zh})`,
    `- Target Role: ${profile.openTo.en}`,
    '',
    '## Key Verifiable Metrics',
    ...profile.metrics.map((m) => `- ${m.label.en}: ${m.value.en} (${m.detail.en})`),
    '',
    '## Work Experience',
    ...experience.flatMap((job) => [
      `### ${job.company.en} (${job.company.zh}) — ${job.role?.en ?? ''} [${job.period.en}]`,
      ...job.points.en.map((p) => `- ${p}`),
      '',
    ]),
    '## Featured & Open-source Projects',
    ...projects
      .filter((p) => p.showInResume !== false)
      .flatMap((p) => {
        const urls = [
          `Details (EN): ${SITE}/en/projects/${p.slug}/`,
          `Details (ZH): ${SITE}/projects/${p.slug}/`,
          p.links?.live ? `Live: ${p.links.live}` : '',
          p.links?.repo ? `Repo: ${p.links.repo}` : '',
        ].filter(Boolean);
        return [
          `### ${p.title.en}${p.featured ? ' [Featured]' : ''}`,
          `- Period: ${p.period?.en ?? 'N/A'} | Status: ${p.status?.en ?? 'N/A'}`,
          `- Summary: ${p.description.en}`,
          p.tech?.length ? `- Tech: ${p.tech.join(', ')}` : '',
          ...urls.map((u) => `- ${u}`),
          ...(p.highlights?.en ?? []).map((h) => `  - ${h}`),
          '',
        ].filter(Boolean);
      }),
    '## Core Skills',
    ...skillGroups.map((g) => `- **${g.name.en}**: ${g.items.en.join(', ')}`),
    '',
    '## Education',
    ...education.map(
      (e) =>
        `- ${e.school.en} (${e.school.zh}) — ${e.degree.en} [${e.period.en}]${e.note ? ` · ${e.note.en}` : ''}`,
    ),
    '',
    '## Awards & Certificates',
    ...honors.flatMap((h) => [`### ${h.label.en}`, ...h.items.en.map((i) => `- ${i}`)]),
  ];
  fs.writeFileSync(path.join(DIST, 'llms.txt'), `${lines.join('\n')}\n`);
}

function writeResumeJson() {
  const { profile, experience, projects, skillGroups, education, honors } = resume;
  const payload = {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: `${profile.name.en} (${profile.name.zh})`,
      label: profile.role.en,
      email: profile.contacts.email,
      url: SITE,
      summary: profile.intro.en,
      location: { city: 'Fuzhou', region: 'Fujian', countryCode: 'CN' },
      profiles: [{ network: 'GitHub', username: 'IsKenKenYa', url: profile.contacts.github }],
    },
    work: experience.map((job) => ({
      name: job.company.en,
      position: job.role?.en ?? '',
      period: job.period.en,
      highlights: job.points.en,
      url: job.projectSlug ? `${SITE}/en/projects/${job.projectSlug}/` : undefined,
    })),
    projects: projects
      .filter((p) => p.showInResume !== false)
      .map((p) => ({
        name: p.title.en,
        featured: Boolean(p.featured),
        tracks: p.tracks,
        description: p.description.en,
        highlights: p.summaryPoints?.en ?? p.highlights?.en ?? [],
        keywords: p.tech ?? [],
        period: p.period?.en,
        url: p.links?.live ?? p.links?.repo ?? `${SITE}/en/projects/${p.slug}/`,
        detailUrl: `${SITE}/en/projects/${p.slug}/`,
      })),
    skills: skillGroups.map((g) => ({ name: g.name.en, keywords: g.items.en })),
    education: education.map((s) => ({
      institution: s.school.en,
      studyType: s.degree.en,
      period: s.period.en,
      courses: s.note ? [s.note.en] : [],
    })),
    awards: honors[0]?.items.en.map((title) => ({ title })) ?? [],
    certificates: honors[1]?.items.en.map((name) => ({ name })) ?? [],
    meta: {
      canonical: `${SITE}/resume.json`,
      llmsTxt: `${SITE}/llms.txt`,
      languages: ['zh-CN', 'en'],
    },
  };
  fs.writeFileSync(path.join(DIST, 'resume.json'), `${JSON.stringify(payload, null, 2)}\n`);
}

const { profile, projects } = resume;
const routes = [
  { route: '/', world: 'overview', lang: 'zh', title: ui.zh['site.title'], description: profile.intro.zh, altRoute: '/en/', preloadWallpaper: true },
  { route: '/en/', world: 'overview', lang: 'en', title: ui.en['site.title'], description: profile.intro.en, altRoute: '/', preloadWallpaper: true },
  { route: '/resume/', world: 'resume', lang: 'zh', title: ui.zh['site.resumeTitle'], description: profile.intro.zh, altRoute: '/en/resume/' },
  { route: '/en/resume/', world: 'resume', lang: 'en', title: ui.en['site.resumeTitle'], description: profile.intro.en, altRoute: '/resume/' },
  { route: '/play/', world: 'play', lang: 'zh', title: `${ui.zh['nav.play']} · ${ui.zh['site.title']}`, description: '收集技术碎片、触发大富翁事件，在跑酷小游戏里浏览啃啃的履历与项目。', altRoute: '/en/play/' },
  { route: '/en/play/', world: 'play', lang: 'en', title: `${ui.en['nav.play']} · ${ui.en['site.title']}`, description: 'Collect tech orbs and trigger Monopoly-style career events in an interactive parkour world.', altRoute: '/play/' },
  { route: '/tv/', world: 'tv', lang: 'zh', title: `${ui.zh['nav.tv']} · ${ui.zh['site.title']}`, description: '复古 CRT 电视机世界：手持液态玻璃遥控器换台浏览全部核心作品演示。', altRoute: '/en/tv/' },
  { route: '/en/tv/', world: 'tv', lang: 'en', title: `${ui.en['nav.tv']} · ${ui.en['site.title']}`, description: 'Retro CRT Television World: grab the liquid-glass remote and surf every project channel.', altRoute: '/tv/' },
  ...projects.flatMap((p) => [
    { route: `/projects/${p.slug}/`, world: 'project', lang: 'zh', title: `${p.title.zh} · ${ui.zh['site.title']}`, description: p.description.zh, altRoute: `/en/projects/${p.slug}/` },
    { route: `/en/projects/${p.slug}/`, world: 'project', lang: 'en', title: `${p.title.en} · ${ui.en['site.title']}`, description: p.description.en, altRoute: `/projects/${p.slug}/` },
  ]),
  { route: '/404.html', world: 'notFound', lang: 'zh', title: '404 · 页面不存在', description: '页面不存在', altRoute: '' },
];

for (const r of routes) {
  writeRoute(r.route, buildRouteHtml(r));
}
writeLlmsTxt();
writeResumeJson();

// 将本次构建的入口脚本哈希写入 dist/sw.js 缓存版本号，新版本部署激活时自动清理旧版冗余 /assets/* 缓存
const swDistPath = path.join(DIST, 'sw.js');
if (fs.existsSync(swDistPath)) {
  const entryMatch = /\/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(baseHtml);
  const swVersion = entryMatch ? entryMatch[1] : String(Date.now());
  const swText = fs.readFileSync(swDistPath, 'utf8').replaceAll('__SW_VERSION__', swVersion);
  fs.writeFileSync(swDistPath, swText);
}

fs.rmSync(DIST_SSR, { recursive: true, force: true });
fs.rmSync(path.join(DIST, '.vite'), { recursive: true, force: true });
console.log(`[generate-static] prerendered ${routes.length} static route HTML files + llms.txt + resume.json`);
