import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { persistent, SIZE } from './steps.ts'

const topic: Topic = {
  hook: 'Ubah datanya, tetapi semua versi lama tetap bisa dibaca.',
  idea: [
    'Kadang pertanyaannya tentang masa lalu: "berapa jumlahnya sebelum perubahan ke-7?". Menyalin seluruh tree tiap kali ada perubahan terlalu mahal.',
    'Perhatikan bahwa satu perubahan hanya menyentuh satu jalur dari akar ke daun. Jadi salin jalur itu saja, dan sisanya menunjuk ke simpul lama. Seperti edisi revisi buku yang hanya mencetak ulang satu halaman, dan halaman lainnya memakai cetakan lama.',
    'Tiap versi punya akarnya sendiri. Membaca versi 3 berarti mulai dari akar versi 3, lalu turun seperti biasa.',
    'Ada pemakaian yang mengejutkan: masukkan elemen array satu per satu, dan jadikan tiap awalan satu versi. Versi r dikurangi versi l − 1 adalah isi rentang l..r, sehingga angka terkecil ke-k di rentang mana pun ditemukan dalam O(log n).',
  ],
  cost: { time: 'O(log n) per perubahan dan per pertanyaan', space: 'O(n + q log n)', why: 'Tiap perubahan membuat satu simpul baru di tiap tingkat. Untuk n = 2·10⁵ itu sekitar 19 simpul, bukan 400.000.' },
  when: [
    'Pertanyaan menyebut versi atau waktu yang sudah lewat, dan harus dijawab langsung.',
    'Angka terkecil ke-k, atau banyak angka di antara x dan y, di rentang l..r tanpa perubahan.',
    'Tiap simpul tree butuh segment tree sendiri yang hampir sama dengan milik induknya.',
  ],
  pitfalls: [
    { title: 'Memori', body: '2·10⁵ perubahan × 19 simpul × 16 byte sekitar 60 MB. Jika batasnya ketat, simpan jumlah sebagai int, dan panggil reserve di awal supaya vector tidak berpindah-pindah.' },
    { title: 'Mengubah simpul lama', body: 'Satu saja t[old].sum += x akan merusak semua versi yang berbagi simpul itu. Yang boleh diubah hanya simpul yang baru dibuat.' },
    { title: 'Lazy propagation', body: 'Menurunkan lazy berarti menyalin kedua anak, dan memorinya membengkak. Lebih baik lazy tidak diturunkan: tambahkan saat membaca sambil lewat.' },
    { title: 'Nilainya sampai 10⁹', body: 'Untuk pertanyaan ke-k, posisi di tree adalah nilai. Kompres dulu nilainya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Segment Tree, bagian persistent', url: 'https://cp-algorithms.com/data_structures/segment_tree.html' },
    { label: 'USACO Guide: Persistent Data Structures', url: 'https://usaco.guide/adv/persistent' },
    { label: 'CSES: Range Queries and Copies', url: 'https://cses.fi/problemset/task/1737' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Isi versi 0', hint: `Tepat ${SIZE} angka, masing-masing 0 sampai 99.` },
    { name: 'u', label: 'Perubahan', hint: 'Satu per baris, 1 sampai 3 baris: versi asal, posisi (0 sampai 3), lalu tambahannya. Baris ke-i membuat versi i.', multiline: true },
    { name: 'q', label: 'Pertanyaan', hint: 'Tiga angka: versi, posisi kiri, posisi kanan.' },
  ],
  sample: { a: '3 1 4 2', u: '0 2 5\n1 1 6\n0 3 7', q: '1 1 3' },
  sampleSmall: { a: '3 1 4 2', u: '0 2 5\n0 1 6', q: '1 1 3' },
  random: () => {
    const count = rand(2, 3)
    const l = rand(0, SIZE - 1)
    return {
      a: Array.from({ length: SIZE }, () => rand(1, 9)).join(' '),
      u: Array.from({ length: count }, (_, i) => `${rand(0, i)} ${rand(0, SIZE - 1)} ${rand(1, 9)}`).join('\n'),
      q: `${rand(0, count)} ${l} ${rand(l, SIZE - 1)}`,
    }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Isi versi 0', min: 0, max: 99 }, SIZE, SIZE)
    const updates = parseRows(raw.u, { name: 'Perubahan', min: 0, max: 99 }, 3, 1, 3)
    updates.forEach(([from, p], i) => {
      if (from > i) throw new Error(`Perubahan, baris ${i + 1}: versi ${from} belum ada. Yang sudah ada 0 sampai ${i}.`)
      if (p >= SIZE) throw new Error(`Perubahan, baris ${i + 1}: posisi ${p} di luar batas 0 sampai ${SIZE - 1}.`)
    })
    const q = parseInts(raw.q, { name: 'Pertanyaan', min: 0, max: SIZE - 1 }, 3, 3)
    if (q[0] > updates.length) throw new Error(`Pertanyaan: versi ${q[0]} tidak ada. Versi terakhir ${updates.length}.`)
    if (q[1] > q[2]) throw new Error('Pertanyaan: posisi kiri harus ≤ posisi kanan.')
    return toPlay(persistent(a, updates, q), String)
  },
  quiz: 'Berapa jumlah angka di rentang itu, pada versi yang ditanyakan?',
}
export default topic
