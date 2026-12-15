import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="font-display text-sm font-semibold">
            Pranjal Shrivastava · Software Engineer | Full-Stack Developer | AI Engineer
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--fg-muted)]">
            pranjalshrivastava.in · Built with Next.js, FastAPI, Three.js & MCP
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--fg-muted)]">
          <Link href="/projects" className="hover:text-[var(--fg)]">Projects</Link>
          <Link href="/skills" className="hover:text-[var(--fg)]">Skills</Link>
          <Link href="/ai" className="hover:text-[var(--fg)]">Ask Pranjal</Link>
          <Link href="/recruiter" className="hover:text-[var(--fg)]">Recruiter</Link>
          <Link href="/labs" className="hover:text-[var(--fg)]">Labs</Link>
          <Link href="/blog" className="hover:text-[var(--fg)]">Blog</Link>
          <Link href="/rss.xml" className="hover:text-[var(--fg)]">RSS</Link>
          <Link href="/admin" className="hover:text-[var(--fg)]">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
