import { parseGrid, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Raw, Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { prefixSum2D } from './steps.ts'

/** Random digits with a rectangle that does not touch the top or the left side. */
function randomGrid(): Raw {
  const [rows, cols] = [rand(3, 4), rand(4, 5)]
  const [r1, c1] = [rand(1, rows - 1), rand(1, cols - 2)]
  return {
    grid: Array.from({ length: rows }, () => Array.from({ length: cols }, () => rand(0, 9)).join('')).join('\n'),
    rect: `${r1} ${c1} ${rand(r1, rows - 1)} ${rand(c1 + 1, cols - 1)}`,
  }
}

const topic: Topic = {
  hook: 'Jumlah persegi panjang mana pun, dengan empat pembacaan tabel.',
  idea: [
    'Bayangkan menghitung luas taman di pojok kanan bawah sebuah kebun. Ambil luas seluruh kebun, buang jalur atas, buang jalur kiri. Pojok yang dilewati kedua jalur terbuang dua kali, jadi kembalikan sekali.',
    'p[i][j] mencatat jumlah i baris dan j kolom pertama. Aturan kurangi dua, tambah satu dipakai dua kali: saat mengisi p, dan saat menjawab pertanyaan.',
  ],
  cost: { time: 'O(nm + q)', space: 'O(nm)', why: 'Tiap sel p dihitung sekali dari tiga tetangganya, lalu tiap pertanyaan O(1). Menjumlah langsung butuh sampai O(nm) per pertanyaan.' },
  when: [
    'Banyak pertanyaan jumlah persegi panjang pada grid yang tidak berubah.',
    'Menghitung titik di dalam persegi panjang: isi grid dengan 0 dan 1.',
    'Mencoba semua persegi panjang: tiap percobaan menjadi O(1).',
  ],
  pitfalls: [
    { title: 'Lupa mengembalikan pojok', body: 'Kesalahan paling sering: mengurangi baris atas dan kolom kiri, tetapi tidak menambah pojoknya. Hasilnya benar hanya jika persegi panjangnya menempel di tepi.' },
    { title: 'Indeks campur aduk', body: 'a mulai dari 0, p mulai dari 1 dengan tepi nol. Tentukan sekali apakah r2 dan c2 ikut dihitung, lalu jangan ganti.' },
    { title: 'Koordinat terlalu besar', body: 'Tabel 10⁹ × 10⁹ tidak mungkin dibuat. Jika titiknya sedikit, kompres koordinatnya dulu.' },
  ],
  sources: [
    { label: 'USACO Guide: More on Prefix Sums', url: 'https://usaco.guide/silver/more-prefix-sums' },
    { label: "Competitive Programmer's Handbook, bab 9.1", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [
    { name: 'grid', label: 'Grid a', hint: '2 sampai 4 baris, 2 sampai 6 kolom. Satu angka 0 sampai 9 per sel, tanpa spasi.', multiline: true },
    { name: 'rect', label: 'Persegi panjang', hint: 'Baris atas, kolom kiri, baris bawah, kolom kanan. Semua mulai dari 0.' },
  ],
  sample: { grid: '31415\n92653\n58979', rect: '1 1 2 3' },
  sampleSmall: { grid: '3141\n9265\n5897', rect: '1 1 2 2' },
  random: randomGrid,
  play: ({ grid, rect }) => {
    const a = parseGrid(grid, { name: 'Grid', allowed: '0123456789', maxRows: 4, maxCols: 6 }).map((r) => [...r].map(Number))
    if (a.length < 2 || a[0].length < 2) throw new Error('Grid: butuh paling sedikit 2 baris dan 2 kolom.')
    const [r1, c1, r2, c2] = parseInts(rect, { name: 'Persegi panjang', min: 0, max: 5 }, 4, 4)
    if (r1 > r2 || c1 > c2) throw new Error('Persegi panjang: baris atas dan kolom kiri tidak boleh melewati baris bawah dan kolom kanan.')
    if (r2 >= a.length || c2 >= a[0].length) throw new Error(`Persegi panjang: keluar dari grid. Baris paling besar ${a.length - 1}, kolom paling besar ${a[0].length - 1}.`)
    return toPlay(prefixSum2D(a, { r1, c1, r2, c2 }), String)
  },
  quiz: 'Berapa jumlah semua angka di persegi panjang itu? (baris atas, kolom kiri, baris bawah, kolom kanan, mulai dari 0)',
}
export default topic
