import { pointText, type Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { farthestPair } from './steps.ts'

const topic: Topic = {
  hook: 'Jepit bentuknya di antara dua garis sejajar, lalu putar sekali keliling.',
  idea: [
    'Untuk mengukur lebar terbesar sebuah batu, jepit dengan jangka sorong lalu putar batunya. Dua titik terjauh pasti pernah dijepit bersamaan.',
    'Kedua titik itu selalu sudut convex hull, jadi mulai dari sana. Rahang pertama menempel di satu sisi, rahang kedua menyentuh sudut yang paling jauh dari sisi itu.',
    'Saat berpindah ke sisi berikutnya, sudut terjauhnya ikut berputar ke arah yang sama dan tidak pernah mundur. Jadi ini two pointers yang berjalan melingkar.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Convex hull butuh pengurutan. Setelah itu kedua penunjuk mengelilingi selubung paling banyak dua kali, jadi O(n).' },
  when: [
    'Dua titik terjauh (diameter), atau lebar terkecil celah yang bisa dilewati sebuah bentuk.',
    'Persegi panjang terkecil yang membungkus semua titik: salah satu sisinya menempel di sisi selubung.',
    'Jarak terdekat antara dua poligon cembung yang terpisah.',
  ],
  pitfalls: [
    { title: 'Selubung terlalu kecil', body: 'Kalau semua titik segaris atau sama, selubungnya hanya 1 atau 2 titik dan loop-nya tidak berhenti dengan benar. Tangani lebih dulu.' },
    { title: 'Tiga sudut segaris', body: 'Selubung harus membuang titik di tengah sisi. Kalau tidak, luasnya bisa sama berturut-turut dan penunjuk berhenti terlalu awal.' },
    { title: 'Membandingkan jarak, bukan luas', body: 'Jarak dari satu sudut ke sudut-sudut lain bisa naik, turun, lalu naik lagi. Yang pasti naik lalu turun adalah jarak ke sebuah sisi.' },
  ],
  sources: [
    { label: 'OI Wiki: Rotating calipers', url: 'https://oi-wiki.org/geometry/rotating-calipers/' },
    { label: 'cp-algorithms: Convex Hull construction', url: 'https://cp-algorithms.com/geometry/convex-hull.html' },
  ],
  code,
  fields: [{ name: 'p', label: 'Titik', hint: 'Satu titik per baris, 1 sampai 12 baris: x y. Koordinat 0 sampai 20.', multiline: true }],
  sample: { p: '2 7\n6 2\n13 1\n18 6\n17 14\n10 18\n4 15\n9 9\n12 6' },
  sampleSmall: { p: '2 7\n8 2\n17 5\n16 15\n6 17\n10 9' },
  random: () => ({ p: pointText(Array.from({ length: rand(6, 8) }, () => [rand(0, 20), rand(0, 20)])) }),
  play: (raw) => toPlay(farthestPair(parseRows(raw.p, { name: 'Titik', min: 0, max: 20 }, 2, 1, 12) as Point[]), String),
  quiz: 'Berapa kuadrat jarak dua titik terjauh?',
}
export default topic
