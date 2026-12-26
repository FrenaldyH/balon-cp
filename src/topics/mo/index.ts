import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { distinctByMo } from './steps.ts'

const topic: Topic = {
  hook: 'Jawab semua query dengan satu jendela yang digeser, dalam urutan yang cerdik.',
  idea: [
    'Jika jawaban untuk rentang 2..6 sudah ada, jawaban untuk 3..7 tinggal dua langkah lagi: buang satu, tambah satu. Namun, jika query berikutnya jauh, jendelanya berjalan terus bolak-balik.',
    'Semua query sudah diketahui di awal, jadi urutannya boleh kita pilih. Seperti kurir yang mengelompokkan alamat per wilayah: kelompokkan query menurut blok ujung kirinya, dan di dalam satu blok urutkan menurut ujung kanan.',
    'Di dalam satu blok, ujung kanan hanya berjalan maju, dan ujung kiri tidak pernah pergi jauh.',
  ],
  cost: { time: 'O((n + q) · √n)', space: 'O(n + q)', why: 'Ujung kiri bergeser paling banyak sekitar √n per query. Ujung kanan menyusuri array paling banyak sekali per blok, dan ada √n blok.' },
  when: [
    'Banyak query rentang tanpa perubahan, dan semuanya boleh dibaca dulu.',
    'Menambah atau membuang satu elemen di ujung mudah, tetapi dua jawaban sulit digabung.',
    'Banyak nilai berbeda, nilai yang muncul tepat k kali, atau pasangan dengan XOR tertentu.',
  ],
  pitfalls: [
    { title: 'Mengecilkan sebelum membesarkan', body: 'Jika jendela dikecilkan dulu, l bisa melewati r dan hitungannya menjadi negatif. Lakukan dua perulangan yang menambah lebih dulu.' },
    { title: 'Tambah dan buang harus O(1)', body: 'Keduanya dipanggil sekitar n√n kali. Memakai map di dalamnya sering membuat solusi melewati batas waktu. Kompres nilainya, lalu gunakan array.' },
    { title: 'Jawaban tertukar', body: 'Query dikerjakan dalam urutan lain. Simpan jawabannya di nomor query yang asli.' },
  ],
  sources: [
    { label: "cp-algorithms: Mo's algorithm", url: 'https://cp-algorithms.com/data_structures/sqrt_decomposition.html' },
    { label: 'USACO Guide: Square Root Decomposition', url: 'https://usaco.guide/plat/sqrt' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: '3 sampai 10 bilangan, 1 sampai 99.' },
    { name: 'q', label: 'Query', hint: 'Satu query per baris, 1 sampai 4 baris: indeks kiri lalu kanan (mulai 0).', multiline: true },
  ],
  sample: { a: '3 1 3 2 1 2 2 4 3', q: '4 8\n0 3\n1 6\n3 5' },
  sampleSmall: { a: '3 1 3 2 1 2 4', q: '3 6\n0 3\n1 5' },
  random: () => {
    const n = 9
    const query = () => {
      const l = rand(0, n - 2)
      return `${l} ${rand(l + 1, n - 1)}`
    }
    return { a: Array.from({ length: n }, () => rand(1, 5)).join(' '), q: Array.from({ length: rand(3, 4) }, query).join('\n') }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 1, max: 99 }, 3, 10)
    const q = parseRows(raw.q, { name: 'Query', min: 0, max: a.length - 1 }, 2, 1, 4)
    q.forEach(([l, r], i) => {
      if (l > r) throw new Error(`Query, baris ${i + 1}: kiri (${l}) harus ≤ kanan (${r}).`)
    })
    return toPlay(distinctByMo(a, q), (v) => String(v[0]))
  },
  quiz: 'Berapa banyak nilai berbeda di query #1, yaitu baris pertama input?',
}
export default topic
