import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { compress } from './steps.ts'

const topic: Topic = {
  hook: 'Nilai sampai miliaran menjadi indeks kecil, tanpa mengubah urutannya.',
  idea: [
    'Seperti mengganti nilai ujian dengan peringkat. Dari peringkat saja kita masih tahu siapa di atas siapa, dan peringkat paling besar tidak melebihi banyaknya peserta.',
    'Banyak struktur data butuh nilai sebagai indeks array. Array sepanjang 10⁹ tidak muat di memori, tetapi jika elemennya hanya 2·10⁵, nilai yang berbeda juga paling banyak 2·10⁵.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Sekali mengurutkan, lalu satu binary search untuk tiap elemen.' },
  when: [
    'Nilai atau koordinat sampai 10⁹, tetapi banyaknya hanya sampai sekitar 10⁵.',
    'Hanya urutannya yang penting, bukan besarnya selisih.',
    'Sebelum Fenwick tree, segment tree, atau prefix sum 2D yang memakai nilai sebagai indeks.',
  ],
  pitfalls: [
    { title: 'Jarak ikut hilang', body: 'Setelah dikompres, selisih 1 bisa berarti 1 atau sejuta. Jika soal meminta panjang atau luas, simpan nilai aslinya: s[peringkat].' },
    { title: 'Lupa titik dari pertanyaan', body: 'Jika pertanyaan memakai nilai yang tidak ada di array, masukkan juga nilai itu ke s, atau cari posisinya dengan lower_bound dan upper_bound.' },
    { title: 'Ujung rentang tertutup', body: 'Untuk rentang [l, r] yang ikut menghitung r, simpan l dan r + 1. Tanpa itu, celah di antara dua rentang bisa lenyap.' },
  ],
  sources: [
    { label: 'USACO Guide: Custom Comparators and Coordinate Compression', url: 'https://usaco.guide/silver/sorting-custom' },
  ],
  code,
  fields: [{ name: 'a', label: 'Array a', hint: '2 sampai 9 bilangan, masing-masing 0 sampai 99999.' }],
  sample: { a: '5000 12 73000 12 88 5000 99999' },
  sampleSmall: { a: '5000 12 73000 12 88' },
  random: () => {
    // A few distinct values, so duplicates are common.
    const pool = Array.from({ length: 5 }, () => rand(1, 10 ** rand(1, 5) - 1))
    return { a: Array.from({ length: rand(5, 7) }, () => pool[rand(0, 4)]).join(' ') }
  },
  play: ({ a }) => toPlay(compress(parseInts(a, { name: 'Array', min: 0, max: 99999 }, 2, 9)), (r) => r.join(' ')),
  quiz: 'Tulis array hasil kompresinya, dipisah spasi. Peringkat mulai dari 0.',
}
export default topic
