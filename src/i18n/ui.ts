/**
 * 站点界面文案（按钮、导航、标题等）
 * 中英各一份。简历正文内容不在这里，去 src/data/resume.ts。
 */

export const languages = {
  zh: '中文',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'zh';

/** 语言切换标签 */
export const langCode = {
  zh: '中',
  en: 'EN',
} as const;

export const ui = {
  zh: {
    'site.title': '啃啃 · 全栈 / AI 应用工程师',
    'nav.experience': '经历',
    'nav.projects': '项目',
    'nav.skills': '技能',
    'nav.education': '教育',
    'action.print': '导出 / 打印 PDF',
    'action.copyEmail': '复制邮箱',
    'action.copied': '已复制',
    'action.viewDetails': '查看详情',
    'action.relatedProject': '查看对应项目',
    'action.search': '命令面板',
    'lens.label': 'HR 视角',
    'lens.all': '全景',
    'lens.ai': 'AI Agent',
    'lens.fullstack': '全栈 Web',
    'lens.native': '跨端与原生',
    'density.label': '阅读模式',
    'density.full': '完整模式',
    'density.brief': '30 秒速览',
    'theme.label': '风格主题',
    'theme.minimal': '极简',
    'theme.slate': '深色',
    'theme.paper': '纸质',
    'theme.terminal': '终端',
    'section.experience': '工作经历',
    'section.featuredProjects': '核心项目精选',
    'section.moreProjects': '更多开源与探索项目',
    'section.skills': '核心技能',
    'section.about': '工程习惯与个人优势',
    'section.education': '教育背景',
    'section.honors': '荣誉与证书',
    'project.backHome': '返回简历首页',
    'project.overview': '项目简介',
    'project.architecture': '系统分层架构',
    'project.tradeoffs': '关键设计权衡',
    'project.highlights': '核心架构与主要工作',
    'project.techStack': '使用技术',
    'project.viewOnline': '在线访问',
    'project.sourceCode': '源代码',
    'footer.built': 'Astro 静态构建',
    'notFound.title': '页面不存在',
    'notFound.back': '返回首页',
  },
  en: {
    'site.title': 'Ken · Full-stack & AI Application Engineer',
    'nav.experience': 'Experience',
    'nav.projects': 'Projects',
    'nav.skills': 'Skills',
    'nav.education': 'Education',
    'action.print': 'Export / Print PDF',
    'action.copyEmail': 'Copy Email',
    'action.copied': 'Copied',
    'action.viewDetails': 'Details',
    'action.relatedProject': 'View Project',
    'action.search': 'Command Palette',
    'lens.label': 'Recruiter Lens',
    'lens.all': 'All',
    'lens.ai': 'AI Agent',
    'lens.fullstack': 'Full-stack Web',
    'lens.native': 'Cross & Native',
    'density.label': 'Reading Mode',
    'density.full': 'Full View',
    'density.brief': '30s Brief',
    'theme.label': 'Theme',
    'theme.minimal': 'Clean',
    'theme.slate': 'Dark',
    'theme.paper': 'Paper',
    'theme.terminal': 'Terminal',
    'section.experience': 'Experience',
    'section.featuredProjects': 'Featured Projects',
    'section.moreProjects': 'More Open-source & Experiments',
    'section.skills': 'Core Skills',
    'section.about': 'Engineering Principles',
    'section.education': 'Education',
    'section.honors': 'Awards & Certificates',
    'project.backHome': 'Back to resume',
    'project.overview': 'Overview',
    'project.architecture': 'System Architecture',
    'project.tradeoffs': 'Key Engineering Trade-offs',
    'project.highlights': 'Architecture & Key Work',
    'project.techStack': 'Technologies',
    'project.viewOnline': 'Live Site',
    'project.sourceCode': 'Source Code',
    'footer.built': 'Built with Astro',
    'notFound.title': 'Page Not Found',
    'notFound.back': 'Back to home',
  },
} satisfies Record<Lang, Record<string, string>>;

export type UiKey = keyof (typeof ui)[typeof defaultLang];
