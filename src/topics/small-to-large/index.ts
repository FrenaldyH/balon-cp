import { parseParents, randomParents } from '../../engine/graph.ts'
import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { coloursBelow } from './steps.ts'

const topic: Topic = {
  hook: 'Menggabungkan banyak kumpulan dengan murah: selalu tuang yang kecil ke yang besar.',
  idea: [
    'Untuk tahu ada berapa warna di tiap subtree, kumpulan warna anak-anak harus digabung ke induknya. Kalau tiap kali disalin utuh, tree berbentuk rantai membuat kita menyalin 1 + 2 + 3 + … elemen.',
    'Saat menyatukan dua kotak mainan, orang yang malas akan menuang kotak yang hampir kosong ke kotak yang penuh. Itu saja triknya.',
    'Kenapa cukup? Setiap kali sebuah elemen dituang, kumpulan tempatnya tinggal menjadi paling sedikit dua kali lebih besar dari sebelumnya, kalau elemen kembar ikut dihitung. Menggandakan dari 1 sampai n hanya bisa log₂ n kali.',
  ],
  cost: { time: 'O(n log² n)', space: 'O(n)', why: 'Tiap elemen dituang paling banyak log₂ n kali, dan tiap penuangan ke std::set butuh O(log n).' },
  when: [
    'Pertanyaan untuk semua subtree: banyak warna, warna terbanyak, atau nilai terkecil yang belum ada.',
    'Komponen graf yang bergabung satu per satu, dan tiap komponen menyimpan daftar.',
    'Mencari pasangan di jalur lewat simpul u: cocokkan isi kumpulan kecil dengan isi kumpulan besar.',
  ],
  pitfalls: [
    { title: 'Menyalin set', body: 'swap pada std::set hanya menukar pointer. Menulis big = small malah menyalin semuanya, dan keunggulannya hilang.' },
    { title: 'Mengambil jawaban terlambat', body: 'Setelah kumpulan milik v dipindah ke induknya, isinya bukan milik v lagi. Catat jawaban v sebelum digabung.' },
    { title: 'Nilai yang bergeser', body: 'Kalau semua isi kumpulan harus bertambah saat naik (misalnya jarak), jangan ubah satu per satu. Simpan satu angka geseran untuk seluruh kumpulan.' },
  ],
  sources: [
    { label: 'USACO Guide: Small-To-Large Merging', url: 'https://usaco.guide/plat/merging' },
    { label: 'CSES: Distinct Colors', url: 'https://cses.fi/problemset/task/1139' },
  ],
  code,
  fields: [
    { name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '1 sampai 9 bilangan. Simpul 1 adalah akar, dan induk harus bernomor lebih kecil.' },
    { name: 'c', label: 'Warna simpul 1, 2, 3, …', hint: 'Satu lebih banyak dari daftar induk, masing-masing 1 sampai 99.' },
  ],
  sample: { parents: '1 1 2 2 3 5 5', c: '4 2 1 3 2 1 5 4' },
  sampleSmall: { parents: '1 1 2 2 3', c: '4 2 1 3 2 1' },
  random: () => {
    const n = rand(6, 9)
    return { parents: randomParents(n, 3).join(' '), c: Array.from({ length: n }, () => rand(1, 5)).join(' ') }
  },
  play: (raw) => {
    const parents = parseParents(raw.parents, 1, 9)
    const n = parents.length + 1
    return toPlay(coloursBelow(parents, parseInts(raw.c, { name: 'Warna', min: 1, max: 99 }, n, n)), (v) => String(v.moves))
  },
  quiz: 'Berapa warna yang dituang seluruhnya, dari penggabungan pertama sampai terakhir?',
}
export default topic
