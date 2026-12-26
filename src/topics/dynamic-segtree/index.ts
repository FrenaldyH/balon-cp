import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { SIZE, sparseSum } from './steps.ts'

const topic: Topic = {
  hook: 'Segment tree untuk indeks sampai 10⁹, tanpa menyediakan 10⁹ tempat.',
  idea: [
    'Segment tree biasa menyiapkan semua simpul di awal. Kalau posisinya sampai 10⁹, memorinya tidak cukup, padahal yang benar-benar dipakai mungkin hanya 10⁵ titik.',
    'Jadi buat simpul saat pertama kali dibutuhkan. Seperti folder di komputer: folder untuk tahun 2087 tidak perlu ada sampai ada file untuk disimpan di sana.',
    'Karena simpulnya dibuat tidak berurutan, anak dari v tidak lagi di 2v dan 2v + 1. Tiap simpul menyimpan sendiri nomor anak kiri dan kanannya. Nomor 0 berarti belum ada, dan jumlahnya pasti 0.',
  ],
  cost: { time: 'O(log C) per operasi', space: 'O(q log C)', why: 'C adalah besarnya rentang posisi. Tiap penambahan membuat paling banyak satu jalur baru: sekitar 30 simpul untuk C = 10⁹.' },
  when: [
    'Posisi sampai 10⁹ dan query harus dijawab langsung, jadi kompresi koordinat tidak bisa dipakai.',
    'Butuh banyak segment tree kecil, misalnya satu per warna atau satu per simpul, yang nanti digabung.',
    'Dasar untuk persistent segment tree dan segment tree di dalam segment tree.',
  ],
  pitfalls: [
    { title: 'Padahal bisa dikompres', body: 'Kalau semua query boleh dibaca dulu, kompresi koordinat dengan Fenwick tree lebih cepat dan jauh lebih hemat memori.' },
    { title: 'Referensi yang mati', body: 'push_back bisa memindahkan seluruh vector. Jangan menyimpan referensi ke t[v] melewati pembuatan simpul baru.' },
    { title: 'Batas memori', body: '2·10⁵ operasi × 30 simpul = 6 juta simpul, sekitar 100 MB dengan ukuran simpul di sini. Hitung dulu sebelum menulis.' },
  ],
  sources: [
    { label: 'cp-algorithms: Segment Tree, dynamic', url: 'https://cp-algorithms.com/data_structures/segment_tree.html' },
    { label: 'USACO Guide: Sparse Segment Trees', url: 'https://usaco.guide/plat/sparse-segtree' },
  ],
  code,
  fields: [
    { name: 'p', label: 'Titik', hint: `Satu per baris, 1 sampai 5 titik: posisi (0 sampai ${SIZE - 1}) lalu nilai (0 sampai 99).`, multiline: true },
    { name: 'q', label: 'Rentang yang dijumlah', hint: `Dua posisi 0 sampai ${SIZE - 1}, kiri lalu kanan.` },
  ],
  sample: { p: '5 4\n12 7\n6 2\n13 3', q: '4 12' },
  sampleSmall: { p: '5 4\n12 7\n6 2', q: '4 12' },
  random: () => {
    const l = rand(0, 8)
    return { p: Array.from({ length: rand(3, 4) }, () => `${rand(0, SIZE - 1)} ${rand(1, 9)}`).join('\n'), q: `${l} ${rand(l + 3, SIZE - 1)}` }
  },
  play: (raw) => {
    const points = parseRows(raw.p, { name: 'Titik', min: 0, max: 99 }, 2, 1, 5)
    points.forEach(([p], i) => {
      if (p >= SIZE) throw new Error(`Titik, baris ${i + 1}: posisi ${p} di luar batas 0 sampai ${SIZE - 1}.`)
    })
    const range = parseInts(raw.q, { name: 'Rentang', min: 0, max: SIZE - 1 }, 2, 2)
    if (range[0] > range[1]) throw new Error('Rentang: posisi kiri harus ≤ posisi kanan.')
    return toPlay(sparseSum(points, range), String)
  },
  quiz: 'Berapa jumlah nilai di rentang posisi itu?',
}
export default topic
