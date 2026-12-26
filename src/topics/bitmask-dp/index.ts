import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { assignJobs } from './steps.ts'

const topic: Topic = {
  hook: 'Jadikan "yang sudah dipakai" sebagai keadaan DP.',
  idea: [
    'Tiap orang mendapat satu pekerjaan, dan totalnya harus semurah mungkin. Mencoba semua urutan berarti n! kemungkinan.',
    'Setelah beberapa orang memilih, siapa mengambil apa tidak lagi penting. Yang penting hanya pekerjaan mana yang sudah terambil. Himpunan itu disimpan sebagai satu bilangan: bit ke-j menyala jika pekerjaan ke-j sudah diambil.',
    'Banyaknya bit yang menyala memberi tahu giliran siapa. Jadi satu bilangan sudah cukup sebagai keadaan, dan 20! ≈ 2,4 × 10¹⁸ kemungkinan menjadi sekitar 20 juta langkah.',
  ],
  cost: { time: 'O(2ⁿ n)', space: 'O(2ⁿ)', why: 'Ada 2ⁿ himpunan, dan tiap himpunan mencoba siapa anggota terakhirnya. Untuk rute yang mengunjungi semua kota, keadaannya juga butuh kota terakhir, jadi O(2ⁿ n²).' },
  when: [
    'n paling besar sekitar 20, dan urutan atau pembagiannya bebas.',
    'Rute yang mengunjungi tiap kota tepat sekali: keadaannya (kota yang sudah dikunjungi, kota sekarang).',
    'Membagi benda ke dalam beberapa kelompok yang masing-masing punya batas.',
  ],
  pitfalls: [
    { title: 'Prioritas operator', body: 'mask & 1 << j == 0 dibaca C++ sebagai mask & ((1 << j) == 0). Beri kurung, atau tulis mask >> j & 1.' },
    { title: 'Memori', body: '2²⁰ × 20 bilangan long long sudah 160 MB. Gunakan int jika cukup, atau buang dimensi yang bisa dihitung dari mask.' },
    { title: 'Semua subset dari semua subset', body: 'Loop s = (s − 1) & mask totalnya O(3ⁿ), bukan O(4ⁿ). Ini masih wajar untuk n sekitar 16.' },
  ],
  sources: [
    { label: 'USACO Guide: Bitmask DP', url: 'https://usaco.guide/gold/dp-bitmasks' },
    { label: "Competitive Programmer's Handbook, bab 10", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'cost', label: 'Harga', hint: 'Satu baris per orang, sebanyak pekerjaannya. 2 sampai 4 orang, harga 1 sampai 99.', multiline: true }],
  sample: { cost: '3 2 7 5\n5 1 3 8\n2 7 2 4\n6 3 4 9' },
  sampleSmall: { cost: '3 2 7\n5 1 3\n2 7 2' },
  random: () => {
    const n = rand(3, 4)
    return { cost: Array.from({ length: n }, () => Array.from({ length: n }, () => rand(1, 9)).join(' ')).join('\n') }
  },
  play: (raw) => {
    const n = (raw.cost ?? '').split(/[\n;]+/).filter((r) => r.trim()).length
    return toPlay(assignJobs(parseRows(raw.cost, { name: 'Harga', min: 1, max: 99 }, n, 2, 4)), String)
  },
  quiz: 'Tiap orang mendapat satu pekerjaan berbeda. Berapa total harga termurahnya?',
}
export default topic
