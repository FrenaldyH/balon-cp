import { edgeText, parseEdges, type WeightedEdge } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { minCut } from './steps.ts'

/** Random network from left to right, with wide pipes at both ends so that the cut lies inside. */
function randomNetwork() {
  const n = rand(5, 7)
  const edges = new Map<string, WeightedEdge>()
  const add = (a: number, b: number, hi: number) => a !== b && !edges.has(`${b} ${a}`) && edges.set(`${a} ${b}`, [a, b, rand(1, hi)])
  for (let v = 2; v < n; v++) {
    add(v <= 3 ? 1 : v - 2, v, 9)
    add(v, v + 2 >= n ? n : v + 2, 6)
  }
  add(2, 3, 5)
  add(rand(2, n - 2), n - 1, 5)
  return { n: String(n), edges: edgeText([...edges.values()]) }
}

const topic: Topic = {
  hook: 'Cara termurah memisahkan dua titik.',
  idea: [
    'Polisi ingin menutup jalan supaya perampok di s tidak bisa mencapai pelabuhan t. Tiap jalan punya biaya penutupan. Jalan mana yang ditutup supaya totalnya paling murah?',
    'Aliran memberi batas bawah: jika 7 liter bisa mengalir dari s ke t, pipa yang ditutup harus sanggup menahan 7 liter itu. Jadi tidak ada potongan yang lebih murah dari aliran maksimum.',
    'Dan batas itu selalu tercapai. Setelah aliran maksimum, warnai semua simpul yang masih terjangkau dari s. Semua pipa yang keluar dari wilayah itu pasti penuh, dan totalnya tepat sebesar aliran. Itulah potongannya.',
  ],
  cost: { time: 'O(V² E)', space: 'O(V + E)', why: 'Hampir semuanya untuk mencari aliran maksimum dengan Dinic. Mencari potongannya hanya satu BFS tambahan.' },
  when: [
    'Memisahkan dua titik, atau menutup jalan sesedikit mungkin.',
    'Tiap benda memilih satu dari dua kubu, dan ada denda untuk pasangan yang berbeda kubu.',
    'Memilih proyek yang untung tetapi butuh alat yang mahal: proyek di sisi s, alat di sisi t, dan prasyarat berkapasitas tak hingga.',
  ],
  pitfalls: [
    { title: 'Memotong semua pipa penuh', body: 'Pipa penuh belum tentu bagian potongan. Yang dipotong hanya yang berangkat dari simpul terjangkau ke simpul yang tidak terjangkau.' },
    { title: 'Pipa arah sebaliknya', body: 'Sisi dari wilayah t ke wilayah s tidak dihitung dan tidak perlu ditutup, karena tidak membantu s mencapai t.' },
    { title: 'Tak hingga yang terlalu besar', body: 'Untuk sisi yang tidak boleh dipotong, gunakan angka yang lebih besar dari jumlah semua kapasitas lain, tetapi jangan LLONG_MAX: penjumlahannya bisa meluap.' },
  ],
  sources: [
    { label: 'USACO Guide: Minimum Cut', url: 'https://usaco.guide/adv/min-cut' },
    { label: 'cp-algorithms: Edmonds-Karp, max-flow min-cut theorem', url: 'https://cp-algorithms.com/graph/edmonds_karp.html' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8. s = simpul 1, t = simpul terakhir.' },
    { name: 'edges', label: 'Pipa satu arah', hint: 'Satu pipa per baris, paling banyak 14: dari ke kapasitas. Kapasitas 1 sampai 99.', multiline: true },
  ],
  sample: { n: '6', edges: '1 2 9\n1 3 4\n2 4 3\n3 2 2\n2 5 2\n3 5 6\n4 6 5\n5 6 4' },
  sampleSmall: { n: '5', edges: '1 2 9\n1 3 4\n2 4 3\n2 3 2\n3 5 5\n4 5 6' },
  random: randomNetwork,
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(minCut(n, parseEdges(raw.edges, n, 14, true)), (cut) => String(cut.reduce((sum, [, , c]) => sum + c, 0)))
  },
  quiz: 'Berapa total kapasitas terkecil yang harus ditutup supaya s (simpul 1) tidak bisa mencapai t (simpul terakhir)?',
}
export default topic
