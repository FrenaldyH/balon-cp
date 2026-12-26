import { edgeText, parsePairs, randomPairs } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { buildGraph } from './steps.ts'

const topic: Topic = {
  hook: 'Sebelum menjelajah graf, simpan dulu dengan benar.',
  idea: [
    'Graf adalah benda dan hubungannya: kota dan jalan, orang dan pertemanan. Bendanya disebut simpul, hubungannya disebut sisi.',
    'Hampir semua algoritma graf bertanya hal yang sama: "siapa saja tetangga simpul ini?" Daftar sisi harus dibaca seluruhnya untuk menjawabnya. Daftar tetangga seperti buku kontak: tiap simpul langsung punya daftarnya sendiri.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n + m)', why: 'Satu daftar per simpul dan dua catatan per sisi. Matriks n × n menjawab "apakah u dan v terhubung" dalam O(1), tetapi untuk n = 10⁵ ia butuh 10¹⁰ sel.' },
  when: [
    'Daftar tetangga: pilihan biasa untuk BFS, DFS, dan Dijkstra.',
    'Matriks: n paling banyak beberapa ribu, atau sering bertanya apakah satu sisi ada. Floyd-Warshall memakainya.',
    'Daftar sisi: algoritma yang memproses sisi satu per satu, seperti Kruskal.',
  ],
  pitfalls: [
    { title: 'Hanya mencatat satu arah', body: 'Untuk sisi tak berarah, tulis dua kali. Untuk sisi berarah, cukup sekali.' },
    { title: 'Simpul mulai dari 1', body: 'Banyak soal menomori simpul dari 1. Siapkan n + 1 daftar, atau kurangi 1 saat membaca input.' },
    { title: 'Tidak dikosongkan', body: 'Pada soal dengan banyak kasus uji, daftar tetangga dari kasus sebelumnya harus dibuang.' },
  ],
  sources: [
    { label: 'USACO Guide: Introduction to Graphs', url: 'https://usaco.guide/bronze/intro-graphs' },
    { label: "Competitive Programmer's Handbook, bab 11", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '2 sampai 7.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu sisi per baris: dua nomor simpul, mulai dari 1. Paling banyak 9 sisi.', multiline: true },
  ],
  sample: { n: '5', edges: '1 2\n1 3\n2 3\n3 4\n4 5' },
  sampleSmall: { n: '4', edges: '1 2\n1 3\n2 3\n3 4' },
  random: () => {
    const n = rand(5, 7)
    return { n: String(n), edges: edgeText(randomPairs(n, rand(4, n + 1))) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 7 })
    return toPlay(buildGraph(n, parsePairs(raw.edges, n, 9)), String)
  },
  quiz: 'Simpul dengan tetangga terbanyak punya berapa tetangga?',
}
export default topic
