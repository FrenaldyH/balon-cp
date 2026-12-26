/** Where the facts and problems come from, and under which licence. */
import { Out } from '../components/Ladder.tsx'
import { CONTESTS } from '../contests.ts'
import { usePageReady } from '../router.ts'

const SOURCES = [
  { name: 'CSES Problem Set', url: 'https://cses.fi/problemset/', use: 'Soal latihan tingkat awal dan menengah.' },
  { name: 'USACO Guide', url: 'https://usaco.guide/', use: 'Pembagian tingkat topik dan pilihan soal. Lisensi CC BY-NC-SA 4.0.' },
  { name: 'cp-algorithms', url: 'https://cp-algorithms.com/', use: 'Pemeriksaan penjelasan dan kompleksitas, dan pilihan soal. Lisensi CC BY-SA 4.0.' },
  { name: 'Codeforces', url: 'https://codeforces.com/', use: 'Soal, dengan nama dan rating dari API resminya.' },
  { name: 'ICPC Jakarta', url: 'https://competition.binus.ac.id/', use: 'Pembahasan resmi 2021 sampai 2025, untuk memastikan teknik tiap soal regional.' },
  { name: 'ICPC World Finals', url: 'https://icpc.global/worldfinals/problems', use: 'Naskah soal dan sketsa solusi juri.' },
  { name: 'ICPC Archive', url: 'https://github.com/icpcarchive/icpcarchive.github.io', use: 'Arsip naskah dan pembahasan kontes ICPC.' },
  { name: "Competitive Programmer's Handbook", url: 'https://cses.fi/book/book.pdf', use: 'Tabel batasan n di halaman Strategi.' },
  { name: 'AtCoder', url: 'https://atcoder.jp/contests/dp', use: 'Soal latihan, antara lain Educational DP Contest.' },
  { name: 'Library Checker', url: 'https://judge.yosupo.jp/', use: 'Soal untuk menguji implementasi algoritma dan struktur data.' },
]

const MORE = [
  { name: 'TLX TOKI', url: 'https://tlx.toki.id/', use: 'Kursus dan soal berbahasa Indonesia.' },
  { name: 'Codeforces EDU', url: 'https://codeforces.com/edu/courses', use: 'Kursus video dengan latihan bertahap. Memerlukan akun.' },
  { name: 'VisuAlgo', url: 'https://visualgo.net/', use: 'Animasi struktur data dan algoritma.' },
]

const list = (items: typeof SOURCES) => (
  <dl className="sources">
    {items.map((s) => (
      <div key={s.url}>
        <dt>
          <Out href={s.url}>{s.name}</Out>
        </dt>
        <dd>{s.use}</dd>
      </div>
    ))}
  </dl>
)

export function Sources() {
  usePageReady('Sumber dan lisensi | Balon')
  return (
    <div className="page">
      <h1 tabIndex={-1}>Sumber dan lisensi</h1>
      <p>Teks, visualisasi, dan kode di situs ini merupakan karya asli. Isinya diperiksa terhadap sumber berikut.</p>
      <section>
        <h2>Sumber utama</h2>
        {list(SOURCES)}
        <p className="soft">
          Setiap soal mencantumkan halaman yang mengaitkannya dengan topik itu. Nama dan rating Codeforces diperiksa pada 26 Desember 2026; rating dapat berubah.
        </p>
      </section>
      <section>
        <h2>Metode frekuensi</h2>
        <p>
          Frekuensi dihitung dari {CONTESTS.reduce((n, c) => n + Object.keys(c.problems).length, 0)} soal di {CONTESTS.length} kontes ICPC yang memiliki
          pembahasan dari panitia atau juri: Jakarta 2021 sampai 2025, Asia Pacific Championship 2024 sampai 2026, dan {CONTESTS.filter((c) => c.name.startsWith('World')).length} World
          Finals antara 2011 dan 2025. Topik dihitung sekali per kontes.
        </p>
        <ul>
          <li>Sangat sering: lebih dari 40% kontes.</li>
          <li>Sering: lebih dari 20% sampai 40%.</li>
          <li>Kadang: lebih dari 10% sampai 20%.</li>
          <li>Jarang: paling banyak 10%.</li>
          <li>Tidak tercatat: tidak ditemukan di kontes tersebut, tetapi tetap dapat muncul di kontes lain.</li>
        </ul>
        <p className="soft">
          Pengelompokan topik dilakukan oleh penyusun situs berdasarkan pembahasan tiap soal. Teknik pendukung yang tidak disebut dalam pembahasan tidak terhitung,
          sehingga topik dasar dapat lebih sering muncul daripada yang tertulis.
        </p>
      </section>
      <section>
        <h2>Referensi tambahan</h2>
        {list(MORE)}
      </section>
    </div>
  )
}
