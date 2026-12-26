import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { findCycles } from './steps.ts'

const topic: Topic = {
  hook: 'Satu panah keluar dari tiap simpul, dan akhirnya pasti berputar.',
  idea: [
    'Bayangkan tiap orang menunjuk tepat satu orang lain. Mulai dari siapa saja dan ikuti telunjuknya. Karena orangnya terbatas, suatu saat Anda kembali ke orang yang sudah pernah dilewati.',
    'Bentuknya selalu sama: ekor yang masuk ke sebuah siklus, seperti huruf ρ. Tiap komponen punya tepat satu siklus, dan simpul lainnya adalah ekor yang mengalir ke sana.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Tiap simpul dilewati sekali. Perjalanan yang menabrak simpul lama langsung berhenti.' },
  when: [
    'Tiap benda punya tepat satu tujuan: "dari ruangan i Anda pindah ke ruangan f(i)".',
    'Permutasi yang diterapkan berulang kali. Di permutasi, semua simpul berada di siklus.',
    'Langkahnya sangat banyak, misalnya 10¹⁸: temukan siklusnya, lalu gunakan sisa bagi.',
  ],
  pitfalls: [
    { title: 'Siklus lama dikira baru', body: 'Menabrak simpul yang sudah dikunjungi belum berarti siklus baru. Periksa apakah simpul itu milik perjalanan yang sama.' },
    { title: 'Ekor ikut dihitung', body: 'Siklus dimulai dari simpul yang terulang, bukan dari titik awal perjalanan.' },
    { title: 'Menunjuk diri sendiri', body: 'f(i) = i adalah siklus sepanjang 1. Kode di sini menanganinya, tetapi visualisasinya tidak bisa menggambarnya.' },
  ],
  sources: [
    { label: 'USACO Guide: Introduction to Functional Graphs', url: 'https://usaco.guide/silver/func-graphs' },
    { label: "Competitive Programmer's Handbook, bab 16.3", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'go', label: 'Tujuan tiap simpul', hint: '2 sampai 8 bilangan. Angka ke-i adalah tujuan simpul i, dan tidak boleh i sendiri.' }],
  sample: { go: '2 3 4 2 4 5 1' },
  sampleSmall: { go: '2 3 4 2 4' },
  random: () => {
    const n = rand(5, 8)
    return { go: Array.from({ length: n }, (_, i) => ((i + rand(1, n - 1)) % n) + 1).join(' ') }
  },
  play: ({ go }) => {
    const list = parseInts(go, { name: 'Tujuan', min: 1, max: 8 }, 2, 8)
    list.forEach((v, i) => {
      if (v > list.length) throw new Error(`Tujuan: ${v} tidak ada, simpulnya hanya 1 sampai ${list.length}.`)
      if (v === i + 1) throw new Error(`Tujuan: simpul ${v} menunjuk ke dirinya sendiri, dan itu tidak bisa digambar.`)
    })
    return toPlay(findCycles(list), String)
  },
  quiz: 'Ada berapa simpul yang berada di sebuah siklus? Ekor tidak dihitung.',
}
export default topic
