import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { fastPower } from './steps.ts'

const topic: Topic = {
  hook: 'Pangkat satu miliar dalam 30 langkah.',
  idea: [
    'Jawaban yang terlalu besar biasanya diminta modulo m. Penjumlahan, pengurangan, dan perkalian boleh diambil sisanya di setiap langkah, seperti jam yang kembali ke 1 setelah 12. Hasil akhirnya tetap sama.',
    'Untuk pangkat, jangan mengalikan b kali. Tulis b dalam biner: 13 = 8 + 4 + 1, jadi a¹³ = a⁸ · a⁴ · a.',
    'Pangkat 1, 2, 4, 8, … didapat dengan mengkuadratkan terus. Kalikan hanya yang bitnya 1.',
  ],
  cost: { time: 'O(log b)', space: 'O(1)', why: 'Tiap putaran menghapus satu bit dari b. Untuk b = 10⁹ hanya 30 putaran.' },
  when: [
    '"Tulis jawabannya modulo 10⁹ + 7."',
    'Pangkat dengan eksponen sangat besar.',
    'Operasi apa pun yang diulang sangat banyak kali dan boleh dikelompokkan: matriks, permutasi, komposisi fungsi.',
  ],
  pitfalls: [
    { title: 'Perkalian meluap', body: 'Dua angka sampai 10⁹ dikalikan menjadi 10¹⁸, masih muat di long long tetapi tidak di int. Untuk modulus sampai 10¹⁸ gunakan __int128.' },
    { title: 'Sisa negatif', body: 'Di C++, (3 − 5) % 7 hasilnya −2. Tulis ((x % m) + m) % m.' },
    { title: 'Pembagian', body: '(a / b) % m bukan (a % m) / (b % m). Pembagian butuh invers modular.' },
    { title: 'Mengurangi pangkat', body: 'Pangkat tidak boleh diambil modulo m. Jika m prima dan a tidak habis dibagi m, pangkat boleh diambil modulo m − 1.' },
  ],
  sources: [
    { label: 'USACO Guide: Modular Arithmetic', url: 'https://usaco.guide/gold/modular' },
    { label: 'cp-algorithms: Binary exponentiation', url: 'https://cp-algorithms.com/algebra/binary-exp.html' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Bilangan pokok', hint: '0 sampai 999.' },
    { name: 'b', label: 'Pangkat', hint: '1 sampai 1023.' },
    { name: 'm', label: 'Modulus', hint: '2 sampai 999.' },
  ],
  sample: { a: '3', b: '45', m: '100' },
  random: () => ({ a: String(rand(2, 12)), b: String(rand(17, 120)), m: String(rand(11, 101)) }),
  play: (raw) => {
    const a = parseInt1(raw.a, { name: 'Bilangan pokok', min: 0, max: 999 })
    const b = parseInt1(raw.b, { name: 'Pangkat', min: 1, max: 1023 })
    return toPlay(fastPower(a, b, parseInt1(raw.m, { name: 'Modulus', min: 2, max: 999 })), String)
  },
  quiz: 'Berapa a pangkat b, modulo m?',
}
export default topic
