import { useEffect, useState } from 'react';

const TOC_ITEMS = [
  { id: 's1', number: '01', label: 'Context-Sensitive Grammar' },
  { id: 's2', number: '02', label: 'Perbandingan: RG & CFG' },
  { id: 's3', number: '03', label: 'Aturan Produksi' },
  { id: 's4', number: '04', label: 'Linear Bounded Automata' },
];

export default function TableOfContents() {
  const [activeId, setActiveId] = useState('s1');

  useEffect(() => {
    const sections = TOC_ITEMS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Daftar isi"
      className="sticky top-0 z-20 bg-bg/95 backdrop-blur-sm border-y border-border"
    >
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <ol className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-3 no-scrollbar">
          {TOC_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className="shrink-0">
                <a
                  href={`#${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors border ${
                    isActive
                      ? 'bg-blush border-border text-accent font-medium'
                      : 'border-transparent text-muted hover:text-ink hover:bg-surface'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80">{item.number}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
