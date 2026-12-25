import type { APIRoute } from 'astro';
import { THEME_IDS, type ThemeId } from '../components/ThemeToggle';
import { resume } from '../data/resume';
import type { Lang } from '../i18n/ui';
import { useTranslations } from '../i18n/utils';

export function getStaticPaths() {
  return [{ params: { lang: 'zh' } }, { params: { lang: 'en' } }];
}

const themeKey = {
  clean: 'clean',
  dark: 'dark',
  glass: 'glass',
  paper: 'paper',
  brutal: 'brutal',
  'code-light': 'codeLight',
  'code-dark': 'codeDark',
} as const satisfies Record<ThemeId, string>;

export const GET: APIRoute = ({ params }) => {
  const lang = (params.lang === 'en' ? 'en' : 'zh') as Lang;
  const t = useTranslations(lang);
  const homeUrl = lang === 'zh' ? '/' : '/en/';
  const resumeUrl = lang === 'zh' ? '/resume/' : '/en/resume/';
  const playUrl = lang === 'zh' ? '/play/' : '/en/play/';
  const tvUrl = lang === 'zh' ? '/tv/' : '/en/tv/';
  const projectPrefix = lang === 'zh' ? '/projects/' : '/en/projects/';
  const { profile } = resume;

  const items = [
    {
      id: 'page-overview',
      group: 'Page',
      title: t('nav.overview'),
      subtitle:
        lang === 'zh'
          ? '个人主页、代表作与水晶球传送门'
          : 'Showcase, flagship works & crystal portal',
      keywords: 'home overview landing intro glass',
      href: homeUrl,
    },
    {
      id: 'page-resume',
      group: 'Page',
      title: t('nav.resume'),
      subtitle:
        lang === 'zh'
          ? '标准简历（支持 HR 视角、30 秒速览与打印 PDF）'
          : 'Structured resume with HR lens, 30s brief & PDF',
      keywords: 'resume cv pdf hr',
      href: resumeUrl,
    },
    {
      id: 'page-play',
      group: 'World',
      title: t('nav.play'),
      subtitle:
        lang === 'zh'
          ? '纸飞机跑酷 + 收集 + 大富翁随机事件'
          : 'Paper plane parkour + collectibles + Monopoly events',
      keywords: 'game play parkour monopoly paper plane',
      href: playUrl,
    },
    {
      id: 'page-tv',
      group: 'World',
      title: t('nav.tv'),
      subtitle:
        lang === 'zh'
          ? '满屏 CRT 电视墙房间 + 遥控器换台看作品'
          : 'CRT television wall room + remote control showcase',
      keywords: 'tv crt video remote showcase',
      href: tvUrl,
    },
    ...resume.projects.map((p) => ({
      id: `proj-${p.slug}`,
      group: t('nav.projects'),
      title: p.title[lang],
      subtitle: p.tagline[lang],
      keywords: `${p.tech?.join(' ') ?? ''} ${p.tracks.join(' ')}`,
      href: `${projectPrefix}${p.slug}/`,
    })),
    ...resume.experience.map((job, idx) => ({
      id: `exp-${idx}`,
      group: t('nav.experience'),
      title: job.company[lang],
      subtitle: `${job.role?.[lang] ?? ''} · ${job.period[lang]}`,
      keywords: job.points[lang].join(' '),
      href: `${resumeUrl}#experience`,
    })),
    {
      id: 'lens-ai',
      group: t('lens.label'),
      title: `${t('lens.label')}：${t('lens.ai')}`,
      action: { type: 'lens', value: 'ai' },
    },
    {
      id: 'lens-fullstack',
      group: t('lens.label'),
      title: `${t('lens.label')}：${t('lens.fullstack')}`,
      action: { type: 'lens', value: 'fullstack' },
    },
    {
      id: 'lens-native',
      group: t('lens.label'),
      title: `${t('lens.label')}：${t('lens.native')}`,
      action: { type: 'lens', value: 'native' },
    },
    {
      id: 'lens-all',
      group: t('lens.label'),
      title: `${t('lens.label')}：${t('lens.all')}`,
      action: { type: 'lens', value: 'all' },
    },
    {
      id: 'density-brief',
      group: t('density.label'),
      title: t('density.brief'),
      action: { type: 'density', value: 'brief' },
    },
    {
      id: 'density-full',
      group: t('density.label'),
      title: t('density.full'),
      action: { type: 'density', value: 'full' },
    },
    ...THEME_IDS.map((id) => ({
      id: `theme-${id}`,
      group: t('theme.label'),
      title: `${t('theme.label')}：${t(`theme.${themeKey[id]}`)}`,
      subtitle: t(`themeHint.${themeKey[id]}`),
      keywords: `theme ${id}`,
      action: { type: 'theme', value: id },
    })),
    {
      id: 'action-print',
      group: 'PDF',
      title: t('action.print'),
      keywords: 'pdf print export',
      action: { type: 'print' },
    },
    {
      id: 'action-copy-email',
      group: 'Contact',
      title: `${t('action.copyEmail')} (${profile.contacts.email})`,
      keywords: 'email contact mail',
      action: { type: 'copy', value: profile.contacts.email },
    },
    {
      id: 'action-llms',
      group: 'AI / API',
      title: 'llms.txt (AI Agent Markdown Resume)',
      keywords: 'llms.txt ai markdown',
      href: '/llms.txt',
      external: true,
    },
    {
      id: 'action-json',
      group: 'AI / API',
      title: 'resume.json (JSON Resume Schema)',
      keywords: 'json api ats',
      href: '/resume.json',
      external: true,
    },
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
