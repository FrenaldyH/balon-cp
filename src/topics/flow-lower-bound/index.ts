import { edgeText, parseGraph } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { boundedFlow } from './steps.ts'

/** Random network from left to right. About half of the pipes have a lower bound. */
function randomNetwork() {
  const n = rand(4, 6)
  const edges = new Map<string, number[]>()
  const add = (a: number, b: number) => {
    const lo = Math.random() < 0.5 ? 0 : rand(1, 2)
    if (a !== b && !edges.has(`${b} ${a}`)) edges.set(`${a} ${b}`, [a, b, lo, lo + rand(2, 5)])
  }
  for (let v = 2; v < n; v++) {
    add(v <= 3 ? 1 : v - 2, v)
    add(v, v + 2 >= n ? n : v + 2)
  }
  add(2, 3)
  return { n: String(n), edges: edgeText([...edges.values()]) }
}

const topic: Topic = {
  hook: 'Pipa yang tidak boleh kosong: tiap sisi punya batas atas dan batas bawah.',
  idea: [
    'Kadang ada kewajiban: tiap penyanyi tampil 2 sampai 4 kali, atau tiap bus harus berangkat paling sedikit sekali. Aliran 0, yang biasanya selalu sah, sekarang melanggar aturan.',
    'Triknya: kirim dulu yang wajib, tanpa peduli seimbang atau tidak. Sebagian simpul jadi kelebihan, sebagian kekurangan. Seperti pembukuan setelah semua tagihan dibayar: ada yang surplus, ada yang minus.',
    'Lalu perbaiki dengan max flow biasa. Hubungkan sumber baru S ke semua yang kelebihan dan semua yang kekurangan ke tujuan baru T, memakai sisa ruang di tiap pipa. Kalau semua kelebihan bisa disalurkan, batasnya bisa dipenuhi.',
  ],
  cost: { time: 'O(V² E)', space: 'O(V + E)', why: 'Dua kali max flow di graf yang hampir sama: tambah dua simpul, satu sisi bantu, dan paling banyak satu sisi per simpul.' },
  when: [
    'Tiap benda harus dipakai antara a dan b kali.',
    'Membagi seimbang: selisih antar kelompok paling banyak 1 berarti batasnya ⌊x/2⌋ sampai ⌈x/2⌉.',
    'Mencari apakah ada aliran berputar (circulation) tanpa s dan t.',
  ],
  pitfalls: [
    { title: 'Lupa sisi t → s', body: 'Tanpa sisi bantu berkapasitas tak hingga, s dan t ikut dipaksa seimbang, dan hampir semua soal menjadi mustahil. Untuk circulation murni, sisi ini memang tidak dipakai.' },
    { title: 'Lupa menambahkan batas bawahnya', body: 'Setelah selesai, aliran sebenarnya di tiap sisi = batas bawah + aliran di jaringan baru.' },
    { title: 'Mencari aliran terkecil', body: 'Setelah sah, sisi bantu dilepas. Untuk yang terbesar, cari jalur s → t. Untuk yang terkecil, cari jalur t → s dan kurangi alirannya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Flows with demands', url: 'https://cp-algorithms.com/graph/flow_with_demands.html' },
    { label: 'USACO Guide: Flow with Lower Bounds', url: 'https://usaco.guide/adv/flow-lb' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 7. s = simpul 1, t = simpul terakhir.' },
    { name: 'edges', label: 'Pipa satu arah', hint: 'Satu pipa per baris, paling banyak 9: dari, ke, paling sedikit, paling banyak. Batasnya 0 sampai 99.', multiline: true },
  ],
  sample: { n: '6', edges: '1 2 0 5\n1 3 0 4\n2 4 2 3\n3 4 1 4\n3 5 0 2\n4 6 0 5\n5 6 1 3' },
  sampleSmall: { n: '5', edges: '1 2 0 5\n1 3 0 4\n2 4 2 3\n3 4 1 4\n4 5 0 6' },
  random: randomNetwork,
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 7 })
    const edges = parseGraph(raw.edges, n, 9, true, 4, 0)
    edges.forEach(([a, b, lo, hi], i) => {
      if (lo > hi) throw new Error(`Sisi, baris ${i + 1}: paling sedikit ${lo} lebih besar dari paling banyak ${hi}.`)
      if (a === n && b === 1) throw new Error(`Sisi, baris ${i + 1}: pipa dari t ke s tidak bisa digambar di sini. Tempatnya dipakai sisi bantu.`)
    })
    return toPlay(boundedFlow(n, edges), String)
  },
  quiz: 'Berapa aliran terbesar dari s ke t yang memenuhi semua batas? Tulis -1 kalau mustahil.',
}
export default topic
