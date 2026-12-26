import { edgeText, parseEdges, randomRing } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { kruskal } from './steps.ts'

const topic: Topic = {
  hook: 'Menghubungkan semua simpul dengan biaya paling kecil.',
  idea: [
    'Seperti membangun jalan antar desa: semua desa harus terhubung, dan total biayanya sekecil mungkin. Jawabannya pasti berbentuk tree, karena sisi yang menutup siklus selalu bisa dibuang.',
    'Kruskal mengambil sisi dari yang paling murah. Kalau kedua ujungnya belum terhubung, pakai. Kalau sudah, lewati.',
    'Kenapa serakah begini benar? Saat dua kelompok akan disambung, sisi yang sedang dipegang adalah yang termurah di antara semua sisi yang keluar dari kelompok itu. Memilih sisi lain tidak mungkin lebih murah.',
  ],
  cost: { time: 'O(m log m)', space: 'O(n + m)', why: 'Hampir seluruh waktunya habis untuk mengurutkan. Pemeriksaan kelompok memakai DSU, yang hampir O(1).' },
  when: [
    'Menghubungkan semua titik dengan total biaya terkecil.',
    'Memperkecil sisi terbesar yang harus dilewati di antara semua pasangan: jawabannya juga ada di MST.',
    'Semua pasangan titik terhubung dengan biaya seperti jarak: cari dulu sisi mana saja yang mungkin terpakai.',
  ],
  pitfalls: [
    { title: 'Graf tidak terhubung', body: 'Hitung sisi yang terpakai. Kalau kurang dari n − 1, tidak ada jawaban.' },
    { title: 'Total melebihi int', body: '10⁵ sisi berbobot 10⁹ berjumlah 10¹⁴. Pakai long long.' },
    { title: 'Membuat semua n² sisi', body: 'Untuk titik di bidang dengan n besar, itu terlalu banyak. Urutkan menurut x dan y, sering kali hanya tetangga terdekat yang perlu.' },
  ],
  sources: [
    { label: 'USACO Guide: Minimum Spanning Trees', url: 'https://usaco.guide/gold/mst' },
    { label: 'cp-algorithms: Kruskal', url: 'https://cp-algorithms.com/graph/mst_kruskal.html' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 8.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu per baris: simpul, simpul, bobot. Paling banyak 12.', multiline: true },
  ],
  sample: { n: '6', edges: '1 2 4\n2 3 8\n3 4 7\n4 5 9\n5 6 2\n1 6 3\n2 6 1\n3 5 5\n1 3 6' },
  sampleSmall: { n: '5', edges: '1 2 4\n2 3 2\n3 4 7\n4 5 3\n1 5 6\n2 5 5' },
  random: () => {
    const n = rand(5, 7)
    return { n: String(n), edges: edgeText(randomRing(n, rand(1, 3), 12)) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 8 })
    return toPlay(kruskal(n, parseEdges(raw.edges, n, 12, false)), String)
  },
  quiz: 'Berapa total bobot terkecil supaya semua simpul terhubung? Tulis -1 kalau tidak mungkin.',
}
export default topic
