import { useCallback, useEffect, useRef, useState } from 'react';

const PRESETS = [
  { value: 'abc', label: 'abc', expected: 'accept' },
  { value: 'aabbcc', label: 'aabbcc', expected: 'accept' },
  { value: 'aabbc', label: 'aabbc', expected: 'reject' },
  { value: 'abcc', label: 'abcc', expected: 'reject' },
];

const MAX_INPUT_LENGTH = 15;
const CELL_WIDTH_PX = 48;

const STATE_META = {
  q0: {
    badge: 'q₀',
    short: 'Cari a',
    desc: 'Lewati X ke kanan; tandai a berikutnya → X atau mulai verifikasi saat bertemu Y.',
  },
  q1: {
    badge: 'q₁',
    short: 'Cari b',
    desc: 'Lewati a dan Y ke kanan; tandai simbol b pertama yang belum ditandai → Y.',
  },
  q2: {
    badge: 'q₂',
    short: 'Cari c',
    desc: 'Lewati b dan Z ke kanan; tandai simbol c pertama yang belum ditandai → Z.',
  },
  q3: {
    badge: 'q₃',
    short: 'Mundur ¢',
    desc: 'Sapukan Read/Write head ke kiri hingga endmarker ¢, lalu berbalik ke kanan.',
  },
  q4: {
    badge: 'q₄',
    short: 'Cek Y',
    desc: 'Pastikan sisa penanda Y tepat mendahului blok Z tanpa simbol tak terduga.',
  },
  q5: {
    badge: 'q₅',
    short: 'Cek Z',
    desc: 'Pastikan hanya penanda Z yang tersisa sebelum mencapai endmarker kanan $.',
  },
  q_accept: {
    badge: 'q_accept',
    short: 'Accepted',
    desc: 'Berhenti pada state penerima — string termasuk dalam L = { aⁿbⁿcⁿ | n ≥ 1 }.',
  },
  q_reject: {
    badge: 'q_reject',
    short: 'Rejected',
    desc: 'Berhenti pada state penolak — string bukan anggota L = { aⁿbⁿcⁿ | n ≥ 1 }.',
  },
};

const STATE_ROSTER = ['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q_accept', 'q_reject'];

const MARKED_SYMBOLS = new Set(['X', 'Y', 'Z']);

function createInitialMachine(inputStr) {
  const tape = ['¢', ...inputStr.split(''), '$'];
  return {
    input: inputStr,
    tape,
    head: 1,
    state: 'q0',
    step: 0,
    lastMove: null,
    lastTransition: null,
    lastWrite: null,
    log: [],
  };
}

