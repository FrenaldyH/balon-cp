import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { inversions } from './steps.ts'

const topic: Topic = {
  hook: 'Pecah menjadi dua, selesaikan masing-masing, lalu gabungkan.',
  idea: [
    'Bayangkan mengurutkan setumpuk kartu berdua. Masing-masing mengurutkan separuh, lalu kalian cukup membandingkan kartu teratas dari dua tumpukan.',
    'Pekerjaan sebenarnya ada di langkah gabung. Di sini kita menumpang di merge sort untuk menghitung inversi, yaitu pasangan yang urutannya terbalik: saat satu elemen kanan diambil, ia melompati semua sisa bagian kiri sekaligus.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Ada sekitar log₂ n lapis pemotongan, dan di tiap lapis semua elemen disalin sekali. Memeriksa semua pasangan butuh O(n²).' },
  when: [
    'Jawaban seluruh array = jawaban kiri + jawaban kanan + yang menyeberangi tengah, dan bagian yang menyeberang mudah dihitung.',
    'Menghitung pasangan (i, j) dengan syarat posisi dan nilai sekaligus.',
    'Soal yang membangun sesuatu berukuran n dari dua bagian berukuran n/2.',
  ],
  pitfalls: [
    { title: 'Langkah gabung terlalu mahal', body: 'Jika menggabungkan butuh O(n²), membelah dua tidak menolong. Targetnya O(n) atau O(n log n) per lapis.' },
    { title: 'Lupa kasus terkecil', body: 'Bagian kosong atau berisi satu elemen harus langsung selesai. Tanpa itu, rekursinya tidak pernah berhenti.' },
    { title: 'Elemen kembar', body: 'Gunakan a[i] <= a[j] saat mengambil dari kiri. Dengan <, dua nilai yang sama ikut terhitung sebagai inversi.' },
  ],
  sources: [
    { label: "Competitive Programmer's Handbook, bab 3.1", url: 'https://cses.fi/book/book.pdf' },
    { label: 'USACO Guide: Divide & Conquer - SRQ', url: 'https://usaco.guide/plat/DC-SRQ' },
  ],
  code,
  fields: [{ name: 'a', label: 'Array a', hint: '2 sampai 10 bilangan, masing-masing 1 sampai 99.' }],
  sample: { a: '5 2 8 6 1 9 4 7' },
  sampleSmall: { a: '5 2 8 1 4' },
  random: () => ({ a: Array.from({ length: rand(5, 8) }, () => rand(1, 20)).join(' ') }),
  play: ({ a }) => toPlay(inversions(parseInts(a, { name: 'Array', min: 1, max: 99 }, 2, 10)), String),
  quiz: 'Ada berapa inversi, yaitu pasangan i < j dengan a[i] > a[j]?',
}
export default topic
