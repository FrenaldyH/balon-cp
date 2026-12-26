import { edgeText, parsePairs } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { topoOrder } from './steps.ts'

const topic: Topic = {
  hook: 'Mengurutkan pekerjaan yang saling menunggu.',
  idea: [
    'Panah u → v berarti u harus selesai sebelum v, seperti mata kuliah dan prasyaratnya. Kita mencari urutan yang tidak melanggar satu panah pun.',
    'Simpul tanpa panah masuk tidak menunggu siapa pun, jadi aman dikerjakan sekarang. Setelah selesai, hapus panah yang keluar darinya. Mungkin ada simpul lain yang sekarang bebas.',
    'Kalau suatu saat tidak ada simpul yang bebas padahal masih ada sisa, sisanya saling menunggu: ada siklus, dan urutan apa pun mustahil.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n)', why: 'Tiap simpul masuk queue sekali, dan tiap sisi mengurangi hitungan sekali.' },
  when: [
    'Pekerjaan dengan prasyarat, atau perbandingan "A harus sebelum B".',
    'DP pada graf berarah tanpa siklus: jalur terpanjang, banyak jalur. Proses simpul menurut urutan ini.',
    'Memeriksa apakah graf berarah punya siklus.',
  ],
  pitfalls: [
    { title: 'Urutannya tidak tunggal', body: 'Biasanya ada banyak jawaban. Kalau diminta yang terkecil secara leksikografis, ganti queue dengan priority_queue yang mengambil nomor terkecil.' },
    { title: 'Lupa memeriksa siklus', body: 'Kalau panjang urutannya kurang dari n, graf punya siklus. Tanpa pemeriksaan ini, jawabannya diam-diam tidak lengkap.' },
    { title: 'Arah panah terbalik', body: '"A membutuhkan B" berarti panahnya dari B ke A. Baca kalimat soalnya dua kali.' },
  ],
  sources: [
    { label: 'USACO Guide: Topological Sort', url: 'https://usaco.guide/gold/toposort' },
    { label: 'cp-algorithms: Topological sorting', url: 'https://cp-algorithms.com/graph/topological-sort.html' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8.' },
    { name: 'edges', label: 'Panah', hint: 'Satu per baris: dari, ke. Paling banyak 12.', multiline: true },
  ],
  sample: { n: '7', edges: '1 2\n1 3\n2 4\n3 4\n5 3\n4 6\n5 7\n7 6' },
  sampleSmall: { n: '5', edges: '1 2\n1 3\n2 4\n3 4\n4 5' },
  random: () => {
    const n = rand(5, 7)
    const names = Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5)
    const all = names.flatMap((a, i) => names.slice(i + 1, i + 4).map((b) => [a, b]))
    const edges = all.sort(() => Math.random() - 0.5).slice(0, rand(n, n + 2))
    return { n: String(n), edges: edgeText(edges) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(topoOrder(n, parsePairs(raw.edges, n, 12, true)), (order) => (order.length < n ? '0' : order.join(' ')))
  },
  quiz: 'Tulis urutannya. Yang lebih dulu bebas dikerjakan dulu, dan yang bebas bersamaan diurutkan dari nomor kecil. Tulis 0 kalau ada siklus.',
}
export default topic
