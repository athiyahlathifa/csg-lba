import SectionWrapper from '../SectionWrapper.jsx';
import { Simulator2 } from '../simulators/index.js';

const COMPARISON_ROWS = [
  {
    type: 'Type-3',
    grammar: 'Regular Grammar (RG)',
    ruleForm: 'A → aB | a',
    constraint: 'Satu non-terminal di ruas kiri; ruas kanan murni right-linear (atau left-linear)',
    language: 'a*b*',
    automaton: 'Finite Automaton (DFA / NFA)',
    memory: 'O(1) finite control states',
  },
  {
    type: 'Type-2',
    grammar: 'Context-Free Grammar (CFG)',
    ruleForm: 'A → γ',
    constraint: 'Satu non-terminal di ruas kiri; ruas kanan bebas γ ∈ (V ∪ Σ)*',
    language: 'aⁿbⁿ (n ≥ 1)',
    automaton: 'Pushdown Automaton (PDA)',
    memory: 'Tumpukan (stack) LIFO tak terbatas',
  },
  {
    type: 'Type-1',
    grammar: 'Context-Sensitive Grammar (CSG)',
    ruleForm: 'αAβ → αγβ',
    constraint: 'Ruas kiri kontekstual multi-simbol; non-contracting |α| ≤ |β| (|γ| ≥ 1)',
    language: 'aⁿbⁿcⁿ (n ≥ 1)',
    automaton: 'Linear Bounded Automaton (LBA)',
    memory: 'Pita (tape) akses acak O(n)',
  },
];

export default function Section2Comparison() {
  return (
    <SectionWrapper
      id="s2"
      number="02"
      kicker="Perbandingan Hierarki"
      title="Perbedaan dengan Regular Grammar & Context-Free Grammar"
    >
      <p>
        Peningkatan dari Regular Grammar (Type-3) menuju Context-Free Grammar (Type-2) hingga
        Context-Sensitive Grammar (Type-1) mencerminkan pelonggaran bertahap pada batasan aturan
        sintaksis, yang berjalan seiring dengan bertambahnya kapasitas memori mesin dan daya
        ekspresif bahasanya. Ketiga keluarga bahasa tersebut membentuk inklusi sejati yang ketat:{' '}
        <code className="text-sm px-1.5 py-0.5 rounded bg-surface border border-border text-ink">
          L(RG) ⊊ L(CFG) ⊊ L(CSG)
        </code>
        .
      </p>

      <div className="rounded-md border border-border bg-surface overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-blush border-b border-border text-xs font-mono uppercase tracking-wider text-accent">
              <th className="py-3 px-4 font-medium">Kelas</th>
              <th className="py-3 px-4 font-medium">Aturan Kanonik</th>
              <th className="py-3 px-4 font-medium">Bahasa Kanonik</th>
              <th className="py-3 px-4 font-medium">Automaton &amp; Memori</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {COMPARISON_ROWS.map((row) => {
              const isCSG = row.type === 'Type-1';
              return (
                <tr key={row.type} className={isCSG ? 'bg-blush/35' : 'bg-surface'}>
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-mono text-xs text-accent">{row.type}</div>
                    <div className="font-medium text-ink mt-0.5">{row.grammar}</div>
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <code className="font-mono text-xs text-ink block">{row.ruleForm}</code>
                    <span className="text-xs text-muted block mt-1 leading-snug">
                      {row.constraint}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 align-top font-mono text-xs text-ink whitespace-nowrap">
                    {row.language}
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <div className="text-ink text-xs font-medium">{row.automaton}</div>
                    <div className="font-mono text-xs text-muted mt-1">{row.memory}</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-5 pt-2">
        <div>
          <h3 className="font-serif text-xl font-medium text-ink mb-2">
            1. Batasan Aturan Produksi
          </h3>
          <p>
            Baik Regular Grammar maupun Context-Free Grammar hanya mengizinkan{' '}
            <em className="italic">satu simbol non-terminal tunggal</em> di ruas kiri setiap aturan
            produksi (<code className="text-sm text-ink">A → …</code>). Karena syarat penerapan
            aturan mengabaikan simbol di sekitarnya, proses derivasinya bersifat bebas konteks
            (context-free). Regular Grammar menambahkan batasan struktural lagi: ruas kanan harus
            murni right-linear (<code className="text-sm text-ink">A → aB | a</code>) atau
            left-linear (<code className="text-sm text-ink">A → Ba | a</code>). Sementara itu,
            Context-Sensitive Grammar melepas batasan satu simbol di ruas kiri, sehingga terminal
            dan variabel di sekelilingnya (<code className="text-sm text-ink">α</code> dan{' '}
            <code className="text-sm text-ink">β</code>) dapat bertindak sebagai penjaga konteks
            yang menentukan kapan aturan boleh berjalan, sambil tetap menjaga syarat monotonik{' '}
            <code className="text-sm text-ink">|α| ≤ |β|</code>.
          </p>
        </div>

        <div>
          <h3 className="font-serif text-xl font-medium text-ink mb-2">2. Daya Ekspresif</h3>
          <p>
            Regular Grammar mampu mengenali pola yang cukup dijelaskan dengan pengulangan berhingga
            dan pilihan alternatif, tetapi tidak sanggup mencatat hitungan tak terbatas. Context-Free
            Grammar dapat menangkap ketergantungan bersarang yang simetris—seperti tanda kurung
            seimbang dan <code className="text-sm text-ink">{'{'} aⁿbⁿ | n ≥ 1 {'}'}</code>—karena
            sepasang wilayah dependen dapat berkembang seimbang dari satu titik pusat. Namun, begitu
            sebuah bahasa menuntut penyelarasan tiga wilayah tak terbatas atau lebih (
            <code className="text-sm text-ink">{'{'} aⁿbⁿcⁿ | n ≥ 1 {'}'}</code>) maupun duplikasi
            string bersilang (<code className="text-sm text-ink">{'{'} ww | w ∈ Σ* {'}'}</code>),
            derivasi bebas konteks tidak lagi memadai dan daya ekspresif Type-1 mutlak dibutuhkan.
          </p>
        </div>

        <div>
          <h3 className="font-serif text-xl font-medium text-ink mb-2">3. Memori Automaton</h3>
          <p>
            Setiap tingkatan grammar mencerminkan arsitektur memori yang berbeda. Finite Automaton
            bekerja dengan memori konstan <code className="text-sm text-ink">O(1)</code> yang
            seluruhnya tersimpan di dalam himpunan state berhingga, lalu membaca input dalam satu
            lintasan searah. Pushdown Automaton menambahkan tumpukan (stack) bantu tak terbatas,
            tetapi aksesnya terkunci pada prinsip Last-In, First-Out (LIFO): pencocokan{' '}
            <code className="text-sm text-ink">aⁿbⁿ</code> mengosongkan stack saat fase{' '}
            <code className="text-sm text-ink">b</code>, sehingga tidak tersisa catatan apa pun
            untuk memeriksa blok <code className="text-sm text-ink">cⁿ</code> berikutnya. Linear
            Bounded Automata mengatasi keterbatasan ini lewat pita (tape) baca/tulis dua arah
            berukuran <code className="text-sm text-ink">O(n)</code> dengan akses acak, sehingga
            mesin dapat melakukan sapuan berulang dan menandai simbol di sepanjang bentang input
            tanpa kehilangan data.
          </p>
        </div>
      </div>

      <Simulator2 />
    </SectionWrapper>
  );
}
