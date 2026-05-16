import { certifications, journey } from "@/lib/content";

export function JourneySection() {
  return (
    <section
      id="journey"
      className="scroll-mt-24 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-signal">
              Career journey
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              From finance foundations to mortgage operations at scale.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-500 lg:text-right">
            A concise arc: structured finance exposure at Viettel, promoter
            operations at BCP, then a specialist assistant role across
            channels—always with reporting, tooling, and measurable outcomes.
          </p>
        </div>

        <div className="relative mt-16">
          <div className="absolute left-[7px] top-2 bottom-2 hidden w-px bg-gradient-to-b from-accent via-signal/50 to-transparent md:block" />

          <ol className="space-y-12 md:space-y-16 md:pl-10">
            {journey.map((item, i) => (
              <li key={item.title + item.period} className="relative md:pl-2">
                <span className="absolute -left-[5px] top-1.5 hidden h-3 w-3 rounded-full border-2 border-ink-950 bg-accent shadow-[0_0_14px_#2dd4bf] md:block" />
                <div className="glass rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                      {item.period}
                    </p>
                    <p className="text-sm text-slate-500">{item.location}</p>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-signal-dim">{item.org}</p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-400">
                    {item.summary}
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-white/5 pt-6">
                    {item.highlights.map((h) => (
                      <li
                        key={h.slice(0, 40)}
                        className="flex gap-3 text-sm text-slate-500"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent/80" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  {i === 0 && (
                    <p className="mt-6 font-mono text-[10px] uppercase tracking-wider text-slate-600">
                      Channel path: Lima 7 → Lima 5 → Lima 4
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20 rounded-2xl border border-white/10 bg-ink-850/80 p-8 sm:p-10">
          <h3 className="font-display text-lg font-semibold text-white">
            Certifications & selected programs
          </h3>
          <ul className="mt-6 columns-1 gap-x-10 gap-y-2 text-sm text-slate-400 sm:columns-2">
            {certifications.map((c) => (
              <li key={c} className="break-inside-avoid py-1">
                <span className="mr-2 text-accent">/</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
