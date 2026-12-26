import { pointText, type Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { closestPair } from './steps.ts'

const topic: Topic = {
  hook: 'Setelah tahu jarak terbaik sementara, hanya sedikit titik yang masih layak diukur.',
  idea: [
    'Mencari dua titik terdekat dengan mengukur semua pasangan butuh O(n²). Namun, jika sudah ada dua titik berjarak 3, pasangan lain yang selisih x-nya 10 tidak perlu diukur.',
    'Sapu dari kiri ke kanan dan simpan jarak terbaik d. Untuk titik baru, calon pasangannya hanya di kotak selebar d ke kiri dan setinggi d ke atas dan ke bawah.',
    'Kotaknya tidak mungkin penuh sesak, karena titik di dalamnya sendiri saling berjarak paling sedikit d. Seperti orang yang menjaga jarak di lift: yang muat hanya beberapa. Jadi tiap titik cukup mengukur sedikit sekali.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Tiap titik masuk dan keluar jendela sekali, masing-masing O(log n). Isi kotak dibatasi sebuah konstanta.' },
  when: [
    'Dua titik terdekat, atau apakah semua titik berjarak paling sedikit d.',
    'Cara divide and conquer juga O(n log n): belah menurut x, lalu periksa jalur sempit di tengah.',
    'Tiga titik dengan keliling terkecil memakai ide yang sama, hanya isi kotaknya dicoba berpasangan.',
  ],
  pitfalls: [
    { title: 'Menyimpan jarak sebagai double', body: 'Bandingkan kuadrat jarak dengan bilangan bulat. Akar hanya untuk lebar kotak, dan bulatkan ke atas.' },
    { title: 'Titik kembar', body: 'Dua titik yang sama berjarak 0. Pastikan set atau urutannya tidak membuang yang kedua sebelum sempat diukur.' },
    { title: 'Kuadrat jarak meluap', body: 'Koordinat sampai 10⁹ memberi kuadrat jarak sampai 8·10¹⁸, masih muat di long long. Lebih dari itu tidak.' },
  ],
  sources: [
    { label: 'cp-algorithms: Finding the nearest pair of points', url: 'https://cp-algorithms.com/geometry/nearest_points.html' },
    { label: 'USACO Guide: Sweep Line', url: 'https://usaco.guide/plat/sweep-line' },
  ],
  code,
  fields: [{ name: 'p', label: 'Titik', hint: 'Satu titik per baris, 2 sampai 10 baris: x y. Koordinat 0 sampai 20.', multiline: true }],
  sample: { p: '1 12\n3 4\n6 16\n8 9\n10 3\n12 11\n14 6\n16 17\n17 8\n19 2' },
  sampleSmall: { p: '1 12\n3 4\n8 9\n10 3\n12 11\n16 17' },
  random: () => ({ p: pointText(Array.from({ length: rand(6, 7) }, () => [rand(0, 20), rand(0, 20)])) }),
  play: (raw) => toPlay(closestPair(parseRows(raw.p, { name: 'Titik', min: 0, max: 20 }, 2, 2, 10) as Point[]), String),
  quiz: 'Berapa kuadrat jarak dua titik terdekat?',
}
export default topic
