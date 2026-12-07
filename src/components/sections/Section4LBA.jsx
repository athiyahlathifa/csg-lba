import SectionWrapper from '../SectionWrapper.jsx';
import { Simulator4 } from '../simulators/index.js';

const LBA_TUPLE = [
  { symbol: 'Q', desc: 'Himpunan berhingga state kontrol internal.' },
  { symbol: 'Σ', desc: 'Alfabet input berhingga, tidak mencakup endmarker (¢, $ ∉ Σ).' },
  { symbol: 'Γ', desc: 'Alfabet pita (tape) berhingga yang memenuhi Σ ∪ {¢, $} ⊆ Γ.' },
  {
    symbol: 'δ',
    desc: 'Fungsi transisi non-deterministik δ : Q × Γ → P(Q × Γ × {L, R}).',
  },
  { symbol: 'q₀', desc: 'State kontrol awal (q₀ ∈ Q).' },
  {
    symbol: '¢, $',
    desc: 'Endmarker kiri (¢) dan kanan ($) yang bersifat tetap (immutable) sebagai pembatas input.',
  },
  { symbol: 'F', desc: 'Himpunan state penerima / accepting states (F ⊆ Q).' },
];

const TAPE_CELLS = [
  { value: '¢', sentinel: true, head: false },
  { value: 'a', sentinel: false, head: false },
  { value: 'a', sentinel: false, head: true },
  { value: 'b', sentinel: false, head: false },
  { value: 'b', sentinel: false, head: false },
  { value: 'c', sentinel: false, head: false },
  { value: 'c', sentinel: false, head: false },
  { value: '$', sentinel: true, head: false },
];

export default function Section4LBA() {
  return (
    <SectionWrapper
      id="s4"
      number="04"
      kicker="Ekuivalensi Mesin"
      title="Mengenal Linear Bounded Automata"
    >
      <p>
        Automaton komputasional yang berkorespondensi secara tepat dengan Context-Sensitive Grammar
        adalah <strong className="font-semibold text-ink">Linear Bounded Automata (LBA)</strong>.
        Dibuktikan ekuivalen dengan grammar Type-1 oleh Kuroda (1964), LBA merupakan{' '}
        <strong className="font-semibold text-ink">Turing Machine non-deterministik</strong> yang
        panjang pita (tape) baca/tulisnya dibatasi secara ketat sebagai fungsi linear dari ukuran
        inputnya, yakni <code className="text-sm text-ink">n = |w|</code>.
      </p>

      <div className="rounded-md border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-4 border-b border-border">
          <span className="font-mono text-xs uppercase tracking-wider text-accent">
            Definisi 4.1 — Linear Bounded Automaton
          </span>
          <code className="font-mono text-sm font-medium text-ink">
            M = (Q, Σ, Γ, δ, q₀, ¢, $, F)
          </code>
        </div>

        <dl className="divide-y divide-border/70">
          {LBA_TUPLE.map((item) => (
            <div
              key={item.symbol}
              className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[4.5rem_1fr] gap-1 sm:gap-4"
            >
              <dt className="font-mono text-sm font-medium text-accent">{item.symbol}</dt>
              <dd className="text-sm text-muted leading-relaxed">{item.desc}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p>
        Berbeda dengan Turing Machine tak terbatas yang memiliki pita kosong membentang tanpa batas,
        LBA menerima string input <code className="text-sm text-ink">w = w₁w₂…wₙ</code> yang diapit
        oleh dua penanda batas tetap: endmarker kiri <code className="text-sm text-ink">¢</code> dan
        endmarker kanan <code className="text-sm text-ink">$</code>. Terdapat dua invarian
        struktural yang mengatur relasi transisi <code className="text-sm text-ink">δ</code>:
        Read/Write head tidak pernah boleh bergerak ke kiri melewati{' '}
        <code className="text-sm text-ink">¢</code> maupun ke kanan melewati{' '}
        <code className="text-sm text-ink">$</code>, dan kedua endmarker tersebut tidak pernah boleh
        ditimpa.
      </p>

      <div className="rounded-md border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="font-mono text-xs uppercase tracking-wider text-accent">
            Arsitektur Batas Pita (n = 6 sel)
          </span>
          <span className="font-mono text-[11px] text-muted">
            Dibatasi ketat antara ¢ dan $
          </span>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex min-w-full justify-center">
            <div className="inline-flex border border-border rounded-md overflow-hidden font-mono text-sm">
              {TAPE_CELLS.map((cell, idx) => (
                <div
                  key={idx}
                  className={`w-10 sm:w-12 h-11 flex flex-col items-center justify-center border-r border-border last:border-r-0 ${
                    cell.sentinel
                      ? 'bg-blush text-accent font-semibold'
                      : cell.head
                        ? 'bg-surface text-accent font-semibold ring-1 ring-inset ring-accent'
                        : 'bg-surface text-ink'
                  }`}
                >
                  <span>{cell.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-[11px] text-muted">
            <span>
              <span className="text-accent font-medium">¢ / $</span> — endmarker tetap (immutable)
            </span>
            <span className="text-border" aria-hidden="true">
              |
            </span>
            <span>
              <span className="text-accent font-medium">cell[2]</span> — Read/Write head aktif (qᵢ)
            </span>
          </div>
        </div>
      </div>

      <p>
        Walaupun secara umum LBA diperbolehkan mengalokasikan{' '}
        <code className="text-sm text-ink">c · n</code> sel pita untuk sembarang konstanta tetap{' '}
        <code className="text-sm text-ink">c ≥ 1</code>, teknik kompresi pita (tape compression)
        membuktikan bahwa dengan mengemas <code className="text-sm text-ink">c</code> simbol ke
        dalam satu simbol komposit bertumpuk (<code className="text-sm text-ink">Γ′ = Γᶜ</code>),
        ruang kerja mesin dapat dipersempit tepat menjadi{' '}
        <code className="text-sm text-ink">n</code> sel di antara{' '}
        <code className="text-sm text-ink">¢</code> dan{' '}
        <code className="text-sm text-ink">$</code> tanpa mengubah kelas bahasa yang dapat
        dikenalinya.
      </p>

      <div className="rounded-md border border-border bg-blush px-5 py-4 space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-accent">
          Signifikansi Teoretis &amp; Masalah Terbuka
        </p>
        <p className="text-sm text-ink/90 leading-relaxed">
          Berdasarkan Teorema Kuroda, sebuah bahasa bersifat Context-Sensitive jika dan hanya jika
          bahasa tersebut diterima oleh LBA non-deterministik—menempatkan keluarga Type-1 tepat pada
          kelas kompleksitas <code className="text-xs text-ink">NSPACE(n)</code>. Walaupun Teorema
          Immerman–Szelepcsényi (1987) telah membuktikan ketertutupan CSL terhadap operasi
          komplemen, salah satu pertanyaan terbuka paling terkenal dalam ilmu komputer teoretis—yang
          dikenal sebagai <strong className="font-semibold text-ink">Masalah LBA (LBA Problem)</strong>
          —hingga kini masih belum terpecahkan: apakah LBA deterministik memiliki daya pengenalan
          yang persis sama dengan LBA non-deterministik (
          <code className="text-xs text-ink">DSPACE(n) ≟ NSPACE(n)</code>).
        </p>
      </div>

      <Simulator4 />
    </SectionWrapper>
  );
}
