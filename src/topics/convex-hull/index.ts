import type { Point } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { convexHull } from './steps.ts'

const topic: Topic = {
  hook: 'Karet gelang yang melingkari semua titik.',
  idea: [
    'Tancapkan paku di tiap titik, regangkan karet di luar semuanya, lalu lepaskan. Paku yang menahan karet adalah sudut convex hull.',
    'Jalan dari titik paling kiri ke paling kanan menyusuri sisi bawah. Jika jalurnya hanya boleh berbelok ke kiri, setiap belokan ke kanan berarti titik tengahnya terlalu dalam: buang. Lakukan sekali lagi ke arah balik untuk sisi atas.',
    'Arah belok dihitung dengan cross product, tanpa sudut dan tanpa pecahan.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Semuanya habis untuk mengurutkan. Setelah itu tiap titik masuk dan keluar rantai paling banyak sekali per bagian, jadi O(n).' },
  when: [
    'Mencari bentuk cembung terkecil yang memuat semua titik, atau pagar terpendek di sekelilingnya.',
    'Pasangan titik terjauh: kedua ujungnya selalu sudut selubung.',
    'Memaksimalkan a·x + b·y atas banyak titik: jawabannya selalu ada di selubung.',
  ],
  pitfalls: [
    { title: 'Titik segaris', body: '≤ 0 membuang titik di tengah sisi. Jika soal meminta semua titik di tepi, gunakan < 0, dan tangani terpisah saat semua titik segaris.' },
    { title: 'Cross product meluap', body: 'Koordinat 10⁹ menghasilkan perkalian sampai sekitar 8·10¹⁸, nyaris batas long long. int pasti meluap.' },
    { title: 'Titik kembar', body: 'Titik yang sama menghasilkan cross product 0 di tempat yang tidak terduga. Buang duplikat setelah mengurutkan.' },
  ],
  sources: [
    { label: 'cp-algorithms: Convex Hull construction', url: 'https://cp-algorithms.com/geometry/convex-hull.html' },
    { label: 'USACO Guide: Convex Hull', url: 'https://usaco.guide/plat/convex-hull' },
  ],
  code,
  fields: [{ name: 'p', label: 'Titik', hint: 'Satu titik per baris, 1 sampai 14 titik: x y. Koordinat 0 sampai 20.', multiline: true }],
  sample: { p: '1 9\n4 3\n6 12\n8 7\n9 17\n12 10\n13 2\n15 14\n17 8\n19 12' },
  sampleSmall: { p: '2 8\n5 3\n8 16\n10 9\n14 4\n17 14' },
  random: () => ({ p: Array.from({ length: rand(7, 10) }, () => `${rand(0, 20)} ${rand(0, 20)}`).join('\n') }),
  play: ({ p }) => toPlay(convexHull(parseRows(p, { name: 'Titik', min: 0, max: 20 }, 2, 1, 14) as Point[]), (h) => String(h.length)),
  quiz: 'Berapa titik yang menjadi sudut convex hull? Titik di tengah sisi tidak dihitung.',
}
export default topic
