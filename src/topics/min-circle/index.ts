import { pointText, type Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { minCircle } from './steps.ts'

const topic: Topic = {
  hook: 'Lingkaran sekecil mungkin yang memuat semua titik.',
  idea: [
    'Di mana menaruh satu menara supaya jangkauannya sekecil mungkin tetapi semua rumah kebagian sinyal? Pusatnya adalah pusat lingkaran terkecil yang memuat semua rumah. Lingkaran itu selalu ditahan oleh dua atau tiga titik di tepinya.',
    'Masukkan titik satu per satu. Jika titik baru sudah di dalam, tidak ada yang berubah. Jika di luar, titik itu pasti berada di tepi lingkaran yang baru.',
    'Jadi ulangi dengan satu titik tepi yang sudah pasti, lalu dua, lalu tiga. Tiga perulangan bersarang, tetapi jika urutan titiknya acak, bagian dalam sangat jarang dijalankan.',
  ],
  cost: { time: 'O(n) rata-rata', space: 'O(n)', why: 'Titik ke-i ada di tepi dengan peluang paling besar 3/i, dan hanya saat itu perulangan O(i) dijalankan. Jadi rata-rata kerjanya O(1) per titik. Tanpa pengacakan bisa O(n³).' },
  when: [
    'Satu pusat dengan jarak terjauh sekecil mungkin.',
    'Membagi titik menjadi beberapa kelompok dengan jari-jari terbatas: binary search jari-jarinya, dan periksa tiap kelompok dengan cara ini.',
    'Jika n kecil atau bentuknya aneh, ternary search di dalam ternary search juga bisa, karena jarak terjauh adalah fungsi cembung.',
  ],
  pitfalls: [
    { title: 'Lupa mengacak', body: 'Titik yang sudah terurut membuat hampir tiap titik baru jatuh di luar. Kodenya tetap benar, tetapi menjadi O(n³).' },
    { title: 'Toleransi', body: 'Titik yang tepat di tepi bisa dianggap di luar karena pembulatan. Beri toleransi kecil yang sesuai dengan besar koordinatnya.' },
    { title: 'Tiga titik segaris', body: 'Tidak ada lingkaran yang lewat tiga titik segaris. Di algoritma ini kasus itu tidak pernah diminta, tetapi jika rumusnya dipakai di tempat lain, periksa pembaginya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Minimum enclosing circle', url: 'https://cp-algorithms.com/geometry/enclosing-circle.html' },
    { label: 'OI Wiki: Smallest enclosing circle', url: 'https://oi-wiki.org/geometry/smallest-enclosing-circle/' },
  ],
  code,
  fields: [{ name: 'p', label: 'Titik', hint: 'Satu titik per baris, 2 sampai 8 baris: x y. Koordinat 5 sampai 15, supaya lingkarannya muat.', multiline: true }],
  sample: { p: '8 9\n12 8\n10 11\n7 13\n14 12\n9 6' },
  sampleSmall: { p: '8 9\n12 8\n7 13\n14 12' },
  random: () => ({ p: pointText(Array.from({ length: rand(5, 6) }, () => [rand(5, 15), rand(5, 15)])) }),
  play: (raw) => {
    const p = parseRows(raw.p, { name: 'Titik', min: 5, max: 15 }, 2, 2, 8) as Point[]
    return toPlay(minCircle(p), (o) => o.r.toFixed(1).replace('.', ','))
  },
  quiz: 'Berapa jari-jari lingkaran terkecilnya? Tulis dengan satu angka di belakang koma, misalnya 5,0.',
}
export default topic
