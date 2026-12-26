import { byX, cross, pointText, type Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { commonArea } from './steps.ts'

const topic: Topic = {
  hook: 'Potong kertas berkali-kali dengan garis lurus. Bentuk apa yang tersisa?',
  idea: [
    'Tiap syarat seperti 2x + 3y ≤ 12 membelah bidang menjadi dua dan hanya menyimpan satu sisi. Daerah yang memenuhi semua syarat selalu cembung, seperti kertas yang dipotong lurus berulang kali.',
    'Memotong satu per satu butuh O(n²). Lebih cepat kalau garisnya diurutkan menurut arah, karena tepi poligon cembung juga berputar satu arah. Jadi garis baru selalu menempel di ujung belakang.',
    'Garis baru bisa memotong habis pojok terakhir. Artinya garis terakhir tidak lagi menjadi tepi: buang. Karena bentuknya melingkar, pojok paling depan juga bisa terpotong. Itulah sebabnya dipakai deque.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Pengurutannya yang paling mahal. Setelah itu tiap garis masuk deque sekali dan dibuang paling banyak sekali.' },
  when: [
    'Irisan beberapa poligon cembung: tiap sisinya menjadi satu syarat.',
    'Tempat berdiri yang bisa melihat seluruh isi ruangan berbentuk poligon.',
    'Titik terjauh dari semua sisi: binary search jaraknya, lalu geser semua garis ke dalam sejauh itu.',
  ],
  pitfalls: [
    { title: 'Daerah tidak terbatas', body: 'Tanpa kotak pembatas, garis bersebelahan bisa berputar lebih dari 180 derajat dan titik temunya salah. Selalu tambahkan empat sisi kotak besar.' },
    { title: 'Garis sejajar', body: 'Searah: simpan yang lebih ketat. Berlawanan dan bertemu di deque: hasilnya kosong. Keduanya harus diperiksa sebelum menghitung titik temu.' },
    { title: 'Luas nol', body: 'Kode ini menganggap daerah berupa titik atau ruas sebagai kosong. Kalau soal menerimanya, ubah ≤ EPS menjadi < −EPS di fungsi out.' },
  ],
  sources: [
    { label: 'cp-algorithms: Half-plane intersection', url: 'https://cp-algorithms.com/geometry/halfplane-intersection.html' },
    { label: 'OI Wiki: Half-plane intersection', url: 'https://oi-wiki.org/geometry/half-plane/' },
  ],
  code,
  fields: [{ name: 'lines', label: 'Garis', hint: 'Satu garis per baris, 1 sampai 6 baris: titik awal x y, lalu titik tujuan x y, semua 0 sampai 20. Yang disimpan sisi kirinya.', multiline: true }],
  sample: { lines: '2 5 16 1\n14 0 19 12\n18 20 3 14\n4 18 1 6\n17 18 10 20' },
  sampleSmall: { lines: '2 5 16 1\n18 20 3 14\n4 18 1 6' },
  random: () => {
    // Most runs keep the middle, so there is usually something left.
    const line = (): number[] => {
      const [a, b]: Point[] = [[rand(0, 20), rand(0, 20)], [rand(0, 20), rand(0, 20)]]
      const s = cross(a, b, [10, 10])
      if (Math.abs(s) < 20) return line()
      return s > 0 || rand(1, 12) === 1 ? [...a, ...b] : [...b, ...a]
    }
    return { lines: pointText(Array.from({ length: rand(3, 4) }, line)) }
  },
  play: (raw) => {
    const lines = parseRows(raw.lines, { name: 'Garis', min: 0, max: 20 }, 4, 1, 6).map(([a, b, c, d]): [Point, Point] => [[a, b], [c, d]])
    const bad = lines.findIndex(([a, b]) => byX(a, b) === 0)
    if (bad >= 0) throw new Error(`Garis, baris ${bad + 1}: kedua titiknya sama, jadi tidak ada arahnya.`)
    return toPlay(commonArea(lines), String)
  },
  quiz: 'Berapa pojok daerah yang ada di kiri semua garis dan di dalam kotak 0 sampai 20? Tulis 0 kalau kosong.',
}
export default topic
