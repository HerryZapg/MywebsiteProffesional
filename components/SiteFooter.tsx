import Link from "next/link";
import { site } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer
      id="contact"
      className="scroll-mt-24 border-t border-white/10 bg-ink-950 py-16"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-xl font-bold text-white">
            {site.shortName}
          </p>
          <p className="mt-1 text-sm text-slate-500">{site.role}</p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a
              href={`mailto:${site.email}`}
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:border-accent/50 hover:text-accent-glow"
            >
              Email me
            </a>
            {site.linkedinUrl ? (
              <Link
                href={site.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:border-signal/50 hover:text-signal"
              >
                LinkedIn
              </Link>
            ) : null}
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-slate-600">
            © {new Date().getFullYear()}
          </p>
          <p className="mt-2 text-xs text-slate-600">
            Built with Next.js · Crafted for clarity
          </p>
        </div>
      </div>
    </footer>
  );
}
