import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countDivisors } from './steps.ts'

const topic: Topic = {
  hook: 'Pecah menjadi bilangan prima, dan banyak soal pembagi menjadi mudah.',
  idea: [
    'Coba bagi n dengan 2, 3, 4, dan seterusnya. Setiap ada yang membagi, keluarkan sebanyak mungkin. Yang ditemukan pasti prima, karena faktor yang lebih kecil sudah habis dikeluarkan.',
    'Berhenti begitu p² melebihi sisanya. Jika sisanya masih bisa dipecah, salah satu faktornya tidak lebih besar dari akarnya, dan itu pasti sudah ditemukan. Jadi sisanya prima.',
    'Faktor prima itu seperti resep: 360 = 2³ · 3² · 5. Membuat pembagi berarti memilih berapa banyak tiap bahan dipakai, jadi banyaknya (3+1)(2+1)(1+1) = 24.',
  ],
  cost: { time: 'O(√n)', space: 'O(log n)', why: 'Pembagi yang dicoba paling besar √n. Untuk banyak bilangan sampai 10⁷, siapkan faktor prima terkecil dengan sieve: O(log n) per bilangan.' },
  when: [
    'Banyak pembagi, jumlah pembagi, atau pembagi bersama.',
    'Hasil kali harus kuadrat sempurna, atau habis dibagi k: yang penting hanya pangkat tiap prima.',
    'Banyak bilangan sekaligus dengan nilai sampai sekitar 10⁷: gunakan tabel faktor prima terkecil.',
  ],
  pitfalls: [
    { title: 'Lupa sisa di akhir', body: 'Untuk 14, perulangannya berhenti dengan sisa 7. Tanpa pemeriksaan n > 1, faktor 7 hilang.' },
    { title: 'p · p meluap', body: 'Dengan p bertipe int, p * p meluap mulai p = 46341. Gunakan long long.' },
    { title: 'n sampai 10¹⁸', body: '√n menjadi 10⁹, terlalu lambat. Butuh Pollard rho.' },
  ],
  sources: [
    { label: 'cp-algorithms: Integer factorization', url: 'https://cp-algorithms.com/algebra/factorization.html' },
    { label: 'USACO Guide: Divisibility', url: 'https://usaco.guide/gold/divisibility' },
  ],
  code,
  fields: [{ name: 'n', label: 'Bilangan', hint: '2 sampai 9999.' }],
  sample: { n: '1260' },
  sampleSmall: { n: '60' },
  random: () => {
    const primes = [2, 2, 2, 3, 3, 5, 7, 11, 13]
    let n = primes[rand(5, 8)]
    while (n < 60) n *= primes[rand(0, 6)]
    return { n: String(n) }
  },
  play: (raw) => toPlay(countDivisors(parseInt1(raw.n, { name: 'Bilangan', min: 2, max: 9999 })), String),
  quiz: 'Berapa banyak pembagi bilangan ini, termasuk 1 dan dirinya sendiri?',
}
export default topic
