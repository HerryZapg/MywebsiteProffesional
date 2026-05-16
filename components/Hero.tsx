import Link from "next/link";
import { site } from "@/lib/content";

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/5 pt-28 pb-20 sm:pt-36 sm:pb-28"
    >
      <div className="pointer-events-none absolute inset-0 bg-radial-glow" />
      <div className="pointer-events-none absolute inset-0 bg-grid-fade bg-[length:48px_48px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400 sm:text-[11px]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent shadow-[0_0_12px_#2dd4bf]" />
          {site.location}
        </div>

        <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
          <span className="block opacity-0 [animation:fadeUp_0.8s_ease-out_0.1s_forwards]">
            {site.name.split(" ").slice(0, 2).join(" ")}
          </span>
          <span className="mt-1 block text-gradient opacity-0 [animation:fadeUp_0.8s_ease-out_0.25s_forwards]">
            {site.name.split(" ").slice(2).join(" ")}
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-slate-400 opacity-0 [animation:fadeUp_0.8s_ease-out_0.4s_forwards] sm:text-xl">
          {site.role}
        </p>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-500 opacity-0 [animation:fadeUp_0.8s_ease-out_0.55s_forwards] sm:text-base">
          {site.tagline}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4 opacity-0 [animation:fadeUp_0.8s_ease-out_0.7s_forwards]">
          <Link
            href="#journey"
            className="glow-line inline-flex items-center justify-center rounded-full bg-gradient-to-r from-accent to-accent-dim px-8 py-3 text-sm font-semibold text-ink-950 shadow-lg shadow-accent/20 transition hover:brightness-110"
          >
            View career arc
          </Link>
          <Link
            href="#portfolio"
            className="inline-flex items-center justify-center rounded-full border border-white/20 px-8 py-3 text-sm font-semibold text-white transition hover:border-signal/60 hover:bg-signal/10"
          >
            Portfolio (preview)
          </Link>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-24 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full border border-white/10 bg-gradient-to-br from-accent/20 to-signal/10 blur-3xl lg:block" />
    </section>
  );
}
