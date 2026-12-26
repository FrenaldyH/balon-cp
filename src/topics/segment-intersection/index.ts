import { byX, pointText, type Point } from '../../engine/geometry.ts'
import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { touching, type Segment } from './steps.ts'

/** Rejects a segment without length, because it has no left and right side. */
function segment([x1, y1, x2, y2]: number[], name: string): Segment {
  const [a, b]: [Point, Point] = [[x1, y1], [x2, y2]]
  if (byX(a, b) === 0) throw new Error(`${name}: kedua ujungnya sama, jadi panjangnya nol.`)
  return [a, b]
}

const topic: Topic = {
  hook: 'Dua ruas bersilangan kalau masing-masing memisahkan ujung yang lain.',
  idea: [
    'Cara sekolah: cari persamaan kedua garis, hitung titik potong, lalu periksa apakah ada di dalam kedua ruas. Banyak pembagian, dan garis tegak lurus sumbu membuatnya gagal.',
    'Lihat dari sisi lain. Pagar AB memisahkan C dan D kalau satu ada di kiri dan satu di kanan. Itu saja belum cukup, karena pagarnya mungkin terlalu pendek. Jadi periksa juga sebaliknya: CD harus memisahkan A dan B.',
    'Keempat jawaban kiri atau kanan itu masing-masing satu cross product. Tidak ada pembagian, jadi hasilnya persis.',
  ],
  cost: { time: 'O(1) per pasangan', space: 'O(1)', why: 'Empat cross product dan beberapa perbandingan. Memeriksa semua pasangan dari n ruas tetap O(n²); untuk n besar pakai sweep line.' },
  when: [
    'Apakah jalan, kabel, atau dinding saling memotong.',
    'Memeriksa apakah garis pandang terhalang sisi poligon.',
    'Langkah dasar untuk titik dalam poligon dan sweep line.',
  ],
  pitfalls: [
    { title: 'Semua titik segaris', body: 'Keempat tandanya nol, jadi syarat biasa selalu benar walau ruasnya berjauhan. Bandingkan rentangnya secara terpisah.' },
    { title: 'Menempel di ujung', body: 'Baca soalnya: apakah bersentuhan di ujung dihitung? Kalau tidak, ganti ≤ 0 menjadi < 0.' },
    { title: 'Mengalikan cross product', body: 'Hasil kali dua cross product besar meluap. Ambil tandanya dulu, baru kalikan.' },
  ],
  sources: [
    { label: 'cp-algorithms: Check if two segments intersect', url: 'https://cp-algorithms.com/geometry/check-segments-intersection.html' },
    { label: 'USACO Guide: Geometry Primitives', url: 'https://usaco.guide/plat/geo-pri' },
  ],
  code,
  fields: [
    { name: 'ab', label: 'Ruas AB', hint: 'Empat bilangan 0 sampai 20: x dan y titik A, lalu x dan y titik B.' },
    { name: 'others', label: 'Ruas lain', hint: 'Satu ruas per baris, 1 sampai 5 baris: empat bilangan 0 sampai 20.', multiline: true },
  ],
  sample: { ab: '3 5 15 14', others: '4 13 10 4\n12 2 17 9\n9 17 15 14\n1 10 6 19' },
  sampleSmall: { ab: '3 5 15 14', others: '4 13 10 4\n12 2 17 9\n9 17 15 14' },
  random: () => {
    const point = () => [rand(0, 6) * 3 + 1, rand(0, 6) * 3 + 1]
    const pair = (): number[] => {
      const [a, b] = [point(), point()]
      return a.join() === b.join() ? pair() : [...a, ...b]
    }
    return { ab: '4 4 16 13', others: pointText(Array.from({ length: rand(3, 4) }, pair)) }
  },
  play: (raw) => {
    const limits = (name: string) => ({ name, min: 0, max: 20 })
    const ab = segment(parseInts(raw.ab, limits('Ruas AB'), 4, 4), 'Ruas AB')
    const others = parseRows(raw.others, limits('Ruas lain'), 4, 1, 5).map((r, i) => segment(r, `Ruas lain, baris ${i + 1}`))
    return toPlay(touching(ab, others), String)
  },
  quiz: 'Berapa ruas lain yang menyentuh AB? Menempel di ujung juga dihitung.',
}
export default topic
