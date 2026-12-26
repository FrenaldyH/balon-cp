import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { prefixSum } from './steps.ts'

const topic: Topic = {
  hook: 'Jumlah rentang mana pun, dengan satu pengurangan.',
  idea: [
    'Seperti angka kilometer di pinggir jalan tol. Jarak antara dua kota tidak perlu diukur ulang; cukup kurangkan dua angka kilometernya.',
    'p[i] mencatat jumlah i elemen pertama. Jumlah a[l] sampai a[r] adalah semua yang sampai r, dikurangi semua yang sebelum l.',
  ],
  cost: { time: 'O(n + q)', space: 'O(n)', why: 'Menyiapkan p sekali jalan, lalu tiap pertanyaan O(1). Tanpa itu, n dan q sebesar 10⁵ berarti sampai 10¹⁰ operasi.' },
  when: [
    'Banyak pertanyaan jumlah rentang, dan isinya tidak berubah.',
    'Menghitung subarray dengan jumlah tertentu: cari dua nilai p yang selisihnya pas, dibantu map.',
    'Operasi lain yang bisa dibatalkan, misalnya XOR.',
  ],
  pitfalls: [
    { title: 'Meleset satu', body: 'Dengan p sepanjang n + 1, rentang [l, r] adalah p[r + 1] − p[l]. Pilih satu gaya penulisan dan gunakan di semua soal.' },
    { title: 'Meluap', body: '2·10⁵ elemen bernilai 10⁹ berjumlah 2·10¹⁴, jauh di luar int. Simpan p sebagai long long.' },
    { title: 'Array yang berubah', body: 'Mengubah satu elemen merusak semua p setelahnya. Jika ada perubahan di antara pertanyaan, gunakan Fenwick tree atau segment tree.' },
  ],
  sources: [
    { label: 'USACO Guide: Introduction to Prefix Sums', url: 'https://usaco.guide/silver/prefix-sums' },
    { label: "Competitive Programmer's Handbook, bab 9.1", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: '2 sampai 10 bilangan, masing-masing 0 sampai 99.' },
    { name: 'range', label: 'Rentang', hint: 'Dua indeks mulai 0, kiri lalu kanan, keduanya ikut dijumlah.' },
  ],
  sample: { a: '3 1 4 1 5 9 2 6', range: '2 5' },
  sampleSmall: { a: '3 1 4 1 5', range: '1 3' },
  random: () => {
    const n = rand(5, 8)
    const l = rand(0, n - 2)
    return { a: Array.from({ length: n }, () => rand(0, 12)).join(' '), range: `${l} ${rand(l + 1, n - 1)}` }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 2, 10)
    const [l, r] = parseInts(raw.range, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (l > r) throw new Error(`Rentang: kiri (${l}) tidak boleh lebih besar dari kanan (${r}).`)
    return toPlay(prefixSum(a, l, r), String)
  },
  quiz: 'Berapa jumlah elemen pada rentang itu? Coba lewat dua nilai prefix, bukan menjumlah satu per satu.',
}
export default topic
