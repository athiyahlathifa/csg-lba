import { useEffect, useState } from 'react';

const INPUT_CHARS = ['a', 'a', 'b', 'b', 'c', 'c'];

const STEPS = [
  {
    step: 0,
    shortLabel: 'Awal',
    phaseTitle: 'Konfigurasi Awal pada String "aabbcc"',
    headIndex: -1,
    fa: {
      state: 'q₀',
      action: 'Mulai di q₀',
      status: 'ready',
      statusLabel: 'Siap',
      note: 'Tidak ada memori tambahan yang dialokasikan; hanya tersedia state kontrol berhingga.',
    },
    pda: {
      state: 'q₀',
      stack: ['Z₀'],
      op: 'Init [Z₀]',
      status: 'ready',
      statusLabel: 'Siap',
      note: 'Satu tumpukan (stack) LIFO diinisialisasi dengan simbol dasar Z₀.',
    },
    csg: {
      form: ['S'],
      highlight: [0],
      context: [],
      rule: 'Simbol awal S',
      matchedPrefix: 0,
      status: 'ready',
      statusLabel: 'Siap',
      note: 'Derivasi dimulai dari variabel awal S (|w₀| = 1).',
    },
  },
  {
    step: 1,
    shortLabel: 'a₁',
    phaseTitle: 'Simbol "a" Pertama — Pencatatan Dimulai',
    headIndex: 0,
    fa: {
      state: 'q_a',
      action: 'q₀ —a→ q_a',
      status: 'warn',
      statusLabel: 'Tak Tercatat',
      note: 'Masuk ke state q_a, tetapi tidak mampu mencatat berapa banyak huruf a yang sudah dibaca.',
    },
    pda: {
      state: 'q_a',
      stack: ['Z₀', 'A'],
      op: 'PUSH A',
      status: 'ok',
      statusLabel: 'Push 1',
      note: 'Membaca a[0] lalu melakukan push penanda A ke atas stack LIFO (kedalaman = 1).',
    },
    csg: {
      form: ['a', 'S', 'B', 'C'],
      highlight: [0, 1, 2, 3],
      context: [],
      rule: 'S → aSBC',
      matchedPrefix: 1,
      status: 'ok',
      statusLabel: 'Tripel #1',
      note: 'Membentuk tripel (a, B, C) pertama secara serentak (|w₁| = 4).',
    },
  },
  {
    step: 2,
    shortLabel: 'a₂',
    phaseTitle: 'Simbol "a" Kedua — State Melebur vs. Hitungan Tersimpan',
    headIndex: 1,
    fa: {
      state: 'q_a',
      action: 'q_a —a→ q_a (loop)',
      status: 'fail',
      statusLabel: 'Hitungan Hilang',
      note: 'Self-loop pada q_a menghapus informasi jumlah: 1 "a", 2 "a", atau 99 "a" terlihat sama persis.',
    },
    pda: {
      state: 'q_a',
      stack: ['Z₀', 'A', 'A'],
      op: 'PUSH A',
      status: 'ok',
      statusLabel: 'Push 2',
      note: 'Membaca a[1] lalu push A kedua; stack mencatat #(a) = 2 secara akurat.',
    },
    csg: {
      form: ['a', 'a', 'B', 'C', 'B', 'C'],
      highlight: [1, 2, 3],
      context: [0],
      rule: 'S → aBC',
      matchedPrefix: 2,
      status: 'ok',
      statusLabel: 'Tripel #2',
      note: 'Membentuk tripel (a, B, C) kedua; jumlah pasti (2a, 2B, 2C) kini terkunci (|w₂| = 6).',
    },
  },
  {
    step: 3,
    shortLabel: 'b₁',
    phaseTitle: 'Simbol "b" Pertama — FA Gagal Menghitung; CSG Tukar Konteks',
    headIndex: 2,
    fa: {
      state: 'q_b',
      action: 'q_a —b→ q_b',
      status: 'fail',
      statusLabel: 'Gagal Menghitung',
      note: 'Berpindah ke q_b dengan 0 ingatan tentang #(a); tidak dapat menjamin #(b) = #(a).',
    },
    pda: {
      state: 'q_b',
      stack: ['Z₀', 'A'],
      op: 'POP A',
      status: 'ok',
      statusLabel: 'Cocok b₁',
      note: 'Membaca b[2] dan melakukan pop satu A dari puncak stack (tersisa 1).',
    },
    csg: {
      form: ['a', 'a', 'B', 'B', 'C', 'C'],
      highlight: [3, 4],
      context: [2, 5],
      rule: 'CB → BC',
      matchedPrefix: 2,
      status: 'ok',
      statusLabel: 'Tukar Konteks',
      note: 'Aturan kontekstual CB → BC mengelompokkan semua B sebelum C tanpa menyusutkan panjang string.',
    },
  },
  {
    step: 4,
    shortLabel: 'b₂',
    phaseTitle: 'Simbol "b" Kedua — Stack PDA Kosong Setelah Mencocokkan a & b',
    headIndex: 3,
    fa: {
      state: 'q_b',
      action: 'q_b —b→ q_b (loop)',
      status: 'fail',
      statusLabel: 'Gagal Menghitung',
      note: 'Menerima deretan b⁺ berapa pun panjangnya; buta apakah jumlah b sama dengan jumlah a.',
    },
    pda: {
      state: 'q_b',
      stack: ['Z₀'],
      op: 'POP A → Kosong',
      status: 'warn',
      statusLabel: 'a=b, Stack Kosong',
      note: 'Mencocokkan b[3] dengan A terakhir: #(a) = #(b) = 2 terverifikasi, tetapi hitungan kini habis terhapus.',
    },
    csg: {
      form: ['a', 'a', 'b', 'B', 'C', 'C'],
      highlight: [2],
      context: [1],
      rule: 'aB → ab',
      matchedPrefix: 3,
      status: 'ok',
      statusLabel: 'Konteks a|B',
      note: 'Konteks kiri terminal "a" mengizinkan penulisan ulang B → b di sebelahnya (awalan "aab").',
    },
  },
  {
    step: 5,
    shortLabel: 'c₁',
    phaseTitle: 'Simbol "c" Pertama — PDA Gagal pada "c" (Stack Kosong)',
    headIndex: 4,
    fa: {
      state: 'q_c',
      action: 'q_b —c→ q_c',
      status: 'fail',
      statusLabel: 'Gagal Menghitung',
      note: 'Masuk ke q_c tanpa catatan jumlah untuk huruf a maupun huruf b.',
    },
    pda: {
      state: 'q_c (macet)',
      stack: ['Z₀'],
      op: 'Penanda habis!',
      status: 'fail',
      statusLabel: 'Gagal pada c',
      note: 'Membaca c[4], namun stack hanya menyisakan Z₀—tidak bisa mengecek apakah #(c) = #(a) = #(b) = 2.',
    },
    csg: {
      form: ['a', 'a', 'b', 'b', 'C', 'C'],
      highlight: [3],
      context: [2],
      rule: 'bB → bb',
      matchedPrefix: 4,
      status: 'ok',
      statusLabel: 'Konteks b|B',
      note: 'Konteks kiri "b" mengubah B kedua → b sambil tetap menjaga kedua non-terminal C utuh.',
    },
  },
  {
    step: 6,
    shortLabel: 'c₂',
    phaseTitle: 'Simbol "c" Kedua — Jembatan Batas Kontekstual',
    headIndex: 5,
    fa: {
      state: 'q_c',
      action: 'q_c —c→ q_c (loop)',
      status: 'fail',
      statusLabel: 'Gagal Menghitung',
      note: 'Hanya mencocokkan pola reguler a⁺b⁺c⁺; akan keliru menerima "abcc" atau "aabccc".',
    },
    pda: {
      state: 'q_c (macet)',
      stack: ['Z₀'],
      op: 'c tak terverifikasi',
      status: 'fail',
      statusLabel: 'Gagal pada c',
      note: 'Tidak ada data tersisa di stack untuk membedakan "aabbcc" dari "aabbc" atau "aabbccc".',
    },
    csg: {
      form: ['a', 'a', 'b', 'b', 'c', 'C'],
      highlight: [4],
      context: [3],
      rule: 'bC → bc',
      matchedPrefix: 5,
      status: 'ok',
      statusLabel: 'Konteks b|C',
      note: 'Konteks kiri "b" menjembatani ke wilayah c dan menulis ulang C pertama → c.',
    },
  },
  {
    step: 7,
    shortLabel: 'Hasil',
    phaseTitle: 'Keputusan Akhir pada String "aabbcc"',
    headIndex: 6,
    fa: {
      state: 'HALT',
      action: 'Tanpa hitungan tepat',
      status: 'fail',
      statusLabel: 'GAGAL (0 Memori)',
      note: 'Tidak dapat memutuskan aⁿbⁿcⁿ: state O(1) gagal menghitung a, b, maupun c.',
    },
    pda: {
      state: 'HALT',
      stack: ['Z₀'],
      op: 'Stack habis',
      status: 'fail',
      statusLabel: 'GAGAL (Pada c)',
      note: '1 stack LIFO cocok untuk a & b, namun operasi pop yang destruktif menyisakan 0 memori untuk c.',
    },
    csg: {
      form: ['a', 'a', 'b', 'b', 'c', 'c'],
      highlight: [5],
      context: [4],
      rule: 'cC → cc',
      matchedPrefix: 6,
      status: 'accept',
      statusLabel: 'BERHASIL',
      note: 'Penulisan ulang kontekstual terakhir cC → cc menghasilkan string terminal "aabbcc" (|w| = 6).',
    },
  },
];

