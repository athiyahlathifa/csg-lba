export default function SectionWrapper({ id, number, kicker, title, children }) {
  return (
    <section
      id={id}
      className="scroll-mt-20 py-14 sm:py-16 border-b border-border last:border-b-0"
    >
      <div className="mb-8">
        <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-accent mb-2.5">
          <span>Bagian {number}</span>
          <span className="text-border" aria-hidden="true">
            —
          </span>
          <span className="text-muted">{kicker}</span>
        </div>
        <h2 className="font-serif text-2xl sm:text-[1.9rem] font-medium leading-snug text-ink">
          {title}
        </h2>
      </div>

      <div className="space-y-6 text-[0.975rem] leading-[1.8] text-ink/90">{children}</div>
    </section>
  );
}
