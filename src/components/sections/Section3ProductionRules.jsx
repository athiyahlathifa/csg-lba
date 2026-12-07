import SectionWrapper from '../SectionWrapper.jsx';
import { Simulator3 } from '../simulators/index.js';

const DERIVATION_STEPS = [
  { step: '0', form: 'S', rule: 'Simbol awal', len: 1 },
  { step: '1', form: 'aSBC', rule: 'S → aSBC', len: 4 },
  { step: '2', form: 'aaBCBC', rule: 'S → aBC', len: 6 },
  { step: '3', form: 'aaBBCC', rule: 'CB → BC', len: 6 },
  { step: '4', form: 'aabBCC', rule: 'aB → ab', len: 6 },
  { step: '5', form: 'aabbCC', rule: 'bB → bb', len: 6 },
  { step: '6', form: 'aabbcC', rule: 'bC → bc', len: 6 },
  { step: '7', form: 'aabbcc', rule: 'cC → cc', len: 6 },
];

export default function Section3ProductionRules() {
  return (
    <SectionWrapper
      id="s3"
      number="03"
      kicker="Mekanisme Derivasi"
      title="Bagaimana Aturan Produksi Bekerja"
    >
      <p>
        Dalam bentuk kontekstual eksplisitnya, aturan produksi Context-Sensitive menyatakan bahwa
        satu non-terminal <code className="text-sm text-ink">A ∈ V</code> hanya boleh diganti
        dengan string tak kosong <code className="text-sm text-ink">γ ∈ (V ∪ Σ)+</code> apabila{' '}
        <code className="text-sm text-ink">A</code> diapit langsung oleh konteks kiri{' '}
        <code className="text-sm text-ink">α</code> dan konteks kanan{' '}
        <code className="text-sm text-ink">β</code> yang telah ditentukan.
      </p>

      <div className="rounded-md border border-border bg-surface p-5 sm:p-6">
        <div className="font-mono text-xs uppercase tracking-wider text-accent mb-4">
          Anatomi Aturan Produksi Kontekstual
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 py-4 px-3 rounded-md bg-bg border border-border font-mono text-lg sm:text-xl">
          <span className="px-2 py-0.5 rounded bg-surface border border-border text-muted">α</span>
          <span className="px-2 py-0.5 rounded bg-blush border border-accent text-accent font-semibold">
            A
          </span>
          <span className="px-2 py-0.5 rounded bg-surface border border-border text-muted">β</span>
          <span className="px-2 text-muted">→</span>
          <span className="px-2 py-0.5 rounded bg-surface border border-border text-muted">α</span>
          <span className="px-2 py-0.5 rounded bg-blush border border-accent text-accent font-semibold">
            γ
          </span>
          <span className="px-2 py-0.5 rounded bg-surface border border-border text-muted">β</span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-muted">
          <div className="rounded-md border border-border bg-bg/60 p-3">
            <div className="font-mono text-ink font-medium mb-1">α, β ∈ (V ∪ Σ)*</div>
            <p className="leading-relaxed">
              Penjaga konteks kiri dan kanan. Kedua string ini tetap tidak berubah saat proses
              penulisan ulang berlangsung.
            </p>
          </div>
          <div className="rounded-md border border-border bg-bg/60 p-3">
            <div className="font-mono text-accent font-medium mb-1">A ∈ V</div>
            <p className="leading-relaxed">
              Non-terminal aktif yang hanya ditulis ulang ketika posisinya cocok di antara α dan β.
            </p>
          </div>
          <div className="rounded-md border border-border bg-bg/60 p-3">
            <div className="font-mono text-accent font-medium mb-1">γ ∈ (V ∪ Σ)+</div>
            <p className="leading-relaxed">
              String pengganti tak kosong yang memenuhi |γ| ≥ 1 sehingga penghapusan simbol tidak
              mungkin terjadi.
            </p>
          </div>
        </div>
      </div>

      <p>
        Meskipun definisi kontekstual (<code className="text-sm text-ink">αAβ → αγβ</code>) tampak
        lebih ketat dibanding definisi non-contracting umum (
        <code className="text-sm text-ink">|α′| ≤ |β′|</code>), keduanya sebenarnya menghasilkan
        kelas Context-Sensitive Languages yang persis sama. Setiap aturan non-contracting
        multi-simbol—seperti aturan pertukaran bersebelahan{' '}
        <code className="text-sm text-ink">CB → BC</code>—dapat diuraikan menjadi rangkaian
        substitusi kontekstual satu variabel menggunakan non-terminal bantu{' '}
        <code className="text-sm text-ink">X, Y ∈ V</code>:{' '}
        <code className="text-sm px-1.5 py-0.5 rounded bg-surface border border-border text-ink">
          CB → XB → XY → BY → BC
        </code>
        .
      </p>

      <div className="rounded-md border border-border bg-blush px-5 py-4">
        <p className="font-mono text-xs uppercase tracking-wider text-accent mb-2">
          Panjang String Tidak Menyusut &amp; Decidability
        </p>
        <p className="text-sm text-ink/90 leading-relaxed">
          Karena <code className="text-xs text-ink">|γ| ≥ 1</code>, setiap rangkaian derivasi{' '}
          <code className="text-xs text-ink">S = w₀ ⇒ w₁ ⇒ … ⇒ wₖ = w</code> selalu memenuhi sifat
          panjang monotonik{' '}
          <code className="text-xs font-medium text-accent">
            |w₀| ≤ |w₁| ≤ … ≤ |wₖ|
          </code>
          . Bentuk sentensial tidak pernah menyusut. Akibatnya, untuk menentukan apakah suatu string
          input <code className="text-xs text-ink">w</code> merupakan anggota{' '}
          <code className="text-xs text-ink">L(G)</code>, kita cukup memeriksa bentuk sentensial
          dengan panjang paling besar <code className="text-xs text-ink">|w|</code>—suatu ruang
          pencarian berhingga yang dibatasi oleh{' '}
          <code className="text-xs text-ink">|V ∪ Σ|^|w|</code>. Hal inilah yang menjamin bahwa
          masalah keanggotaan (membership problem) untuk setiap Context-Sensitive Grammar bersifat
          decidable.
        </p>
      </div>

      <div className="rounded-md border border-border bg-surface overflow-hidden">
        <div className="px-5 py-3 bg-blush border-b border-border flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-accent">
            Contoh Derivasi — w = aabbcc ∈ {'{'} aⁿbⁿcⁿ | n ≥ 1 {'}'}
          </span>
          <span className="font-mono text-[11px] text-muted">
            Aturan: S → aSBC | aBC, CB → BC, aB → ab, bB → bb, bC → bc, cC → cc
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-border text-muted bg-bg/50">
                <th className="py-2.5 px-4 font-medium w-20">Langkah</th>
                <th className="py-2.5 px-4 font-medium">Bentuk Sentensial</th>
                <th className="py-2.5 px-4 font-medium">Aturan Diterapkan</th>
                <th className="py-2.5 px-4 font-medium text-right">Panjang |wᵢ|</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {DERIVATION_STEPS.map((row) => (
                <tr key={row.step}>
                  <td className="py-2 px-4 text-muted">{row.step}</td>
                  <td className="py-2 px-4 text-ink font-medium">{row.form}</td>
                  <td className="py-2 px-4 text-muted">{row.rule}</td>
                  <td className="py-2 px-4 text-right text-accent">{row.len}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Simulator3 />
    </SectionWrapper>
  );
}
