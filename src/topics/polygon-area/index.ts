import { parsePolygon, pointText, randomPolygon } from '../../engine/geometry.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { areaAndPoints } from './steps.ts'

const topic: Topic = {
  hook: 'Jumlahkan segitiga yang boleh bernilai negatif, dan kelebihannya menghapus dirinya sendiri.',
  idea: [
    'Luas segitiga mudah: setengah dari cross product. Poligon apa pun bisa dibentangkan menjadi kipas segitiga dari satu titik sudut.',
    'Kalau poligonnya melekuk, sebagian segitiga keluar dari bentuknya. Tidak masalah. Segitiga yang berbelok ke kiri bernilai positif dan yang ke kanan negatif, jadi daerah yang kelebihan ditambah sekali dan dikurangi sekali.',
    'Teorema Pick menghubungkan luas dengan titik berkoordinat bulat: luas = dalam + tepi/2 − 1. Titik di tepi mudah dihitung dengan FPB, jadi banyak titik di dalam langsung didapat tanpa mencarinya satu per satu.',
  ],
  cost: { time: 'O(n), ditambah O(log C) per sisi untuk FPB', space: 'O(1)', why: 'Satu cross product per segitiga dan satu FPB per sisi, dengan C besar koordinatnya.' },
  when: [
    'Luas tanah atau bangunan dari daftar titik sudut berurutan.',
    'Banyak titik bulat di dalam poligon yang koordinatnya terlalu besar untuk dicoba.',
    'Menentukan titik sudut ditulis searah atau berlawanan jarum jam: lihat tanda luasnya.',
  ],
  pitfalls: [
    { title: 'Membagi dua terlalu cepat', body: 'Dua kali luas selalu bulat, luasnya belum tentu. Simpan dua kali luas, bagi hanya saat mencetak.' },
    { title: 'Tanda negatif', body: 'Titik yang ditulis searah jarum jam memberi luas negatif. Ambil nilai mutlak di akhir, bukan di tiap segitiga.' },
    { title: 'Pick hanya untuk titik bulat', body: 'Semua titik sudut harus berkoordinat bulat dan sisinya tidak boleh saling memotong.' },
  ],
  sources: [
    { label: "cp-algorithms: Pick's Theorem", url: 'https://cp-algorithms.com/geometry/picks-theorem.html' },
    { label: 'cp-algorithms: Area of simple polygon', url: 'https://cp-algorithms.com/geometry/area-of-simple-polygon.html' },
    { label: 'USACO Guide: Geometry Primitives', url: 'https://usaco.guide/plat/geo-pri' },
  ],
  code,
  fields: [{ name: 'p', label: 'Titik sudut', hint: 'Satu titik per baris, 3 sampai 8 baris, berurutan mengelilingi bentuknya: x y. Koordinat 0 sampai 20.', multiline: true }],
  sample: { p: '2 3\n16 1\n12 8\n18 16\n8 12' },
  sampleSmall: { p: '2 3\n16 1\n9 7\n10 17' },
  random: () => ({ p: pointText(randomPolygon(rand(4, 5))) }),
  play: (raw) => toPlay(areaAndPoints(parsePolygon(raw.p, 'Titik sudut', 8)), (r) => r.join(' ')),
  quiz: 'Berapa dua kali luasnya, dan berapa titik bulat yang ada di dalam (bukan di tepi)? Tulis dua angka.',
}
export default topic
