import { parseGrid } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { gridBfs } from './steps.ts'

/** Random walls around fixed corners for S and T. */
function randomMaze() {
  const [rows, cols] = [rand(4, 6), rand(6, 8)]
  const cells: string[] = Array.from({ length: rows * cols }, () => (Math.random() < 0.26 ? '#' : '.'))
  cells[0] = 'S'
  cells[rows * cols - 1] = 'T'
  return { maze: Array.from({ length: rows }, (_, i) => cells.slice(i * cols, (i + 1) * cols).join('')).join('\n') }
}

const topic: Topic = {
  hook: 'Lintasan terpendek saat semua langkah sama mahalnya.',
  idea: [
    'Bayangkan api yang menyebar: pada menit ke-0 hanya S yang terbakar, pada menit ke-1 semua tetangganya, dan seterusnya. Menit saat sebuah sel terbakar adalah jarak terpendeknya.',
    'Antrean membuat penyebaran itu rapi. Sel yang masuk lebih dulu keluar lebih dulu, jadi semua sel berjarak d selesai sebelum sel berjarak d + 1 disentuh.',
  ],
  cost: { time: 'O(V + E)', space: 'O(V)', why: 'Tiap sel masuk antrean paling banyak sekali, dan tiap sisi diperiksa paling banyak dua kali. Di grid, itu berarti O(baris × kolom).' },
  when: [
    'Diminta langkah paling sedikit, dan tiap langkah bernilai sama.',
    'Keadaan bisa dianggap simpul: posisi catur, isi gelas, atau pasangan (posisi, arah).',
    'Banyak titik awal sekaligus: masukkan semuanya ke antrean dengan jarak 0.',
  ],
  pitfalls: [
    { title: 'Menandai saat keluar', body: 'Tandai sel saat masuk antrean, bukan saat keluar. Kalau terlambat, sel yang sama bisa masuk berkali-kali dan antreannya membengkak.' },
    { title: 'Bobot berbeda', body: 'BFS salah kalau langkahnya tidak sama mahal. Untuk bobot 0 dan 1 pakai 0-1 BFS, selain itu Dijkstra.' },
    { title: 'Menyimpan jalur di antrean', body: 'Menaruh seluruh jalur di tiap elemen antrean menghabiskan memori. Simpan saja asal tiap sel, lalu telusuri mundur dari tujuan.' },
  ],
  sources: [
    { label: 'cp-algorithms: Breadth-first search', url: 'https://cp-algorithms.com/graph/breadth-first-search.html' },
    { label: 'USACO Guide: Shortest Paths with Unweighted Edges', url: 'https://usaco.guide/gold/unweighted-shortest-paths' },
  ],
  code,
  fields: [{ name: 'maze', label: 'Labirin', hint: 'Paling besar 8 baris × 14 kolom. S awal, T tujuan, # tembok, titik jalan.', multiline: true }],
  sample: { maze: 'S..#......\n.#.#.####.\n.#...#..#.\n.####..#..\n......#..T' },
  sampleSmall: { maze: 'S..#..\n.#.#.#\n.#....\n...#.T' },
  random: randomMaze,
  play: ({ maze }) => toPlay(gridBfs(parseGrid(maze, { name: 'Labirin', allowed: '.#ST', once: 'ST', maxRows: 8, maxCols: 14 })), String),
  quiz: 'Berapa langkah paling sedikit dari S ke T? Tulis -1 jika tidak ada jalan.',
}
export default topic
