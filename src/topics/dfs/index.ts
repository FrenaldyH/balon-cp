import { edgeText, parsePairs, randomPairs } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { dfs } from './steps.ts'

const topic: Topic = {
  hook: 'Masuk sedalam mungkin, dan mundur hanya saat buntu.',
  idea: [
    'Seperti menjelajahi labirin sambil mengulur benang. Selama ada lorong baru, masuk. Jika buntu, ikuti benang kembali ke persimpangan terakhir yang masih punya lorong.',
    'Benangnya adalah tumpukan rekursi: ia mencatat jalur dari awal sampai posisi sekarang. Tanda "sudah dikunjungi" memastikan tiap simpul dimasuki sekali saja.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n)', why: 'Tiap simpul dimasuki sekali, dan tiap sisi dilihat dua kali, sekali dari tiap ujungnya. Tumpukan rekursinya bisa sedalam n.' },
  when: [
    'Bertanya apa saja yang bisa dicapai, atau ada berapa kelompok yang terpisah.',
    'Menghitung sesuatu dari bawah ke atas di tree: ukuran subtree, kedalaman.',
    'Dasar untuk siklus, topological sort, bridge, dan SCC.',
  ],
  pitfalls: [
    { title: 'Dipakai untuk jarak terpendek', body: 'DFS menemukan sebuah jalan, bukan jalan terpendek. Untuk langkah paling sedikit, gunakan BFS.' },
    { title: 'Tumpukan penuh', body: 'Graf berbentuk rantai dengan 10⁶ simpul berarti rekursi sedalam 10⁶. Di beberapa judge itu meluap; tulis ulang dengan tumpukan sendiri atau gunakan BFS.' },
    { title: 'Terlambat menandai', body: 'Tandai simpul begitu dimasuki, sebelum melihat tetangganya. Jika tidak, siklus membuat rekursinya tidak berakhir.' },
  ],
  sources: [
    { label: 'cp-algorithms: Depth first search', url: 'https://cp-algorithms.com/graph/depth-first-search.html' },
    { label: 'USACO Guide: Graph Traversal', url: 'https://usaco.guide/silver/graph-traversal' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu sisi per baris: dua nomor simpul, mulai dari 1. Paling banyak 10 sisi.', multiline: true },
  ],
  sample: { n: '7', edges: '1 2\n1 5\n2 3\n2 4\n3 4\n5 6\n6 7' },
  sampleSmall: { n: '5', edges: '1 2\n1 4\n2 3\n3 4\n4 5' },
  random: () => {
    const n = rand(5, 8)
    return { n: String(n), edges: edgeText(randomPairs(n, rand(n - 1, n + 2))) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(dfs(n, parsePairs(raw.edges, n, 10)), (order) => order.join(' '))
  },
  quiz: 'Tulis urutan simpul yang dikunjungi DFS dari simpul 1, dipisah spasi. Tetangga bernomor kecil didahulukan.',
}
export default topic
