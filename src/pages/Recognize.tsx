/** From the limits and the wording of a problem to a technique. */
import { useState } from 'react'
import { Out } from '../components/Ladder.tsx'
import { entry } from '../curriculum.ts'
import { usePageReady } from '../router.ts'
import { built } from '../topics.ts'

const GUIDE = 'https://usaco.guide/bronze/time-comp'
const BOOK = 'https://cses.fi/book/book.pdf'

/** Limits from the USACO Guide table; `topics` are ones that usually run in that time. */
const LIMITS = [
  { n: '10', cost: 'O(n!)', means: 'Coba semua urutan.', topics: ['complete-search', 'recursion'] },
  { n: '20', cost: 'O(2ⁿ · n)', means: 'Coba semua himpunan bagian.', topics: ['bitmask-dp', 'meet-in-the-middle'] },
  { n: '80', cost: 'O(n⁴)', means: 'Empat loop bersarang, atau DP dengan tiga keadaan.', topics: ['interval-dp'] },
  { n: '400', cost: 'O(n³)', means: 'Tiga loop bersarang.', topics: ['floyd-warshall', 'interval-dp', 'max-flow'] },
  { n: '7.500', cost: 'O(n²)', means: 'Semua pasangan.', topics: ['knapsack', 'lcs', 'grid-paths'] },
  { n: '70.000', cost: 'O(n √n)', means: 'Bagi menjadi blok sebesar √n.', topics: ['sqrt', 'mo'] },
  { n: '500.000', cost: 'O(n log n)', means: 'Urutkan, atau pakai struktur data.', topics: ['segment-tree', 'dijkstra', 'binary-search', 'convex-hull', 'lca'] },
  { n: '5.000.000', cost: 'O(n)', means: 'Satu kali jalan.', topics: ['monotonic-stack', 'kmp', 'bfs', 'sieve'] },
  { n: '10¹⁸', cost: 'O(log n)', means: 'Jangan sentuh setiap angka. Bagi dua, atau cari rumusnya.', topics: ['binary-search', 'modular', 'matrix-exp'] },
]

