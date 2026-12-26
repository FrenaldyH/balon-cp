import { parseParents, randomParents } from '../../engine/graph.ts'
import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { pathSum } from './steps.ts'

const topic: Topic = {
  hook: 'Potong tree menjadi rantai, supaya jalur mana pun hanya terdiri dari beberapa rentang.',
  idea: [
    'Euler tour membuat subtree menjadi satu rentang, tetapi jalur antara dua simpul tetap terpencar. Heavy-light decomposition menyelesaikan kebalikannya.',
    'Tiap simpul memilih satu anak berat, yaitu anak dengan subtree terbesar. Sambungan ke anak berat membentuk rantai panjang, seperti jalan tol, dan sambungan lainnya seperti jalan kecil. Tiap rantai disimpan berurutan di array.',
    'Setiap kali turun lewat jalan kecil, ukuran subtree menjadi paling banyak setengahnya. Jadi dari akar ke simpul mana pun hanya ada paling banyak log₂ n jalan kecil, dan sebuah jalur hanya menyentuh sekitar 2 log₂ n rantai.',
  ],
  cost: { time: 'O(log² n) per jalur, O(log n) per perubahan', space: 'O(n)', why: 'Ada O(log n) rantai di sebuah jalur, dan tiap rantai menjadi satu query segment tree seharga O(log n).' },
  when: [
    'Nilai simpul atau sisi berubah, dan yang ditanya jumlah atau maksimum di sebuah jalur.',
    'Mengubah semua simpul di sebuah jalur: gunakan segment tree dengan lazy propagation.',
    'DP di tree dengan perubahan: simpan sumbangan anak ringan, lalu gabungkan sepanjang rantai.',
  ],
  pitfalls: [
    { title: 'Naik dari simpul yang salah', body: 'Bandingkan kedalaman kepala rantai, bukan kedalaman u dan v. Simpul yang lebih dalam bisa saja berada di rantai yang mulai lebih tinggi.' },
    { title: 'Nilai di sisi', body: 'Simpan nilai sisi di simpul anaknya, lalu di rantai terakhir lewati titik temunya, karena sisi di atasnya bukan bagian jalur.' },
    { title: 'Query subtree sekaligus', body: 'Penomoran di sini hanya menjamin rantai berurutan. Untuk query subtree juga, beri nomor lewat DFS yang mengunjungi anak berat lebih dulu.' },
  ],
  sources: [
    { label: 'cp-algorithms: Heavy-light decomposition', url: 'https://cp-algorithms.com/graph/hld.html' },
    { label: 'USACO Guide: Heavy-Light Decomposition', url: 'https://usaco.guide/plat/hld' },
  ],
  code,
  fields: [
    { name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '1 sampai 10 bilangan. Simpul 1 adalah akar, dan induk harus bernomor lebih kecil.' },
    { name: 'w', label: 'Nilai simpul 1, 2, 3, …', hint: 'Satu lebih banyak dari daftar induk, masing-masing 1 sampai 99.' },
    { name: 'pair', label: 'Ujung jalur', hint: 'Dua nomor simpul.' },
  ],
  sample: { parents: '1 1 2 2 3 4 5 5', w: '3 1 4 1 5 9 2 6 5', pair: '9 6' },
  sampleSmall: { parents: '1 1 2 2 3 4', w: '3 1 4 1 5 9 2', pair: '5 6' },
  random: () => {
    const n = rand(8, 10)
    const a = rand(4, n)
    return { parents: randomParents(n, 4).join(' '), w: Array.from({ length: n }, () => rand(1, 9)).join(' '), pair: `${a} ${((a + rand(1, n - 1) - 1) % n) + 1}` }
  },
  play: (raw) => {
    const parents = parseParents(raw.parents, 1, 10)
    const n = parents.length + 1
    const w = parseInts(raw.w, { name: 'Nilai simpul', min: 1, max: 99 }, n, n)
    const [a, b] = parseInts(raw.pair, { name: 'Ujung jalur', min: 1, max: n }, 2, 2)
    return toPlay(pathSum(parents, w, a, b), String)
  },
  quiz: 'Berapa jumlah nilai di jalur itu, kedua ujungnya ikut dihitung?',
}
export default topic
