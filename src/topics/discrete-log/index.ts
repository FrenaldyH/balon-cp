import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { discreteLog } from './steps.ts'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

const topic: Topic = {
  hook: 'Mencari pangkatnya, kalau hasilnya sudah diketahui.',
  idea: [
    'Menghitung aˣ mod m mudah. Kebalikannya, mencari x dari hasilnya, sulit karena nilainya melompat-lompat tanpa pola. Mencoba semua x berarti sampai m percobaan.',
    'Tulis x = k·i − j dengan k sekitar √m. Persamaannya menjadi a^(k·i) = b · a^j. Ruas kiri hanya bergantung pada i, ruas kanan hanya pada j, dan masing-masing hanya sekitar √m kemungkinan.',
    'Catat dulu semua ruas kanan, lalu coba ruas kiri satu per satu sampai ada yang tercatat. Ini meet in the middle: satu orang berjalan pelan dari tujuan, satu lagi melompat jauh dari awal, sampai menginjak jejaknya.',
  ],
  cost: { time: 'O(√m)', space: 'O(√m)', why: 'Sekitar √m langkah kecil disimpan di hash map, lalu paling banyak √m lompatan.' },
  when: [
    'Diketahui a, b, m, dan dicari x dengan aˣ ≡ b (mod m), untuk m sampai sekitar 10¹² atau kurang.',
    'Proses x → a·x + c yang diulang, dan ditanya kapan mencapai nilai tertentu.',
    'Persamaan xᵏ ≡ b modulo prima, lewat akar primitif.',
  ],
  pitfalls: [
    { title: 'a dan m punya faktor bersama', body: 'Membagi dengan aʲ tidak sah. Keluarkan dulu faktor bersamanya, lalu selesaikan sisanya.' },
    { title: 'Bukan x terkecil', body: 'Kalau nilai yang sama muncul beberapa kali di langkah kecil, simpan j yang terbesar supaya x-nya terkecil.' },
    { title: 'x = 0', body: 'Kalau b = 1, jawabannya 0. Rumus k·i − j tidak pernah memberi 0, jadi periksa sendiri.' },
  ],
  sources: [{ label: 'cp-algorithms: Discrete logarithm', url: 'https://cp-algorithms.com/algebra/discrete-log.html' }],
  code,
  fields: [
    { name: 'a', label: 'Bilangan pokok a', hint: '2 sampai 99, tanpa faktor bersama dengan m.' },
    { name: 'b', label: 'Hasil b', hint: '1 sampai m − 1.' },
    { name: 'm', label: 'Modulus m', hint: '3 sampai 99.' },
  ],
  sample: { a: '5', b: '33', m: '58' },
  sampleSmall: { a: '3', b: '13', m: '17' },
  random: () => {
    const m = [29, 31, 37, 41, 43, 47, 53][rand(0, 6)]
    const a = rand(2, 12)
    let b = 1
    for (let i = rand(9, 28); i > 0; i--) b = (b * a) % m
    return { a: String(a), b: String(b), m: String(m) }
  },
  play: (raw) => {
    const m = parseInt1(raw.m, { name: 'Modulus', min: 3, max: 99 })
    const a = parseInt1(raw.a, { name: 'Bilangan pokok', min: 2, max: 99 })
    if (gcd(a, m) > 1) throw new Error(`Bilangan pokok: ${a} dan ${m} sama-sama habis dibagi ${gcd(a, m)}. Pilih yang tidak punya faktor bersama.`)
    return toPlay(discreteLog(a, parseInt1(raw.b, { name: 'Hasil', min: 1, max: m - 1 }), m), String)
  },
  quiz: 'Berapa x terkecil, mulai dari 0, sehingga a pangkat x bersisa b? Tulis -1 kalau tidak ada.',
}
export default topic