function transitionLBA(state, read) {
  if (state === 'q0') {
    if (read === 'X') {
      return { nextState: 'q0', write: 'X', dir: 'R', note: 'Lewati X yang sudah cocok' };
    }
    if (read === 'a') {
      return { nextState: 'q1', write: 'X', dir: 'R', note: 'Tandai a → X; cari pasangan b' };
    }
    if (read === 'Y') {
      return { nextState: 'q4', write: 'Y', dir: 'R', note: 'Semua a telah ditandai; verifikasi blok Y/Z' };
    }
    if (read === '$') {
      return {
        nextState: 'q_reject',
        write: '$',
        dir: 'H',
        note: 'Mencapai $ tanpa satu pun huruf a (syarat n ≥ 1)',
      };
    }
    return {
      nextState: 'q_reject',
      write: read,
      dir: 'H',
      note: `Menemukan '${read}' sebelum blok a/Y yang valid`,
    };
  }

  if (state === 'q1') {
    if (read === 'a' || read === 'Y') {
      return { nextState: 'q1', write: read, dir: 'R', note: `Lewati '${read}' sambil mencari b` };
    }
    if (read === 'b') {
      return { nextState: 'q2', write: 'Y', dir: 'R', note: 'Tandai b → Y; cari pasangan c' };
    }
    if (read === '$') {
      return {
        nextState: 'q_reject',
        write: '$',
        dir: 'H',
        note: 'Menyentuh $ sebelum menemukan pasangan b (#b < #a)',
      };
    }
    return {
      nextState: 'q_reject',
      write: read,
      dir: 'H',
      note: `Mengharapkan b belum ditandai, tetapi terbaca '${read}'`,
    };
  }

  if (state === 'q2') {
    if (read === 'b' || read === 'Z') {
      return { nextState: 'q2', write: read, dir: 'R', note: `Lewati '${read}' sambil mencari c` };
    }
    if (read === 'c') {
      return { nextState: 'q3', write: 'Z', dir: 'L', note: 'Tandai c → Z; mundurkan head ke ¢' };
    }
    if (read === '$') {
      return {
        nextState: 'q_reject',
        write: '$',
        dir: 'H',
        note: 'Menyentuh $ sebelum menemukan pasangan c (#c < #a)',
      };
    }
    return {
      nextState: 'q_reject',
      write: read,
      dir: 'H',
      note: `Mengharapkan c belum ditandai, tetapi terbaca '${read}'`,
    };
  }

  if (state === 'q3') {
    if (read === '¢') {
      return {
        nextState: 'q0',
        write: '¢',
        dir: 'R',
        note: 'Menyentuh endmarker kiri ¢; berbalik ke kanan untuk putaran baru',
      };
    }
    return { nextState: 'q3', write: read, dir: 'L', note: `Mundur ke kiri melewati '${read}'` };
  }

  if (state === 'q4') {
    if (read === 'Y') {
      return { nextState: 'q4', write: 'Y', dir: 'R', note: 'Verifikasi penanda Y' };
    }
    if (read === 'Z') {
      return { nextState: 'q5', write: 'Z', dir: 'R', note: 'Masuk blok Z; verifikasi hingga $' };
    }
    return {
      nextState: 'q_reject',
      write: read,
      dir: 'H',
      note:
        read === 'b'
          ? 'Masih ada huruf b tersisa di pita (#b > #a)'
          : `Verifikasi gagal pada '${read}' di dalam blok Y`,
    };
  }

  if (state === 'q5') {
    if (read === 'Z') {
      return { nextState: 'q5', write: 'Z', dir: 'R', note: 'Verifikasi penanda Z' };
    }
    if (read === '$') {
      return {
        nextState: 'q_accept',
        write: '$',
        dir: 'H',
        note: 'Mencapai endmarker kanan $ dengan bersih — string Accepted',
      };
    }
    return {
      nextState: 'q_reject',
      write: read,
      dir: 'H',
      note:
        read === 'c'
          ? 'Masih ada huruf c tersisa di pita (#c > #a)'
          : `Verifikasi gagal pada '${read}' setelah blok Z`,
    };
  }

  return null;
}

function stepMachine(prev) {
  if (prev.state === 'q_accept' || prev.state === 'q_reject') {
    return prev;
  }

  const read = prev.tape[prev.head];
  const rule = transitionLBA(prev.state, read);
  if (!rule) return prev;

  const isBoundary = prev.head === 0 || prev.head === prev.tape.length - 1;
  const safeWrite = isBoundary ? read : rule.write;

  const nextTape = [...prev.tape];
  nextTape[prev.head] = safeWrite;

  let nextHead = prev.head;
  if (rule.dir === 'L') {
    nextHead = Math.max(0, prev.head - 1);
  } else if (rule.dir === 'R') {
    nextHead = Math.min(prev.tape.length - 1, prev.head + 1);
  }

  const nextStep = prev.step + 1;
  const didOverwrite = safeWrite !== read;
  const entry = {
    step: nextStep,
    fromState: prev.state,
    toState: rule.nextState,
    read,
    write: safeWrite,
    dir: rule.dir,
    headBefore: prev.head,
    headAfter: nextHead,
    didOverwrite,
    note: rule.note,
  };

  return {
    ...prev,
    tape: nextTape,
    head: nextHead,
    state: rule.nextState,
    step: nextStep,
    lastMove: rule.dir,
    lastTransition: entry,
    lastWrite: didOverwrite ? { index: prev.head, from: read, to: safeWrite, step: nextStep } : null,
    log: [...prev.log, entry],
  };
}

