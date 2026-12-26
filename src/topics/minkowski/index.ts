import { hull, pointText, type Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { minkowski } from './steps.ts'

/** Points whose hull has an area. */
function shape(text: string | undefined, name: string): Point[] {
  const p = parseRows(text, { name, min: 0, max: 10 }, 2, 3, 7) as Point[]
  if (hull(p).length < 3) throw new Error(`${name}: semua titiknya segaris, jadi tidak ada luasnya.`)
  return p
}
/** Three or four points around a loose square, far enough apart to read. */
const randomShape = (): string => {
  const p = Array.from({ length: rand(3, 4) }, (): Point => [2 * rand(0, 4) + 1, 2 * rand(0, 4) + 1])
  return hull(p).length < 3 ? randomShape() : pointText(p)
}

const topic: Topic = {
  hook: 'Jumlahkan dua bentuk, dan pertanyaan tentang dua benda menjadi pertanyaan tentang satu benda.',
  idea: [
    'P + Q adalah semua titik yang bisa didapat dari satu titik di P ditambah satu titik di Q. Bayangkan mencap: tempelkan cap berbentuk Q di setiap titik P, dan lihat seluruh bekas tintanya.',
    'Kalau keduanya cembung, tepi hasilnya hanyalah sisi-sisi P dan sisi-sisi Q yang disusun ulang menurut arahnya. Di poligon cembung sisi sudah terurut menurut arah, jadi tinggal menggabungkan dua daftar terurut seperti di merge sort.',
    'Gunanya: P dan Q bersentuhan kalau ada p = q, atau p − q = 0. Jadi balik tanda Q, hitung P + (−Q), dan periksa apakah titik (0, 0) ada di dalamnya. Soal dua benda menjadi soal titik dalam poligon.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n + m)', why: 'Tiap sisi dipakai tepat sekali, dan memilih yang berikutnya hanya satu cross product.' },
  when: [
    'Jarak terdekat dua poligon cembung, atau kapan keduanya bertabrakan kalau yang satu bergerak lurus.',
    'Menggerakkan benda berbentuk di antara rintangan: besarkan rintangannya, dan bendanya cukup menjadi titik.',
    'Menggabung dua fungsi cembung: hasil terbaik untuk tiap total didapat dengan mengurutkan selisihnya, ide yang sama.',
  ],
  pitfalls: [
    { title: 'Hanya untuk bentuk cembung', body: 'Poligon yang melekuk harus dipecah dulu menjadi bagian cembung. Menggabung sisinya langsung memberi bentuk yang salah.' },
    { title: 'Titik awal berbeda', body: 'Kedua daftar sisi harus mulai dari arah yang sama. Putar dulu supaya masing-masing mulai dari sudut paling kiri (atau paling bawah).' },
    { title: 'Sisi sejajar', body: 'Kalau arah kedua sisi sama, majukan keduanya. Kalau tidak, muncul titik di tengah sisi yang mengganggu pencarian O(log n).' },
  ],
  sources: [
    { label: 'cp-algorithms: Minkowski sum of convex polygons', url: 'https://cp-algorithms.com/geometry/minkowski.html' },
    { label: 'OI Wiki: Convex hull, bagian Minkowski sum', url: 'https://oi-wiki.org/geometry/convex-hull/' },
  ],
  code,
  fields: [
    { name: 'p', label: 'Titik P', hint: 'Satu titik per baris, 3 sampai 7 baris: x y, 0 sampai 10. Yang dipakai selubung cembungnya.', multiline: true },
    { name: 'q', label: 'Titik Q', hint: 'Sama seperti P.', multiline: true },
  ],
  sample: { p: '1 3\n5 1\n9 4\n4 9', q: '2 2\n6 1\n7 6' },
  sampleSmall: { p: '1 3\n8 1\n4 8', q: '2 2\n6 1\n7 6' },
  random: () => ({ p: randomShape(), q: randomShape() }),
  play: (raw) => toPlay(minkowski(shape(raw.p, 'Titik P'), shape(raw.q, 'Titik Q')), String),
  quiz: 'Ada berapa sudut pada P + Q? Sisi yang sejajar dan searah menyatu menjadi satu.',
}
export default topic
