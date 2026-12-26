import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { fibonacci } from './steps.ts'

const topic: Topic = {
  hook: 'Lompat ke suku ke-10¹⁸ dari sebuah rekurens dalam puluhan perkalian.',
  idea: [
    'Fibonacci bisa dihitung dengan perulangan, tetapi untuk n = 10¹⁸ itu butuh puluhan tahun. Untungnya tiap langkah selalu melakukan hal yang sama: (a, b) menjadi (a + b, a).',
    'Langkah seperti itu bisa ditulis sebagai matriks T. Melangkah dua kali sama dengan memakai T × T, dan melangkah n kali sama dengan memakai T pangkat n.',
    'Pangkat sudah bisa dihitung cepat: kuadratkan berkali-kali, dan kalikan hanya yang bitnya 1. Persis fast power, tetapi isinya matriks.',
  ],
  cost: { time: 'O(k³ log n)', space: 'O(k²)', why: 'k adalah banyak nilai yang diingat rekurens. Tiap perkalian matriks k³, dan ada paling banyak 2 log₂ n perkalian: sekitar 120 untuk n = 10¹⁸.' },
  when: [
    'Rekurens linear dengan sedikit nilai yang diingat dan n sampai 10¹⁸.',
    'Banyak jalur dengan tepat k sisi di graf kecil (sampai sekitar 100 simpul): matriks ketetanggaan pangkat k.',
    'DP yang aturan pindahnya sama di setiap langkah, dengan banyak langkah yang sangat besar.',
  ],
  pitfalls: [
    { title: 'Urutan perkalian', body: 'A × B umumnya tidak sama dengan B × A. Untuk pangkat dari satu matriks tidak masalah, tetapi untuk langkah yang berbeda-beda urutannya penting.' },
    { title: 'Pangkat 0', body: 'Mulai dari matriks identitas (1 di diagonal), bukan matriks berisi 1 atau 0 semua.' },
    { title: 'Suku konstan', body: 'Rekurens seperti f(n) = 2 f(n−1) + 3 butuh satu nilai tambahan yang selalu 1, supaya 3 bisa ikut ditambahkan.' },
  ],
  sources: [
    { label: 'cp-algorithms: Binary Exponentiation', url: 'https://cp-algorithms.com/algebra/binary-exp.html' },
    { label: 'USACO Guide: Matrix Exponentiation', url: 'https://usaco.guide/plat/matrix-expo' },
  ],
  code,
  fields: [{ name: 'n', label: 'Suku ke-n', hint: '1 sampai 31. Kodenya sendiri menerima sampai 10¹⁸.' }],
  sample: { n: '13' },
  random: () => ({ n: String(rand(5, 31)) }),
  play: ({ n }) => toPlay(fibonacci(parseInt1(n, { name: 'Suku ke-n', min: 1, max: 31 })), String),
  quiz: 'Berapa F(n), jika F(0) = 0 dan F(1) = 1?',
}
export default topic
