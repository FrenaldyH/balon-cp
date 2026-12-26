import { edgeText, parseEdges, randomRing, type WeightedEdge } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { bellmanFord } from './steps.ts'

const topic: Topic = {
  hook: 'Jarak terpendek saat bobotnya boleh negatif.',
  idea: [
    'Bayangkan bobot negatif sebagai jalan yang memberi uang. Dijkstra mengunci simpul terdekat karena yakin jalan lain hanya bisa lebih mahal. Dengan bobot negatif, keyakinan itu runtuh.',
    'Bellman-Ford tidak mengunci apa pun. Ia memeriksa semua sisi: "apakah lewat u, jarak ke v jadi lebih kecil?" Lalu mengulanginya. Setelah babak ke-k, semua jalur terpendek yang memakai paling banyak k sisi sudah benar.',
    'Jalur terpendek tanpa putaran punya paling banyak n − 1 sisi. Jadi kalau di babak ke-n masih ada yang mengecil, pasti ada siklus negatif: berputar di sana membuat jarak turun terus.',
  ],
  cost: { time: 'O(n · m)', space: 'O(n)', why: 'Paling banyak n babak, tiap babak melihat m sisi. Kalau satu babak tidak mengubah apa pun, boleh berhenti lebih awal.' },
  when: [
    'Ada bobot negatif, atau soal menanyakan siklus negatif.',
    'Mencari jalur terpanjang di graf yang boleh berputar: balik tanda semua bobot.',
    'Sistem syarat berbentuk x[v] − x[u] ≤ w: jadikan sisi u → v berbobot w. Solusinya ada kalau tidak ada siklus negatif.',
  ],
  pitfalls: [
    { title: 'Tak hingga dikurangi 1', body: 'Tanpa pemeriksaan d[u] != INF, sisi negatif dari simpul yang belum terjangkau membuat jarak palsu seperti ∞ − 1.' },
    { title: 'Siklus yang tidak relevan', body: 'Siklus negatif hanya merusak jarak simpul yang bisa dicapai darinya. Kalau yang ditanya hanya jarak 1 ke n, periksa apakah siklusnya terjangkau dari 1 dan bisa mencapai n.' },
    { title: 'Mengandalkan SPFA', body: 'Versi dengan queue biasanya cepat, tapi kasus terburuknya tetap O(n · m), dan mudah dibuatkan data yang memaksanya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Bellman-Ford', url: 'https://cp-algorithms.com/graph/bellman_ford.html' },
    { label: 'cp-algorithms: Finding a negative cycle', url: 'https://cp-algorithms.com/graph/finding-negative-cycle-in-graph.html' },
    { label: 'USACO Guide: Shortest Paths with Negative Edge Weights', url: 'https://usaco.guide/adv/sp-neg' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 7. Jarak dihitung dari simpul 1.' },
    { name: 'edges', label: 'Sisi berarah', hint: 'Satu sisi per baris, paling banyak 10: dari, ke, bobot. Bobot −20 sampai 99.', multiline: true },
  ],
  sample: { n: '6', edges: '4 5 2\n3 4 -3\n1 2 6\n1 3 7\n2 4 5\n5 6 1\n3 6 4\n2 3 -2' },
  sampleSmall: { n: '5', edges: '4 5 2\n3 4 -3\n1 2 6\n1 3 7\n2 3 -2\n1 5 9' },
  random: () => {
    const n = rand(5, 6)
    // Mostly positive weights; the shuffled order makes several rounds necessary.
    const edges = randomRing(n, 3, 9).map(([a, b, w]): WeightedEdge => (Math.random() < 0.3 ? [a, b, -rand(1, 5)] : [a, b, w]))
    return { n: String(n), edges: edgeText(edges.sort(() => Math.random() - 0.5)) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 7 })
    return toPlay(bellmanFord(n, parseEdges(raw.edges, n, 10, true, -20)), (d) => (d ? String(d[n - 1] ?? 'tidak') : 'siklus'))
  },
  quiz: 'Berapa jarak terpendek dari simpul 1 ke simpul terakhir? Tulis "siklus" kalau ada siklus negatif yang terjangkau dari 1, atau "tidak" kalau tujuannya tidak terjangkau.',
}
export default topic
