import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countLoops } from './steps.ts'

const topic: Topic = {
  hook: 'Perkirakan cepat atau lambatnya program sebelum menulisnya.',
  idea: [
    'Hitung berapa kali baris terdalam berjalan, sebagai rumus dari n. Lalu simpan suku terbesarnya saja dan buang pengalinya: n²/2 + n/2 menjadi O(n²).',
    'Setelah itu masukkan n terbesar dari soal. Patokan amannya sekitar 10⁸ operasi sederhana per detik. Jika hasilnya jauh di atas itu, ganti algoritmanya; mengutak-atik kode tidak akan cukup.',
  ],
  cost: { time: 'O(n²) lalu O(n)', space: 'O(1)', why: 'Cara pertama memakai loop di dalam loop: n + (n − 1) + … + 1 putaran. Cara kedua hanya melewati tiap elemen sekali.' },
  when: [
    'Di setiap soal, sebelum menulis kode: baca batasan n, lalu tentukan kompleksitas yang dibutuhkan.',
    'n ≤ 5.000 mengisyaratkan O(n²). n ≤ 2·10⁵ mengisyaratkan O(n log n) atau O(n).',
    'Program mendapat TLE: periksa dulu rumusnya, baru periksa pengalinya.',
  ],
  pitfalls: [
    { title: 'Beberapa kasus uji', body: 'Jika satu file memuat t kasus, kalikan dengan t, atau cari kalimat "jumlah semua n tidak melebihi …". Mengosongkan array sebesar 10⁶ untuk tiap kasus adalah penyebab TLE yang sering terlewat.' },
    { title: 'Biaya yang tersembunyi', body: 'Satu baris belum tentu O(1). Menyalin vector, s = s + c pada string, dan erase di tengah vector semuanya O(n).' },
    { title: 'Loop bersarang belum tentu O(n²)', body: 'Yang dihitung adalah total putaran, bukan banyak kata for. Jika penunjuk di loop dalam tidak pernah mundur, totalnya tetap O(n).' },
  ],
  sources: [
    { label: 'USACO Guide: Time Complexity', url: 'https://usaco.guide/bronze/time-comp' },
    { label: "Competitive Programmer's Handbook, bab 2", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'a', label: 'Array a', hint: '2 sampai 10 bilangan, masing-masing −20 sampai 20.' }],
  sample: { a: '-1 2 4 -3 5 2 -5 2' },
  sampleSmall: { a: '-1 2 4 -3 5' },
  random: () => ({ a: Array.from({ length: rand(5, 9) }, () => rand(-9, 9)).join(' ') }),
  play: ({ a }) => toPlay(countLoops(parseInts(a, { name: 'Array', min: -20, max: 20 }, 2, 10)), (r) => r.join(' ')),
  quiz: 'Berapa kali baris terdalam berjalan pada cara dua loop, lalu pada cara satu loop? Tulis dua angka.',
}
export default topic
