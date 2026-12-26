import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countSubsets } from './steps.ts'

const topic: Topic = {
  hook: 'Dari 2⁴⁰ menjadi 2²⁰, dengan membelah dua.',
  idea: [
    'Mencoba semua subset dari 40 angka berarti 2⁴⁰, sekitar satu triliun. Terlalu banyak. Namun, 20 angka hanya punya sekitar satu juta subset.',
    'Belah arraynya, lalu tulis semua jumlah subset dari tiap separuh. Setiap subset utuh adalah satu pilihan dari kiri ditambah satu pilihan dari kanan.',
    'Untuk tiap jumlah s dari kiri, yang dibutuhkan dari kanan sudah pasti: x − s. Cari dengan binary search. Seperti dua tim yang menggali terowongan dari dua sisi gunung dan bertemu di tengah.',
  ],
  cost: { time: 'O(2^(n/2) · n)', space: 'O(2^(n/2))', why: 'Tiap separuh punya 2^(n/2) jumlah. Mengurutkan dan mencari menambah faktor log dari banyaknya jumlah, yaitu n/2.' },
  when: [
    'n sekitar 30 sampai 40, dan solusi yang terpikir hanya mencoba semua subset.',
    'Pencarian dari dua arah: dari keadaan awal dan dari keadaan akhir, lalu dicocokkan.',
    'Jawaban bisa dipecah menjadi dua bagian yang hanya terhubung lewat satu angka.',
  ],
  pitfalls: [
    { title: 'Mencocokkan dengan semua pasangan', body: 'Dua daftar sejuta tidak boleh dipasangkan satu per satu. Gunakan binary search, dua pointer, atau map.' },
    { title: 'Jumlah kembar', body: 'Untuk menghitung banyaknya, gunakan equal_range: jumlah yang sama bisa muncul berkali-kali.' },
    { title: 'Memori', body: '2²⁰ long long hanya 8 MB, tetapi 2²⁵ sudah 256 MB. Hitung sebelum membelah tidak seimbang.' },
  ],
  sources: [
    { label: 'USACO Guide: Meet In The Middle', url: 'https://usaco.guide/gold/meet-in-the-middle' },
    { label: 'CSES: Meet in the Middle', url: 'https://cses.fi/problemset/task/1628' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array', hint: '2 sampai 6 bilangan, masing-masing 0 sampai 99.' },
    { name: 'x', label: 'Target jumlah', hint: '0 sampai 600.' },
  ],
  sample: { a: '3 5 2 7 1 4', x: '10' },
  sampleSmall: { a: '3 5 2 7', x: '10' },
  random: () => {
    const a = Array.from({ length: rand(4, 6) }, () => rand(1, 9))
    return { a: a.join(' '), x: String(a[0] + a[2] + rand(0, 3)) }
  },
  play: (raw) => toPlay(countSubsets(parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 2, 6), parseInt1(raw.x, { name: 'Target', min: 0, max: 600 })), String),
  quiz: 'Berapa banyak subset yang jumlahnya tepat sama dengan target? Posisi berbeda dihitung berbeda.',
}
export default topic
