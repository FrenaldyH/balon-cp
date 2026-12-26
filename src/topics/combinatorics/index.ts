import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { choose } from './steps.ts'

const topic: Topic = {
  hook: 'Menghitung banyak cara tanpa mencobanya satu per satu.',
  idea: [
    'Memilih k dari n benda tanpa melihat urutan: C(n, k) = n! / (k! · (n − k)!). Pembilangnya menghitung semua urutan, penyebutnya membuang urutan yang dianggap sama.',
    'Modulo bilangan prima, membagi berarti mengalikan dengan invers. Siapkan dua tabel: f berisi faktorial, g berisi invers faktorial. Setelah itu tiap C(n, k) hanya dua perkalian.',
    'Invers yang mahal cukup dihitung sekali, untuk n!. Sisanya didapat sambil berjalan mundur, karena 1/(i − 1)! = i · 1/i!.',
  ],
  cost: { time: 'O(n), lalu O(1)', space: 'O(n)', why: 'Tiap sel dari dua tabel dihitung dengan satu perkalian, ditambah satu fast power.' },
  when: [
    'Banyak cara memilih, menyusun, atau membagikan, dengan jawaban modulo prima.',
    'Banyak jalur di grid tanpa halangan: pilih langkah mana saja yang ke kanan.',
    'Susunan huruf dengan huruf kembar: n! dibagi faktorial banyaknya tiap huruf.',
  ],
  pitfalls: [
    { title: 'k di luar batas', body: 'C(n, k) = 0 kalau k < 0 atau k > n. Tanpa pemeriksaan, programnya membaca di luar array.' },
    { title: 'Tabel terlalu pendek', body: 'Membagikan n permen ke m anak memakai C(n + m − 1, m − 1), jadi tabelnya harus sampai n + m.' },
    { title: 'Modulus lebih kecil dari n', body: 'Kalau n ≥ p, n! menjadi 0 dan tidak punya invers. Pakai segitiga Pascal atau teorema Lucas.' },
  ],
  sources: [
    { label: 'USACO Guide: Combinatorics', url: 'https://usaco.guide/gold/combo' },
    { label: 'cp-algorithms: Binomial coefficients', url: 'https://cp-algorithms.com/combinatorics/binomial-coefficients.html' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak benda n', hint: '2 sampai 11.' },
    { name: 'k', label: 'Banyak yang dipilih k', hint: '0 sampai n.' },
  ],
  sample: { n: '8', k: '3' },
  sampleSmall: { n: '6', k: '2' },
  random: () => {
    const n = rand(5, 10)
    return { n: String(n), k: String(rand(1, n - 1)) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak benda', min: 2, max: 11 })
    return toPlay(choose(n, parseInt1(raw.k, { name: 'Banyak yang dipilih', min: 0, max: n })), String)
  },
  quiz: 'Berapa C(n, k) modulo 101?',
}
export default topic
