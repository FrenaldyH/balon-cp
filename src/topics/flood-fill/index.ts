import { parseGrid } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countRooms } from './steps.ts'

const topic: Topic = {
  hook: 'Tuang cat di satu sel, dan lihat sampai mana ia menyebar.',
  idea: [
    'Seperti ember cat di aplikasi gambar: klik satu titik, dan seluruh area yang tersambung ikut berwarna. Tembok menghentikannya.',
    'Grid adalah graf yang tidak perlu ditulis: tiap sel kosong adalah simpul, dan tetangganya adalah empat sel di sisinya. Flood fill hanyalah DFS atau BFS di graf itu. Tiap kali menemukan sel yang belum terisi, berarti ada satu ruangan baru.',
  ],
  cost: { time: 'O(baris × kolom)', space: 'O(baris × kolom)', why: 'Tiap sel diisi paling banyak sekali, lalu melihat empat tetangganya.' },
  when: [
    'Menghitung ruangan, pulau, atau kelompok sel berwarna sama, beserta ukurannya.',
    'Mencari sel mana saja yang bisa dicapai dari tepi grid.',
    'Langkah pertama sebelum membandingkan bentuk atau menggabungkan dua wilayah.',
  ],
  pitfalls: [
    { title: 'Rekursi terlalu dalam', body: 'Grid 1000 × 1000 tanpa tembok bisa membuat rekursi sedalam 10⁶. Jika memorinya terbatas, gunakan antrean seperti di BFS.' },
    { title: 'Empat atau delapan arah', body: 'Baca soal: apakah dua sel yang bersentuhan di sudut dianggap tersambung? Jawabannya bisa jauh berbeda.' },
    { title: 'Keluar grid', body: 'Periksa batas sebelum membaca g[i][j]. Cara lain: kelilingi grid dengan satu lapis tembok.' },
  ],
  sources: [
    { label: 'USACO Guide: Flood Fill', url: 'https://usaco.guide/silver/flood-fill' },
    { label: 'CSES: Counting Rooms', url: 'https://cses.fi/problemset/task/1192' },
  ],
  code,
  fields: [{ name: 'map', label: 'Denah', hint: 'Paling besar 6 baris × 9 kolom. # tembok, titik lantai.', multiline: true }],
  sample: { map: '..#...#\n.##.#.#\n.#..#..\n####.##\n..#...#' },
  sampleSmall: { map: '..#..\n.##.#\n.#..#\n##.##' },
  random: () => {
    const cols = rand(5, 7)
    return { map: Array.from({ length: rand(4, 5) }, () => Array.from({ length: cols }, () => (Math.random() < 0.42 ? '#' : '.')).join('')).join('\n') }
  },
  play: ({ map }) => toPlay(countRooms(parseGrid(map, { name: 'Denah', allowed: '.#', maxRows: 6, maxCols: 9 })), String),
  quiz: 'Ada berapa ruangan? Dua sel lantai seruangan jika bersentuhan di sisi, bukan di sudut.',
}
export default topic
