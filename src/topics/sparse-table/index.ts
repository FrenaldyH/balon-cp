import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { sparseMin } from './steps.ts'

const topic: Topic = {
  hook: 'Minimum rentang dalam O(1), selama arraynya tidak berubah.',
  idea: [
    'Hitung lebih dulu nilai terkecil semua blok yang panjangnya pangkat dua: 1, 2, 4, 8, dan seterusnya. Tiap blok adalah gabungan dua blok setengahnya, jadi satu baris dihitung dari baris sebelumnya.',
    'Rentang sepanjang apa pun bisa ditutup dua blok yang sama panjang: satu menempel di ujung kiri, satu di ujung kanan. Seperti menutup meja dengan dua taplak yang boleh bertumpuk.',
    'Bertumpuk tidak masalah untuk minimum, karena menghitung angka yang sama dua kali tidak mengubah hasilnya. Untuk jumlah, cara ini salah.',
  ],
  cost: { time: 'O(n log n), lalu O(1)', space: 'O(n log n)', why: 'Ada sekitar log₂ n baris berisi paling banyak n angka, dan tiap pertanyaan membaca dua angka.' },
  when: [
    'Minimum, maksimum, atau GCD rentang, dengan banyak pertanyaan dan array yang tetap.',
    'LCA lewat Euler tour, atau LCP lewat suffix array.',
    'Melompat 2ᵏ langkah sekaligus: tabelnya sama, isinya tujuan lompatan.',
  ],
  pitfalls: [
    { title: 'Dipakai untuk jumlah', body: 'Bagian yang bertumpuk terhitung dua kali. Untuk jumlah gunakan prefix sum.' },
    { title: 'Array berubah', body: 'Satu perubahan memengaruhi banyak blok. Gunakan segment tree.' },
    { title: 'Memori', body: 'Untuk n = 10⁶ ada sekitar 20 baris: 80 MB dengan int. Hitung dulu sebelum memakai long long.' },
  ],
  sources: [
    { label: 'cp-algorithms: Sparse table', url: 'https://cp-algorithms.com/data_structures/sparse-table.html' },
    { label: 'CSES: Static Range Minimum Queries', url: 'https://cses.fi/problemset/task/1647' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array', hint: '2 sampai 10 bilangan, masing-masing 0 sampai 99.' },
    { name: 'range', label: 'Rentang: kiri dan kanan', hint: 'Indeks mulai dari 0, kedua ujung termasuk.' },
  ],
  sample: { a: '7 2 9 4 6 1 8 5 3', range: '1 7' },
  sampleSmall: { a: '7 5 9 4 6 8', range: '1 5' },
  random: () => {
    const n = rand(7, 10)
    const l = rand(0, 2)
    return { a: Array.from({ length: n }, () => rand(1, 30)).join(' '), range: `${l} ${rand(l + 3, n - 1)}` }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 2, 10)
    const [l, r] = parseInts(raw.range, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (l > r) throw new Error(`Rentang: ujung kiri ${l} melewati ujung kanan ${r}.`)
    return toPlay(sparseMin(a, [l, r]), String)
  },
  quiz: 'Berapa nilai terkecil di rentang itu?',
}
export default topic