const BADGE_STYLES = {
  ready: 'bg-bg border-border text-muted',
  ok: 'bg-[#F2F8F5] border-[#C5DFD2] text-[#285E45]',
  warn: 'bg-[#FDF8EE] border-[#E8D5B5] text-[#8A5A12]',
  fail: 'bg-blush border-[#E2B5C3] text-accent',
  accept: 'bg-[#285E45] border-[#285E45] text-white',
};

function TapeStrip({ headIndex, failFromIndex = null }) {
  return (
    <div className="inline-flex border border-border rounded overflow-hidden font-mono text-xs">
      {INPUT_CHARS.map((ch, idx) => {
        const isCurrent = idx === headIndex;
        const isPassed = headIndex > idx;
        const isFailedCell = failFromIndex !== null && idx >= failFromIndex && headIndex >= idx;

        let cellClass = 'bg-surface text-muted';
        if (isCurrent && isFailedCell) {
          cellClass = 'bg-blush text-accent font-semibold ring-1 ring-inset ring-accent';
        } else if (isCurrent) {
          cellClass = 'bg-blush text-accent font-semibold ring-1 ring-inset ring-accent';
        } else if (isFailedCell) {
          cellClass = 'bg-blush/50 text-accent/80';
        } else if (isPassed) {
          cellClass = 'bg-bg text-ink';
        }

        return (
          <span
            key={idx}
            className={`w-7 h-7 flex items-center justify-center border-r border-border last:border-r-0 transition-colors ${cellClass}`}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
}

export default function Simulator2() {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const current = STEPS[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === STEPS.length - 1;

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (stepIdx >= STEPS.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, STEPS.length - 1));
    }, 1450);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx]);

  const handleTogglePlay = () => {
    if (isLast) {
      setStepIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleStep = (next) => {
    setIsPlaying(false);
    setStepIdx(Math.max(0, Math.min(STEPS.length - 1, next)));
  };

  return (
    <figure
      className="mt-8 rounded-md border border-border bg-surface overflow-hidden"
      aria-label="Komparator Memori dan Kapabilitas pada string aabbcc"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-blush border-b border-border">
        <span className="font-mono text-[11px] uppercase tracking-wider text-accent font-medium">
          Figur Interaktif 02 — Komparator Memori &amp; Kapabilitas
        </span>
        <span className="font-mono text-[11px] text-muted">
          String Uji: <strong className="text-ink font-semibold">&quot;aabbcc&quot;</strong> (n = 2)
        </span>
      </div>

      {/* Synchronized Controls & Step Timeline */}
      <div className="px-4 py-3 bg-bg border-b border-border space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-accent">
              Langkah {current.step} dari {STEPS.length - 1}
            </div>
            <div className="font-serif text-base font-medium text-ink leading-snug">
              {current.phaseTitle}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleStep(stepIdx - 1)}
              disabled={isFirst}
              className="px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-ink transition-colors hover:bg-blush hover:border-accent/50 disabled:opacity-40 disabled:pointer-events-none"
            >
              ← Sebelumnya
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="px-3 py-1.5 rounded-md border border-accent bg-accent font-mono text-xs text-white transition-opacity hover:opacity-90"
            >
              {isPlaying ? 'Jeda' : isLast ? 'Putar Ulang' : 'Putar Otomatis'}
            </button>
            <button
              type="button"
              onClick={() => handleStep(stepIdx + 1)}
              disabled={isLast}
              className="px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-ink transition-colors hover:bg-blush hover:border-accent/50 disabled:opacity-40 disabled:pointer-events-none"
            >
              Langkah Berikutnya →
            </button>
            <button
              type="button"
              onClick={() => handleStep(0)}
              disabled={isFirst && !isPlaying}
              className="px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-muted transition-colors hover:text-ink hover:bg-blush/60 disabled:opacity-40 disabled:pointer-events-none"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Clickable Step Scrubber */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
          {STEPS.map((s) => {
            const active = s.step === stepIdx;
            const past = s.step < stepIdx;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => handleStep(s.step)}
                className={`px-1.5 py-1 rounded border font-mono text-[11px] transition-colors text-center ${
                  active
                    ? 'bg-blush border-accent text-accent font-semibold'
                    : past
                      ? 'bg-surface border-border text-ink hover:border-accent/50'
                      : 'bg-surface/60 border-border/70 text-muted hover:text-ink hover:bg-surface'
                }`}
              >
                <span className="opacity-70 mr-1">{s.step}.</span>
                {s.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Three Synchronized Comparison Rows */}
      <div className="divide-y divide-border">
        {/* 1. Finite Automaton (Type-3) */}
        <div className="p-4 bg-surface">
          <div className="grid grid-cols-1 md:grid-cols-[12rem_1fr] gap-3.5 items-start">
            <div>
              <div className="flex items-center justify-between md:block gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-accent block">
                    Type-3 · 0 Memori
                  </span>
                  <h4 className="font-serif text-base font-medium text-ink">Finite Automaton</h4>
                </div>
                <span
                  className={`inline-flex mt-0 md:mt-2 px-2 py-0.5 rounded border font-mono text-[10px] font-medium ${BADGE_STYLES[current.fa.status]}`}
                >
                  {current.fa.statusLabel}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <TapeStrip headIndex={current.headIndex} failFromIndex={2} />

                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-1 rounded border border-border bg-bg text-ink">
                    State: <strong className="text-accent">{current.fa.state}</strong>
                  </span>
                  <span className="px-2 py-1 rounded border border-dashed border-border bg-bg/50 text-muted">
                    Memori: ∅ (0)
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <p className="text-muted leading-relaxed">{current.fa.note}</p>
                <code className="font-mono text-[11px] text-ink bg-bg px-2 py-0.5 rounded border border-border shrink-0">
                  {current.fa.action}
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Pushdown Automaton (Type-2) */}
        <div className="p-4 bg-surface">
          <div className="grid grid-cols-1 md:grid-cols-[12rem_1fr] gap-3.5 items-start">
            <div>
              <div className="flex items-center justify-between md:block gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-accent block">
                    Type-2 · 1 Stack LIFO
                  </span>
                  <h4 className="font-serif text-base font-medium text-ink">Pushdown Automaton</h4>
                </div>
                <span
                  className={`inline-flex mt-0 md:mt-2 px-2 py-0.5 rounded border font-mono text-[10px] font-medium ${BADGE_STYLES[current.pda.status]}`}
                >
                  {current.pda.statusLabel}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <TapeStrip headIndex={current.headIndex} failFromIndex={4} />

                {/* Visual LIFO Stack */}
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-[10px] uppercase tracking-wider text-muted">Stack:</span>
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border bg-bg min-w-[7.5rem]">
                    {current.pda.stack.map((sym, i) => {
                      const isTop = i === current.pda.stack.length - 1;
                      const isBottom = sym === 'Z₀';
                      return (
                        <span
                          key={`${sym}-${i}`}
                          className={`px-1.5 py-0.5 rounded text-[11px] border ${
                            isBottom
                              ? 'bg-surface border-border text-muted'
                              : isTop
                                ? 'bg-blush border-accent text-accent font-semibold'
                                : 'bg-surface border-border text-ink'
                          }`}
                        >
                          {sym}
                        </span>
                      );
                    })}
                    <span className="ml-auto text-[10px] text-muted pl-1">← puncak</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <p className="text-muted leading-relaxed">{current.pda.note}</p>
                <code className="font-mono text-[11px] text-ink bg-bg px-2 py-0.5 rounded border border-border shrink-0">
                  {current.pda.op}
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Context-Sensitive Grammar (Type-1) */}
        <div className="p-4 bg-blush/35">
          <div className="grid grid-cols-1 md:grid-cols-[12rem_1fr] gap-3.5 items-start">
            <div>
              <div className="flex items-center justify-between md:block gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-accent block">
                    Type-1 · Context-Sensitive
                  </span>
                  <h4 className="font-serif text-base font-medium text-ink">
                    CSG (Ekuivalen LBA)
                  </h4>
                </div>
                <span
                  className={`inline-flex mt-0 md:mt-2 px-2 py-0.5 rounded border font-mono text-[10px] font-medium ${BADGE_STYLES[current.csg.status]}`}
                >
                  {current.csg.statusLabel}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                {/* Sentential form cells */}
                <div className="inline-flex border border-border rounded overflow-hidden font-mono text-xs bg-surface">
                  {current.csg.form.map((sym, idx) => {
                    const isActive = current.csg.highlight.includes(idx);
                    const isContext = current.csg.context.includes(idx);
                    const isFinalAccepted = current.csg.status === 'accept';
                    const isNonTerminal = sym === sym.toUpperCase();

                    let cellClass = 'bg-surface text-ink';
                    if (isFinalAccepted) {
                      cellClass = 'bg-[#F2F8F5] text-[#285E45] font-semibold';
                    } else if (isActive) {
                      cellClass = 'bg-blush text-accent font-semibold ring-1 ring-inset ring-accent';
                    } else if (isContext) {
                      cellClass = 'bg-bg text-ink font-medium';
                    } else if (isNonTerminal) {
                      cellClass = 'bg-surface text-muted';
                    }

                    return (
                      <span
                        key={`${sym}-${idx}`}
                        className={`w-7 h-7 flex items-center justify-center border-r border-border last:border-r-0 transition-colors ${cellClass}`}
                      >
                        {sym}
                      </span>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-1 rounded border border-border bg-surface text-ink">
                    Aturan: <strong className="text-accent">{current.csg.rule}</strong>
                  </span>
                  <span className="px-2 py-1 rounded border border-border bg-surface text-muted">
                    |w| = {current.csg.form.length}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <p className="text-ink/85 leading-relaxed">{current.csg.note}</p>
                <span className="font-mono text-[11px] text-[#285E45] bg-[#F2F8F5] border border-[#C5DFD2] px-2 py-0.5 rounded shrink-0">
                  Cocok: {current.csg.matchedPrefix}/6
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Capability Summary Footer */}
      <div className="px-4 py-3 bg-bg border-t border-border">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
          <div className="rounded border border-border bg-surface px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-muted">FA (0 memori)</span>
            <span className="text-accent font-medium">✗ Gagal menghitung</span>
          </div>
          <div className="rounded border border-border bg-surface px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-muted">PDA (1 stack)</span>
            <span className="text-accent font-medium">✗ a=b ok, gagal c</span>
          </div>
          <div className="rounded border border-[#C5DFD2] bg-[#F2F8F5] px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[#285E45]">CSG (Konteks)</span>
            <span className="text-[#285E45] font-semibold">✓ Cocok aabbcc</span>
          </div>
        </div>
      </div>
    </figure>
  );
}
