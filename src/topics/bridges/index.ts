import { edgeText, parsePairs, randomPairs } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { lowLink } from './steps.ts'

const topic: Topic = {
  hook: 'Sisi atau simpul mana yang kalau hilang memutus graf?',
  idea: [
    'Jembatan (bridge) adalah jalan yang tidak punya jalan memutar: kalau ditutup, sebagian kota terisolasi. Titik rawan (articulation point) adalah hal yang sama untuk simpul.',
    'Lakukan DFS dan catat waktu masuk tiap simpul. Lalu hitung low[v]: waktu paling awal yang bisa dicapai dari v dan semua di bawahnya, dengan boleh naik lewat satu sisi yang bukan sisi DFS.',
    'Setelah kembali dari anak v ke u, tanyakan: apakah bagian bawah punya jalan lain ke u atau ke atasnya? Kalau low[v] > waktu masuk u, tidak ada, jadi u-v jembatan. Untuk titik rawan, cukup low[v] ≥ waktu masuk u.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n + m)', why: 'Satu kali DFS. Mencoba membuang tiap sisi lalu memeriksa ulang butuh O(m (n + m)).' },
  when: [
    'Mencari jalan, kabel, atau server yang tidak punya cadangan.',
    'Memberi arah pada semua sisi supaya tetap bisa saling mencapai: bisa kalau grafnya terhubung dan tidak ada jembatan.',
    'Menciutkan graf: setelah bagian tanpa jembatan dijadikan satu simpul, sisanya tree.',
  ],
  pitfalls: [
    { title: 'Sisi ganda', body: 'Kalau ada dua jalan antara u dan v, keduanya bukan jembatan. Lewati sisi berdasarkan nomornya, jangan berdasarkan simpul induknya.' },
    { title: 'Titik awal DFS berbeda', body: 'Syarat low[v] ≥ tin[u] selalu benar untuk akar. Akar baru menjadi titik rawan kalau punya dua anak atau lebih di pohon DFS.' },
    { title: 'Lebih besar atau sama', body: 'Jembatan memakai >, titik rawan memakai ≥. Bagian bawah yang bisa kembali tepat ke u tidak menyelamatkan u, tapi menyelamatkan sisinya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Finding bridges', url: 'https://cp-algorithms.com/graph/bridge-searching.html' },
    { label: 'cp-algorithms: Finding articulation points', url: 'https://cp-algorithms.com/graph/cutpoints.html' },
    { label: 'cp-algorithms: Strong orientation', url: 'https://cp-algorithms.com/graph/strong-orientation.html' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu sisi per baris: dua nomor simpul, mulai dari 1. Paling banyak 11.', multiline: true },
  ],
  sample: { n: '7', edges: '1 2\n2 3\n1 3\n3 4\n4 5\n5 6\n4 6\n6 7' },
  sampleSmall: { n: '5', edges: '1 2\n2 3\n1 3\n3 4\n4 5' },
  random: () => {
    const n = rand(5, 8)
    return { n: String(n), edges: edgeText(randomPairs(n, rand(n - 1, n + 2))) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(lowLink(n, parsePairs(raw.edges, n, 11)), ({ bridges, cuts }) => `${bridges.length} ${cuts.length}`)
  },
  quiz: 'Ada berapa jembatan, dan ada berapa titik rawan? Tulis dua angka, dipisah spasi.',
}
export default topic
