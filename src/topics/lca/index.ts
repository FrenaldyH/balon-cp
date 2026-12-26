import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { lca } from './steps.ts'

const topic: Topic = {
  hook: 'Temukan titik temu dua simpul dengan lompatan 1, 2, 4, 8.',
  idea: [
    'Naik satu per satu bisa butuh n langkah. Tapi setiap jarak bisa ditulis sebagai jumlah pangkat dua: 13 = 8 + 4 + 1. Kalau tiap simpul tahu leluhurnya sejauh 1, 2, 4, 8, dan seterusnya, jarak berapa pun selesai dalam log n lompatan.',
    'Samakan dulu kedalamannya. Lalu naikkan keduanya bersama, dari lompatan terbesar, hanya kalau tujuannya masih berbeda. Keduanya berhenti tepat di bawah titik temu.',
  ],
  cost: { time: 'O(n log n) + O(log n) per query', space: 'O(n log n)', why: 'Tabelnya berisi log n leluhur untuk tiap simpul. Lompatan 2^k diisi dari dua lompatan 2^(k−1).' },
  when: [
    'Jarak dua simpul di tree: depth[u] + depth[v] − 2 · depth[lca].',
    'Sesuatu di sepanjang jalur, seperti sisi terbesar: simpan juga maksimumnya di tiap lompatan.',
    'Leluhur ke-k, atau maju k langkah di graf yang tiap simpulnya punya satu tujuan.',
  ],
  pitfalls: [
    { title: 'Berhenti saat tujuan sama', body: 'Tujuan yang sama memang leluhur bersama, tapi mungkin terlalu tinggi. Lompat hanya kalau berbeda, lalu jawab dengan induknya.' },
    { title: 'Melompati akar', body: 'Buat akar menjadi leluhur dirinya sendiri, supaya lompatan yang terlalu jauh tetap berhenti di akar.' },
    { title: 'Rekursi terlalu dalam', body: 'Tree berbentuk rantai dengan 10⁶ simpul bisa menghabiskan stack saat DFS rekursif. Kode di sini memakai urutan BFS.' },
  ],
  sources: [
    { label: 'cp-algorithms: LCA, binary lifting', url: 'https://cp-algorithms.com/graph/lca_binary_lifting.html' },
    { label: 'USACO Guide: Binary Jumping', url: 'https://usaco.guide/plat/binary-jump' },
  ],
  code,
  fields: [
    { name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '2 sampai 15 bilangan. Simpul 1 adalah akar, dan induk harus bernomor lebih kecil.' },
    { name: 'pair', label: 'Dua simpul', hint: 'Simpul yang dicari titik temunya.' },
  ],
  sample: { parents: '1 1 2 2 3 4 5 7 8 6 9 3', pair: '12 10' },
  sampleSmall: { parents: '1 1 2 4 4 5 6 7', pair: '9 8' },
  random: () => {
    const n = rand(9, 13)
    const parents = Array.from({ length: n - 1 }, (_, i) => rand(Math.max(1, i - 1), i + 1))
    const a = rand(2, n)
    return { parents: parents.join(' '), pair: `${a} ${((a + rand(1, n - 1) - 1) % n) + 1}` }
  },
  play: (raw) => {
    const parents = parseInts(raw.parents, { name: 'Induk', min: 1, max: 15 }, 2, 15)
    parents.forEach((p, i) => {
      if (p > i + 1) throw new Error(`Induk simpul ${i + 2} adalah ${p}. Seharusnya bernomor lebih kecil dari ${i + 2}.`)
    })
    const [a, b] = parseInts(raw.pair, { name: 'Dua simpul', min: 1, max: parents.length + 1 }, 2, 2)
    return toPlay(lca(parents, a, b), String)
  },
  quiz: 'Simpul berapa leluhur bersama terdekat (LCA) dari dua simpul itu?',
}
export default topic
