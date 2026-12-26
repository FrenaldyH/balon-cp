import { edgeText, parsePairs, randomRing } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { scc } from './steps.ts'

const topic: Topic = {
  hook: 'Kelompok simpul yang semuanya bisa saling mencapai.',
  idea: [
    'Di kota dengan banyak jalan satu arah, ada kawasan tempat kamu selalu bisa pulang pergi antara dua titik mana pun. Itulah satu strongly connected component (SCC). Begitu keluar dari kawasan, tidak ada jalan kembali.',
    'Kalau tiap SCC diciutkan menjadi satu simpul, hasilnya tidak punya siklus. Graf rumit menjadi DAG, dan di sana topological sort dan DP bisa dipakai.',
    'Kosaraju memakai dua kali DFS. Yang pertama mencatat urutan selesai: simpul yang selesai terakhir pasti berada di kelompok yang tidak dimasuki kelompok lain. Setelah panah dibalik, DFS dari simpul itu tidak bisa keluar dari kelompoknya sendiri.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n + m)', why: 'Dua kali DFS, ditambah satu salinan graf dengan panah terbalik. Tarjan cukup satu kali DFS, dengan kompleksitas yang sama.' },
  when: [
    'Kata kuncinya "dari mana saja bisa ke mana saja" di graf berarah.',
    'Ingin memakai DP di graf berarah yang punya siklus: ciutkan dulu, lalu DP di DAG-nya.',
    'Langkah pertama untuk 2-SAT.',
  ],
  pitfalls: [
    { title: 'Graf tak berarah', body: 'SCC hanya untuk graf berarah. Untuk yang tak berarah, komponen biasa cukup dengan DFS, dan versi "tidak putus kalau satu sisi hilang" adalah topik bridge.' },
    { title: 'Sisi ganda setelah diciutkan', body: 'Dua kelompok bisa dihubungkan banyak sisi. Buang yang kembar sebelum menghitung derajat masuk atau banyak jalur.' },
    { title: 'Arah penomoran', body: 'Kosaraju memberi nomor sesuai urutan topologis, sedangkan Tarjan sebaliknya. Tertukar di sini berarti DP-nya membaca kelompok yang belum dihitung.' },
  ],
  sources: [
    { label: 'cp-algorithms: Strongly connected components', url: 'https://cp-algorithms.com/graph/strongly-connected-components.html' },
    { label: 'USACO Guide: Strongly Connected Components', url: 'https://usaco.guide/adv/SCC' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8.' },
    { name: 'edges', label: 'Panah', hint: 'Satu per baris: dari, ke. Paling banyak 14.', multiline: true },
  ],
  sample: { n: '7', edges: '1 2\n2 3\n3 1\n3 4\n4 5\n5 6\n6 4\n6 7\n2 7' },
  sampleSmall: { n: '5', edges: '1 2\n2 3\n3 1\n3 4\n4 5\n5 4' },
  random: () => {
    const n = rand(5, 7)
    const edges = randomRing(n, rand(2, 4), 1).map(([a, b]) => (Math.random() < 0.35 ? [b, a] : [a, b]))
    return { n: String(n), edges: edgeText(edges) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(scc(n, parsePairs(raw.edges, n, 14, true)), (comp) => String(new Set(comp).size))
  },
  quiz: 'Ada berapa kelompok yang isinya bisa saling mencapai? Simpul yang sendirian juga dihitung satu kelompok.',
}
export default topic
