import Link from "next/link";
import { portfolioPlaceholders } from "@/lib/content";

export function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="scroll-mt-24 border-t border-white/5 bg-ink-900/30 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
            Portfolio
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Proof points, packaged for the future.
          </h2>
          <p className="mt-4 text-slate-400">
            Reserve slots for case studies, dashboards (redacted), and
            technical write-ups. Links are placeholders until you publish
            projects or Notion / GitHub pages.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {portfolioPlaceholders.map((project, index) => (
            <article
              key={project.title}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-6 transition hover:border-accent/40"
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/10 blur-2xl transition group-hover:bg-accent/20" />
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-500">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                {project.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-500">
                {project.description}
              </p>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/5 pt-6">
                <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {project.status}
                </span>
                <Link
                  href={project.href}
                  className="text-sm font-semibold text-accent transition hover:text-accent-glow"
                >
                  Open →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
