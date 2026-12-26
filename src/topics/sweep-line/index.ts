import { byX, pointText, type Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { findTouching, type Segment } from './steps.ts'

const topic: Topic = {
  hook: 'Sapu bidang dari kiri ke kanan, dan bandingkan hanya yang bertetangga.',
  idea: [
    'Dari banyak ruas, adakah dua yang bersentuhan? Memeriksa semua pasangan O(n²). Padahal kebanyakan pasangan jelas-jelas berjauhan.',
    'Geser garis tegak dari kiri ke kanan, seperti pemindai dokumen. Di tiap saat, garis itu memotong beberapa ruas, dan ruas-ruas itu punya urutan dari bawah ke atas. Selama belum ada yang bersentuhan, urutannya tidak berubah.',
    'Dua ruas yang akan bersentuhan pasti menjadi tetangga sesaat sebelumnya. Jadi cukup bandingkan tetangga, dan tetangga baru hanya muncul saat ada ruas masuk atau keluar.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Ada 2n kejadian. Tiap kejadian satu operasi pada set yang terurut dan paling banyak dua perbandingan.' },
  when: [
    'Mencari apakah ada ruas, persegi panjang, atau lingkaran yang bersentuhan di antara 10⁵ benda.',
    'Luas gabungan banyak persegi panjang: garis sapu ditambah segment tree.',
    'Menentukan benda mana yang tepat di bawah atau di atas setiap titik.',
  ],
  pitfalls: [
    { title: 'Urutan kejadian di x yang sama', body: 'Proses yang masuk sebelum yang keluar. Jika terbalik, dua ruas yang hanya bersentuhan di ujung tidak pernah aktif bersamaan.' },
    { title: 'Pembanding di set', body: 'Urutannya bergantung pada letak garis sapu dan hanya sah selama belum ada yang bersentuhan. Berhenti begitu ditemukan satu, jangan lanjut.' },
    { title: 'Pembagian pecahan', body: 'Menghitung y di garis sapu dengan double bisa salah urut. Kode ini membandingkan dengan cross product, jadi tetap bilangan bulat.' },
  ],
  sources: [
    { label: 'cp-algorithms: Search for a pair of intersecting segments', url: 'https://cp-algorithms.com/geometry/intersecting_segments.html' },
    { label: 'USACO Guide: Sweep Line', url: 'https://usaco.guide/plat/sweep-line' },
  ],
  code,
  fields: [{ name: 's', label: 'Ruas', hint: 'Satu ruas per baris, 2 sampai 7 baris: x dan y satu ujung, lalu x dan y ujung lain. Semua 0 sampai 20.', multiline: true }],
  sample: { s: '1 4 13 2\n2 14 8 18\n4 9 10 12\n6 6 18 10\n11 16 17 7\n14 3 19 4' },
  sampleSmall: { s: '1 4 13 2\n4 9 10 12\n6 6 18 10\n11 16 17 7' },
  random: () => ({
    s: pointText(
      Array.from({ length: rand(4, 5) }, () => {
        const [x, y] = [rand(0, 13), rand(0, 20)]
        return [x, y, x + rand(3, 7), Math.min(20, Math.max(0, y + rand(-5, 5)))]
      }),
    ),
  }),
  play: (raw) => {
    const s = parseRows(raw.s, { name: 'Ruas', min: 0, max: 20 }, 4, 2, 7).map(([a, b, c, d]): Segment => [[a, b], [c, d]])
    const bad = s.findIndex(([p, q]: [Point, Point]) => byX(p, q) === 0)
    if (bad >= 0) throw new Error(`Ruas, baris ${bad + 1}: kedua ujungnya sama, jadi panjangnya nol.`)
    return toPlay(findTouching(s), (pair) => (pair ? 'ya' : 'tidak'))
  },
  quiz: 'Adakah dua ruas yang bersentuhan? Tulis ya atau tidak.',
}
export default topic
