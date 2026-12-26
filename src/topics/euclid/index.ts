import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { extgcd } from './steps.ts'

const topic: Topic = {
  hook: 'FPB dalam beberapa pembagian, lengkap dengan x dan y-nya.',
  idea: [
    'Kalau g membagi a dan b, g juga membagi a − b, a − 2b, dan seterusnya, sampai a mod b. Jadi FPB(a, b) = FPB(b, a mod b), dengan angka yang jauh lebih kecil.',
    'Bayangkan lantai a × b yang harus ditutup ubin persegi sebesar mungkin. Potong dulu persegi-persegi b × b, lalu sisanya adalah masalah yang sama dalam ukuran lebih kecil.',
    'Versi extended juga mencari x dan y dengan a·x + b·y = FPB. Dasarnya mudah, a·1 + 0·0 = a, dan tiap langkah kembali ke atas menghitung x dan y yang baru dari yang lama.',
  ],
  cost: { time: 'O(log min(a, b))', space: 'O(log min(a, b))', why: 'Setelah dua langkah, angkanya paling banyak tinggal separuh. Kasus terburuknya dua bilangan Fibonacci berurutan.' },
  when: [
    'Menyederhanakan pecahan atau rasio, dan KPK = a / FPB · b.',
    'Persamaan a·x + b·y = c dengan bilangan bulat: ada jawabannya hanya kalau c habis dibagi FPB(a, b).',
    'Mencari invers modular saat modulusnya bukan prima.',
  ],
  pitfalls: [
    { title: 'KPK meluap', body: 'Tulis a / g * b, bukan a * b / g. Bagi dulu, baru kali.' },
    { title: 'x atau y negatif', body: 'Itu wajar. Untuk invers modular, ubah menjadi (x % m + m) % m.' },
    { title: 'FPB dengan nol', body: 'FPB(a, 0) = a. Ini berguna sebagai nilai awal saat mencari FPB seluruh array.' },
  ],
  sources: [
    { label: 'cp-algorithms: Euclidean algorithm', url: 'https://cp-algorithms.com/algebra/euclid-algorithm.html' },
    { label: 'cp-algorithms: Extended Euclidean algorithm', url: 'https://cp-algorithms.com/algebra/extended-euclid-algorithm.html' },
  ],
  code,
  fields: [
    { name: 'a', label: 'a', hint: '1 sampai 999.' },
    { name: 'b', label: 'b', hint: '1 sampai 999.' },
  ],
  sample: { a: '252', b: '105' },
  random: () => ({ a: String(rand(60, 400)), b: String(rand(20, 200)) }),
  play: (raw) => {
    const at = (name: string) => parseInt1(raw[name], { name: `Bilangan ${name}`, min: 1, max: 999 })
    return toPlay(extgcd(at('a'), at('b')), ([g]) => String(g))
  },
  quiz: 'Berapa FPB dari a dan b?',
}
export default topic
