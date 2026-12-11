import type { APIRoute } from 'astro';
import { resume } from '../data/resume';

/**
 * 构建期生成的 JSON Resume 兼容接口（/resume.json），
 * 方便 ATS、脚本或技术面试官直接读取结构化履历。
 */
export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() ?? 'https://iskenkenya.github.io').replace(/\/$/, '');
  const { profile, experience, projects, skillGroups, education, honors } = resume;

  const payload = {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: `${profile.name.en} (${profile.name.zh})`,
      label: profile.role.en,
      email: profile.contacts.email,
      url: base,
      summary: profile.intro.en,
      location: {
        city: 'Fuzhou',
        region: 'Fujian',
        countryCode: 'CN',
      },
      profiles: [
        {
          network: 'GitHub',
          username: 'IsKenKenYa',
          url: profile.contacts.github,
        },
      ],
    },
    work: experience.map((job) => ({
      name: job.company.en,
      position: job.role?.en ?? '',
      period: job.period.en,
      highlights: job.points.en,
      url: job.projectSlug ? `${base}/en/projects/${job.projectSlug}/` : undefined,
    })),
    projects: projects
      .filter((project) => project.showInResume !== false)
      .map((project) => ({
      name: project.title.en,
      featured: Boolean(project.featured),
      tracks: project.tracks,
      description: project.description.en,
      highlights: project.summaryPoints?.en ?? project.highlights?.en ?? [],
      keywords: project.tech ?? [],
      period: project.period?.en,
      url: project.links?.live ?? project.links?.repo ?? `${base}/en/projects/${project.slug}/`,
      detailUrl: `${base}/en/projects/${project.slug}/`,
    })),
    skills: skillGroups.map((group) => ({
      name: group.name.en,
      keywords: group.items.en,
    })),
    education: education.map((school) => ({
      institution: school.school.en,
      studyType: school.degree.en,
      period: school.period.en,
      courses: school.note ? [school.note.en] : [],
    })),
    awards: honors[0]?.items.en.map((title) => ({ title })) ?? [],
    certificates: honors[1]?.items.en.map((name) => ({ name })) ?? [],
    meta: {
      canonical: `${base}/resume.json`,
      llmsTxt: `${base}/llms.txt`,
      languages: ['zh-CN', 'en'],
    },
  };

  return new Response(JSON.stringify(payload, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
