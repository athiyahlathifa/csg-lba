import { useEffect, useMemo, useState } from 'react';

const N_OPTIONS = [
  { n: 1, label: 'n = 1', target: 'abc' },
  { n: 2, label: 'n = 2', target: 'aabbcc' },
  { n: 3, label: 'n = 3', target: 'aaabbbccc' },
];

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

function toSubscript(num) {
  return String(num)
    .split('')
    .map((d) => SUBSCRIPT_DIGITS[Number(d)] ?? d)
    .join('');
}

function generateDerivation(n) {
  const steps = [];
  let tokens = ['S'];
  let prevRule = 'Simbol awal';

  const recordRewrite = ({
    phase,
    phaseTag,
    lhs,
    rhs,
    alpha,
    targetSymbol,
    beta,
    gamma,
    leftContext,
    targetIdx,
    rightContext,
    note,
    nextTokens,
  }) => {
    steps.push({
      step: steps.length,
      tokens: [...tokens],
      length: tokens.length,
      nextLength: nextTokens.length,
      prevRule,
      isFinal: false,
      phase,
      phaseTag,
      rule: `${lhs} → ${rhs}`,
      lhs,
      rhs,
      alpha,
      targetSymbol,
      beta,
      gamma,
      leftContext,
      targetIdx,
      rightContext,
      note,
    });
    prevRule = `${lhs} → ${rhs}`;
    tokens = nextTokens;
  };

  // Phase 1: Synchronized triple expansion (S -> aSBC repeated n-1 times, then S -> aBC)
  for (let i = 0; i < n; i += 1) {
    const sIdx = tokens.indexOf('S');
    const isFinalExpansion = i === n - 1;
    const gammaTokens = isFinalExpansion ? ['a', 'B', 'C'] : ['a', 'S', 'B', 'C'];
    const gammaStr = gammaTokens.join('');
    const nextTokens = [
      ...tokens.slice(0, sIdx),
      ...gammaTokens,
      ...tokens.slice(sIdx + 1),
    ];

    recordRewrite({
      phase: 'Ekspansi',
      phaseTag: `Ekspansi ${i + 1}/${n}`,
      lhs: 'S',
      rhs: gammaStr,
      alpha: '',
      targetSymbol: 'S',
      beta: '',
      gamma: gammaStr,
      leftContext: [],
      targetIdx: sIdx,
      rightContext: [],
      note: isFinalExpansion
        ? `Menghentikan rekursi dengan mengeluarkan tripel (a, B, C) terakhir sehingga panjang string terkunci pada 3n = ${3 * n}.`
        : `Mengeluarkan tripel tersinkronisasi #${i + 1} (a, B, C) sambil mempertahankan S untuk ekspansi berikutnya (+3 panjang).`,
      nextTokens,
    });
  }

  // Phase 2: Strictly single-variable contextual reordering for CB -> BC
  // Decomposes CB -> XB -> XY -> BY -> BC using auxiliary non-terminals X, Y
  let swapCount = 0;
  const totalSwaps = (n * (n - 1)) / 2;

  while (true) {
    let cbIdx = -1;
    for (let i = 0; i < tokens.length - 1; i += 1) {
      if (tokens[i] === 'C' && tokens[i + 1] === 'B') {
        cbIdx = i;
        break;
      }
    }
    if (cbIdx === -1) break;

    swapCount += 1;
    const swapLabel = totalSwaps > 1 ? `Tukar #${swapCount}` : 'Tukar CB → BC';

    // 1/4: CB -> XB  (alpha = eps, A = C, beta = B, gamma = X)
    {
      const nextTokens = [...tokens];
      nextTokens[cbIdx] = 'X';
      recordRewrite({
        phase: 'Penataan Kontekstual',
        phaseTag: `${swapLabel} (1/4)`,
        lhs: 'CB',
        rhs: 'XB',
        alpha: '',
        targetSymbol: 'C',
        beta: 'B',
        gamma: 'X',
        leftContext: [],
        targetIdx: cbIdx,
        rightContext: [cbIdx + 1],
        note: 'Konteks kanan B mengizinkan penulisan ulang C → X tanpa mengubah panjang string (langkah 1 dari CB → BC).',
        nextTokens,
      });
    }

    // 2/4: XB -> XY  (alpha = X, A = B, beta = eps, gamma = Y)
    {
      const nextTokens = [...tokens];
      nextTokens[cbIdx + 1] = 'Y';
      recordRewrite({
        phase: 'Penataan Kontekstual',
        phaseTag: `${swapLabel} (2/4)`,
        lhs: 'XB',
        rhs: 'XY',
        alpha: 'X',
        targetSymbol: 'B',
        beta: '',
        gamma: 'Y',
        leftContext: [cbIdx],
        targetIdx: cbIdx + 1,
        rightContext: [],
        note: 'Konteks kiri X menjaga B agar ditulis ulang menjadi penanda bantu Y (langkah 2 dari CB → BC).',
        nextTokens,
      });
    }

    // 3/4: XY -> BY  (alpha = eps, A = X, beta = Y, gamma = B)
    {
      const nextTokens = [...tokens];
      nextTokens[cbIdx] = 'B';
      recordRewrite({
        phase: 'Penataan Kontekstual',
        phaseTag: `${swapLabel} (3/4)`,
        lhs: 'XY',
        rhs: 'BY',
        alpha: '',
        targetSymbol: 'X',
        beta: 'Y',
        gamma: 'B',
        leftContext: [],
        targetIdx: cbIdx,
        rightContext: [cbIdx + 1],
        note: 'Konteks kanan Y memungkinkan X → B untuk menuntaskan pergeseran B ke kiri (langkah 3 dari CB → BC).',
        nextTokens,
      });
    }

    // 4/4: BY -> BC  (alpha = B, A = Y, beta = eps, gamma = C)
    {
      const nextTokens = [...tokens];
      nextTokens[cbIdx + 1] = 'C';
      recordRewrite({
        phase: 'Penataan Kontekstual',
        phaseTag: `${swapLabel} (4/4)`,
        lhs: 'BY',
        rhs: 'BC',
        alpha: 'B',
        targetSymbol: 'Y',
        beta: '',
        gamma: 'C',
        leftContext: [cbIdx],
        targetIdx: cbIdx + 1,
        rightContext: [],
        note: 'Konteks kiri B mengembalikan Y → C sehingga pertukaran bersebelahan CB → BC selesai (langkah 4 dari 4).',
        nextTokens,
      });
    }
  }

  // Phase 3: Left-context terminalization cascade (aB -> ab, bB -> bb, bC -> bc, cC -> cc)
  for (let i = n; i < 2 * n; i += 1) {
    const leftSym = i === n ? 'a' : 'b';
    const nextTokens = [...tokens];
    nextTokens[i] = 'b';
    recordRewrite({
      phase: 'Terminalisasi',
      phaseTag: `Ubah b${toSubscript(i - n + 1)}`,
      lhs: `${leftSym}B`,
      rhs: `${leftSym}b`,
      alpha: leftSym,
      targetSymbol: 'B',
      beta: '',
      gamma: 'b',
      leftContext: [i - 1],
      targetIdx: i,
      rightContext: [],
      note:
        i === n
          ? 'Konteks kiri terminal a memastikan seluruh huruf a berada sebelum B ini, sehingga B → b diperbolehkan.'
          : 'Konteks kiri terminal b meneruskan proses terminalisasi di sepanjang blok B (B → b).',
      nextTokens,
    });
  }

  for (let i = 2 * n; i < 3 * n; i += 1) {
    const leftSym = i === 2 * n ? 'b' : 'c';
    const nextTokens = [...tokens];
    nextTokens[i] = 'c';
    recordRewrite({
      phase: 'Terminalisasi',
      phaseTag: `Ubah c${toSubscript(i - 2 * n + 1)}`,
      lhs: `${leftSym}C`,
      rhs: `${leftSym}c`,
      alpha: leftSym,
      targetSymbol: 'C',
      beta: '',
      gamma: 'c',
      leftContext: [i - 1],
      targetIdx: i,
      rightContext: [],
      note:
        i === 2 * n
          ? 'Konteks kiri terminal b menjembatani ke blok C hanya setelah seluruh B selesai ditata, lalu menulis ulang C → c.'
          : 'Konteks kiri terminal c meneruskan terminalisasi pada non-terminal C yang tersisa (C → c).',
      nextTokens,
    });
  }

  // Final completed terminal state
  const lastStep = steps[steps.length - 1];
  steps.push({
    step: steps.length,
    tokens: [...tokens],
    length: tokens.length,
    nextLength: tokens.length,
    prevRule,
    isFinal: true,
    phase: 'Tercapai',
    phaseTag: 'Selesai',
    rule: lastStep.rule,
    lhs: lastStep.lhs,
    rhs: lastStep.rhs,
    alpha: lastStep.alpha,
    targetSymbol: lastStep.targetSymbol,
    beta: lastStep.beta,
    gamma: lastStep.gamma,
    leftContext: [],
    targetIdx: -1,
    rightContext: [],
    note: `Seluruh non-terminal telah diubah menjadi string terminal "${tokens.join('')}" ∈ L = { aⁿbⁿcⁿ | n ≥ 1 } tanpa satu pun penyusutan dalam ${steps.length} langkah penulisan ulang.`,
  });

  return steps;
}

