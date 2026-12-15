import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, GitBranch, ShieldAlert } from "lucide-react";
import { getProjectBySlug } from "@/lib/api";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const softwareJsonLd = project.repo_url
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: project.title,
        description: project.summary,
        codeRepository: project.repo_url,
        programmingLanguage: project.tech_stack,
      }
    : null;

  return (
    <article className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      {softwareJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
        />
      )}

      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
      </Link>

      <div className="mt-6">
        <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
          {project.domain_label}
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--fg-muted)]">{project.summary}</p>
      </div>

      {!project.is_verified && project.placeholder_note && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{project.placeholder_note}</span>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {project.tech_stack.map((tech) => (
          <span
            key={tech}
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 font-mono text-xs"
          >
            {tech}
          </span>
        ))}
      </div>

      {(project.repo_url || project.live_url) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-4 py-2 font-mono text-xs hover:border-[var(--accent)]"
            >
              <GitBranch className="h-3.5 w-3.5" /> Repository
            </a>
          )}
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-mono text-xs font-medium text-[var(--accent-fg)]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Live Demo
            </a>
          )}
        </div>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold">Problem Statement</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
            {project.problem_statement}
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold">Technical Solution</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
            {project.technical_solution}
          </p>
        </section>
      </div>

      {project.architecture_mermaid && (
        <section className="surface-card mt-6 rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold">Architecture Flow</h2>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs text-[var(--accent-secondary)]">
            {project.architecture_mermaid}
          </pre>
        </section>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold">Key Features</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-[var(--fg-muted)]">
            {project.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold">Engineering Challenges</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-[var(--fg-muted)]">
            {project.challenges.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold">Outcomes</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-[var(--fg-muted)]">
            {project.outcomes.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
