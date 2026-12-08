export default function VideoSection() {
  return (
    <section
      id="video-section"
      aria-labelledby="video-section-heading"
      className="scroll-mt-20 py-12 sm:py-14 border-b border-border"
    >
      <div className="rounded-xl border border-border bg-surface overflow-hidden">
        <div className="bg-blush border-b border-border px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-accent font-medium">
              <svg
                className="w-3.5 h-3.5 shrink-0"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M3.5 2.75a.75.75 0 0 1 1.135-.643l8.5 5.25a.75.75 0 0 1 0 1.286l-8.5 5.25A.75.75 0 0 1 3.5 13.25V2.75Z" />
              </svg>
              Media Presentasi
            </span>
            <span className="font-mono text-[11px] text-accent">
              Durasi 7 Menit · HD 16:9
            </span>
          </div>

          <h2
            id="video-section-heading"
            className="mt-1.5 font-serif text-xl sm:text-2xl font-medium leading-snug text-ink"
          >
            Video Penjelasan (7 Menit)
          </h2>

          <p className="mt-1 font-sans text-xs sm:text-sm leading-relaxed text-muted">
            Ikhtisar materi Context-Sensitive Grammar, perbandingan dengan Regular Grammar &amp;
            Context-Free Grammar, aturan produksi non-contracting, serta cara kerja Linear Bounded
            Automata.
          </p>
        </div>

        <div className="p-4 sm:p-6 bg-surface">
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#1E1A1B]">
            <video
              className="block w-full h-full object-contain"
              src="./video/video-csg.mp4"
              controls
              playsInline
              preload="metadata"
            >
              Browser Anda tidak mendukung pemutaran video HTML5.
            </video>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted font-sans">
            <span>Pemutar video lokal — pengantar kajian Bagian 01–04.</span>
            <span className="font-mono text-[11px] text-accent">MP4 · Lokal</span>
          </div>
        </div>
      </div>
    </section>
  );
}
