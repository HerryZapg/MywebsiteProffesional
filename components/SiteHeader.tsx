import Link from "next/link";

const links = [
  { href: "#about", label: "About" },
  { href: "#journey", label: "Journey" },
  { href: "#portfolio", label: "Portfolio" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-ink-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="#top"
          className="font-display text-sm font-semibold tracking-tight text-white transition hover:text-accent-glow sm:text-base"
        >
          HZ<span className="text-accent">.</span>
        </Link>
        <nav className="flex max-w-[42vw] items-center gap-4 overflow-x-auto sm:max-w-none sm:gap-6 md:gap-8">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="shrink-0 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400 transition hover:text-white sm:text-xs sm:tracking-[0.2em]"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link
          href="#contact"
          className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-accent/50 hover:bg-accent/10 hover:text-accent-glow"
        >
          Let&apos;s talk
        </Link>
      </div>
    </header>
  );
}
