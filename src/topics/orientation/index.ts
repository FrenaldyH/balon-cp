import { pointText, type Point } from '../../engine/geometry.ts'
import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { sidesOfLine } from './steps.ts'

const topic: Topic = {
  hook: 'Satu pengurangan cukup untuk tahu sebuah titik ada di kiri atau di kanan.',
  idea: [
    'Berjalanlah dari A ke B. Titik P ada di sebelah kiri atau kanan? Mata langsung tahu, tetapi program butuh rumus, dan hampir semua soal geometri dimulai dari pertanyaan ini.',
    'Bandingkan kemiringan AB dan AP. Kemiringan adalah naik dibagi kanan, jadi yang dibandingkan dua pecahan. Kalikan silang supaya tidak ada pembagian: kanan(AB) × naik(AP) lawan naik(AB) × kanan(AP).',
    'Selisih keduanya disebut cross product. Positif berarti kiri, negatif berarti kanan, nol berarti segaris. Besarnya pun berguna: itu dua kali luas segitiga ABP.',
  ],
  cost: { time: 'O(1) per titik', space: 'O(1)', why: 'Hanya dua perkalian dan satu pengurangan bilangan bulat, jadi hasilnya persis tanpa pembulatan.' },
  when: [
    'Arah belok saat menyusuri titik, misalnya di convex hull.',
    'Memeriksa apakah dua ruas berpotongan, atau titik ada di dalam segitiga.',
    'Mengurutkan titik menurut sudut tanpa atan2: bandingkan dengan cross product di tiap setengah putaran.',
  ],
  pitfalls: [
    { title: 'int meluap', body: 'Koordinat 10⁹ menghasilkan perkalian sampai 4·10¹⁸. Gunakan long long, dan ubah tipenya sebelum mengalikan.' },
    { title: 'Memakai double', body: 'Dua titik yang nyaris segaris bisa salah tanda setelah dibulatkan. Selama masukannya bulat, hitung dengan bilangan bulat.' },
    { title: 'Urutan argumen', body: 'cross(A, B, P) dan cross(B, A, P) berlawanan tanda. Tulis di komentar titik mana yang menjadi asal.' },
  ],
  sources: [
    { label: 'cp-algorithms: Oriented area of a triangle', url: 'https://cp-algorithms.com/geometry/oriented-triangle-area.html' },
    { label: 'USACO Guide: Geometry Primitives', url: 'https://usaco.guide/plat/geo-pri' },
  ],
  code,
  fields: [
    { name: 'line', label: 'Garis A ke B', hint: 'Empat bilangan 0 sampai 20: x dan y titik A, lalu x dan y titik B.' },
    { name: 'p', label: 'Titik lain', hint: 'Satu titik per baris, 1 sampai 7 baris: x y. Koordinat 0 sampai 20.', multiline: true },
  ],
  sample: { line: '3 4 15 12', p: '6 14\n12 5\n9 8\n18 17\n2 9' },
  sampleSmall: { line: '3 4 15 12', p: '6 14\n12 5\n9 8' },
  random: () => {
    const [ax, ay, dx, dy] = [rand(1, 5), rand(1, 8), rand(3, 6), rand(1, 5)]
    const on = [ax + 2 * dx, ay + 2 * dy] // always one point that is exactly on the line
    const rest = Array.from({ length: rand(3, 4) }, () => [rand(0, 20), rand(0, 20)])
    return { line: [ax, ay, ax + dx, ay + dy].join(' '), p: pointText([...rest, on]) }
  },
  play: (raw) => {
    const [x1, y1, x2, y2] = parseInts(raw.line, { name: 'Garis A ke B', min: 0, max: 20 }, 4, 4)
    if (x1 === x2 && y1 === y2) throw new Error('Garis A ke B: kedua titiknya sama, jadi tidak ada arahnya.')
    const p = parseRows(raw.p, { name: 'Titik lain', min: 0, max: 20 }, 2, 1, 7) as Point[]
    return toPlay(sidesOfLine([x1, y1], [x2, y2], p), (c) => c.join(' '))
  },
  quiz: 'Berapa titik yang ada di kiri, di kanan, dan tepat di garis AB? Tulis tiga angka dalam urutan itu.',
}
export default topic
