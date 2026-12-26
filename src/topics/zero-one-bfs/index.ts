import { parseGrid } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { fewestWalls } from './steps.ts'

const topic: Topic = {
  hook: 'Sebagian langkah gratis, sebagian berbiaya 1.',
  idea: [
    'BFS biasa mengandalkan satu hal: isi queue selalu terurut menurut jarak. Jika ada langkah yang gratis, urutan itu rusak, karena sel baru bisa berjarak sama dengan sel yang sedang diproses.',
    'Perbaikannya: gunakan deque. Sel yang dicapai dengan biaya 0 masuk dari depan, seperti penumpang prioritas yang langsung dilayani. Yang berbiaya 1 masuk dari belakang seperti biasa.',
    'Dengan begitu isi deque tetap terurut, dan jaraknya hanya dua macam: d dan d + 1. Hasilnya sama dengan Dijkstra, tanpa priority queue.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n)', why: 'n = simpul, m = sisi. Jarak tiap simpul paling banyak membaik dua kali, jadi tiap sisi diperiksa beberapa kali saja.' },
  when: [
    'Bobot sisi hanya 0 dan 1, atau hanya 0 dan satu nilai tetap.',
    '"Paling sedikit berapa kali harus belok, mengubah, atau merusak": langkah biasa gratis, langkah khusus berbiaya 1.',
    'Dijkstra benar tetapi terlalu lambat, dan bobotnya hanya dua macam.',
  ],
  pitfalls: [
    { title: 'Menandai sel saat dimasukkan', body: 'Seperti Dijkstra, jarak sebuah sel masih bisa membaik setelah masuk deque. Bandingkan jaraknya, jangan hanya memakai tanda sudah dikunjungi.' },
    { title: 'Bobot selain 0 dan 1', body: 'Bobot 2 tidak bisa ditaruh di belakang begitu saja, karena urutan dequenya rusak. Pecah sisinya, atau gunakan Dijkstra.' },
    { title: 'Menghitung titik awal', body: 'Periksa di soal apakah biaya sel awal ikut dihitung. Di sini ikut.' },
  ],
  sources: [{ label: 'cp-algorithms: 0-1 BFS', url: 'https://cp-algorithms.com/graph/01_bfs.html' }],
  code,
  fields: [{ name: 'g', label: 'Denah', hint: '1 sampai 5 baris, paling lebar 7. Titik untuk lantai, # untuk tembok.', multiline: true }],
  sample: { g: '.#..#\n.##.#\n..#..\n#.##.' },
  sampleSmall: { g: '.#.#\n.##.\n..#.\n#.#.' },
  random: () => {
    const cols = rand(4, 6)
    return { g: Array.from({ length: 4 }, () => Array.from({ length: cols }, () => (rand(1, 9) <= 4 ? '#' : '.')).join('')).join('\n') }
  },
  play: (raw) => toPlay(fewestWalls(parseGrid(raw.g, { name: 'Denah', allowed: '.#', maxRows: 5, maxCols: 7 })), String),
  quiz: 'Paling sedikit berapa tembok yang harus dirusak dari kiri atas ke kanan bawah? Sel awal dan tujuan ikut dihitung.',
}
export default topic
