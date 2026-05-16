import { about, education, skills } from "@/lib/content";

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-24 border-b border-white/5 bg-ink-900/50 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
            About
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Discipline from banking. Edge from data.
          </h2>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 lg:col-span-5">
            {about.intro.map((p) => (
              <p
                key={p.slice(0, 32)}
                className="text-base leading-relaxed text-slate-400"
              >
                {p}
              </p>
            ))}
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-transparent p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-500">
                Current focus
              </p>
              <p className="mt-2 text-sm text-slate-300">
                CFA Level I · PUCP Data Analytics · English (PUCP, A5) ·
                Agility & graduate studies on the roadmap
              </p>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-3">
              {about.pillars.map((pillar) => (
                <article
                  key={pillar.title}
                  className="glass group rounded-2xl p-5 transition hover:border-accent/30 hover:shadow-[0_0_40px_-15px_rgba(45,212,191,0.35)]"
                >
                  <div className="h-px w-8 bg-gradient-to-r from-accent to-transparent" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500 group-hover:text-slate-400">
                    {pillar.body}
                  </p>
                </article>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="glass rounded-2xl p-6">
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Core stack
                </h3>
                <ul className="mt-4 space-y-2">
                  {skills.map((s) => (
                    <li
                      key={s.name}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-slate-300">{s.name}</span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent/90">
                        {s.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass rounded-2xl p-6">
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Education
                </h3>
                <ul className="mt-4 space-y-4">
                  {education.map((e) => (
                    <li key={e.title} className="border-l-2 border-accent/40 pl-4">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        {e.period}
                      </p>
                      <p className="mt-1 font-medium text-white">{e.title}</p>
                      <p className="text-sm text-slate-500">
                        {e.org} · {e.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