function getStateBadgeClasses(state) {
  if (state === 'q_accept') {
    return 'bg-[#285E45] border-[#285E45] text-white';
  }
  if (state === 'q_reject') {
    return 'bg-accent border-accent text-white';
  }
  return 'bg-blush border-accent text-accent';
}

function getDirBadge(dir) {
  if (dir === 'L') return '← L';
  if (dir === 'R') return 'R →';
  if (dir === 'H') return '■ H';
  return '•';
}

export default function Simulator4() {
  const [activeInput, setActiveInput] = useState('aabbcc');
  const [draftInput, setDraftInput] = useState('aabbcc');
  const [inputError, setInputError] = useState('');
  const [machine, setMachine] = useState(() => createInitialMachine('aabbcc'));
  const [isPlaying, setIsPlaying] = useState(false);
  const [fastMode, setFastMode] = useState(false);

  const tapeScrollRef = useRef(null);
  const logContainerRef = useRef(null);

  const isAccepted = machine.state === 'q_accept';
  const isRejected = machine.state === 'q_reject';
  const isHalted = isAccepted || isRejected;
  const stateInfo = STATE_META[machine.state] ?? STATE_META.q0;

  const markedCounts = machine.tape.reduce(
    (acc, sym) => {
      if (sym === 'X') acc.x += 1;
      else if (sym === 'Y') acc.y += 1;
      else if (sym === 'Z') acc.z += 1;
      return acc;
    },
    { x: 0, y: 0, z: 0 }
  );

  const loadString = useCallback((raw) => {
    setIsPlaying(false);
    setInputError('');
    setActiveInput(raw);
    setDraftInput(raw);
    setMachine(createInitialMachine(raw));
  }, []);

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const cleaned = draftInput.trim().toLowerCase();
    if (cleaned.length > MAX_INPUT_LENGTH) {
      setInputError(`Gunakan string kustom maksimal ${MAX_INPUT_LENGTH} simbol.`);
      return;
    }
    if (/[^abc]/.test(cleaned)) {
      setInputError('Gunakan hanya simbol dari alfabet Σ = { a, b, c }.');
      return;
    }
    loadString(cleaned);
  };

  const handleStep = () => {
    setIsPlaying(false);
    setMachine((prev) => stepMachine(prev));
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (isHalted) {
      setMachine(createInitialMachine(activeInput));
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setMachine(createInitialMachine(activeInput));
  };

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (isHalted) {
      setIsPlaying(false);
      return undefined;
    }
    const delay = fastMode ? 220 : 520;
    const timer = setTimeout(() => {
      setMachine((prev) => stepMachine(prev));
    }, delay);
    return () => clearTimeout(timer);
  }, [isPlaying, isHalted, fastMode, machine.step]);

  // Keep active head visible if tape overflows horizontally on narrow screens
  useEffect(() => {
    const container = tapeScrollRef.current;
    if (!container) return;
    const headCenter = machine.head * CELL_WIDTH_PX + CELL_WIDTH_PX / 2 + 16;
    const targetLeft = headCenter - container.clientWidth / 2;
    if (container.scrollWidth > container.clientWidth) {
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [machine.head, machine.tape.length]);

  // Auto-scroll compact transition log to latest step
  useEffect(() => {
    const el = logContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [machine.log.length]);

  const tapeWidthPx = machine.tape.length * CELL_WIDTH_PX;

  return (
    <figure
      className="mt-8 rounded-md border border-border bg-surface overflow-hidden"
      aria-label="Simulator Pita Linear Bounded Automaton"
    >
      {/* Editorial Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-blush border-b border-border">
        <span className="font-mono text-[11px] uppercase tracking-wider text-accent font-medium">
          Figur Interaktif 04 — Simulator Pita Linear Bounded Automaton
        </span>
        <span className="font-mono text-[11px] text-muted">
          L = {'{'} aⁿbⁿcⁿ | n ≥ 1 {'}'} · ¢ w $
        </span>
      </div>

      {/* Input Presets, Custom Input & Playback Controls */}
      <div className="px-4 py-3 bg-bg border-b border-border space-y-3">
        {/* Row 1: Presets + Custom String Input */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Preset:
            </span>
            <div
              role="group"
              aria-label="String uji preset LBA"
              className="inline-flex rounded-md border border-border bg-surface overflow-hidden"
            >
              {PRESETS.map((preset) => {
                const isSelected = activeInput === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => loadString(preset.value)}
                    className={`px-2.5 py-1.5 font-mono text-xs border-r border-border last:border-r-0 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-accent ${
                      isSelected
                        ? 'bg-blush text-accent font-semibold'
                        : 'bg-surface text-muted hover:text-ink hover:bg-bg/70'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
            <label htmlFor="lba-custom-input" className="sr-only">
              Input string kustom dari alfabet a, b, c
            </label>
            <input
              id="lba-custom-input"
              type="text"
              value={draftInput}
              onChange={(e) => {
                setDraftInput(e.target.value);
                if (inputError) setInputError('');
              }}
              maxLength={MAX_INPUT_LENGTH}
              placeholder="cth. aaabbbccc"
              spellCheck={false}
              autoComplete="off"
              className="w-36 sm:w-44 px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-ink placeholder:text-muted/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30"
            />
            <button
              type="submit"
              className="px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-ink transition-colors hover:bg-blush hover:border-accent/50"
            >
              Muat
            </button>
          </form>
        </div>

        {inputError && (
          <p role="alert" className="font-mono text-[11px] text-accent">
            {inputError}
          </p>
        )}

        {/* Row 2: Live State Badge + Langkah Berikutnya / Putar Otomatis / Jeda / Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-border/70">
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              State:
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-xs font-semibold transition-colors ${getStateBadgeClasses(
                machine.state
              )}`}
            >
              <span>{stateInfo.badge}</span>
              <span className="opacity-70 font-normal">·</span>
              <span className="text-[11px] font-medium">{stateInfo.short}</span>
            </span>
            <span className="font-mono text-[11px] text-muted">
              Langkah <strong className="text-ink font-semibold">{machine.step}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleStep}
              disabled={isHalted}
              className="px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-ink transition-colors hover:bg-blush hover:border-accent/50 disabled:opacity-40 disabled:pointer-events-none"
            >
              Langkah Berikutnya →
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="px-3 py-1.5 rounded-md border border-accent bg-accent font-mono text-xs text-white transition-opacity hover:opacity-90 min-w-[4.75rem]"
            >
              {isPlaying ? 'Jeda' : 'Putar Otomatis'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={machine.step === 0 && !isPlaying}
              className="px-2.5 py-1.5 rounded-md border border-border bg-surface font-mono text-xs text-muted transition-colors hover:text-ink hover:bg-blush/60 disabled:opacity-40 disabled:pointer-events-none"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setFastMode((prev) => !prev)}
              aria-pressed={fastMode}
              title="Ubah kecepatan pemutaran"
              className={`px-2 py-1.5 rounded-md border font-mono text-[11px] transition-colors ${
                fastMode
                  ? 'border-accent/60 bg-blush text-accent font-medium'
                  : 'border-border bg-surface text-muted hover:text-ink'
              }`}
            >
              {fastMode ? '2×' : '1×'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Tape & Read/Write Head Stage */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="rounded-md border border-border bg-bg/45 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
              Pita (Tape) Terbatas — {activeInput.length} Sel Input + 2 Endmarker Tetap
            </span>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted">
              <span>
                w = <strong className="text-ink">&quot;{activeInput || 'ε'}&quot;</strong>
              </span>
              <span className="text-border" aria-hidden="true">
                ·
              </span>
              <span>
                Ditandai: <strong className="text-[#285E45]">X:{markedCounts.x}</strong>{' '}
                <strong className="text-[#285E45]">Y:{markedCounts.y}</strong>{' '}
                <strong className="text-[#285E45]">Z:{markedCounts.z}</strong>
              </span>
            </div>
          </div>

          {/* Horizontally Scrollable Bounded Tape with Animated Head Carriage */}
          <div ref={tapeScrollRef} className="overflow-x-auto pb-2 pt-1 px-2">
            <div className="relative mx-auto" style={{ width: `${tapeWidthPx}px` }}>
              {/* Animated Read/Write Head Track */}
              <div className="relative h-12 mb-1">
                <div
                  className="absolute top-0 left-0 flex flex-col items-center will-change-transform transition-transform duration-300 ease-out"
                  style={{
                    width: `${CELL_WIDTH_PX}px`,
                    transform: `translateX(${machine.head * CELL_WIDTH_PX}px)`,
                  }}
                >
                  <div
                    className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold whitespace-nowrap shadow-sm transition-colors ${getStateBadgeClasses(
                      machine.state
                    )}`}
                  >
                    {isAccepted ? 'ACC' : isRejected ? 'REJ' : stateInfo.badge}
                    {machine.lastMove && (
                      <span className="ml-1 opacity-85 font-normal">
                        {machine.lastMove === 'L' ? '←' : machine.lastMove === 'R' ? '→' : '■'}
                      </span>
                    )}
                  </div>
                  <div
                    className={`w-[1.5px] h-2.5 ${
                      isAccepted ? 'bg-[#285E45]' : 'bg-accent'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent ${
                      isAccepted ? 'border-t-[#285E45]' : 'border-t-accent'
                    }`}
                  />
                </div>
              </div>

              {/* Tape Cells Strip */}
              <div
                role="region"
                aria-label={`Isi pita LBA ${machine.tape.join(' ')} dengan Read/Write head di sel ${machine.head}`}
                className="inline-flex rounded-md border border-border overflow-hidden bg-surface shadow-[0_1px_2px_rgba(30,26,27,0.03)]"
                style={{ width: `${tapeWidthPx}px` }}
              >
                {machine.tape.map((sym, idx) => {
                  const isLeftEnd = idx === 0;
                  const isRightEnd = idx === machine.tape.length - 1;
                  const isEndmarker = isLeftEnd || isRightEnd;
                  const isHead = idx === machine.head;
                  const isMarked = MARKED_SYMBOLS.has(sym);
                  const wasJustWritten =
                    machine.lastWrite &&
                    machine.lastWrite.index === idx &&
                    machine.lastWrite.step === machine.step;

                  let cellStyle = 'bg-surface text-ink';
                  if (isEndmarker) {
                    cellStyle = 'bg-blush text-accent font-semibold';
                  } else if (isAccepted) {
                    cellStyle = 'bg-[#F2F8F5] text-[#285E45] font-semibold';
                  } else if (isHead && isRejected) {
                    cellStyle = 'bg-blush text-accent font-semibold ring-2 ring-inset ring-accent';
                  } else if (wasJustWritten) {
                    cellStyle = 'bg-[#F2F8F5] text-[#285E45] font-semibold';
                  } else if (isMarked) {
                    cellStyle = 'bg-[#F2F8F5]/80 text-[#285E45] font-semibold';
                  }

                  const headRing =
                    isHead && !isRejected
                      ? isAccepted
                        ? 'ring-2 ring-inset ring-[#285E45]'
                        : 'ring-2 ring-inset ring-accent'
                      : '';

                  const boundaryEdge =
                    isLeftEnd || idx === machine.tape.length - 2
                      ? 'border-r-2 border-r-[#D89AAE]'
                      : isRightEnd
                        ? ''
                        : 'border-r border-border';

                  return (
                    <div
                      key={idx}
                      style={{ width: `${CELL_WIDTH_PX}px` }}
                      className={`relative h-12 shrink-0 flex items-center justify-center font-mono text-base transition-colors duration-200 last:border-r-0 ${boundaryEdge} ${cellStyle} ${headRing}`}
                    >
                      <span
                        key={`${idx}-${sym}`}
                        className={wasJustWritten ? 'animate-lba-write inline-block' : 'inline-block'}
                      >
                        {sym}
                      </span>
                      {wasJustWritten && (
                        <span className="absolute top-0.5 right-1 font-mono text-[8px] leading-none text-[#285E45]/90">
                          {machine.lastWrite.from}→{machine.lastWrite.to}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Cell Index & Role Footer Row */}
              <div className="flex mt-1.5" style={{ width: `${tapeWidthPx}px` }}>
                {machine.tape.map((_, idx) => {
                  const isLeftEnd = idx === 0;
                  const isRightEnd = idx === machine.tape.length - 1;
                  const isHead = idx === machine.head;
                  return (
                    <div
                      key={idx}
                      style={{ width: `${CELL_WIDTH_PX}px` }}
                      className={`shrink-0 text-center font-mono text-[9px] leading-none ${
                        isHead
                          ? isAccepted
                            ? 'text-[#285E45] font-semibold'
                            : 'text-accent font-semibold'
                          : isLeftEnd || isRightEnd
                            ? 'text-accent/80'
                            : 'text-muted/75'
                      }`}
                    >
                      {isLeftEnd ? 'KIRI' : isRightEnd ? 'KANAN' : idx}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Transition & Invariant Footer inside Tape Panel */}
          <div className="mt-3 pt-2.5 border-t border-border/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            {machine.lastTransition ? (
              <div className="flex flex-wrap items-center gap-2">
                <code className="font-mono text-[11px] px-2 py-0.5 rounded border border-border bg-surface text-ink">
                  δ({STATE_META[machine.lastTransition.fromState].badge},{' '}
                  {machine.lastTransition.read}) = (
                  <span className="text-accent font-semibold">
                    {STATE_META[machine.lastTransition.toState].badge}
                  </span>
                  , {machine.lastTransition.write}, {machine.lastTransition.dir})
                </code>
                {machine.lastTransition.didOverwrite && (
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[#C5DFD2] bg-[#F2F8F5] text-[#285E45] font-semibold">
                    Tulis {machine.lastTransition.read}→{machine.lastTransition.write}
                  </span>
                )}
                <span className="text-muted">{machine.lastTransition.note}</span>
              </div>
            ) : (
              <span className="text-muted">
                Siap di <code className="text-ink">cell[1]</code> pada state{' '}
                <code className="text-accent font-medium">q₀</code>. Tekan{' '}
                <strong className="font-medium text-ink">Langkah Berikutnya</strong> atau{' '}
                <strong className="font-medium text-ink">Putar Otomatis</strong> untuk memulai LBA.
              </span>
            )}

            <span className="font-mono text-[10px] text-muted">
              Read/Write head: cell[{machine.head}] · ¢/$ tetap
            </span>
          </div>
        </div>

        {/* Compact State Roster Bar (q0 ... q_accept / q_reject) */}
        <div className="rounded-md border border-border bg-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              State Kontrol Q
            </span>
            <span className="text-[11px] text-muted">{stateInfo.desc}</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {STATE_ROSTER.map((st) => {
              const info = STATE_META[st];
              const active = machine.state === st;
              let chipClass = 'bg-bg/70 border-border text-muted';
              if (active && st === 'q_accept') {
                chipClass = 'bg-[#285E45] border-[#285E45] text-white font-semibold';
              } else if (active && st === 'q_reject') {
                chipClass = 'bg-accent border-accent text-white font-semibold';
              } else if (active) {
                chipClass = 'bg-blush border-accent text-accent font-semibold';
              } else if (st === 'q_accept') {
                chipClass = 'bg-[#F2F8F5]/60 border-[#C5DFD2] text-[#285E45]/80';
              } else if (st === 'q_reject') {
                chipClass = 'bg-blush/45 border-border text-accent/75';
              }

              return (
                <div
                  key={st}
                  className={`px-1.5 py-1 rounded border font-mono text-center transition-colors ${chipClass}`}
                >
                  <div className="text-[11px] leading-tight">{info.badge}</div>
                  <div className="text-[9px] opacity-80 truncate">{info.short}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact Transition Log */}
      <div className="px-4 py-3 bg-bg border-t border-border">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Log Transisi — δ(q, γ) → (q′, γ′, D)
          </span>
          <div className="flex items-center gap-2 font-mono text-[10px]">
            {isAccepted && (
              <span className="px-2 py-0.5 rounded border border-[#C5DFD2] bg-[#F2F8F5] text-[#285E45] font-semibold">
                ✓ Accepted dalam {machine.step} langkah
              </span>
            )}
            {isRejected && (
              <span className="px-2 py-0.5 rounded border border-[#E2B5C3] bg-blush text-accent font-semibold">
                ✗ Rejected dalam {machine.step} langkah
              </span>
            )}
            {!isHalted && (
              <span className="text-muted">
                {machine.log.length} transisi
              </span>
            )}
          </div>
        </div>

        <div
          ref={logContainerRef}
          className="rounded-md border border-border bg-surface max-h-40 overflow-y-auto divide-y divide-border/70 font-mono text-[11px]"
        >
          {machine.log.length === 0 ? (
            <div className="px-3 py-3 text-muted text-center">
              Belum ada transisi — Pita diinisialisasi sebagai{' '}
              <span className="text-ink font-medium">¢ {activeInput || 'ε'} $</span> pada state{' '}
              <span className="text-accent font-medium">q₀</span>.
            </div>
          ) : (
            machine.log.map((item, index) => {
              const isLatest = index === machine.log.length - 1;
              const isAccRow = item.toState === 'q_accept';
              const isRejRow = item.toState === 'q_reject';
              return (
                <div
                  key={item.step}
                  className={`px-3 py-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 transition-colors ${
                    isAccRow
                      ? 'bg-[#F2F8F5] text-[#285E45]'
                      : isRejRow
                        ? 'bg-blush text-accent'
                        : isLatest
                          ? 'bg-blush/55 text-ink'
                          : 'bg-surface text-muted'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] opacity-65 w-6 shrink-0">#{item.step}</span>
                    <span className="text-ink font-medium whitespace-nowrap">
                      δ({STATE_META[item.fromState].badge}, {item.read}) → (
                      <span
                        className={
                          isAccRow
                            ? 'text-[#285E45] font-semibold'
                            : isRejRow
                              ? 'text-accent font-semibold'
                              : 'text-accent'
                        }
                      >
                        {STATE_META[item.toState].badge}
                      </span>
                      , {item.write}, {item.dir})
                    </span>
                    {item.didOverwrite && (
                      <span className="px-1.5 py-px rounded border border-[#C5DFD2] bg-[#F2F8F5] text-[#285E45] text-[10px] font-semibold shrink-0">
                        {item.read}→{item.write}
                      </span>
                    )}
                    <span className="px-1 py-px rounded border border-border/80 bg-bg text-[9px] text-muted shrink-0">
                      {getDirBadge(item.dir)}
                    </span>
                  </div>
                  <span className="text-[10.5px] font-sans truncate max-w-xs sm:max-w-sm">
                    {item.note}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </figure>
  );
}
