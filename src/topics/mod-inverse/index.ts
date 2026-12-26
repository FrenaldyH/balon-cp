import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { inverseTable } from './steps.ts'

const PRIMES = [5, 7, 11, 13]

const topic: Topic = {
  hook: 'Cara membagi di dunia modulo.',
  idea: [
    'Di bilangan biasa, membagi dengan 4 sama dengan mengalikan dengan ¼. Modulo m tidak ada pecahan, tetapi ada pengganti ¼: bilangan yang jika dikalikan 4 bersisa 1. Itulah invers dari 4.',
    'Invers ada jika dan hanya jika a dan m tidak punya faktor bersama. Untuk m prima, semua bilangan kecuali kelipatan m punya invers.',
    'Ada tiga cara. Untuk m prima: a pangkat m − 2. Untuk m apa pun: extended Euclid. Untuk 1 sampai n sekaligus: rumus pada visualisasi, yang menurunkan invers i dari invers m mod i.',
  ],
  cost: { time: 'O(n) untuk semua, O(log m) untuk satu', space: 'O(n)', why: 'Tiap invers dihitung dengan satu perkalian dari invers yang sudah ada.' },
  when: [
    'Ada pembagian di rumus yang jawabannya diminta modulo: kombinasi, rata-rata, peluang.',
    '"Tulis p · q⁻¹ modulo 10⁹ + 7."',
    'Membatalkan perkalian di prefix product atau hash.',
  ],
  pitfalls: [
    { title: 'Modulus bukan prima', body: 'a^(m − 2) hanya benar untuk m prima. Untuk modulus lain gunakan extended Euclid, dan periksa dulu apakah inversnya ada.' },
    { title: 'Membagi dengan kelipatan modulus', body: 'Invers dari 0 tidak ada. Hati-hati jika n di faktorial melebihi modulusnya.' },
    { title: 'Menghitung invers di dalam perulangan', body: 'Tiap pemanggilan berbiaya O(log m). Untuk 10⁷ pembagian, siapkan tabelnya lebih dulu.' },
  ],
  sources: [{ label: 'cp-algorithms: Modular inverse', url: 'https://cp-algorithms.com/algebra/module-inverse.html' }],
  code,
  fields: [
    { name: 'p', label: 'Modulus prima', hint: `Salah satu dari ${PRIMES.join(', ')}.` },
    { name: 'a', label: 'Cari invers dari', hint: '1 sampai satu kurangnya dari modulus.' },
  ],
  sample: { p: '11', a: '7' },
  sampleSmall: { p: '7', a: '5' },
  random: () => {
    const p = PRIMES[rand(1, 3)]
    return { p: String(p), a: String(rand(2, p - 1)) }
  },
  play: (raw) => {
    const p = parseInt1(raw.p, { name: 'Modulus', min: 5, max: 13 })
    if (!PRIMES.includes(p)) throw new Error(`Modulus: ${p} bukan bilangan prima. Pilih ${PRIMES.join(', ')}.`)
    return toPlay(inverseTable(p, parseInt1(raw.a, { name: 'Bilangan', min: 1, max: p - 1 })), String)
  },
  quiz: 'Bilangan berapa yang jika dikalikan dengannya bersisa 1?',
}
export default topic