const SIGNS = [
  { text: '"Minimalkan nilai maksimum dari …"', topic: 'binary-search-answer', why: 'Tebak jawabannya, lalu cek apakah cukup.' },
  { text: '"Berapa toko yang harganya paling banyak x?", untuk 100.000 nilai x', topic: 'binary-search', why: 'Urutkan sekali, lalu tiap pertanyaan membuang separuh kemungkinan.' },
  { text: '"Jumlah angka di dalam persegi panjang", 200.000 pertanyaan', topic: 'prefix-sum-2d', why: 'Isinya tidak berubah, jadi bisa disiapkan di awal.' },
  { text: '"Paling banyak ada berapa pelanggan sekaligus?"', topic: 'event-sweep', why: 'Banyaknya hanya berubah saat ada yang datang atau pergi.' },
  { text: '"Koordinat sampai 10⁹", tapi titiknya hanya 200.000', topic: 'coordinate-compression', why: 'Yang penting urutannya, bukan nilainya.' },
  { text: '"Untuk tiap elemen, yang lebih besar terdekat di kanannya"', topic: 'monotonic-stack', why: 'Elemen yang sudah dikalahkan tidak pernah dibutuhkan lagi.' },
  { text: '"Langkah paling sedikit untuk mengubah A menjadi B"', topic: 'bfs', why: 'Tiap langkah bernilai sama, jadi keadaan adalah simpul.' },
  { text: '"Ada berapa pulau di peta ini?"', topic: 'flood-fill', why: 'Tiap sel yang belum terisi memulai satu wilayah baru.' },
  { text: '"Bagi murid menjadi dua tim, tanpa dua orang yang bermusuhan setim"', topic: 'bipartite', why: 'Satu penempatan menentukan semua orang yang terhubung dengannya.' },
  { text: '"Dari ruangan i selalu pindah ke ruangan f(i). Di mana setelah 10⁹ langkah?"', topic: 'functional-graph', why: 'Satu tujuan per ruangan, jadi perjalanannya pasti berputar.' },
  { text: '"Cetak susunan apa saja yang memenuhi syarat"', topic: 'constructive', why: 'Cari kapan mustahil, lalu resep yang selalu berhasil.' },
  { text: '"Setelah tiap jalan dibangun, berapa kelompok kota yang ada?"', topic: 'dsu', why: 'Hubungan hanya bertambah.' },
  { text: '"Biaya termurah dari kota 1, tiap jalan punya harga"', topic: 'dijkstra', why: 'Bobot berbeda dan tidak negatif.' },
  { text: '"Pasangkan sebanyak mungkin pekerja dengan tugas"', topic: 'max-flow', why: 'Dua kelompok, kapasitas 1.' },
  { text: '"Pilih beberapa barang, total berat paling banyak 10⁵"', topic: 'knapsack', why: 'Batas totalnya kecil, jadi bisa menjadi indeks tabel.' },
  { text: '"Ubah satu elemen, lalu tanya jumlah rentang, 200.000 kali"', topic: 'segment-tree', why: 'Prefix sum terlalu lambat saat isinya berubah.' },
  { text: '"Jarak dua simpul di tree, 200.000 pertanyaan"', topic: 'lca', why: 'Jalurnya selalu lewat leluhur bersama terdekat.' },
  { text: '"Untuk semua bilangan sampai 10⁶, hitung banyak pembaginya"', topic: 'sieve', why: 'Lebih murah mencoret kelipatan daripada membagi.' },
  { text: '"Berapa kali kata ini muncul di teks sepanjang 10⁶?"', topic: 'kmp', why: 'Satu pola, dan teksnya hanya boleh dibaca sekali.' },
  { text: '"Pagar terpendek yang mengelilingi semua pohon"', topic: 'convex-hull', why: 'Bentuk cembung terkecil yang memuat semua titik.' },
]

export function Recognize() {
  usePageReady('Kenali teknik | Balon')
  const [at, setAt] = useState(6)
  const limit = LIMITS[at]
  return (
    <div className="page">
      <h1 tabIndex={-1}>Kenali tekniknya</h1>
      <p className="lead">Batasan soal adalah petunjuk pertama. Kalimatnya adalah petunjuk kedua.</p>

      <section>
        <h2>Dari batasan n</h2>
        <label className="slider">
          Geser nilai n terbesar di soal
          <input type="range" min={0} max={LIMITS.length - 1} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-valuetext={`n sampai ${limit.n}`} />
        </label>
        <div className="limit" aria-live="polite">
          <p className="big">n ≤ {limit.n}</p>
          <p className="big">{limit.cost}</p>
          <p>{limit.means}</p>
          <p>
            Contoh:{' '}
            {limit.topics.map((t, i) => (
              <span key={t}>
                {i > 0 && ', '}
                {built.has(t) ? <a href={`#/t/${t}`}>{entry(t)!.title}</a> : entry(t)!.title}
              </span>
            ))}
            .
          </p>
        </div>
        <p className="soft">
          Angka ini patokan, bukan aturan: soal mudah sering memberi n kecil padahal solusinya O(n). Acuan: <Out href={GUIDE}>USACO Guide</Out> dan{' '}
          <Out href={BOOK}>Competitive Programmer&apos;s Handbook, bab 2</Out>, yang angkanya sedikit berbeda.
        </p>
      </section>

      <section>
        <h2>Dari kalimat soal</h2>
        <p>Baca kalimatnya, sebut tekniknya, baru buka.</p>
        <div className="signs">
          {SIGNS.map((s) => (
            <details key={s.topic}>
              <summary>{s.text}</summary>
              <p>
                <a href={`#/t/${s.topic}`}>{entry(s.topic)!.title}</a>. {s.why}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
