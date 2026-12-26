import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { blockSum } from './steps.ts'

const topic: Topic = {
  hook: 'Potong array menjadi blok sebesar √n, lalu bekerja per blok.',
  idea: [
    'Menghitung uang receh satu per satu itu lama. Lebih cepat kalau sudah dibungkus per seratus: hitung bungkusnya, lalu receh sisanya saja.',
    'Bagi array menjadi blok berisi √n elemen dan simpan jumlah tiap blok. Rentang apa pun terdiri dari beberapa blok utuh di tengah dan sisa pendek di dua ujung.',
    'Kenapa √n? Blok yang kecil berarti banyak blok, blok yang besar berarti sisa yang panjang. Di √n keduanya sama-sama paling banyak √n.',
  ],
  cost: { time: 'O(1) per perubahan, O(√n) per query', space: 'O(n)', why: 'Paling banyak √n blok utuh, ditambah kurang dari 2√n elemen di kedua ujung. Untuk n = 2·10⁵ itu sekitar 1.300 langkah.' },
  when: [
    'Operasi yang sulit digabung di segment tree, tapi mudah dihitung untuk satu blok.',
    'Perubahan jauh lebih sering daripada query, atau sebaliknya: biayanya bisa digeser.',
    'Pembagian kasus "berat" dan "ringan": nilai yang muncul lebih dari √n kali paling banyak ada √n jenis.',
  ],
  pitfalls: [
    { title: 'Kiri dan kanan di blok yang sama', body: 'Versi dengan tiga perulangan terpisah sering menghitung dobel di kasus ini. Satu perulangan seperti di sini tidak perlu kasus khusus.' },
    { title: 'Terlalu percaya √n', body: 'Kalau kerja per blok lebih mahal daripada kerja per elemen, ukuran terbaiknya bukan √n. Jadikan konstanta, lalu coba beberapa nilai.' },
    { title: 'Dipakai saat segment tree cukup', body: 'Untuk jumlah dan minimum biasa, segment tree lebih cepat. Simpan teknik ini untuk soal yang tidak bisa digabung.' },
  ],
  sources: [
    { label: 'cp-algorithms: Sqrt Decomposition', url: 'https://cp-algorithms.com/data_structures/sqrt_decomposition.html' },
    { label: 'USACO Guide: Square Root Decomposition', url: 'https://usaco.guide/plat/sqrt' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: '4 sampai 12 bilangan, 0 sampai 99.' },
    { name: 'set', label: 'Perubahan', hint: 'Indeks (mulai 0) lalu nilai barunya.' },
    { name: 'ask', label: 'Rentang yang dijumlah', hint: 'Dua indeks, kiri lalu kanan, keduanya ikut.' },
  ],
  sample: { a: '4 7 2 9 1 5 3 8 6', set: '4 6', ask: '1 7' },
  sampleSmall: { a: '4 7 2 9 1 5 3', set: '4 6', ask: '2 6' },
  random: () => {
    const l = rand(0, 3)
    return { a: Array.from({ length: 9 }, () => rand(1, 12)).join(' '), set: `${rand(0, 8)} ${rand(1, 20)}`, ask: `${l} ${rand(l + 3, 8)}` }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 4, 12)
    const set = parseInts(raw.set, { name: 'Perubahan', min: 0, max: 99 }, 2, 2)
    const range = parseInts(raw.ask, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (set[0] >= a.length) throw new Error(`Perubahan: indeks ${set[0]} di luar array, paling besar ${a.length - 1}.`)
    if (range[0] > range[1]) throw new Error('Rentang: indeks kiri harus ≤ indeks kanan.')
    return toPlay(blockSum(a, set, range), String)
  },
  quiz: 'Berapa jumlah rentang itu setelah perubahan?',
}
export default topic
