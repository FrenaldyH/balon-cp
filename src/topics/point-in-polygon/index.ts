import { parsePolygon, pointText, randomPolygon, type Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { locate } from './steps.ts'

const topic: Topic = {
  hook: 'Tarik garis ke luar dan hitung berapa kali dinding ditembus.',
  idea: [
    'Kamu berdiri di sebuah kota dengan tembok yang berkelok-kelok. Di dalam atau di luar? Berjalanlah lurus sampai jauh sekali, dan hitung berapa kali menembus tembok.',
    'Tiap tembusan mengubah keadaan: dari luar ke dalam, atau sebaliknya. Di ujung perjalanan kamu pasti di luar. Jadi kalau jumlahnya ganjil, awalnya di dalam; kalau genap, awalnya di luar.',
    'Dalam kode, sinarnya mendatar ke kanan. Sisi yang relevan hanya yang melewati ketinggian titik itu, dan satu cross product memberi tahu apakah sisinya ada di kanan.',
  ],
  cost: { time: 'O(n) per titik', space: 'O(1)', why: 'Tiap sisi diperiksa sekali. Kalau poligonnya cembung, cukup O(log n) dengan binary search pada kipas segitiga, ada di bagian bawah kode.' },
  when: [
    'Apakah titik ada di dalam, di tepi, atau di luar suatu daerah.',
    'Memeriksa apakah satu poligon memuat poligon lain yang tidak bersilangan dengannya: cukup uji satu titik.',
    'Banyak titik terhadap satu poligon cembung: pakai versi O(log n).',
  ],
  pitfalls: [
    { title: 'Sinar mengenai titik sudut', body: 'Satu sudut dimiliki dua sisi, jadi bisa terhitung dua kali. Hitung ujung bawah saja (≤ di bawah, < di atas), dan sisi mendatar otomatis terlewati.' },
    { title: 'Titik di tepi', body: 'Periksa tepi lebih dulu dan langsung selesai. Hasil hitungan sinar untuk titik di tepi tidak bisa dipercaya.' },
    { title: 'Versi cembung', body: 'Butuh urutan berlawanan jarum jam dan tanpa tiga titik segaris. Rapikan dengan convex hull dulu kalau tidak yakin.' },
  ],
  sources: [
    { label: 'USACO Guide: Geometry Primitives', url: 'https://usaco.guide/plat/geo-pri' },
    { label: 'cp-algorithms: Point inside convex polygon in O(log N)', url: 'https://cp-algorithms.com/geometry/point-in-convex-polygon.html' },
  ],
  code,
  fields: [
    { name: 'p', label: 'Poligon', hint: 'Titik sudut berurutan, 3 sampai 8 baris: x y. Koordinat 0 sampai 20.', multiline: true },
    { name: 'q', label: 'Titik yang ditanya', hint: '1 sampai 3 baris: x y. Koordinat 0 sampai 20.', multiline: true },
  ],
  sample: { p: '2 2\n18 3\n14 9\n19 17\n9 11\n3 18', q: '5 9\n11 14' },
  sampleSmall: { p: '2 2\n18 3\n12 9\n17 17\n4 15', q: '6 9\n16 11' },
  random: () => ({ p: pointText(randomPolygon(rand(5, 6))), q: pointText([[rand(3, 9), rand(4, 16)], [rand(8, 16), rand(4, 16)]]) }),
  play: (raw) => {
    const p = parsePolygon(raw.p, 'Poligon', 8)
    const q = parseRows(raw.q, { name: 'Titik yang ditanya', min: 0, max: 20 }, 2, 1, 3) as Point[]
    return toPlay(locate(p, q), (r) => r.join(' '))
  },
  quiz: 'Di mana tiap titik yang ditanya? Tulis dalam, tepi, atau luar, dipisahkan spasi.',
}
export default topic
