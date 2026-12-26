import { edgeText, parseGraph } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { minCostFlow } from './steps.ts'

/** Random network from left to right with small capacities, so that several paths are needed. */
function randomNetwork() {
  const n = rand(5, 6)
  const edges = new Map<string, number[]>()
  const add = (a: number, b: number) => a !== b && !edges.has(`${b} ${a}`) && edges.set(`${a} ${b}`, [a, b, rand(1, 4), rand(1, 9)])
  for (let v = 2; v < n; v++) {
    add(v <= 3 ? 1 : v - 2, v)
    add(v, v + 2 >= n ? n : v + 2)
  }
  add(2, 3)
  add(rand(2, n - 2), n - 1)
  return { n: String(n), edges: edgeText([...edges.values()]) }
}

const topic: Topic = {
  hook: 'Mengirim sebanyak mungkin, dengan ongkos semurah mungkin.',
  idea: [
    'Sekarang tiap pipa punya dua angka: berapa banyak yang muat, dan ongkos per unit. Banyak cara mencapai aliran yang sama, dan kita mencari yang termurah.',
    'Caranya sederhana: selalu kirim lewat jalur termurah yang masih punya ruang. Mengirim balik lewat pipa berarti membatalkan, jadi ongkosnya dikembalikan. Karena itu sisi balik berbobot negatif.',
    'Bobot negatif membuat Dijkstra biasa tidak bisa dipakai, jadi jalurnya dicari dengan Bellman-Ford. Harga jalur berikutnya tidak pernah lebih murah dari sebelumnya, seperti memetik buah dari dahan terendah.',
  ],
  cost: { time: 'O(F · V E)', space: 'O(V + E)', why: 'F = besar aliran. Tiap pencarian jalur menambah paling sedikit 1 unit. Kalau F bisa sangat besar, cara ini terlalu lambat.' },
  when: [
    'Memasangkan dua kelompok, dan tiap pasangan punya harga sendiri.',
    'Memilih k jalur yang tidak berbagi sisi dengan total terpendek.',
    'Keuntungan yang makin kecil tiap kali diambil: buat beberapa sisi sejajar dengan harga yang makin mahal.',
  ],
  pitfalls: [
    { title: 'Siklus berharga negatif', body: 'Kalau dari awal ada siklus dengan total negatif, jarak terpendek tidak ada dan programnya berputar terus. Jaringan tanpa siklus aman, walaupun ada harga negatif.' },
    { title: 'Memaksimalkan keuntungan', body: 'Balik tanda semua harga. Kalau alirannya tidak harus maksimum, berhenti saat jalur termurah tidak lagi menguntungkan.' },
    { title: 'Terlalu lambat', body: 'Dijkstra bisa dipakai lagi dengan potensial: harga tiap sisi digeser memakai jarak dari putaran sebelumnya supaya tidak negatif.' },
  ],
  sources: [
    { label: 'cp-algorithms: Minimum-cost flow', url: 'https://cp-algorithms.com/graph/min_cost_flow.html' },
    { label: 'USACO Guide: Min Cost Flow', url: 'https://usaco.guide/adv/min-cost-flow' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 7. s = simpul 1, t = simpul terakhir.' },
    { name: 'edges', label: 'Pipa satu arah', hint: 'Satu pipa per baris, paling banyak 10: dari, ke, kapasitas, harga per unit. Semua angka 1 sampai 99.', multiline: true },
  ],
  sample: { n: '6', edges: '1 2 3 2\n1 3 2 4\n2 4 2 6\n2 5 2 1\n3 5 2 2\n4 6 3 1\n5 6 2 1' },
  sampleSmall: { n: '5', edges: '1 2 3 2\n1 3 2 4\n2 4 2 6\n2 3 2 1\n3 5 3 2\n4 5 3 1' },
  random: randomNetwork,
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 7 })
    return toPlay(minCostFlow(n, parseGraph(raw.edges, n, 10, true, 4)), ({ cost }) => String(cost))
  },
  quiz: 'Kirim sebanyak mungkin dari s (simpul 1) ke t (simpul terakhir). Berapa biaya termurahnya?',
}
export default topic
