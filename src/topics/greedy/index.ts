import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { mostMovies, type Movie } from './steps.ts'

/** Every movie must last at least one unit of time. */
function parseMovies(text?: string): Movie[] {
  const rows = parseRows(text, { name: 'Film', min: 0, max: 20 }, 2, 1, 8) as Movie[]
  rows.forEach(([s, e], i) => {
    if (s >= e) throw new Error(`Film, baris ${i + 1}: selesai (${e}) harus sesudah mulai (${s}).`)
  })
  return rows
}

const topic: Topic = {
  hook: 'Ambil yang terbaik sekarang, dan jangan pernah menyesal.',
  idea: [
    'Greedy membuat satu pilihan demi satu pilihan tanpa pernah mundur. Itu cepat, tetapi hanya benar jika pilihan terbaik saat ini tidak pernah merugikan pilihan berikutnya.',
    'Cara membuktikannya: tukar. Ambil jawaban terbaik mana pun, lalu ganti film pertamanya dengan film yang selesai paling awal. Jadwalnya tetap sah dan jumlahnya tetap sama. Jadi pilihan greedy selalu aman.',
  ],
  cost: { time: 'O(n log n)', space: 'O(1)', why: 'Pengurutan memakan O(n log n). Setelah itu tiap film dilihat sekali.' },
  when: [
    'Ada urutan alami: selesai paling awal, paling murah, paling pendek.',
    'Menukar pilihan lain dengan pilihan greedy tidak pernah membuat hasil lebih buruk.',
    'n terlalu besar untuk mencoba semua kemungkinan.',
  ],
  pitfalls: [
    { title: 'Aturan yang tampak benar', body: 'Memilih film terpendek, atau yang mulai paling awal, sama-sama terdengar masuk akal tetapi salah. Cari contoh penyangkalnya dulu, sebelum menulis kode.' },
    { title: 'Greedy untuk koin', body: 'Mengambil koin terbesar dulu gagal untuk koin 1, 3, 4 dan target 6: greedy memakai 3 koin (4 + 1 + 1), padahal cukup 2 (3 + 3). Soal seperti itu butuh DP.' },
    { title: 'Yakin tanpa diuji', body: 'Tulis juga solusi yang mencoba semua kemungkinan, lalu bandingkan pada ribuan input kecil acak. Aturan yang salah biasanya ketahuan dalam hitungan detik.' },
  ],
  sources: [
    { label: 'USACO Guide: Introduction to Greedy', url: 'https://usaco.guide/bronze/intro-greedy' },
    { label: 'USACO Guide: Greedy with Sorting', url: 'https://usaco.guide/silver/greedy-sorting' },
    { label: "Competitive Programmer's Handbook, bab 6", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'movies', label: 'Film', hint: 'Satu film per baris, 1 sampai 8 film: mulai selesai. Waktu 0 sampai 20.', multiline: true }],
  sample: { movies: '1 12\n2 5\n4 8\n6 10\n9 14\n11 18' },
  sampleSmall: { movies: '1 12\n2 5\n4 8\n6 10' },
  random: () => ({
    movies: Array.from({ length: rand(5, 7) }, () => {
      const s = rand(0, 15)
      return `${s} ${Math.min(20, s + rand(2, 7))}`
    }).join('\n'),
  }),
  play: ({ movies }) => toPlay(mostMovies(parseMovies(movies)), String),
  quiz: 'Paling banyak berapa film yang bisa ditonton sampai habis? Film boleh mulai tepat saat film lain selesai.',
}
export default topic
