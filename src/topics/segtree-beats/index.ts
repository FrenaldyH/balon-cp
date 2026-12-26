import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { beats } from './steps.ts'

const topic: Topic = {
  hook: 'Batasi semua angka di rentang menjadi paling besar x, dan jumlahnya tetap diketahui.',
  idea: [
    'Operasinya: untuk semua i di l..r, a[i] = min(a[i], x). Lazy biasa macet di sini, karena dari jumlah lama saja tidak bisa diketahui berapa jumlah barunya: ada angka yang terpotong, ada yang tidak.',
    'Bayangkan pajak yang hanya mengenai orang terkaya. Kalau batasnya masih di atas orang terkaya kedua, cukup tahu berapa orang yang terkaya: jumlahnya turun sebesar selisih kali banyak orangnya. Tidak perlu bertanya satu per satu.',
    'Jadi tiap simpul menyimpan nilai terbesar, banyaknya, dan nilai terbesar kedua. Kalau x ≥ terbesar, berhenti. Kalau x di antara keduanya, ubah simpul itu saja. Selain itu, turun.',
    'Turun memang mahal, tapi tiap turun seperti itu melebur dua nilai berbeda menjadi satu. Banyaknya nilai berbeda terbatas, jadi hal itu tidak bisa terjadi terus-menerus.',
  ],
  cost: { time: 'O(log n) rata-rata per operasi', space: 'O(n)', why: 'Turun lebih dalam dari biasanya selalu mengurangi banyak nilai berbeda di simpul itu, dan totalnya di awal O(n log n). Kalau ditambah operasi "tambah x di rentang", batas yang terbukti menjadi O(log² n) rata-rata.' },
  when: [
    'Ada a[i] = min(a[i], x) atau max(a[i], x) di rentang, dan ditanya jumlah.',
    'Operasi rentang yang "cepat jenuh": sisa bagi, akar, atau banyak pembagi. Turun hanya kalau masih ada yang bisa berubah.',
    'Ditanya nilai terbesar sepanjang sejarah di sebuah rentang.',
  ],
  pitfalls: [
    { title: 'Nilai kedua harus benar-benar lebih kecil', body: 'Kalau kedua anak punya terbesar yang sama, itu bukan "kedua". Yang kedua diambil dari nilai kedua masing-masing anak.' },
    { title: 'Tanda batas yang tertukar', body: 'Syarat berhenti adalah kedua < x, bukan ≤. Kalau sama, nilai kedua akan melebur dengan yang terbesar dan banyaknya menjadi salah.' },
    { title: 'Lupa menyampaikan ke anak', body: 'Terbesar milik simpul berfungsi sebagai lazy. Sebelum turun, anak yang terbesarnya melebihi milik induk harus diturunkan dulu.' },
    { title: 'Hanya maksimum yang ditanya', body: 'Kalau yang ditanya cuma nilai terbesar, lazy biasa dengan min sudah cukup. Beats dibutuhkan karena ada jumlah.' },
  ],
  sources: [
    { label: 'USACO Guide: Segment Tree Beats', url: 'https://usaco.guide/adv/segtree-beats' },
    { label: 'OI Wiki: Segment tree beats (Mandarin)', url: 'https://oi-wiki.org/ds/seg-beats/' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Angka', hint: '2 sampai 8 angka, masing-masing 0 sampai 99.' },
    { name: 'u', label: 'Pembatasan', hint: 'Satu per baris, 1 sampai 3 baris: posisi kiri, posisi kanan (dari 0), lalu batas x.', multiline: true },
  ],
  sample: { a: '5 9 2 9 7 3 8 6', u: '0 7 8\n0 5 4' },
  sampleSmall: { a: '5 9 2 9 7 3', u: '0 5 8\n0 3 4' },
  random: () => {
    const n = rand(5, 7)
    return {
      a: Array.from({ length: n }, () => rand(1, 9)).join(' '),
      u: Array.from({ length: 2 }, () => {
        const l = rand(0, 2)
        return `${l} ${rand(l + 1, n - 1)} ${rand(3, 7)}`
      }).join('\n'),
    }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Angka', min: 0, max: 99 }, 2, 8)
    const updates = parseRows(raw.u, { name: 'Pembatasan', min: 0, max: 99 }, 3, 1, 3)
    updates.forEach(([l, r], i) => {
      if (l > r || r >= a.length) throw new Error(`Pembatasan, baris ${i + 1}: rentang ${l}..${r} tidak ada. Posisinya 0 sampai ${a.length - 1}, kiri ≤ kanan.`)
    })
    return toPlay(beats(a, updates), String)
  },
  quiz: 'Berapa jumlah semua angka setelah semua pembatasan?',
}
export default topic
