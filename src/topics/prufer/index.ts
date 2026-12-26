import { parseParents, randomParents } from '../../engine/graph.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { pruferCode } from './steps.ts'

const topic: Topic = {
  hook: 'Setiap tree adalah sebuah barisan angka, dan sebaliknya.',
  idea: [
    'Cabut daun dengan nomor terkecil, lalu tulis nomor tetangganya. Ulangi sampai tersisa dua simpul. Hasilnya n − 2 angka, dan dari angka itu tree-nya bisa dibangun kembali dengan tepat satu cara.',
    'Artinya menghitung tree sama dengan menghitung barisan. Ada n pilihan untuk masing-masing dari n − 2 angka, jadi ada n^(n−2) tree dengan simpul bernomor. Itu rumus Cayley.',
    'Simpul berderajat d muncul tepat d − 1 kali di kodenya. Jadi syarat tentang derajat menjadi syarat tentang banyaknya kemunculan, yang mudah dihitung dengan kombinatorika.',
    'Jika tidak semua sisi boleh dipakai, gunakan teorema Kirchhoff: buat matriks derajat dikurangi ketetanggaan, buang satu baris dan satu kolom, lalu determinannya adalah banyak spanning tree.',
  ],
  cost: { time: 'O(n log n), Kirchhoff O(n³)', space: 'O(n)', why: 'Tiap simpul masuk dan keluar dari set daun paling banyak sekali. Determinan memakai eliminasi Gauss.' },
  when: [
    'Menghitung banyak tree berlabel, terutama dengan syarat derajat.',
    'Berapa cara menambah sisi supaya graf menjadi satu komponen, sebagai tree antar komponen.',
    'Banyak spanning tree dari graf kecil: Kirchhoff.',
    'Membuat tree acak yang benar-benar merata untuk stress test: acak kodenya, lalu bangun.',
  ],
  pitfalls: [
    { title: 'n = 1 dan n = 2', body: 'Kodenya kosong. Keduanya punya tepat satu tree, jadi tangani terpisah jika rumusnya memakai n − 2.' },
    { title: 'Menulis daunnya', body: 'Yang ditulis tetangganya. Jika daunnya yang ditulis, tree-nya tidak bisa dibangun kembali.' },
    { title: 'Determinan besar', body: 'Banyak spanning tree cepat melewati 10¹⁸. Biasanya diminta modulo prima, jadi gunakan eliminasi modulo.' },
  ],
  sources: [
    { label: 'cp-algorithms: Prüfer code', url: 'https://cp-algorithms.com/graph/pruefer_code.html' },
    { label: "cp-algorithms: Kirchhoff's theorem", url: 'https://cp-algorithms.com/graph/kirchhoff-theorem.html' },
  ],
  code,
  fields: [{ name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '2 sampai 10 bilangan. Induk harus bernomor lebih kecil dari anaknya.' }],
  sample: { parents: '1 1 2 2 3 6 3' },
  sampleSmall: { parents: '1 1 2 2 3' },
  random: () => ({ parents: randomParents(rand(6, 9), 5).join(' ') }),
  play: (raw) => toPlay(pruferCode(parseParents(raw.parents, 2, 10)), (code) => code.join(' ')),
  quiz: 'Tulis kode Prüfer dari tree ini.',
}
export default topic
