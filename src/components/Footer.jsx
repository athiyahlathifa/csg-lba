export default function Footer() {
  return (
    <footer className="border-t border-border mt-8 py-10">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-muted">
        <p className="font-serif text-sm text-ink">
          Context-Sensitive Grammar &amp; Linear Bounded Automata
        </p>
        <div className="flex items-center gap-4 font-mono">
          <span>Formalisme Type-1</span>
          <span className="text-border" aria-hidden="true">
            |
          </span>
          <a
            href="#top"
            className="text-muted hover:text-accent transition-colors"
          >
            Kembali ke atas ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
