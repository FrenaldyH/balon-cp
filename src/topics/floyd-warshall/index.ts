import { edgeText, parseEdges, randomRing } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { floydWarshall } from './steps.ts'

const topic: Topic = {
  hook: 'Jarak terpendek antara semua pasangan, dengan tiga perulangan.',
  idea: [
    'Awalnya hanya sisi langsung yang boleh dipakai. Lalu simpul dibuka satu per satu sebagai tempat singgah, seperti bandara transit yang mulai beroperasi.',
    'Saat simpul k dibuka, jalur terbaik dari i ke j hanya punya dua kemungkinan: tetap tanpa k, atau singgah di k. Kemungkinan kedua panjangnya jarak(i, k) + jarak(k, j), dan keduanya sudah ada di tabel.',
    'Setelah semua simpul dibuka, tabel berisi jarak terpendek yang sebenarnya.',
  ],
  cost: { time: 'O(n³)', space: 'O(n²)', why: 'Untuk tiap simpul singgah, semua pasangan diperiksa sekali. Batas praktisnya n sekitar 500.' },
  when: [
    'n sampai sekitar 500, dan yang diminta jarak banyak pasangan.',
    'Ada sisi berbobot negatif, tanpa siklus negatif.',
    'Mencari keterhubungan semua pasangan: ganti jumlah dan minimum dengan "dan" dan "atau".',
  ],
  pitfalls: [
    { title: 'Urutan perulangan', body: 'Simpul singgah k harus di perulangan paling luar. Kalau di dalam, sebagian jalur tidak pernah dicoba.' },
    { title: 'Menjumlahkan tak hingga', body: 'Dengan INF mendekati batas tipe datanya, INF + INF meluap menjadi negatif. Periksa dulu, atau pilih INF yang cukup kecil.' },
    { title: 'Sisi kembar', body: 'Kalau dua simpul dihubungkan beberapa sisi, simpan yang terkecil saat membaca input.' },
  ],
  sources: [
    { label: 'cp-algorithms: Floyd-Warshall', url: 'https://cp-algorithms.com/graph/all-pair-shortest-path-floyd-warshall.html' },
    { label: 'USACO Guide: Shortest Paths with Non-Negative Edge Weights', url: 'https://usaco.guide/gold/shortest-paths' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 7.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu per baris: simpul, simpul, bobot. Paling banyak 12.', multiline: true },
  ],
  sample: { n: '6', edges: '1 2 3\n2 3 2\n3 4 4\n4 5 1\n5 6 6\n1 6 9\n2 4 8\n3 5 7' },
  sampleSmall: { n: '4', edges: '1 2 3\n2 3 2\n3 4 4\n1 4 12' },
  random: () => {
    const n = rand(5, 6)
    return { n: String(n), edges: edgeText(randomRing(n, rand(1, 2), 12)) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 7 })
    return toPlay(floydWarshall(n, parseEdges(raw.edges, n, 12, false)), (d) => String(d[0][n - 1] === Infinity ? -1 : d[0][n - 1]))
  },
  quiz: 'Berapa jarak terpendek dari simpul 1 ke simpul dengan nomor terbesar? Tulis -1 kalau tidak ada jalur.',
}
export default topic
