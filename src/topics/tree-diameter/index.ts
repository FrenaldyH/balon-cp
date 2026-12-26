import { parseParents, randomParents } from '../../engine/graph.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { treeDiameter } from './steps.ts'

const topic: Topic = {
  hook: 'Jalur terpanjang di tree, cukup dengan dua kali pencarian.',
  idea: [
    'Diameter adalah jarak terjauh antara dua simpul mana pun. Memeriksa semua pasangan butuh O(n²).',
    'Mulai dari simpul mana saja, cari yang paling jauh, sebut a. Lalu dari a, cari lagi yang paling jauh. Jarak kedua itulah diameternya.',
    'Bayangkan tree dari tali yang diangkat di satu titik: ujung yang menggantung paling rendah pasti ujung dari tali terpanjang. Angkat tree-nya di ujung itu, dan kedalamannya sekarang adalah panjang tali terpanjang.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Dua kali BFS atau DFS, masing-masing mengunjungi tiap simpul sekali.' },
  when: [
    'Jarak terjauh antara dua simpul di tree.',
    'Jarak terjauh dari tiap simpul: selalu berakhir di salah satu ujung diameter, jadi cukup tiga pencarian.',
    'Memilih pusat tree supaya simpul terjauhnya sedekat mungkin: titik tengah diameter.',
  ],
  pitfalls: [
    { title: 'Bobot negatif', body: 'Dua pencarian hanya benar kalau semua bobot sisi tidak negatif. Dengan bobot negatif, pakai DP di tree: dua lengan terdalam dari tiap simpul.' },
    { title: 'Graf biasa, bukan tree', body: 'Kalau ada siklus, cara ini bisa salah. Diameter graf umum butuh BFS dari semua simpul.' },
    { title: 'Menghitung simpul atau sisi', body: 'Jalur dengan k sisi punya k + 1 simpul. Periksa mana yang diminta.' },
  ],
  sources: [
    { label: 'USACO Guide: Tree Diameter', url: 'https://usaco.guide/gold/tree-diameter' },
    { label: 'CSES: Tree Diameter', url: 'https://cses.fi/problemset/task/1131' },
  ],
  code,
  fields: [{ name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '2 sampai 13 bilangan. Induk harus bernomor lebih kecil dari anaknya.' }],
  sample: { parents: '1 1 2 3 3 5 6 7 8' },
  sampleSmall: { parents: '1 1 3 3 4 5 6' },
  random: () => ({ parents: randomParents(rand(8, 12), 4).join(' ') }),
  play: (raw) => toPlay(treeDiameter(parseParents(raw.parents, 2, 13)), String),
  quiz: 'Berapa banyak sisi di jalur terpanjang tree ini?',
}
export default topic
