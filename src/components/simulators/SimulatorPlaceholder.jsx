export default function SimulatorPlaceholder({ index, componentName, title, description }) {
  return (
    <figure className="mt-8 rounded-md border border-border bg-surface overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-blush border-b border-border">
        <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
          Figur Interaktif {index}
        </span>
        <code className="font-mono text-[11px] text-muted">{`<${componentName} />`}</code>
      </div>

      <div className="px-6 py-10 text-center">
        <p className="font-serif text-lg text-ink">{title}</p>
        <p className="mt-1.5 text-xs text-muted max-w-md mx-auto leading-relaxed">
          {description}
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-dashed border-border bg-bg px-3.5 py-1.5 font-mono text-[11px] text-muted">
          Placeholder terpasang — siap untuk implementasi simulator interaktif
        </div>
      </div>
    </figure>
  );
}
