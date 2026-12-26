import { parseGrid } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countPaths } from './steps.ts'

const topic: Topic = {
  hook: 'Hitung jalan di grid tanpa menelusurinya satu per satu.',
  idea: [
    'Di grid 20 × 20 kosong sudah ada lebih dari 35 miliar jalan. Kita tidak perlu tahu jalannya, cukup banyaknya di tiap sel.',
    'Langkah terakhir menuju sebuah sel pasti dari atas atau dari kiri. Dua kelompok jalan itu tidak punya anggota yang sama, jadi banyaknya tinggal dijumlahkan.',
    'Pola yang sama menjawab pertanyaan lain. Ganti penjumlahan dengan min atau max, dan tabelnya menjadi jalan termurah atau termahal.',
  ],
  cost: { time: 'O(n m)', space: 'O(n m)', why: 'Tiap sel dihitung sekali dari dua tetangga. Karena hanya baris di atasnya yang dipakai, memorinya bisa dikurangi menjadi satu baris.' },
  when: [
    'Gerakan di grid hanya ke dua arah, jadi tidak ada cara untuk kembali.',
    'Dua string atau dua barisan dibandingkan: posisi (i, j) di keduanya adalah sel di grid.',
    'Keadaannya dua angka, dan tiap angka hanya bertambah.',
  ],
  pitfalls: [
    { title: 'Boleh bergerak ke empat arah', body: 'Jika bisa kembali, sel saling membutuhkan dan tidak ada urutan pengisian. Itu soal graf: gunakan BFS atau Dijkstra.' },
    { title: 'Lupa modulo', body: 'Banyaknya jalan tumbuh sangat cepat. Ambil sisa setiap kali menjumlahkan, bukan hanya di akhir.' },
    { title: 'Awal atau tujuan berupa dinding', body: 'Jawabannya 0. Pastikan pemeriksaan dinding didahulukan sebelum mengisi sel awal dengan 1.' },
  ],
  sources: [
    { label: 'USACO Guide: Paths on Grids', url: 'https://usaco.guide/gold/paths-grids' },
    { label: "Competitive Programmer's Handbook, bab 7", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'grid', label: 'Grid', hint: 'Titik = kosong, # = dinding. Paling besar 5 baris × 7 kolom.', multiline: true }],
  sample: { grid: '......\n.#....\n...#..\n......' },
  sampleSmall: { grid: '.....\n.#...\n...#.\n.....' },
  random: () => {
    const [n, m] = [4, rand(5, 6)]
    // The two corners stay free, otherwise most random grids would answer 0.
    const cell = (k: number) => (k > 0 && k < n * m - 1 && rand(1, 6) === 1 ? '#' : '.')
    return { grid: Array.from({ length: n }, (_, i) => Array.from({ length: m }, (__, j) => cell(i * m + j)).join('')).join('\n') }
  },
  play: (raw) => toPlay(countPaths(parseGrid(raw.grid, { name: 'Grid', allowed: '.#', maxRows: 5, maxCols: 7 })), String),
  quiz: 'Ada berapa jalan dari pojok kiri atas ke pojok kanan bawah, hanya ke kanan atau ke bawah?',
}
export default topic
