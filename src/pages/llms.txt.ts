import type { APIRoute } from 'astro';
import { resume } from '../data/resume';

export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() ?? 'https://iskenkenya.github.io').replace(/\/$/, '');
  const { profile, experience, projects, skillGroups, education, honors } = resume;

  const lines: string[] = [
    `# ${profile.name.en} (${profile.name.zh}) — ${profile.role.en}`,
    '',
    `> ${profile.intro.en}`,
    `> ${profile.intro.zh}`,
    '',
    '## Quick Links',
    `- Chinese Overview / Showcase: ${base}/`,
    `- Chinese Standard Resume (Printable): ${base}/resume/`,
    `- English Overview / Showcase: ${base}/en/`,
    `- English Standard Resume (Printable): ${base}/en/resume/`,
    `- Machine-Readable JSON Resume: ${base}/resume.json`,
    `- GitHub: ${profile.contacts.github}`,
    `- Email: ${profile.contacts.email}`,
    `- Location: ${profile.location.en} (${profile.location.zh})`,
    `- Target Role: ${profile.openTo.en}`,
    '',
    '## Key Verifiable Metrics',
    ...profile.metrics.map(
      (m) => `- ${m.label.en}: ${m.value.en} (${m.detail.en})`,
    ),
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
        `Details (EN): ${base}/en/projects/${p.slug}/`,
        `Details (ZH): ${base}/projects/${p.slug}/`,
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
      (e) => `- ${e.school.en} (${e.school.zh}) — ${e.degree.en} [${e.period.en}]${e.note ? ` · ${e.note.en}` : ''}`,
    ),
    '',
    '## Awards & Certificates',
    ...honors.flatMap((h) => [
      `### ${h.label.en}`,
      ...h.items.en.map((i) => `- ${i}`),
    ]),
  ];

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
