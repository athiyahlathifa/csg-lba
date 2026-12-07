import { useState } from 'react';

const HIERARCHY_TIERS = [
  {
    id: 'type-3',
    code: 'Type-3',
    shortName: 'Regular',
    fullName: 'Regular Grammar (RG)',
    languageClass: 'Regular Languages',
    ruleFormat: 'A → aB  |  a',
    ruleAlt: 'Right-linear (atau left-linear: A → Ba | a)',
    ruleConstraint:
      'A, B ∈ V; a ∈ Σ. Satu non-terminal di ruas kiri; maksimal satu non-terminal di satu ujung tetap pada ruas kanan.',
    exampleLang: 'L = { a*b* }',
    exampleRules: 'S → aS | B,  B → bB | b',
    automaton: 'Finite Automaton',
    automatonCode: 'DFA / NFA',
    memory: 'State berhingga O(1) (0 memori tambahan)',
    headModel: 'Read head satu arah (hanya baca)',
    decidability: 'Decidable — waktu O(n)',
    verdict: 'insufficient',
    verdictLabel: 'Gagal pada aⁿbⁿcⁿ',
    whyType1:
      'Finite Automaton hanya memiliki sejumlah k state tetap tanpa memori tambahan. Untuk setiap n > k, Pigeonhole Principle memaksa terjadinya siklus state saat membaca aⁿ, sehingga mesin tidak dapat mengingat nilai n sekadar untuk membandingkan #(a) = #(b)—apalagi menyamakan tiga hitungan #(a) = #(b) = #(c). Karena itu, L = { aⁿbⁿcⁿ | n ≥ 1 } tidak dapat dihasilkan pada tingkat Type-3.',
  },
  {
    id: 'type-2',
    code: 'Type-2',
    shortName: 'CFG',
    fullName: 'Context-Free Grammar (CFG)',
    languageClass: 'Context-Free Languages',
    ruleFormat: 'A → γ',
    ruleAlt: 'Ekspansi satu variabel bebas konteks',
    ruleConstraint:
      'A ∈ V; γ ∈ (V ∪ Σ)*. Satu non-terminal tunggal di ruas kiri; penulisan ulang berjalan tanpa memedulikan simbol di sekitarnya.',
    exampleLang: 'L = { aⁿbⁿ | n ≥ 1 }',
    exampleRules: 'S → aSb | ab',
    automaton: 'Pushdown Automaton',
    automatonCode: 'PDA',
    memory: '1 tumpukan (stack) LIFO tak terbatas',
    headModel: 'Read head satu arah + akses puncak stack',
    decidability: 'Decidable — O(n³) (CYK)',
    verdict: 'insufficient',
    verdictLabel: 'Gagal pada aⁿbⁿcⁿ',
    whyType1:
      'Karena setiap aturan produksi CFG memperluas satu non-terminal A secara independen, satu tumpukan (stack) LIFO milik PDA hanya sanggup mencocokkan satu pasang ketergantungan (push saat membaca a, lalu pop saat membaca b). Berdasarkan Pumping Lemma untuk CFL (w = uvxyz, |vxy| ≤ p), rentang vxy paling banyak menyentuh dua blok simbol yang bersebelahan, sehingga pemompaan uv²xy²z pasti merusak kesamaan #(a) = #(b) = #(c). Menyelaraskan tiga blok tak terbatas mutlak membutuhkan Type-1.',
  },
  {
    id: 'type-1',
    code: 'Type-1',
    shortName: 'CSG',
    fullName: 'Context-Sensitive Grammar (CSG)',
    languageClass: 'Context-Sensitive Languages',
    ruleFormat: 'αAβ → αγβ',
    ruleAlt: 'Ekuivalen dengan α → β dengan |α| ≤ |β| (non-contracting)',
    ruleConstraint:
      'A ∈ V; α, β ∈ (V ∪ Σ)*; γ ∈ (V ∪ Σ)+ (|γ| ≥ 1). Konteks sekitar α dan β menjaga kapan A boleh ditulis ulang tanpa menyusutkan panjang string.',
    exampleLang: 'L = { aⁿbⁿcⁿ | n ≥ 1 }',
    exampleRules: 'S → aSBC | aBC,  CB → BC,  aB → ab,  bB → bb,  bC → bc,  cC → cc',
    automaton: 'Linear Bounded Automaton',
    automatonCode: 'LBA',
    memory: 'Pita (tape) baca/tulis terbatas O(n)',
    headModel: 'Read/Write head dua arah di antara ¢ dan $',
    decidability: 'Decidable — NSPACE(n)',
    verdict: 'exact',
    verdictLabel: 'Tingkat Minimal Diperlukan',
    whyType1:
      'L = { aⁿbⁿcⁿ | n ≥ 1 } membutuhkan Type-1 karena penyamaan tiga jumlah simbol menuntut komunikasi lintas posisi di sepanjang string. Aturan CSG membentuk tripel (a, B, C) tersinkronisasi lewat S → aSBC | aBC, lalu memakai pertukaran kontekstual CB → BC dan penjaga konteks kiri (aB → ab, bC → bc) untuk menata dan memverifikasi setiap simbol tanpa pernah menyusutkan panjang string. Secara ekuivalen, LBA menyapu pita O(n) untuk menandai setiap tripel (a, b, c) yang cocok.',
  },
  {
    id: 'type-0',
    code: 'Type-0',
    shortName: 'Unrestricted',
    fullName: 'Unrestricted Grammar (UG)',
    languageClass: 'Recursively Enumerable Languages',
    ruleFormat: 'α → β',
    ruleAlt: 'Tanpa batasan panjang atau konteks (boleh menyusut)',
    ruleConstraint:
      'α ∈ (V ∪ Σ)* V (V ∪ Σ)*; β ∈ (V ∪ Σ)*. Konteks bebas dan aturan penghapusan (|α| > |β|, termasuk α → ε) diperbolehkan.',
    exampleLang: 'L = { ⟨M, w⟩ | M berhenti pada w }',
    exampleRules: 'α → β (penulisan ulang struktur frasa bebas)',
    automaton: 'Turing Machine',
    automatonCode: 'TM',
    memory: 'Pita (tape) tak terbatas',
    headModel: 'Read/Write head dua arah pada pita tak terbatas',
    decidability: 'Undecidable secara umum',
    verdict: 'superset',
    verdictLabel: 'Mencakup Type-1',
    whyType1:
      'Karena Type-1 ⊊ Type-0, setiap grammar Type-1 juga merupakan grammar Type-0 yang sah sehingga Turing Machine dapat menerima L = { aⁿbⁿcⁿ | n ≥ 1 }. Namun, Type-0 memperbolehkan penyusutan panjang bebas dan ruang kerja tak terbatas—yang mengorbankan sifat decidable untuk masalah keanggotaan secara umum. Karena aⁿbⁿcⁿ hanya memerlukan ruang linear O(n) dan aturan non-contracting, Type-1 adalah klasifikasi paling tepat yang tetap decidable.',
  },
];

