/** Where the facts and problems come from, and under which licence. */
import { Out } from '../components/Ladder.tsx'
import { usePageReady } from '../router.ts'

const SOURCES = [
  { name: 'CSES Problem Set', url: 'https://cses.fi/problemset/', use: 'Soal latihan tingkat awal dan menengah.' },
  { name: 'USACO Guide', url: 'https://usaco.guide/', use: 'Pembagian tingkat topik dan pilihan soal. Lisensi CC BY-NC-SA 4.0.' },
  { name: 'cp-algorithms', url: 'https://cp-algorithms.com/', use: 'Pemeriksaan penjelasan dan kompleksitas, dan pilihan soal. Lisensi CC BY-SA 4.0.' },
  { name: 'Codeforces', url: 'https://codeforces.com/', use: 'Soal, dengan nama dan rating dari API resminya.' },
  { name: 'ICPC Jakarta', url: 'https://competition.binus.ac.id/', use: 'Pembahasan resmi 2021 sampai 2025, untuk memastikan teknik tiap soal regional.' },
  { name: 'ICPC World Finals', url: 'https://icpc.global/worldfinals/problems', use: 'Naskah soal dan sketsa solusi juri.' },
  { name: 'ICPC Archive', url: 'https://github.com/icpcarchive/icpcarchive.github.io', use: 'Salinan naskah dan pembahasan ICPC yang sudah sulit dicari di tempat asalnya.' },
  { name: "Competitive Programmer's Handbook", url: 'https://cses.fi/book/book.pdf', use: 'Tabel batasan n di halaman Kenali.' },
  { name: 'AtCoder', url: 'https://atcoder.jp/contests/dp', use: 'Soal latihan, antara lain Educational DP Contest.' },
  { name: 'Library Checker', url: 'https://judge.yosupo.jp/', use: 'Menguji template tanpa cerita soal.' },
]

const MORE = [
  { name: 'TLX TOKI', url: 'https://tlx.toki.id/', use: 'Kursus dan soal berbahasa Indonesia.' },
  { name: 'Codeforces EDU', url: 'https://codeforces.com/edu/courses', use: 'Kursus video dengan latihan bertahap. Perlu akun.' },
  { name: 'VisuAlgo', url: 'https://visualgo.net/', use: 'Animasi struktur data dan algoritma, dari sudut pandang lain.' },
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
  usePageReady('Sumber | Balon')
  return (
    <div className="page">
      <h1 tabIndex={-1}>Sumber</h1>
      <p className="lead">Teks, gambar, dan kode di situs ini ditulis sendiri. Faktanya diperiksa ke sumber berikut.</p>
      <section>
        <h2>Dipakai di situs ini</h2>
        {list(SOURCES)}
        <p className="soft">
          Setiap soal mencantumkan halaman yang mengaitkannya dengan topik itu. Nama dan rating Codeforces dicek pada 26 Desember 2026; rating bisa berubah.
        </p>
      </section>
      <section>
        <h2>Untuk belajar lebih jauh</h2>
        {list(MORE)}
      </section>
    </div>
  )
}
