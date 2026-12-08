export default function Header() {
  const handleScrollToVideo = (event) => {
    event.preventDefault();
    const target = document.getElementById('video-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="pt-14 pb-10 sm:pt-20 sm:pb-12">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono uppercase tracking-wider text-muted mb-5">
          <span>Teori Bahasa Formal &amp; Otomata</span>
          <span className="text-border" aria-hidden="true">
            /
          </span>
          <span>Hierarki Chomsky: Type-1</span>
          <span className="text-border" aria-hidden="true">
            /
          </span>
          <span>Kajian Akademik</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-[2.65rem] font-medium leading-[1.15] text-ink">
          Context-Sensitive Grammar &amp; Linear Bounded Automata
        </h1>

        <p className="mt-4 text-base sm:text-[1.0625rem] leading-relaxed text-muted max-w-2xl">
          Pembahasan analitis mengenai definisi formal grammar Type-1, perbedaannya dengan
          Regular Grammar dan Context-Free Grammar, cara kerja derivasi kontekstual yang tidak
          menyusut (non-contracting), serta ekuivalensinya dengan Linear Bounded Automata.
        </p>

        <div className="mt-7 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
            <span>
              <span className="text-ink font-medium">Mata Kuliah:</span> Teori Komputasi
            </span>
            <span>
              <span className="text-ink font-medium">Cakupan:</span> Bagian 01–04
            </span>
          </div>

          <a
            href="#video-section"
            onClick={handleScrollToVideo}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent px-4 py-1.5 text-xs font-medium text-accent bg-surface transition-colors hover:bg-blush focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <svg
              className="w-3 h-3 shrink-0"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M3.5 2.75a.75.75 0 0 1 1.135-.643l8.5 5.25a.75.75 0 0 1 0 1.286l-8.5 5.25A.75.75 0 0 1 3.5 13.25V2.75Z" />
            </svg>
            <span>Tonton Video Presentasi</span>
          </a>
        </div>
      </div>
    </header>
  );
}
