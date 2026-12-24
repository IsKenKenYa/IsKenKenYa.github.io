import type { ArchitectureLayer, Project } from '../data/resume';
import type { Lang } from '../i18n/ui';
import { useTranslations } from '../i18n/utils';
import { Link } from '../lib/router';
import MediaGallery from './MediaGallery';
import { SvgIcon } from './SvgIcon';
import { TechBadgeReact } from './TechBadgeReact';

function ArchitectureDiagramView({ layers, lang }: { layers: ArchitectureLayer[]; lang: Lang }) {
  return (
    <div className="space-y-2.5">
      {layers.map((layer, index) => (
        <div key={layer.label.en}>
          <div className="print-avoid-break rounded-xl border border-line bg-surface/65 p-3.5 sm:p-4">
            <div className="mb-2.5 flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-accent-soft font-mono text-[11px] font-semibold text-accent">
                L{index + 1}
              </span>
              <p className="text-xs font-semibold text-fg">{layer.label[lang]}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {layer.nodes.map((node) => (
                <span
                  key={node}
                  className="rounded-lg border border-line bg-card px-2.5 py-1.5 font-mono text-xs text-fg/90"
                >
                  {node}
                </span>
              ))}
            </div>
          </div>
          {index < layers.length - 1 && (
            <div aria-hidden="true" className="flex justify-center py-0.5 text-muted">
              <SvgIcon name="arrowDown" size={16} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ProjectVisualPreview({ slug }: { slug: string }) {
  return (
    <div aria-hidden="true" className="relative overflow-hidden rounded-xl border border-line bg-surface/80 p-3.5">
      {slug === 'woowuagent' && (
        <div className="grid grid-cols-12 gap-2.5 font-mono text-[10px]">
          <div className="col-span-5 space-y-1.5 rounded-lg border border-line bg-card p-2.5">
            <div className="flex items-center gap-1.5 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>ReAct Agent</span>
            </div>
            <div className="rounded bg-surface px-2 py-1 text-muted">LangGraph interrupt</div>
            <div className="rounded border border-accent/40 bg-accent-soft px-2 py-1 text-accent">
              Confirm → Resume
            </div>
          </div>
          <div className="col-span-7 flex flex-col justify-between rounded-lg border border-line bg-card p-2.5">
            <div className="flex items-center justify-between text-muted">
              <span>Excalidraw Canvas</span>
              <span className="text-accent">v0.1.9</span>
            </div>
            <div className="my-2 grid grid-cols-3 gap-1.5">
              <div className="h-8 rounded border border-accent/35 bg-accent-soft/70" />
              <div className="h-8 rounded border border-line bg-surface" />
              <div className="h-8 rounded border border-line bg-surface" />
            </div>
            <div className="flex items-center justify-between text-[9px] text-muted">
              <span>BullMQ Workers</span>
              <span>1,100+ Tests</span>
            </div>
          </div>
        </div>
      )}

      {slug === 'visionflow' && (
        <div className="flex flex-col gap-2 font-mono text-[10px]">
          <div className="flex items-center justify-between gap-1.5">
            <span className="rounded-md border border-line bg-card px-2 py-1 text-fg">Prompt / SKU</span>
            <span className="text-accent">→</span>
            <span className="rounded-md border border-accent/40 bg-accent-soft px-2 py-1 text-accent">
              Workflow Engine
            </span>
            <span className="text-accent">→</span>
            <span className="rounded-md border border-line bg-card px-2 py-1 text-fg">Batch Output</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div className="rounded-md border border-line bg-card px-2 py-1.5 text-center">
              <p className="text-[9px] text-muted">Pre-auth</p>
              <p className="font-semibold text-accent">Freeze / Commit</p>
            </div>
            <div className="rounded-md border border-line bg-card px-2 py-1.5 text-center">
              <p className="text-[9px] text-muted">Routing</p>
              <p className="font-semibold text-fg">Circuit Breaker</p>
            </div>
            <div className="rounded-md border border-line bg-card px-2 py-1.5 text-center">
              <p className="text-[9px] text-muted">SaaS</p>
              <p className="font-semibold text-fg">Multi-brand</p>
            </div>
          </div>
        </div>
      )}

      {slug === 'kenfutremote' && (
        <div className="flex flex-col gap-2 font-mono text-[10px]">
          <div className="flex items-center justify-between rounded-lg border border-line bg-card px-2.5 py-1.5">
            <span className="text-accent">GPU ZERO-COPY</span>
            <span className="rounded bg-accent-soft px-1.5 py-0.5 font-semibold text-accent">
              144 FPS · 10-bit
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-md border border-line bg-card px-2 py-1.5">
              <p className="text-[9px] text-muted">Encode</p>
              <p className="text-fg">NVENC / VT</p>
            </div>
            <div className="rounded-md border border-accent/40 bg-accent-soft px-2 py-1.5">
              <p className="text-[9px] text-accent">Transport</p>
              <p className="font-semibold text-accent">QUIC + E2EE</p>
            </div>
            <div className="rounded-md border border-line bg-card px-2 py-1.5">
              <p className="text-[9px] text-muted">Render</p>
              <p className="text-fg">Metal / D3D11</p>
            </div>
          </div>
        </div>
      )}

      {slug === '1panel-client' && (
        <div className="flex flex-col gap-2 font-mono text-[10px]">
          <div className="flex items-center justify-between rounded-lg border border-line bg-card px-2.5 py-1.5">
            <span className="text-fg">KenPanel · 5 Platforms</span>
            <span className="text-accent">34 Modules · 425+ APIs</span>
          </div>
          <div className="grid grid-cols-5 gap-1 text-center text-[9px]">
            {['Android', 'iOS', 'Harmony', 'macOS', 'Win'].map((os) => (
              <span key={os} className="rounded border border-line bg-card py-1 text-muted">
                {os}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProjectDetailView({
  project,
  lang,
  resumeUrl,
}: {
  project: Project;
  lang: Lang;
  resumeUrl: string;
}) {
  const t = useTranslations(lang);
  const screenshots = project.media?.screenshots?.map((s) => ({ src: s.src, alt: s.alt[lang] }));
  const hasRealMedia = Boolean(project.media?.video || screenshots?.length);
  const hasVectorVisual = ['woowuagent', 'visionflow', 'kenfutremote', '1panel-client'].includes(
    project.slug,
  );

  return (
    <>
      <Link
        href={resumeUrl}
        className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-accent print:hidden"
      >
        <SvgIcon name="arrowLeft" size={15} />
        {t('project.backHome')}
      </Link>

      <header className="mt-6 rounded-2xl border border-line bg-card p-6 sm:p-8 print:border-0 print:p-0">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-surface ${
              project.logo && !project.logoDark ? 'dark:bg-white/92' : ''
            }`}
          >
            {project.logo ? (
              project.logoDark ? (
                <>
                  <img src={project.logo} alt="" className="h-8 w-8 object-contain dark:hidden" loading="lazy" />
                  <img src={project.logoDark} alt="" className="hidden h-8 w-8 object-contain dark:block" loading="lazy" />
                </>
              ) : (
                <img src={project.logo} alt="" className="h-8 w-8 object-contain" loading="lazy" />
              )
            ) : (
              <span className="text-accent">
                <SvgIcon name={project.icon} size={24} />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">{project.title[lang]}</h1>
            <p className="mt-2 text-sm text-muted sm:text-base">{project.tagline[lang]}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          {project.period && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-surface px-2.5 py-1 text-muted">
              <SvgIcon name="calendar" size={13} />
              {project.period[lang]}
            </span>
          )}
          {project.status && (
            <span className="rounded-full bg-accent-soft px-2.5 py-1 font-medium text-accent">
              {project.status[lang]}
            </span>
          )}
        </div>

        {(project.links?.live || project.links?.repo) && (
          <div className="mt-5 flex flex-wrap gap-2.5 print:hidden">
            {project.links?.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 dark:text-bg"
              >
                <SvgIcon name="arrowUpRight" size={15} />
                {t('project.viewOnline')}
              </a>
            )}
            {project.links?.repo && (
              <a
                href={project.links.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-fg transition hover:border-accent hover:text-accent"
              >
                <SvgIcon name="github" size={15} />
                {t('project.sourceCode')}
              </a>
            )}
          </div>
        )}
      </header>

      <div className="mt-8 space-y-8">
        {hasRealMedia ? (
          <MediaGallery
            video={project.media?.video}
            poster={project.media?.poster}
            screenshots={screenshots}
            videoLabel={t('project.video')}
            galleryLabel={t('project.screenshots')}
          />
        ) : (
          hasVectorVisual && <ProjectVisualPreview slug={project.slug} />
        )}

        <section className="print-avoid-break rounded-xl border border-line bg-card p-6 print:border-0 print:p-0">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-accent">
            <SvgIcon name="fileText" size={16} />
            {t('project.overview')}
          </h2>
          <p className="text-sm leading-7 text-fg/90 sm:text-base">{project.description[lang]}</p>
        </section>

        {project.architecture && (
          <section className="rounded-xl border border-line bg-card p-6 print:border-0 print:p-0">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-accent">
              <SvgIcon name="network" size={16} />
              {t('project.architecture')}
            </h2>
            <ArchitectureDiagramView layers={project.architecture} lang={lang} />
          </section>
        )}

        {project.tradeoffs && (
          <section className="rounded-xl border border-line bg-card p-6 print:border-0 print:p-0">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-accent">
              <SvgIcon name="scale" size={16} />
              {t('project.tradeoffs')}
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {project.tradeoffs.map((item) => (
                <div key={item.topic.en} className="print-avoid-break rounded-xl border border-line bg-surface/55 p-4">
                  <h3 className="text-sm font-semibold text-fg">{item.topic[lang]}</h3>
                  <p className="mt-2 text-xs leading-6 text-fg/85 sm:text-sm">{item.decision[lang]}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {project.highlights && (
          <section className="rounded-xl border border-line bg-card p-6 print:border-0 print:p-0">
            <h2 className="mb-3.5 flex items-center gap-2 text-sm font-semibold text-accent">
              <SvgIcon name="list" size={16} />
              {t('project.highlights')}
            </h2>
            <ul className="list-disc space-y-2.5 pl-5 text-sm leading-7 text-fg/90 marker:text-accent sm:text-base">
              {project.highlights[lang].map((point) => (
                <li key={point} className="print-avoid-break">
                  {point}
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.tech && (
          <section className="print-avoid-break rounded-xl border border-line bg-card p-6 print:border-0 print:p-0">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-accent">
              <SvgIcon name="code" size={16} />
              {t('project.techStack')}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {project.tech.map((item) => (
                <li key={item}>
                  <TechBadgeReact label={item} size="sm" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
