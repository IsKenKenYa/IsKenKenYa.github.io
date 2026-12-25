import { lazy, Suspense, useState } from 'react';
import type { IconName } from '../data/icons';
import { resume, type Project } from '../data/resume';
import type { Lang } from '../i18n/ui';
import { useTranslations } from '../i18n/utils';
import { notify } from '../lib/notify';
import { Link } from '../lib/router';
import {
  GlassActionButton,
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from './GlassSecondaryUI';
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from './GlassUI';
import QrShareModal from './QrShareModal';
import { SvgIcon } from './SvgIcon';
import { TechBadgeReact } from './TechBadgeReact';
import ViewControls from './ViewControls';

const ScheduleInterviewDialog = lazy(() => import('./ScheduleInterviewDialog'));

function ResumeSection({
  id,
  title,
  icon,
  children,
}: {
  id?: string;
  title: string;
  icon: IconName;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="section-head mb-5 flex items-center gap-2 border-b border-line pb-2 text-sm font-semibold tracking-wider text-accent uppercase print:mb-3 print:text-xs">
        <span aria-hidden="true" className="terminal-only-inline font-mono">
          ##
        </span>
        <SvgIcon name={icon} size={16} className="shrink-0 print:hidden" />
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

function ResumeProjectCard({
  project,
  lang,
  href,
  variant,
}: {
  project: Project;
  lang: Lang;
  href: string;
  variant: 'featured' | 'compact';
}) {
  const t = useTranslations(lang);
  const logoBox = (boxCls: string, imgCls: string, iconSize: number) => (
    <div
      className={`flex shrink-0 items-center justify-center border border-line bg-surface ${
        project.logo && !project.logoDark ? 'dark:bg-white/92' : ''
      } ${boxCls}`}
    >
      {project.logo ? (
        project.logoDark ? (
          <>
            <img src={project.logo} alt="" className={`${imgCls} object-contain dark:hidden`} loading="lazy" />
            <img src={project.logoDark} alt="" className={`hidden ${imgCls} object-contain dark:block`} loading="lazy" />
          </>
        ) : (
          <img src={project.logo} alt="" className={`${imgCls} object-contain`} loading="lazy" />
        )
      ) : (
        <span className="text-accent">
          <SvgIcon name={project.icon} size={iconSize} />
        </span>
      )}
    </div>
  );

  if (variant === 'featured') {
    return (
      <article
        data-tracks={project.tracks.join(' ')}
        data-filter-hide=""
        className="resume-card print-avoid-break rounded-xl border border-line bg-card p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            {logoBox('h-12 w-12 rounded-xl', 'h-8 w-8', 22)}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-fg sm:text-lg">
                  <Link href={href} className="transition hover:text-accent">
                    {project.title[lang]}
                  </Link>
                </h3>
                {project.status && (
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                    {project.status[lang]}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted">{project.tagline[lang]}</p>
            </div>
          </div>
          {project.period && (
            <span className="shrink-0 font-mono text-xs text-muted sm:pt-1">{project.period[lang]}</span>
          )}
        </div>

        {project.summaryPoints && (
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-6 text-fg/90 marker:text-accent">
            {project.summaryPoints[lang].map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
          {project.tech && (
            <ul className="flex flex-wrap gap-1.5">
              {project.tech.slice(0, 7).map((item) => (
                <li key={item}>
                  <TechBadgeReact label={item} size="xs" />
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {project.links?.live && (
              <GlassButton
                asChild
                size="sm"
                material="tinted"
                icon={<SvgIcon name="arrowUpRight" size={13} />}
                className="bg-sky-600 text-white"
              >
                <a href={project.links.live} target="_blank" rel="noopener noreferrer">
                  {t('project.viewOnline')}
                </a>
              </GlassButton>
            )}
            {project.links?.repo && (
              <GlassButton
                asChild
                size="sm"
                icon={<SvgIcon name="github" size={13} />}
                iconPosition="start"
              >
                <a href={project.links.repo} target="_blank" rel="noopener noreferrer">
                  {t('project.sourceCode')}
                </a>
              </GlassButton>
            )}
            <GlassButton
              asChild
              size="sm"
              material="tinted"
              icon={<SvgIcon name="arrowRight" size={13} />}
              className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
            >
              <Link href={href}>{t('action.viewDetails')}</Link>
            </GlassButton>
          </div>
        </div>

        {(project.links?.live || project.links?.repo) && (
          <p className="mt-2 hidden font-mono text-[11px] text-muted print:block">
            {project.links?.live && <span>Live: {project.links.live}</span>}
            {project.links?.live && project.links?.repo && <span> · </span>}
            {project.links?.repo && <span>Repo: {project.links.repo}</span>}
          </p>
        )}
      </article>
    );
  }

  return (
    <Link
      href={href}
      data-tracks={project.tracks.join(' ')}
      data-filter-hide=""
      className="resume-card print-avoid-break group flex items-start gap-3.5 rounded-xl border border-line bg-card p-4"
    >
      {logoBox('h-11 w-11 rounded-lg', 'h-7 w-7', 20)}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-fg transition group-hover:text-accent sm:text-base">
            {project.title[lang]}
          </h3>
          <span
            aria-hidden="true"
            className="text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent print:hidden"
          >
            <SvgIcon name="arrowUpRight" size={14} />
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{project.tagline[lang]}</p>
        {project.tech && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {project.tech.slice(0, 4).map((item) => (
              <li key={item}>
                <TechBadgeReact label={item} size="xs" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}

export default function ResumeView({ lang, projectPrefix }: { lang: Lang; projectPrefix: string }) {
  const t = useTranslations(lang);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const { profile, skillGroups, experience, education, honors, projects } = resume;

  const resumeProjects = projects.filter((p) => p.showInResume !== false);
  const featuredProjects = resumeProjects.filter((p) => p.featured);
  const moreProjects = resumeProjects.filter((p) => !p.featured);
  const primarySchool = education[0];
  const githubDisplay = profile.contacts.github.replace(/^https?:\/\//, '');

  const viewLabels = {
    lensLabel: t('lens.label'),
    all: t('lens.all'),
    ai: t('lens.ai'),
    fullstack: t('lens.fullstack'),
    native: t('lens.native'),
    densityLabel: t('density.label'),
    full: t('density.full'),
    brief: t('density.brief'),
    printQrLabel: lang === 'zh' ? '打印附带二维码' : 'Print Header QR',
  };

  const factLabels =
    lang === 'zh'
      ? {
          graduation: '毕业年份',
          school: '毕业院校',
          location: '所在城市',
          age: '年龄',
          email: '联系邮箱',
          github: '代码仓库',
        }
      : {
          graduation: 'Graduation',
          school: 'School',
          location: 'Location',
          age: 'Age',
          email: 'Email',
          github: 'GitHub',
        };

  const copyEmail = async () => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(profile.contacts.email);
      notify.success(lang === 'zh' ? '邮箱已复制' : 'Email Copied', {
        description: profile.contacts.email,
      });
      return;
    }
    window.location.href = `mailto:${profile.contacts.email}`;
  };

  const copyResumeUrl = async () => {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      notify.success(lang === 'zh' ? '简历链接已复制' : 'Resume link copied', {
        description: url,
      });
    }
  };

  return (
    <>
      <header className="resume-card mb-6 rounded-2xl border border-line bg-card p-5 shadow-xs sm:p-6 print:mb-5 print:border-0 print:p-0">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="terminal-only mb-1 font-mono text-xs text-accent">
              &gt; whoami --handle {profile.handle}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                {profile.name[lang]}
              </h1>
              <span className="text-base font-medium text-accent sm:text-lg">
                {profile.role[lang]}
              </span>
            </div>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-0.5 text-xs font-medium text-accent">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              {profile.openTo[lang]}
            </p>
            <p className="mt-3 text-sm leading-6 text-fg/90">{profile.intro[lang]}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 print:hidden">
              <GlassButton
                size="md"
                material="tinted"
                icon={<SvgIcon name="printer" size={16} />}
                iconPosition="start"
                onClick={() => window.print()}
                className="bg-sky-600 text-white"
              >
                {t('action.print')}
              </GlassButton>
              <GlassActionButton
                size="md"
                material="tinted"
                className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                pendingLabel={lang === 'zh' ? '复制中' : 'Copying'}
                successLabel={t('action.copied')}
                resetAfter={2200}
                onAction={copyEmail}
              >
                {t('action.copyEmail')}
              </GlassActionButton>
              <GlassDropdownMenu>
                <GlassButtonGroup size="md" aria-label={lang === 'zh' ? '更多简历操作' : 'More Resume Actions'}>
                  <GlassButtonGroupItem onClick={() => setScheduleOpen(true)}>
                    <SvgIcon name="calendar" size={15} />
                    <span>{lang === 'zh' ? '预约沟通' : 'Schedule'}</span>
                  </GlassButtonGroupItem>
                  <GlassButtonGroupSeparator />
                  <GlassDropdownMenuTrigger asChild>
                    <GlassButtonGroupItem aria-label={lang === 'zh' ? '更多导出格式' : 'More Export Formats'}>
                      <span>{lang === 'zh' ? '格式' : 'Export'}</span>
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </GlassButtonGroupItem>
                  </GlassDropdownMenuTrigger>
                </GlassButtonGroup>
                <GlassDropdownMenuContent align="start">
                  <GlassDropdownMenuItem onSelect={() => window.print()}>
                    <SvgIcon name="printer" size={15} />
                    <span>{t('action.print')}</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuItem onSelect={() => window.open('/llms.txt', '_blank', 'noopener,noreferrer')}>
                    <SvgIcon name="fileText" size={15} />
                    <span>llms.txt (AI Markdown)</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuItem onSelect={() => window.open('/resume.json', '_blank', 'noopener,noreferrer')}>
                    <SvgIcon name="code" size={15} />
                    <span>resume.json (JSON Resume)</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuSeparator />
                  <GlassDropdownMenuItem onSelect={() => void copyResumeUrl()}>
                    <SvgIcon name="copy" size={15} />
                    <span>{lang === 'zh' ? '复制当前简历链接' : 'Copy Resume URL'}</span>
                  </GlassDropdownMenuItem>
                </GlassDropdownMenuContent>
              </GlassDropdownMenu>
              <QrShareModal lang={lang} />
            </div>
          </div>

          <div className="print-qr-header hidden items-center justify-end gap-3 print:flex">
            <div className="text-right text-[10px] leading-4 text-muted">
              <p className="font-semibold text-fg">
                {lang === 'zh' ? '扫码查看在线作品集' : 'Scan for Online Portfolio'}
              </p>
              <p className="font-mono">iskenkenya.github.io</p>
            </div>
            <img
              src="/qr/site.svg"
              alt="Portfolio QR"
              width={64}
              height={64}
              className="h-16 w-16 rounded border border-line bg-white p-1"
            />
          </div>

          <dl className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-surface/65 p-4 text-xs sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 print:border print:p-3">
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5">
              <dt className="flex items-center gap-1.5 text-muted">
                <SvgIcon name="graduation" size={13} className="text-accent" />
                <span>{factLabels.graduation}</span>
              </dt>
              <dd className="font-medium text-fg">{profile.graduation[lang]}</dd>
            </div>
            {primarySchool && (
              <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5">
                <dt className="flex items-center gap-1.5 text-muted">
                  <SvgIcon name="book" size={13} className="text-accent" />
                  <span>{factLabels.school}</span>
                </dt>
                <dd className="truncate font-medium text-fg">{primarySchool.school[lang]}</dd>
              </div>
            )}
            {profile.age && (
              <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5">
                <dt className="flex items-center gap-1.5 text-muted">
                  <SvgIcon name="user" size={13} className="text-accent" />
                  <span>{factLabels.age}</span>
                </dt>
                <dd className="font-medium text-fg">{profile.age[lang]}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5">
              <dt className="flex items-center gap-1.5 text-muted">
                <SvgIcon name="mapPin" size={13} className="text-accent" />
                <span>{factLabels.location}</span>
              </dt>
              <dd className="font-medium text-fg">{profile.location[lang]}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5">
              <dt className="flex items-center gap-1.5 text-muted">
                <SvgIcon name="mail" size={13} className="text-accent" />
                <span>{factLabels.email}</span>
              </dt>
              <dd className="truncate font-mono text-fg">
                <a href={`mailto:${profile.contacts.email}`} className="transition hover:text-accent">
                  {profile.contacts.email}
                </a>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-muted">
                <SvgIcon name="github" size={13} className="text-accent" />
                <span>{factLabels.github}</span>
              </dt>
              <dd className="truncate font-mono text-fg">
                <a
                  href={profile.contacts.github}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="transition hover:text-accent"
                >
                  {githubDisplay}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <section
        aria-label={t('section.metrics')}
        className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 print:mb-5 print:gap-2"
      >
        {profile.metrics.map((metric) => (
          <div key={metric.label.en} className="resume-card print-avoid-break rounded-xl border border-line p-4 print:p-2">
            <p className="text-2xl font-bold tracking-tight text-accent print:text-lg">{metric.value[lang]}</p>
            <p className="mt-1 text-xs font-medium text-fg">{metric.label[lang]}</p>
            <p className="mt-0.5 text-[11px] leading-4 text-muted">{metric.detail[lang]}</p>
          </div>
        ))}
      </section>

      <ViewControls labels={viewLabels} />

      <div className="space-y-10 print:space-y-6">
        <ResumeSection id="skills" title={t('section.skills')} icon="code">
          <div className="grid gap-3.5 sm:grid-cols-2">
            {skillGroups.map((group) => (
              <div
                key={group.name.en}
                data-tracks={group.tracks.join(' ')}
                data-filter-dim=""
                className="resume-card print-avoid-break rounded-xl border border-line bg-card p-4 transition print:p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-accent">
                    <SvgIcon name={group.icon} size={14} />
                  </span>
                  <h3 className="text-sm font-semibold text-fg">{group.name[lang]}</h3>
                </div>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {group.items[lang].map((item) => (
                    <li key={item}>
                      <TechBadgeReact label={item} size="xs" />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </ResumeSection>

        <ResumeSection id="experience" title={t('section.experience')} icon="briefcase">
          <ol className="relative space-y-5 border-l-2 border-line pl-5 sm:pl-6 print:space-y-4 print:border-0 print:pl-0">
            {experience.map((job) => (
              <li
                key={`${job.company.en}-${job.period.en}`}
                data-tracks={job.tracks.join(' ')}
                data-filter-dim=""
                className="resume-card print-avoid-break relative rounded-xl border border-line bg-card p-5 transition sm:p-6 print:border-0 print:p-0"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[29px] top-6 h-3 w-3 rounded-full border-2 border-bg sm:-left-[33px] print:hidden ${
                    job.current ? 'bg-accent ring-4 ring-accent-soft' : 'bg-muted/60'
                  }`}
                />
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-fg sm:text-lg">{job.company[lang]}</h3>
                    {job.role && <p className="mt-0.5 text-sm font-medium text-accent">{job.role[lang]}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {job.duration && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          job.current ? 'bg-accent-soft text-accent' : 'bg-surface text-muted'
                        }`}
                      >
                        {job.duration[lang]}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted sm:text-sm">
                      <SvgIcon name="calendar" size={13} className="print:hidden" />
                      {job.period[lang]}
                    </span>
                  </div>
                </div>
                {job.tech && job.tech.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {job.tech.map((item) => (
                      <li key={item}>
                        <TechBadgeReact label={item} size="xs" />
                      </li>
                    ))}
                  </ul>
                )}
                <ul className="mt-3.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-fg/90 marker:text-accent">
                  {job.points[lang].map((point, idx) => (
                    <li key={point} data-brief-hide={idx >= 2 ? '' : undefined}>
                      {point}
                    </li>
                  ))}
                </ul>
                {job.projectSlug && (
                  <div className="mt-3.5 print:hidden">
                    <GlassButton
                      asChild
                      size="sm"
                      icon={<SvgIcon name="arrowRight" size={14} />}
                    >
                      <Link href={`${projectPrefix}${job.projectSlug}/`}>
                        {t('action.relatedProject')}
                      </Link>
                    </GlassButton>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </ResumeSection>

        <ResumeSection id="projects" title={t('section.featuredProjects')} icon="folder">
          <div className="space-y-4">
            {featuredProjects.map((project) => (
              <ResumeProjectCard
                key={project.slug}
                project={project}
                lang={lang}
                href={`${projectPrefix}${project.slug}/`}
                variant="featured"
              />
            ))}
          </div>

          {moreProjects.length > 0 && (
            <div data-brief-hide="" className="mt-8 print:mt-5">
              <h3 className="mb-3.5 text-sm font-semibold text-muted">{t('section.moreProjects')}</h3>
              <div className="grid gap-3.5 sm:grid-cols-2">
                {moreProjects.map((project) => (
                  <ResumeProjectCard
                    key={project.slug}
                    project={project}
                    lang={lang}
                    href={`${projectPrefix}${project.slug}/`}
                    variant="compact"
                  />
                ))}
              </div>
            </div>
          )}
        </ResumeSection>

        <div data-brief-hide="">
          <ResumeSection id="about" title={t('section.about')} icon="target">
            <div className="resume-card print-avoid-break rounded-xl border border-line bg-card p-5 sm:p-6 print:border-0 print:p-0">
              <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-fg/90 marker:text-accent">
                {profile.strengths[lang].map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </ResumeSection>
        </div>

        <ResumeSection
          id="education"
          title={`${t('section.education')} · ${t('section.honors')}`}
          icon="graduation"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="resume-card print-avoid-break rounded-xl border border-line bg-card p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <SvgIcon name="graduation" size={15} />
                </span>
                <h3 className="text-xs font-semibold tracking-wider text-muted uppercase">
                  {t('section.education')}
                </h3>
              </div>
              <div className="mt-3.5 space-y-4">
                {education.map((school) => (
                  <div key={school.school.en}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-base font-semibold text-fg">{school.school[lang]}</p>
                      <span className="rounded-md bg-surface px-2 py-0.5 text-xs text-muted">
                        {school.period[lang]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-accent">{school.degree[lang]}</p>
                    {school.note && <p className="mt-2 text-xs leading-5 text-muted">{school.note[lang]}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="resume-card print-avoid-break rounded-xl border border-line bg-card p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <SvgIcon name="award" size={15} />
                </span>
                <h3 className="text-xs font-semibold tracking-wider text-muted uppercase">
                  {t('section.honors')}
                </h3>
              </div>
              <div className="mt-3.5 space-y-3.5">
                {honors.map((group) => (
                  <div key={group.label.en}>
                    <p className="text-xs font-semibold text-accent">{group.label[lang]}</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-5 text-fg/90 marker:text-muted">
                      {group.items[lang].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ResumeSection>
      </div>

      {scheduleOpen && (
        <Suspense fallback={null}>
          <ScheduleInterviewDialog
            lang={lang}
            email={profile.contacts.email}
            open={scheduleOpen}
            onOpenChange={setScheduleOpen}
          />
        </Suspense>
      )}
    </>
  );
}
