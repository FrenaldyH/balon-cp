import { edgeText, parsePairs, randomPairs } from '../../engine/graph.ts'
import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { twoColors } from './steps.ts'

const topic: Topic = {
  hook: 'Bisakah semua dibagi menjadi dua kubu tanpa musuh sekubu?',
  idea: [
    'Bayangkan membagi kelas menjadi dua tim, dengan daftar pasangan yang tidak mau setim. Begitu satu orang ditempatkan, lawannya wajib di tim lain, lawannya lawan kembali ke tim pertama, dan seterusnya. Tidak ada tebakan sama sekali.',
    'Yang bisa menggagalkannya hanya siklus berpanjang ganjil: berselang-seling A, B, A lalu kembali ke awal pasti bertabrakan. Kalau tidak ada siklus ganjil, pembagiannya selalu berhasil.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n)', why: 'Ini DFS biasa yang membawa satu informasi tambahan, yaitu kelompok simpulnya.' },
  when: [
    'Membagi menjadi dua kelompok dengan syarat berupa pasangan yang harus terpisah.',
    'Memeriksa apakah sebuah graf punya siklus berpanjang ganjil.',
    'Langkah pertama sebelum bipartite matching.',
  ],
  pitfalls: [
    { title: 'Hanya mulai dari simpul 1', body: 'Graf bisa terdiri dari beberapa komponen. Mulai lagi dari setiap simpul yang belum berwarna.' },
    { title: 'Komponen bisa dibalik', body: 'Tiap komponen punya dua pembagian yang sah. Kalau soal meminta ukuran kelompok tertentu, pilih per komponen.' },
    { title: 'Tree selalu bipartit', body: 'Tree tidak punya siklus. Kelompoknya cukup dilihat dari kedalaman genap atau ganjil.' },
  ],
  sources: [
    { label: 'cp-algorithms: Check whether a graph is bipartite', url: 'https://cp-algorithms.com/graph/bipartite-check.html' },
    { label: 'USACO Guide: Graph Traversal', url: 'https://usaco.guide/silver/graph-traversal' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: '3 sampai 8.' },
    { name: 'edges', label: 'Sisi', hint: 'Satu sisi per baris: dua nomor simpul, mulai dari 1. Paling banyak 10 sisi.', multiline: true },
  ],
  sample: { n: '7', edges: '1 2\n2 3\n3 4\n1 4\n4 5\n5 6\n1 6\n6 7' },
  sampleSmall: { n: '5', edges: '1 2\n2 3\n3 4\n1 4\n4 5' },
  random: () => {
    const n = rand(5, 8)
    return { n: String(n), edges: edgeText(randomPairs(n, rand(n - 2, n))) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 3, max: 8 })
    return toPlay(twoColors(n, parsePairs(raw.edges, n, 10)), String)
  },
  quiz: 'Simpul dibagi dua kelompok, dan tiap sisi harus menyeberang. Paling banyak berapa simpul di satu kelompok? Tulis -1 jika mustahil.',
}
export default topic
