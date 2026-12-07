import SectionWrapper from '../SectionWrapper.jsx';
import { Simulator1 } from '../simulators/index.js';

const TUPLE_ELEMENTS = [
  {
    symbol: 'V',
    name: 'Alfabet Non-terminal',
    detail:
      'Himpunan berhingga variabel sintaksis (non-terminal) yang merepresentasikan struktur antara selama proses derivasi.',
  },
  {
    symbol: 'Σ',
    name: 'Alfabet Terminal',
    detail:
      'Himpunan berhingga simbol terminal yang menyusun string pada bahasa hasil generasi, dan saling lepas dengan V (V ∩ Σ = ∅).',
  },
  {
    symbol: 'R',
    name: 'Aturan Produksi',
    detail:
      'Himpunan berhingga aturan penulisan ulang berbentuk α → β, dengan α ∈ (V ∪ Σ)* V (V ∪ Σ)* memuat minimal satu variabel dan β ∈ (V ∪ Σ)+.',
  },
  {
    symbol: 'S',
    name: 'Simbol Awal (Start Symbol)',
    detail:
      'Sebuah simbol non-terminal khusus S ∈ V yang menjadi titik mula setiap derivasi valid bagi string di dalam bahasa L(G).',
  },
];

export default function Section1CSG() {
  return (
    <SectionWrapper
      id="s1"
      number="01"
      kicker="Definisi Formal"
      title="Apa Itu Context-Sensitive Grammar?"
    >
      <p>
        <strong className="font-semibold text-ink">Context-Sensitive Grammar (CSG)</strong> adalah
        tata bahasa generatif formal yang menempati tingkat{' '}
        <strong className="font-semibold text-ink">Type-1</strong> dalam Hierarki Chomsky. Berada
        tepat di antara Context-Free Grammar (Type-2) dan Unrestricted Grammar (Type-0), CSG
        memodelkan bahasa yang validitas sintaksisnya tidak cukup ditentukan oleh satu kategori
        frasa secara terpisah, melainkan turut bergantung pada konteks simbol di sekitar
        non-terminal yang sedang ditulis ulang.
      </p>

      <div className="rounded-md border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-4 border-b border-border">
          <span className="font-mono text-xs uppercase tracking-wider text-accent">
            Definisi 1.1 — Tupel Formal
          </span>
          <code className="font-mono text-sm font-medium text-ink">G = (V, Σ, R, S)</code>
        </div>

        <dl className="divide-y divide-border/70">
          {TUPLE_ELEMENTS.map((item) => (
            <div
              key={item.symbol}
              className="py-3 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[4.5rem_1fr] gap-1 sm:gap-4"
            >
              <dt className="font-mono text-sm font-medium text-accent">{item.symbol}</dt>
              <dd className="text-sm text-muted leading-relaxed">
                <span className="font-medium text-ink">{item.name}.</span> {item.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <p>
        Hal utama yang membedakan grammar Type-1 secara formal dari sistem penulisan ulang bebas
        Type-0 adalah{' '}
        <strong className="font-semibold text-ink">batasan tidak menyusut (non-contracting / monotonic)</strong>.
        Setiap aturan produksi di dalam <code className="text-sm text-ink">R</code> harus menjamin
        bahwa panjang ruas kanan tidak pernah lebih pendek daripada panjang ruas kirinya.
      </p>

      <div className="rounded-md border border-border bg-blush px-5 py-4">
        <p className="font-mono text-xs uppercase tracking-wider text-accent mb-2">
          Invarian Non-Contracting
        </p>
        <p className="font-mono text-sm sm:text-base text-ink">
          ∀ (α → β) ∈ R : &nbsp; |α| ≤ |β|
        </p>
        <p className="mt-2.5 text-sm text-muted leading-relaxed">
          <span className="font-medium text-ink">Konvensi string kosong:</span> Apabila string
          kosong <code className="text-xs text-ink">ε</code> termasuk ke dalam{' '}
          <code className="text-xs text-ink">L(G)</code>, satu-satunya aturan yang boleh menyusut
          adalah <code className="text-xs text-ink">S → ε</code>, dengan syarat ketat bahwa{' '}
          <code className="text-xs text-ink">S</code> tidak pernah muncul di ruas kanan aturan
          produksi mana pun pada <code className="text-xs text-ink">R</code>.
        </p>
      </div>

      <p>
        Di dalam Hierarki Chomsky, grammar Type-1 menghasilkan kelas bahasa{' '}
        <strong className="font-semibold text-ink">Context-Sensitive Languages (CSL)</strong>.
        Contoh klasiknya adalah{' '}
        <code className="text-sm px-1.5 py-0.5 rounded bg-surface border border-border text-ink">
          L = {'{'} aⁿbⁿcⁿ | n ≥ 1 {'}'}
        </code>
        , yang mewajibkan kesamaan jumlah di tiga kelompok simbol secara bersamaan. Walaupun
        terbukti berada di luar kemampuan seluruh Context-Free Grammar berdasarkan Pumping Lemma
        untuk CFL, bahasa ini dapat dinyatakan secara alami oleh himpunan berhingga aturan produksi
        Type-1.
      </p>

      <Simulator1 />
    </SectionWrapper>
  );
}
