import { edgeText, parseEdges, randomRing } from '../../engine/graph.ts'
import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { reachable } from './steps.ts'

const topic: Topic = {
  hook: 'Catat urutan kerja Kruskal sebagai pohon, lalu pertanyaan "sisi paling berat" menjadi pertanyaan subtree.',
  idea: [
    'Saat Kruskal berjalan dari sisi paling ringan, kelompok simpul terus bergabung. DSU hanya ingat keadaan terakhir. Padahal sering ditanya: "kalau hanya boleh memakai sisi ≤ w, siapa saja yang terhubung dengan u?"',
    'Jadi simpan sejarahnya. Tiap kali dua kelompok bergabung, buat simpul baru di atas keduanya dan tulis bobot sisinya. Hasilnya seperti silsilah perusahaan yang saling membeli: tiap penggabungan punya tanggal.',
    'Makin ke atas, angkanya tidak pernah mengecil. Naik dari u selama angkanya ≤ w, dan semua daun di bawah tempat berhenti itulah jawabannya.',
  ],
  cost: { time: 'O(m log m), lalu O(log n) per pertanyaan', space: 'O(n log n)', why: 'Membangunnya seperti Kruskal biasa. Naik ke leluhur yang tepat memakai lompatan 1, 2, 4, 8, seperti di LCA.' },
  when: [
    'Komponen yang terbentuk dari sisi ≤ w (atau ≥ w), untuk banyak pasangan u dan w.',
    'Jalur dari u ke v dengan sisi terberat sekecil mungkin: jawabannya angka di LCA keduanya.',
    'Digabung dengan Euler tour: komponen menjadi satu rentang, jadi bisa ditanya jumlah atau maksimumnya.',
  ],
  pitfalls: [
    { title: 'Ukuran array', body: 'Ada n daun dan sampai n − 1 simpul baru. Siapkan 2n tempat, bukan n.' },
    { title: 'DSU menunjuk ke simpul baru', body: 'Setelah bergabung, wakil kelompok adalah simpul baru, bukan salah satu dari dua yang lama. Union by size biasa merusak pohonnya.' },
    { title: 'Graf tidak terhubung', body: 'Hasilnya beberapa pohon. Dua simpul di pohon berbeda tidak punya LCA, jadi periksa akarnya dulu.' },
  ],
  sources: [
    { label: 'USACO Guide: Kruskal Reconstruction Tree', url: 'https://usaco.guide/plat/kruskal-tree' },
    { label: 'cp-algorithms: MST, Kruskal', url: 'https://cp-algorithms.com/graph/mst_kruskal.html' },
  ],
  code,
  fields: [
    { name: 'edges', label: 'Sisi', hint: 'Satu sisi per baris, 1 sampai 8 baris: dua simpul (1 sampai 6), lalu bobot.', multiline: true },
    { name: 'q', label: 'Pertanyaan', hint: 'Simpul awal, lalu bobot terberat yang boleh dipakai.' },
  ],
  sample: { edges: '1 2 4\n2 3 7\n3 4 2\n4 5 5\n5 1 9\n2 4 3', q: '1 4' },
  sampleSmall: { edges: '1 2 4\n2 3 7\n3 4 2\n4 1 5', q: '1 4' },
  random: () => {
    const edges = randomRing(5, 1, 9)
    return { edges: edgeText(edges), q: `${rand(1, 5)} ${rand(3, 7)}` }
  },
  play: (raw) => {
    const edges = parseEdges(raw.edges, 6, 8, false)
    const n = Math.max(...edges.flatMap(([a, b]) => [a, b]))
    const [u, w] = parseInts(raw.q, { name: 'Pertanyaan', min: 1, max: 99 }, 2, 2)
    if (u > n) throw new Error(`Pertanyaan: simpul ${u} tidak ada, paling besar ${n}.`)
    return toPlay(reachable(n, edges, u, w), String)
  },
  quiz: 'Berapa simpul yang terjangkau dari simpul awal, termasuk dirinya sendiri?',
}
export default topic
