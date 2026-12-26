import { pointText } from '../../engine/geometry.ts'
import { parseInt1, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { lowestAt, type Line } from './steps.ts'

const topic: Topic = {
  hook: 'Dari banyak garis lurus, simpan hanya yang pernah menjadi paling rendah.',
  idea: [
    'Beberapa taksi punya tarif buka b dan ongkos m per km. Untuk jarak x, ongkosnya m·x + b: sebuah garis. Pertanyaannya: untuk jarak tertentu, taksi mana yang termurah?',
    'Jarak dekat dimenangkan tarif buka yang murah walau per km-nya mahal, jarak jauh dimenangkan garis yang landai. Jika hanya melihat garis terbawah di tiap jarak, bentuknya melengkung seperti mangkuk terbalik.',
    'Garis yang tidak pernah menyentuh bagian bawah itu bisa dibuang selamanya. Sisanya menang bergantian menurut kemiringan, jadi pemenang untuk satu x dicari dengan binary search.',
    'Banyak DP berbentuk seperti ini: dp[i] = min dari m(j)·x(i) + b(j). Tiap j adalah satu taksi, tiap i satu perjalanan.',
  ],
  cost: { time: 'O(n log n), lalu O(log n) per pertanyaan', space: 'O(n)', why: 'Setelah diurutkan, tiap garis masuk sekali dan dibuang paling banyak sekali. Jika garis dan pertanyaan sudah datang terurut, semuanya menjadi O(n).' },
  when: [
    'dp[i] = min atau max dari sesuatu yang memuat perkalian (bagian dari j) × (bagian dari i).',
    'Biaya kuadrat seperti (p[i] − p[j])²: uraikan, dan −2·p[j]·p[i] menjadi bagian m·x.',
    'Garis datang dalam urutan acak atau pertanyaan bercampur dengan penambahan: gunakan Li Chao tree, ada di bagian bawah kode.',
  ],
  pitfalls: [
    { title: 'Perkalian meluap', body: 'Membandingkan dua titik potong mengalikan dua selisih besar. Gunakan __int128, jangan membagi dengan double.' },
    { title: 'Kemiringan sama', body: 'Garis sejajar tidak punya titik potong. Simpan yang lebih rendah saja sebelum menghitung apa pun.' },
    { title: 'Arah terbalik', body: 'Untuk maksimum, atau kemiringan yang naik, tandanya berubah. Cara aman: kalikan m dan b dengan −1, cari minimum, lalu balik lagi hasilnya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Convex hull trick and Li Chao tree', url: 'https://cp-algorithms.com/geometry/convex_hull_trick.html' },
    { label: 'USACO Guide: Convex Hull Trick', url: 'https://usaco.guide/plat/convex-hull-trick' },
  ],
  code,
  fields: [
    { name: 'lines', label: 'Garis', hint: 'Satu garis per baris, 1 sampai 6 baris: kemiringan m, lalu tarif buka b. Semua 0 sampai 20.', multiline: true },
    { name: 'x', label: 'Jarak', hint: 'x yang ditanyakan, 0 sampai 20.' },
  ],
  sample: { lines: '4 0\n3 6\n2 3\n1 9\n0 16', x: '5' },
  sampleSmall: { lines: '4 0\n3 6\n1 9\n0 16', x: '5' },
  random: () => ({ lines: pointText(Array.from({ length: rand(4, 5) }, () => [rand(0, 5), 3 * rand(0, 6)])), x: String(rand(1, 12)) }),
  play: (raw) => {
    const lines = parseRows(raw.lines, { name: 'Garis', min: 0, max: 20 }, 2, 1, 6) as Line[]
    return toPlay(lowestAt(lines, parseInt1(raw.x, { name: 'Jarak', min: 0, max: 20 })), String)
  },
  quiz: 'Berapa nilai m·x + b yang terkecil di x yang ditanyakan?',
}
export default topic
