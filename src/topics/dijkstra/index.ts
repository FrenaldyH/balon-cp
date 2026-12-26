import { edgeText, parseEdges, randomRing } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { dijkstra } from './steps.ts'

const topic: Topic = {
  hook: 'Lintasan terpendek saat tiap jalan punya panjangnya sendiri.',
  idea: [
    'Bayangkan air yang mengalir dari simpul awal lewat pipa dengan panjang berbeda. Simpul yang basah lebih dulu adalah yang terdekat, dan setelah basah, waktunya tidak akan berubah.',
    'Priority queue selalu memberi simpul dengan jarak sementara terkecil. Jarak itu langsung pasti: jalur lain ke sana harus melewati simpul yang lebih jauh dulu, dan bobot tidak pernah negatif.',
  ],
  cost: { time: 'O((V + E) log E)', space: 'O(V + E)', why: 'Tiap sisi bisa menaruh satu catatan di priority queue, dan tiap operasi di sana O(log E). Karena E ≤ V², log E sekelas dengan log V.' },
  when: [
    'Biaya total paling kecil dari satu titik ke titik lain, dengan bobot ≥ 0.',
    'Ada pilihan tambahan, misalnya satu kupon diskon: jadikan simpulnya pasangan (kota, kupon sudah dipakai).',
    'Butuh jarak ke satu tujuan dari semua titik: jalankan dari tujuan di graf yang dibalik.',
  ],
  pitfalls: [
    { title: 'Bobot negatif', body: 'Bukti Dijkstra memakai "menambah sisi tidak pernah memperpendek jalur". Dengan bobot negatif itu runtuh. Gunakan Bellman-Ford.' },
    { title: 'Lupa membuang catatan lama', body: 'priority_queue tidak bisa menghapus, jadi catatan lama tetap ada. Tanpa if (d > dist[u]) continue, simpul diproses berulang dan bisa TLE.' },
    { title: 'int meluap', body: '10⁵ sisi dengan bobot 10⁹ menghasilkan jarak 10¹⁴. Simpan jarak sebagai long long.' },
  ],
  sources: [
    { label: 'cp-algorithms: Dijkstra', url: 'https://cp-algorithms.com/graph/dijkstra.html' },
    { label: 'cp-algorithms: Dijkstra on sparse graphs', url: 'https://cp-algorithms.com/graph/dijkstra_sparse.html' },
    { label: 'USACO Guide: Shortest Paths with Non-Negative Edge Weights', url: 'https://usaco.guide/gold/shortest-paths' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8. Dimulai dari simpul 1.' },
    { name: 'edges', label: 'Sisi dua arah', hint: 'Satu sisi per baris, paling banyak 14: simpul simpul bobot. Bobot 1 sampai 99.', multiline: true },
  ],
  sample: { n: '7', edges: '1 2 4\n1 7 2\n7 2 1\n2 3 5\n7 6 8\n2 4 9\n3 4 3\n6 4 3\n6 5 1\n4 5 6' },
  sampleSmall: { n: '5', edges: '1 2 4\n1 5 1\n5 2 2\n2 3 5\n5 4 8\n3 4 1' },
  random: () => {
    const n = rand(5, 7)
    return { n: String(n), edges: edgeText(randomRing(n, 3, 12)) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(dijkstra(n, parseEdges(raw.edges, n, 14, false)), (d) => {
      const last = d[n - 1]
      return last === Infinity ? '-1' : String(last)
    })
  },
  quiz: 'Berapa jarak terpendek dari simpul 1 ke simpul bernomor terbesar? Tulis -1 jika tidak terjangkau.',
}
export default topic
