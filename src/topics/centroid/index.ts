import { parseParents, randomParents } from '../../engine/graph.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { centroids } from './steps.ts'

const topic: Topic = {
  hook: 'Divide and conquer di tree: belah di titik keseimbangannya, berkali-kali.',
  idea: [
    'Di array, divide and conquer membelah tepat di tengah. Di tree, "tengah" adalah centroid: simpul yang kalau dibuang, tidak ada potongan yang lebih besar dari setengahnya. Simpul seperti itu selalu ada.',
    'Setiap jalur di tree punya dua kemungkinan: lewat centroid, atau seluruhnya berada di salah satu potongan. Hitung yang lewat centroid sekarang, lalu ulangi hal yang sama di tiap potongan.',
    'Karena ukurannya selalu terbagi dua, hanya ada log₂ n tingkat. Tiap simpul ikut dihitung sekali per tingkat, jadi totalnya n log n, bukan n².',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Ada paling banyak log₂ n + 1 tingkat, dan semua potongan di satu tingkat bersama-sama berisi paling banyak n simpul. Pekerjaan tambahan per simpul dikalikan di atasnya.' },
  when: [
    'Menghitung pasangan simpul yang jaraknya tepat k, atau di antara dua batas.',
    'Simpul berubah warna, lalu ditanya simpul berwarna terdekat: naik lewat induk di centroid tree.',
    'Soal tentang semua jalur di tree, dan cara biasa butuh O(n²).',
  ],
  pitfalls: [
    { title: 'Ukuran yang basi', body: 'Setelah centroid dibuang, ukuran lama tidak berlaku lagi. Hitung ulang untuk tiap potongan sebelum mencari centroid berikutnya.' },
    { title: 'Pasangan dari cabang yang sama', body: 'Dua simpul di cabang yang sama dari c tidak lewat c. Cocokkan tiap cabang dengan cabang sebelumnya saja, baru masukkan isinya.' },
    { title: 'Mengosongkan array sepenuhnya', body: 'Mengisi ulang array berukuran n di tiap centroid membuat O(n²). Hapus hanya bagian yang tadi dipakai.' },
  ],
  sources: [
    { label: 'USACO Guide: Centroid Decomposition', url: 'https://usaco.guide/plat/centroid' },
    { label: 'cp-algorithms: Paths of fixed length', url: 'https://cp-algorithms.com/graph/fixed_length_paths.html' },
  ],
  code,
  fields: [{ name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '2 sampai 10 bilangan. Simpul 1 adalah akar, dan induk harus bernomor lebih kecil.' }],
  sample: { parents: '1 2 2 3 3 4 6 6' },
  sampleSmall: { parents: '1 2 2 3 3 4' },
  random: () => ({ parents: randomParents(rand(7, 11), rand(2, 4)).join(' ') }),
  play: ({ parents }) => toPlay(centroids(parseParents(parents, 2, 10)), (f) => String(f[0].node)),
  quiz: 'Simpul berapa centroid pertama? Kalau ada dua, pilih yang lebih dekat ke simpul 1.',
}
export default topic
