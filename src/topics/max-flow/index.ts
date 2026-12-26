import { edgeText, parseEdges, type WeightedEdge } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { maxFlow } from './steps.ts'

/** Random network from left to right: every middle node gets a way in and a way out. */
function randomNetwork() {
  const n = rand(5, 7)
  const edges = new Map<string, WeightedEdge>()
  const add = (a: number, b: number) => a !== b && !edges.has(`${b} ${a}`) && edges.set(`${a} ${b}`, [a, b, rand(1, 9)])
  for (let v = 2; v < n; v++) {
    add(v <= 3 ? 1 : v - 2, v)
    add(v, v + 2 >= n ? n : v + 2)
  }
  add(2, 3)
  add(rand(2, n - 2), n - 1)
  return { n: String(n), edges: edgeText([...edges.values()]) }
}

const topic: Topic = {
  hook: 'Berapa banyak yang bisa mengalir dari sumber ke tujuan?',
  idea: [
    'Anggap sisi sebagai pipa dengan kapasitas. Cari jalur dari s ke t yang masih punya ruang, kirim sebanyak pipa tersempitnya, ulangi sampai tidak ada jalur lagi.',
    'Kuncinya sisi balik: mengirim 3 lewat u → v membuka 3 di arah v → u. Lewat arah balik berarti membatalkan aliran lama dan mengalihkannya. Tanpa ini, satu pilihan jalur yang buruk tidak bisa diperbaiki.',
    'Dinic membuatnya cepat dengan BFS: di tiap babak hanya jalur terpendek yang dipakai, dan panjangnya selalu bertambah antarbabak.',
  ],
  cost: { time: 'O(V² E)', space: 'O(V + E)', why: 'Babaknya kurang dari V, dan tiap babak O(V E). Untuk bipartite matching jauh lebih cepat: O(E √V).' },
  when: [
    'Memasangkan dua kelompok: murid dan bangku, pekerja dan tugas.',
    'Banyak jalur yang tidak berbagi sisi: beri kapasitas 1.',
    'Memisahkan dua titik dengan biaya terkecil: potongan minimum sama dengan aliran maksimum.',
  ],
  pitfalls: [
    { title: 'Lupa sisi balik', body: 'Hasilnya bergantung pada urutan jalur dan sering kurang dari maksimum. Tekan putar di contoh dan perhatikan babak kedua.' },
    { title: 'Sisi dua arah', body: 'Untuk jalan dua arah, beri kapasitas yang sama di kedua arah. Tidak perlu empat sisi: isi saja kapasitas sisi balik.' },
    { title: 'Batas pada simpul', body: 'Kapasitas hanya ada di sisi. Kalau simpul yang dibatasi, pecah menjadi dua simpul (masuk dan keluar) yang dihubungkan sisi berkapasitas itu.' },
  ],
  sources: [
    { label: "cp-algorithms: Dinic's algorithm", url: 'https://cp-algorithms.com/graph/dinic.html' },
    { label: 'cp-algorithms: Ford-Fulkerson and Edmonds-Karp', url: 'https://cp-algorithms.com/graph/edmonds_karp.html' },
    { label: 'USACO Guide: Maximum Flow', url: 'https://usaco.guide/adv/max-flow' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8. s = simpul 1, t = simpul terakhir.' },
    { name: 'edges', label: 'Pipa satu arah', hint: 'Satu pipa per baris, paling banyak 14: dari ke kapasitas. Kapasitas 1 sampai 99.', multiline: true },
  ],
  sample: { n: '7', edges: '1 2 4\n1 3 4\n2 5 4\n3 5 4\n5 7 4\n2 4 3\n4 6 3\n6 7 3' },
  random: randomNetwork,
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(maxFlow(n, parseEdges(raw.edges, n, 14, true)), String)
  },
  quiz: 'Berapa aliran maksimum dari s (simpul 1) ke t (simpul terakhir)?',
}
export default topic
