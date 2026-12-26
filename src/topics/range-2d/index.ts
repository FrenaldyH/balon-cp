import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { rectangleSum } from './steps.ts'

const topic: Topic = {
  hook: 'Jumlah persegi panjang di grid yang isinya terus berubah.',
  idea: [
    'Prefix sum 2D menjawab jumlah persegi panjang dalam O(1), tetapi satu perubahan memaksa hampir seluruh tabel dihitung ulang. Fenwick tree menyelesaikan masalah yang sama untuk satu dimensi.',
    'Untuk dua dimensi, pasang Fenwick tree di dalam Fenwick tree: baris memilih baris mana saja yang disentuh, lalu di tiap baris itu kolomnya bekerja seperti biasa. Kodenya hanya bertambah satu perulangan.',
    'Kotak t[i][j] menutup blok yang berakhir di (i, j), setinggi bit terkecil dari i dan selebar bit terkecil dari j. Persegi panjang bebas didapat dari empat jumlah yang mulai di pojok, sama seperti prefix sum 2D.',
  ],
  cost: { time: 'O(log n · log m) per operasi', space: 'O(n · m)', why: 'Paling banyak log n baris, masing-masing paling banyak log m kolom. Untuk grid 1000 × 1000 itu sekitar 100 langkah.' },
  when: [
    'Grid sampai sekitar 2000 × 2000 dengan perubahan dan jumlah persegi panjang yang bercampur.',
    'Menghitung titik (x, y) yang memenuhi dua batas sekaligus, dengan koordinat kecil atau sudah dikompres.',
    'DP yang mencari nilai terbaik dari semua keadaan dengan dua ukuran yang lebih kecil.',
  ],
  pitfalls: [
    { title: 'Grid terlalu besar', body: 'Koordinat sampai 10⁵ di kedua arah berarti 10¹⁰ kotak. Jika query boleh dibaca dulu, sapu satu dimensi dan gunakan Fenwick biasa untuk yang lain.' },
    { title: 'Indeks 0', body: 'Bit terkecil dari 0 adalah 0, jadi perulangan naik dari 0 tidak pernah selesai. Mulai dari 1 di kedua arah.' },
    { title: 'Set, bukan add', body: 'Jika soal meminta mengganti nilai, simpan nilai lamanya dan tambahkan selisihnya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Fenwick Tree, 2D', url: 'https://cp-algorithms.com/data_structures/fenwick.html' },
    { label: 'USACO Guide: 2D Range Queries', url: 'https://usaco.guide/plat/2DRQ' },
  ],
  code,
  fields: [
    { name: 'g', label: 'Grid', hint: '4 baris, masing-masing 4 bilangan 0 sampai 20.', multiline: true },
    { name: 'add', label: 'Penambahan', hint: 'Baris, kolom (mulai 1), lalu nilai yang ditambahkan (1 sampai 20).' },
    { name: 'q', label: 'Persegi panjang', hint: 'Baris atas, kolom kiri, baris bawah, kolom kanan.' },
  ],
  sample: { g: '3 1 4 1\n5 9 2 6\n5 3 5 8\n9 7 9 3', add: '2 3 5', q: '2 2 3 4' },
  random: () => {
    const [r, c] = [rand(1, 3), rand(1, 3)]
    return { g: Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => rand(0, 9)).join(' ')).join('\n'), add: `${rand(1, 3)} ${rand(1, 3)} ${rand(1, 9)}`, q: `${r} ${c} ${rand(r, 4)} ${rand(c + 1, 4)}` }
  },
  play: (raw) => {
    const g = parseRows(raw.g, { name: 'Grid', min: 0, max: 20 }, 4, 4, 4)
    const add = parseInts(raw.add, { name: 'Penambahan', min: 1, max: 20 }, 3, 3)
    if (add[0] > 4 || add[1] > 4) throw new Error('Penambahan: baris dan kolom paling besar 4.')
    const q = parseInts(raw.q, { name: 'Persegi panjang', min: 1, max: 4 }, 4, 4)
    if (q[0] > q[2] || q[1] > q[3]) throw new Error('Persegi panjang: baris atas harus ≤ baris bawah, dan kolom kiri ≤ kolom kanan.')
    return toPlay(rectangleSum(g, add, q), String)
  },
  quiz: 'Berapa jumlah persegi panjang itu setelah penambahan?',
}
export default topic
