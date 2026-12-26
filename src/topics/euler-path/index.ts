import { edgeText, parsePairs } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { eulerPath } from './steps.ts'

/** Edges of a random walk that never repeats an edge, so a route always exists. */
function randomWalk(n: number, length: number) {
  const edges: [number, number][] = []
  const has = (a: number, b: number) => edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
  let at = rand(1, n)
  while (edges.length < length) {
    const free = Array.from({ length: n }, (_, i) => i + 1).filter((v) => v !== at && !has(at, v))
    if (!free.length) break
    const next = free[rand(0, free.length - 1)]
    edges.push([at, next])
    at = next
  }
  return edges.sort(() => Math.random() - 0.5)
}

const topic: Topic = {
  hook: 'Lewati semua jalan tepat sekali, tanpa mengangkat pensil.',
  idea: [
    'Permainan menggambar tanpa mengangkat pensil adalah soal Euler path: pakai semua sisi, masing-masing sekali. Simpul boleh dikunjungi berkali-kali.',
    'Tiap kali melewati simpul, satu sisi habis untuk masuk dan satu untuk keluar. Jadi simpul dengan sisi berjumlah ganjil hanya bisa menjadi awal atau akhir, dan paling banyak ada dua.',
    'Hierholzer berjalan sebebasnya sampai buntu. Simpul yang buntu pasti ujung belakang rute, jadi ditulis, lalu mundur satu langkah. Kalau di jalan mundur ada sisi yang belum dipakai, jalan memutar itu otomatis terselip di tempat yang tepat.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n + m)', why: 'Tiap sisi dilewati sekali dan ditulis sekali. Penunjuk next[u] memastikan sisi yang sudah dipakai tidak dilihat berulang-ulang.' },
  when: [
    'Tiap jalan, kartu domino, atau pasangan harus dipakai tepat sekali. Kalau yang harus sekali adalah simpulnya, itu Hamiltonian path, dan itu jauh lebih sulit.',
    'Menyusun potongan yang saling tumpang tindih menjadi satu teks: tiap potongan adalah sisi dari awalannya ke akhirannya.',
    'Memberi arah pada sisi supaya masuk dan keluar tiap simpul hampir sama banyak.',
  ],
  pitfalls: [
    { title: 'Graf tidak terhubung', body: 'Derajat yang benar belum cukup. Periksa bahwa panjang rute m + 1, karena sisi di bagian lain graf tidak akan pernah tersentuh.' },
    { title: 'Graf berarah', body: 'Syaratnya berbeda: sisi keluar = sisi masuk di semua simpul, kecuali awal (keluar lebih satu) dan akhir (masuk lebih satu).' },
    { title: 'Mencari sisi bebas dari awal lagi', body: 'Tanpa penunjuk next[u], simpul dengan 10⁵ sisi diperiksa dari awal tiap kali dilewati, dan totalnya menjadi O(m²).' },
  ],
  sources: [
    { label: 'cp-algorithms: Finding the Eulerian path', url: 'https://cp-algorithms.com/graph/euler_path.html' },
    { label: 'USACO Guide: Eulerian Tours', url: 'https://usaco.guide/adv/eulerian-tours' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu sisi per baris: dua nomor simpul, mulai dari 1. Paling banyak 9.', multiline: true },
  ],
  sample: { n: '6', edges: '1 2\n2 3\n3 4\n2 4\n2 5\n5 6\n2 6' },
  sampleSmall: { n: '5', edges: '1 2\n2 3\n3 4\n2 4\n2 5' },
  random: () => {
    const n = rand(5, 6)
    return { n: String(n), edges: edgeText(randomWalk(n, rand(6, 8))) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(eulerPath(n, parsePairs(raw.edges, n, 9)), (path) => path.join(' ') || '0')
  },
  quiz: 'Mulai dari simpul ganjil terkecil (atau simpul terkecil kalau tidak ada yang ganjil), dan pilih tetangga terkecil lebih dulu. Tulis rute akhirnya, atau 0 kalau mustahil.',
}
export default topic