const VERDICT_STYLES = {
  insufficient: 'bg-blush border-[#E2B5C3] text-accent',
  exact: 'bg-[#F2F8F5] border-[#C5DFD2] text-[#285E45]',
  superset: 'bg-bg border-border text-muted',
};

const NESTED_BOXES = [
  {
    id: 'type-0',
    x: 8,
    y: 8,
    w: 624,
    h: 152,
    label: 'Type-0 · Unrestricted (TM)',
    tag: 'RE',
    tagX: 598,
    tagY: 28,
  },
  {
    id: 'type-1',
    x: 22,
    y: 38,
    w: 500,
    h: 112,
    label: 'Type-1 · CSG (LBA)',
    tag: null,
  },
  {
    id: 'type-2',
    x: 36,
    y: 68,
    w: 326,
    h: 72,
    label: 'Type-2 · CFG (PDA)',
    tag: 'aⁿbⁿ',
    tagX: 344,
    tagY: 87,
  },
  {
    id: 'type-3',
    x: 50,
    y: 98,
    w: 242,
    h: 32,
    label: 'Type-3 · Regular (FA)',
    tag: 'a*b*',
    tagX: 280,
    tagY: 118,
  },
];

export default function Simulator1() {
  const [activeId, setActiveId] = useState('type-1');

  const activeIndex = HIERARCHY_TIERS.findIndex((t) => t.id === activeId);
  const tier = HIERARCHY_TIERS[activeIndex] ?? HIERARCHY_TIERS[2];

  const handleTabKeyDown = (event, index) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const nextId = HIERARCHY_TIERS[(index + 1) % HIERARCHY_TIERS.length].id;
      setActiveId(nextId);
      document.getElementById(`chomsky-tab-${nextId}`)?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prevId =
        HIERARCHY_TIERS[(index - 1 + HIERARCHY_TIERS.length) % HIERARCHY_TIERS.length].id;
      setActiveId(prevId);
      document.getElementById(`chomsky-tab-${prevId}`)?.focus();
    }
  };

  return (
    <figure
      className="mt-8 rounded-md border border-border bg-surface overflow-hidden"
      aria-label="Eksplorasi Hierarki Chomsky"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-blush border-b border-border">
        <span className="font-mono text-[11px] uppercase tracking-wider text-accent font-medium">
          Figur Interaktif 01 — Eksplorasi Hierarki Chomsky
        </span>
        <span className="font-mono text-[11px] text-muted">
          Type-3 ⊊ Type-2 ⊊ Type-1 ⊊ Type-0
        </span>
      </div>

      {/* Interactive Tab Strip */}
      <div
        role="tablist"
        aria-label="Tingkatan grammar pada Hierarki Chomsky"
        className="grid grid-cols-2 sm:grid-cols-4 border-b border-border bg-bg"
      >
        {HIERARCHY_TIERS.map((item, idx) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              id={`chomsky-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`chomsky-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`relative px-3.5 py-2.5 text-left transition-colors border-r border-b sm:border-b-0 border-border last:border-r-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-accent ${
                isActive
                  ? 'bg-surface text-accent'
                  : 'bg-bg/70 text-muted hover:bg-surface/70 hover:text-ink'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
                />
              )}
              <div className="flex items-center justify-between gap-1.5">
                <span className="font-mono text-xs font-semibold tracking-tight">{item.code}</span>
                {item.id === 'type-1' && (
                  <span className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-blush border border-border text-accent">
                    Fokus
                  </span>
                )}
              </div>
              <div
                className={`text-xs mt-0.5 truncate ${
                  isActive ? 'text-ink font-medium' : 'text-muted'
                }`}
              >
                {item.shortName}
              </div>
            </button>
          );
        })}
      </div>

      {/* Tab Panel Body */}
      <div
        id={`chomsky-panel-${tier.id}`}
        role="tabpanel"
        aria-labelledby={`chomsky-tab-${tier.id}`}
        className="p-4 sm:p-5 space-y-4"
      >
        {/* Nested Inclusion Diagram */}
        <div className="rounded-md border border-border bg-bg/50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Inklusi Bahasa Sejati — Klik tingkatan mana saja untuk melihat detail
            </span>
            <span className="font-mono text-[10px] text-accent">
              ● L = {'{'} aⁿbⁿcⁿ | n ≥ 1 {'}'} berada di Type-1 \ Type-2
            </span>
          </div>

          <svg
            viewBox="0 0 640 168"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Diagram bersarang Hierarki Chomsky yang menampilkan Type-3 di dalam Type-2, di dalam Type-1, di dalam Type-0, dengan aⁿbⁿcⁿ berada pada Type-1"
          >
            {NESTED_BOXES.map((box) => {
              const isSelected = box.id === activeId;
              const isType1 = box.id === 'type-1';
              return (
                <g
                  key={box.id}
                  onClick={() => setActiveId(box.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={box.x}
                    y={box.y}
                    width={box.w}
                    height={box.h}
                    rx={6}
                    fill={isSelected ? '#FDF2F5' : '#FFFFFF'}
                    stroke={isSelected ? '#BE4B6E' : '#EAD6DC'}
                    strokeWidth={isSelected ? 1.5 : 1}
                  />
                  <text
                    x={box.x + 12}
                    y={box.y + 20}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="11"
                    fontWeight={isSelected ? '600' : '500'}
                    fill={isSelected ? '#BE4B6E' : '#5C5255'}
                  >
                    {box.label}
                  </text>
                  {box.tag && (
                    <text
                      x={box.tagX}
                      y={box.tagY}
                      textAnchor="end"
                      fontFamily="'JetBrains Mono', monospace"
                      fontSize="10.5"
                      fill={isSelected ? '#BE4B6E' : '#8A7E82'}
                    >
                      {box.tag}
                    </text>
                  )}
                  {isType1 && (
                    <g>
                      <rect
                        x={374}
                        y={72}
                        width={136}
                        height={30}
                        rx={4}
                        fill={isSelected ? '#BE4B6E' : '#FDF2F5'}
                        stroke="#BE4B6E"
                        strokeWidth={1}
                      />
                      <circle
                        cx={387}
                        cy={87}
                        r={3}
                        fill={isSelected ? '#FFFFFF' : '#BE4B6E'}
                      />
                      <text
                        x={396}
                        y={91}
                        fontFamily="'JetBrains Mono', monospace"
                        fontSize="11"
                        fontWeight="600"
                        fill={isSelected ? '#FFFFFF' : '#BE4B6E'}
                      >
                        L = aⁿbⁿcⁿ
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Tier Heading & Class Badge */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h3 className="font-serif text-lg sm:text-xl font-medium text-ink leading-snug">
              {tier.code}: {tier.fullName}
            </h3>
            <p className="font-mono text-[11px] text-muted mt-0.5">
              Menghasilkan: <span className="text-ink">{tier.languageClass}</span>
            </p>
          </div>
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-md border font-mono text-[11px] font-medium ${VERDICT_STYLES[tier.verdict]}`}
          >
            {tier.verdictLabel}
          </span>
        </div>

        {/* Two-column Spec Cards: Production Rule Format & Recognizing Automaton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Production Rule Format */}
          <div className="rounded-md border border-border bg-surface p-4 flex flex-col justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-accent mb-2">
                Format Aturan Produksi
              </div>
              <div className="rounded-md border border-border bg-bg px-3.5 py-2.5 font-mono text-base font-semibold text-ink">
                {tier.ruleFormat}
              </div>
              <p className="font-mono text-[11px] text-accent mt-2">{tier.ruleAlt}</p>
              <p className="text-xs text-muted leading-relaxed mt-2">{tier.ruleConstraint}</p>
            </div>

            <div className="mt-3.5 pt-3 border-t border-border/80">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                Contoh Kanonik — {tier.exampleLang}
              </div>
              <code className="block font-mono text-[11px] text-ink bg-bg/70 border border-border/70 rounded px-2.5 py-1.5 leading-relaxed">
                {tier.exampleRules}
              </code>
            </div>
          </div>

          {/* Recognizing Automaton */}
          <div className="rounded-md border border-border bg-surface p-4 flex flex-col justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-accent mb-2">
                Automaton Pengenal
              </div>
              <div className="flex items-baseline justify-between gap-2 rounded-md border border-border bg-bg px-3.5 py-2.5">
                <span className="font-serif text-base font-medium text-ink">
                  {tier.automaton}
                </span>
                <span className="font-mono text-xs font-semibold text-accent">
                  {tier.automatonCode}
                </span>
              </div>

              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex flex-col gap-0.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    Arsitektur Memori
                  </dt>
                  <dd className="font-mono text-xs text-ink">{tier.memory}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    Akses Pita / Head
                  </dt>
                  <dd className="text-muted leading-snug">{tier.headModel}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-3.5 pt-3 border-t border-border/80 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Keanggotaan (Membership)
              </span>
              <span className="font-mono text-[11px] font-medium text-ink">
                {tier.decidability}
              </span>
            </div>
          </div>
        </div>

        {/* Why L = { a^n b^n c^n | n >= 1 } requires Type-1 */}
        <div className="rounded-md border border-border bg-blush px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-accent font-medium">
              Mengapa L = {'{'} aⁿbⁿcⁿ | n ≥ 1 {'}'} Membutuhkan Type-1
            </span>
            <span className="font-mono text-[11px] text-muted">
              Evaluasi pada {tier.code} ({tier.automatonCode})
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-ink/90 leading-relaxed">{tier.whyType1}</p>

          {/* Compact 3-tier necessity checkpoint */}
          <div className="mt-3 pt-2.5 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setActiveId('type-3')}
              className={`text-left rounded px-2.5 py-1.5 border transition-colors ${
                activeId === 'type-3'
                  ? 'bg-surface border-accent text-ink'
                  : 'bg-surface/60 border-border text-muted hover:text-ink'
              }`}
            >
              <span className="text-accent font-semibold">✗ Type-3:</span> 0 memori, 0 hitungan
            </button>
            <button
              type="button"
              onClick={() => setActiveId('type-2')}
              className={`text-left rounded px-2.5 py-1.5 border transition-colors ${
                activeId === 'type-2'
                  ? 'bg-surface border-accent text-ink'
                  : 'bg-surface/60 border-border text-muted hover:text-ink'
              }`}
            >
              <span className="text-accent font-semibold">✗ Type-2:</span> 1 stack, maks. 2 blok
            </button>
            <button
              type="button"
              onClick={() => setActiveId('type-1')}
              className={`text-left rounded px-2.5 py-1.5 border transition-colors ${
                activeId === 'type-1'
                  ? 'bg-surface border-accent text-ink'
                  : 'bg-surface/60 border-border text-muted hover:text-ink'
              }`}
            >
              <span className="text-[#285E45] font-semibold">✓ Type-1:</span> konteks &amp; pita O(n)
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}