export default function Simulator3() {
  const [nValue, setNValue] = useState(2);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = useMemo(() => generateDerivation(nValue), [nValue]);
  const totalRewrites = steps.length - 1;
  const current = steps[stepIdx] ?? steps[0];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === totalRewrites;
  const targetString = 'a'.repeat(nValue) + 'b'.repeat(nValue) + 'c'.repeat(nValue);
  const maxLength = 3 * nValue;

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (stepIdx >= totalRewrites) {
      setIsPlaying(false);
      return undefined;
    }
    const delay = nValue === 3 ? 950 : 1150;
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, totalRewrites));
    }, delay);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, totalRewrites, nValue]);

  const handleSelectN = (nextN) => {
    setIsPlaying(false);
    setNValue(nextN);
    setStepIdx(0);
  };

  const handleStep = (nextIdx) => {
    setIsPlaying(false);
    setStepIdx(Math.max(0, Math.min(totalRewrites, nextIdx)));
  };

  const handleAutoPlay = () => {
    if (isLast) {
      setStepIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIdx(0);
  };

  const lengthDelta = current.nextLength - current.length;

  return (
    <figure
      className="mt-8 rounded-md border border-border bg-surface overflow-hidden"
      aria-label="Stepper Derivasi CSG untuk a^n b^n c^n"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-blush border-b border-border">
        <span className="font-mono text-[11px] uppercase tracking-wider text-accent font-medium">
          Figur Interaktif 03 — Stepper Derivasi CSG
        </span>
        <span className="font-mono text-[11px] text-muted">
          L = {'{'} aⁿbⁿcⁿ | n ≥ 1 {'}'} · αAβ → αγβ
        </span>
      </div>

      {/* Selector & Playback Controls */}
      <div className="px-4 py-3 bg-bg border-b border-border space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* n Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Pilih n:
            </span>
            <div
              role="group"
              aria-label="Pilih parameter derivasi n"
              className="inline-flex rounded-md border border-border bg-surface overflow-hidden"
            >
              {N_OPTIONS.map((opt) => {
                const active = opt.n === nValue;
                return (
                  <button
                    key={opt.n}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectN(opt.n)}
                    className={`px-2.5 py-1.5 font-mono text-xs border-r border-border last:border-r-0 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-accent ${
                      active
                        ? 'bg-blush text-accent font-semibold'
                        : 'bg-surface text-muted hover:text-ink hover:bg-bg/70'
                    }`}
                  >
                    {opt.label}
                    <span className="hidden sm:inline text-[10px] opacity-75 ml-1">
                      ({opt.target})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls: Sebelumnya / Putar Otomatis / Langkah Berikutnya / Reset */}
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
              onClick={handleAutoPlay}
              className="px-3 py-1.5 rounded-md border border-accent bg-accent font-mono text-xs text-white transition-opacity hover:opacity-90"
            >
              {isPlaying ? 'Jeda' : 'Putar Otomatis'}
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
              onClick={handleReset}
              disabled={isFirst && !isPlaying}
              className="px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-muted transition-colors hover:text-ink hover:bg-blush/60 disabled:opacity-40 disabled:pointer-events-none"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Status & Legend Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/70">
          <div className="flex items-center gap-2 font-mono text-[11px]" aria-live="polite">
            <span className="text-accent font-semibold">
              Langkah {stepIdx} / {totalRewrites}
            </span>
            <span className="text-border" aria-hidden="true">
              ·
            </span>
            <span
              className={`px-2 py-0.5 rounded border text-[10px] font-medium ${
                current.isFinal
                  ? 'bg-[#F2F8F5] border-[#C5DFD2] text-[#285E45]'
                  : 'bg-surface border-border text-ink'
              }`}
            >
              {current.phase}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-sm border border-[#D89AAE] bg-blush inline-block"
              />
              Konteks (α, β)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-sm border border-accent bg-accent inline-block"
              />
              Non-terminal Target (A)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-sm border border-border bg-surface inline-block"
              />
              Tidak Berubah
            </span>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Sentential Form Token Stage */}
        <div className="rounded-md border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
              Bentuk Sentensial Saat Ini — w{toSubscript(stepIdx)}
            </span>
            <span className="font-mono text-[11px] text-muted">
              Target: <strong className="text-ink font-semibold">{targetString}</strong> (3n ={' '}
              {maxLength})
            </span>
          </div>

          {/* Individual Monospace Token Boxes */}
          <div
            className="flex flex-wrap items-start justify-center gap-2 py-3 px-2 rounded-md border border-border/80 bg-bg/40 min-h-[6rem]"
            role="region"
            aria-label={`Bentuk sentensial ${current.tokens.join('')}`}
          >
            {current.tokens.map((sym, idx) => {
              const isTarget = !current.isFinal && idx === current.targetIdx;
              const isLeftCtx = !current.isFinal && current.leftContext.includes(idx);
              const isRightCtx = !current.isFinal && current.rightContext.includes(idx);
              const isContext = isLeftCtx || isRightCtx;
              const isNonTerminal = sym === sym.toUpperCase();

              let boxClasses = 'bg-surface border-border text-ink';
              let roleLabel = '';
              let roleClass = 'text-muted/60';

              if (current.isFinal) {
                boxClasses = 'bg-[#F2F8F5] border-[#C5DFD2] text-[#285E45] font-semibold';
                roleLabel = 'Σ';
                roleClass = 'text-[#285E45]/75';
              } else if (isTarget) {
                boxClasses =
                  'bg-[#BE4B6E] border-[#BE4B6E] text-white font-semibold ring-2 ring-accent/20 shadow-sm';
                roleLabel = 'A';
                roleClass = 'text-accent font-semibold';
              } else if (isContext) {
                boxClasses = 'bg-[#FDF2F5] border-[#D89AAE] text-accent font-semibold';
                roleLabel = isLeftCtx ? 'α' : 'β';
                roleClass = 'text-accent font-semibold';
              } else if (isNonTerminal) {
                boxClasses = 'bg-surface border-border text-muted';
              }

              return (
                <div key={`${stepIdx}-${idx}`} className="flex flex-col items-center gap-1">
                  <span className="font-mono text-[9px] text-muted/70 leading-none">{idx}</span>
                  <div
                    className={`w-10 h-11 sm:w-11 sm:h-12 rounded-md border flex items-center justify-center font-mono text-lg sm:text-xl transition-colors ${boxClasses}`}
                  >
                    {sym}
                  </div>
                  <span className={`font-mono text-[10px] h-3.5 leading-none ${roleClass}`}>
                    {roleLabel}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Inline Contextual Rewrite Preview */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            {current.isFinal ? (
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#285E45]">
                <span className="px-2 py-0.5 rounded bg-[#F2F8F5] border border-[#C5DFD2] font-semibold">
                  ✓ Bentuk Terminal Accepted
                </span>
                <span>
                  w{toSubscript(totalRewrites)} = {targetString} ∈ L(G)
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                <span className="text-[10px] uppercase tracking-wider text-muted mr-1">
                  Pencocokan Konteks:
                </span>
                {current.alpha && (
                  <span className="px-1.5 py-0.5 rounded border border-[#D89AAE] bg-[#FDF2F5] text-accent font-medium">
                    {current.alpha}
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded border border-[#BE4B6E] bg-[#BE4B6E] text-white font-semibold">
                  {current.targetSymbol}
                </span>
                {current.beta && (
                  <span className="px-1.5 py-0.5 rounded border border-[#D89AAE] bg-[#FDF2F5] text-accent font-medium">
                    {current.beta}
                  </span>
                )}
                <span className="px-1 text-muted">→</span>
                {current.alpha && (
                  <span className="px-1.5 py-0.5 rounded border border-[#D89AAE] bg-[#FDF2F5] text-accent font-medium">
                    {current.alpha}
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded border border-accent bg-blush text-accent font-semibold">
                  {current.gamma}
                </span>
                {current.beta && (
                  <span className="px-1.5 py-0.5 rounded border border-[#D89AAE] bg-[#FDF2F5] text-accent font-medium">
                    {current.beta}
                  </span>
                )}
              </div>
            )}

            <span className="font-mono text-[11px] text-muted">
              {stepIdx === 0 ? 'Bentuk awal S' : `Dicapai lewat ${current.prevRule}`}
            </span>
          </div>
        </div>

        {/* Two-Column Spec Cards: Production Rule & Live Monotonic Length Proof */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Card 1: Applied Production Rule */}
          <div className="rounded-md border border-border bg-surface p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                  {current.isFinal ? 'Aturan Terakhir Diterapkan' : 'Aturan Produksi Diterapkan'}
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-border bg-bg text-muted">
                  {current.phaseTag}
                </span>
              </div>

              <div className="rounded-md border border-border bg-bg px-3.5 py-2.5 flex items-baseline justify-between gap-2">
                <span className="font-mono text-base font-semibold text-ink">{current.rule}</span>
                <span className="font-mono text-[11px] text-muted">
                  {current.isFinal
                    ? `w${toSubscript(totalRewrites - 1)} ⇒ w${toSubscript(totalRewrites)}`
                    : `w${toSubscript(stepIdx)} ⇒ w${toSubscript(stepIdx + 1)}`}
                </span>
              </div>

              {/* α, A, β, γ Breakdown */}
              <div className="mt-3 grid grid-cols-4 gap-1.5 font-mono text-[11px] text-center">
                <div
                  className={`rounded border px-1.5 py-1.5 ${
                    current.alpha
                      ? 'bg-[#FDF2F5] border-[#D89AAE] text-accent'
                      : 'bg-bg/60 border-border text-muted'
                  }`}
                >
                  <div className="text-[9px] uppercase opacity-80">α (kiri)</div>
                  <div className="font-semibold mt-0.5">{current.alpha || 'ε'}</div>
                </div>
                <div className="rounded border border-[#BE4B6E] bg-[#BE4B6E] text-white px-1.5 py-1.5">
                  <div className="text-[9px] uppercase opacity-90">A (target)</div>
                  <div className="font-semibold mt-0.5">{current.targetSymbol}</div>
                </div>
                <div
                  className={`rounded border px-1.5 py-1.5 ${
                    current.beta
                      ? 'bg-[#FDF2F5] border-[#D89AAE] text-accent'
                      : 'bg-bg/60 border-border text-muted'
                  }`}
                >
                  <div className="text-[9px] uppercase opacity-80">β (kanan)</div>
                  <div className="font-semibold mt-0.5">{current.beta || 'ε'}</div>
                </div>
                <div className="rounded border border-accent/60 bg-blush text-accent px-1.5 py-1.5">
                  <div className="text-[9px] uppercase opacity-80">γ (tulis)</div>
                  <div className="font-semibold mt-0.5">{current.gamma}</div>
                </div>
              </div>
            </div>

            <p className="text-xs text-muted leading-relaxed pt-2 border-t border-border/70">
              {current.note}
            </p>
          </div>

          {/* Card 2: Live String Length Counter & |LHS| <= |RHS| Proof */}
          <div className="rounded-md border border-border bg-surface p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                  Penghitung Panjang String Langsung
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[#C5DFD2] bg-[#F2F8F5] text-[#285E45] font-medium">
                  Tidak Menyusut ✓
                </span>
              </div>

              {/* Current |w_i| display */}
              <div className="rounded-md border border-border bg-bg px-3.5 py-2.5 flex items-baseline justify-between gap-2">
                <div className="font-mono">
                  <span className="text-xs text-muted mr-1.5">|w{toSubscript(stepIdx)}| =</span>
                  <span className="text-lg font-semibold text-ink">{current.length}</span>
                  <span className="text-xs text-muted ml-1">/ {maxLength}</span>
                </div>
                <span className="font-mono text-[11px] text-accent font-medium">
                  {current.isFinal
                    ? 'Δ = +0 (berhenti)'
                    : `${current.length} → ${current.nextLength} (+${lengthDelta})`}
                </span>
              </div>

              {/* Explicit |LHS| <= |RHS| inequality */}
              <div className="mt-3 rounded-md border border-[#C5DFD2] bg-[#F2F8F5] px-3 py-2 font-mono text-[11px] text-[#285E45] flex flex-wrap items-center justify-between gap-1.5">
                <span>
                  |LHS| = |{current.lhs}| = <strong>{current.lhs.length}</strong> ≤{' '}
                  <strong>{current.rhs.length}</strong> = |{current.rhs}| = |RHS|
                </span>
                <span className="text-[10px] opacity-85">|γ| = {current.gamma.length} ≥ 1</span>
              </div>
            </div>

            {/* Interactive Monotonic Length Sparkline */}
            <div className="pt-2 border-t border-border/70">
              <div className="flex items-center justify-between font-mono text-[10px] text-muted mb-1.5">
                <span>|w₀| ≤ |w₁| ≤ … ≤ |w{toSubscript(totalRewrites)}|</span>
                <span>Penyusutan: 0</span>
              </div>
              <div
                className="flex items-end gap-1 h-10 px-1.5 pt-1.5 pb-1 rounded border border-border bg-bg/60"
                role="group"
                aria-label="Grafik panjang string monotonik per langkah"
              >
                {steps.map((s) => {
                  const pct = Math.max(18, Math.round((s.length / maxLength) * 100));
                  const isActive = s.step === stepIdx;
                  const isPast = s.step < stepIdx;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => handleStep(s.step)}
                      title={`Langkah ${s.step}: ${s.tokens.join('')} (|w| = ${s.length})`}
                      className="flex-1 h-full flex items-end group focus:outline-none"
                    >
                      <span
                        style={{ height: `${pct}%` }}
                        className={`w-full rounded-t-[2px] transition-colors ${
                          isActive
                            ? 'bg-[#BE4B6E]'
                            : isPast
                              ? 'bg-[#DFA6B8] group-hover:bg-accent/80'
                              : 'bg-border group-hover:bg-[#DFA6B8]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clickable Derivation Step Trail */}
      <div className="px-4 py-3 bg-bg border-t border-border">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Jejak Derivasi — Klik bentuk sentensial mana saja untuk melompat
          </span>
          <span className="font-mono text-[10px] text-muted">
            {totalRewrites} penulisan ulang kontekstual · maks. |w| = {maxLength}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {steps.map((s) => {
            const active = s.step === stepIdx;
            const past = s.step < stepIdx;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => handleStep(s.step)}
                className={`px-2 py-1 rounded border font-mono text-[11px] transition-colors ${
                  active
                    ? 'bg-blush border-accent text-accent font-semibold'
                    : past
                      ? 'bg-surface border-border text-ink hover:border-accent/50'
                      : 'bg-surface/55 border-border/70 text-muted hover:text-ink hover:bg-surface'
                }`}
              >
                <span className="opacity-65 mr-1">{s.step}.</span>
                {s.tokens.join('')}
                <span className="ml-1 text-[9px] opacity-65">({s.length})</span>
              </button>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
