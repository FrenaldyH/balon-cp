import { edgeText, neighbours, parsePairs, randomRing, type Edge } from '../../engine/graph.ts'
import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { mustPass } from './steps.ts'

/** Number of steps from node 1 to every node that can be reached. */
function distances(n: number, edges: Edge[]) {
  const adj = neighbours(n, edges)
  const d = new Map([[1, 0]])
  for (const u of d.keys()) for (const v of adj[u]) if (!d.has(v)) d.set(v, d.get(u)! + 1)
  return d
}

/** A connected graph from rings and chords, with a few edges taken out. */
function randomGraph(): { n: string; edges: string; q: string } {
  const n = rand(6, 7)
  const edges = randomRing(n, n - 2, 1).sort(() => Math.random() - 0.5).slice(0, rand(n - 1, n + 1)).map(([a, b]): Edge => [a, b])
  // Nodes close to the start keep the drawn tree low.
  const d = distances(n, edges)
  if (d.size < n || Math.max(...d.values()) > 2) return randomGraph()
  const a = rand(1, n)
  return { n: String(n), edges: edgeText(edges), q: `${a} ${((a + rand(1, n - 2)) % n) + 1}` }
}

const topic: Topic = {
  hook: 'Ringkas graf menjadi tree, dan titik yang wajib dilewati langsung terlihat.',
  idea: [
    'Titik rawan memotong graf menjadi blok: bagian yang tetap utuh walaupun satu simpul mana pun dibuang. Bayangkan ruangan-ruangan yang terhubung lewat pintu, dan pintunya adalah titik rawan.',
    'Buat satu simpul baru untuk tiap blok, lalu hubungkan ke semua anggotanya. Hasilnya selalu tree. Pertanyaan "apakah semua jalan dari a ke b lewat c?" menjadi "apakah c ada di jalan a ke b di tree?".',
    'Bloknya ditemukan dengan DFS yang sama seperti bridge, ditambah tumpukan simpul. Saat kembali dari v ke u dan low[v] ≥ waktu masuk u, semua yang ada di tumpukan mulai dari v, ditambah u, membentuk satu blok.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n + m)', why: 'Satu DFS, dan tree-nya punya kurang dari 2n simpul. Untuk banyak pertanyaan, tambah LCA: O(log n) per pertanyaan.' },
  when: [
    'Pertanyaan tentang simpul yang wajib dilewati, atau jalan yang menghindari satu simpul.',
    'Menghitung pasangan atau tripel simpul berdasarkan jalan sederhana di graf umum.',
    'DP yang mudah di tree, tetapi grafnya punya siklus: kerjakan di block-cut tree.',
  ],
  pitfalls: [
    { title: 'Ukuran array', body: 'Simpul bloknya bisa sampai n − 1, jadi siapkan 2n tempat untuk tree, waktu masuk, dan LCA.' },
    { title: 'Simpul u ikut dibuang dari tumpukan', body: 'Berhenti setelah v keluar. u harus tetap di tumpukan karena bisa menjadi anggota blok lain di atasnya.' },
    { title: 'Tertukar dengan komponen tanpa jembatan', body: 'Yang ini tentang simpul (2-vertex-connected). Satu simpul bisa ada di beberapa blok, sedangkan di versi sisi, tiap simpul hanya punya satu kelompok.' },
  ],
  sources: [
    { label: 'cp-algorithms: Finding articulation points', url: 'https://cp-algorithms.com/graph/cutpoints.html' },
    { label: 'USACO Guide: BCCs and 2CCs', url: 'https://usaco.guide/adv/BCC-2CC' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu sisi per baris: dua nomor simpul. Paling banyak 11, dan grafnya harus terhubung.', multiline: true },
    { name: 'q', label: 'Pertanyaan', hint: 'Dua simpul berbeda: dari dan ke.' },
  ],
  sample: { n: '7', edges: '1 2\n2 3\n1 3\n3 4\n1 5\n5 6\n6 7\n5 7', q: '4 7' },
  sampleSmall: { n: '5', edges: '1 2\n2 3\n1 3\n1 4\n4 5', q: '5 2' },
  random: randomGraph,
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    const edges = parsePairs(raw.edges, n, 11)
    const lost = Array.from({ length: n }, (_, i) => i + 1).find((v) => !distances(n, edges).has(v))
    if (lost) throw new Error(`Sisi: simpul ${lost} tidak terhubung dengan simpul 1.`)
    const [a, b] = parseInts(raw.q, { name: 'Pertanyaan', min: 1, max: n }, 2, 2)
    if (a === b) throw new Error('Pertanyaan: pilih dua simpul yang berbeda.')
    return toPlay(mustPass(n, edges, a, b), (list) => String(list.length))
  },
  quiz: 'Ada berapa simpul yang wajib dilewati di antara dua simpul pada pertanyaan? Kedua ujungnya tidak dihitung.',
}
export default topic
