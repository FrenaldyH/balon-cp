import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { pollard } from './steps.ts'

const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43]

const topic: Topic = {
  hook: 'Menguji prima dan memfaktorkan bilangan 18 digit dalam sekejap.',
  idea: [
    'Mencoba semua pembagi sampai √n cukup untuk n = 10¹². Untuk n = 10¹⁸, √n adalah satu miliar, dan itu terlalu lama. Dibutuhkan dua alat: satu untuk memastikan prima, satu untuk mencari pembagi.',
    'Miller-Rabin tidak mencari pembagi sama sekali. Ia memeriksa kebiasaan yang selalu dimiliki bilangan prima: jika x² = 1 modulo n, maka x pasti 1 atau −1. Bilangan yang melanggar pasti bukan prima, seperti orang yang mengaku penduduk kota tetapi tidak tahu nama jalan utamanya.',
    'Pollard rho memakai deret v² + c modulo n yang tampak acak. Dilihat modulo faktor p yang belum diketahui, deret itu cepat berulang, sekitar setelah √p langkah. Dua pelari di lintasan melingkar pasti bertemu jika yang satu dua kali lebih cepat.',
    'Saat keduanya bertemu modulo p, selisihnya habis dibagi p. Jadi FPB(selisih, n) memunculkan p, tanpa pernah tahu p sebelumnya.',
  ],
  cost: { time: 'Uji prima O(log n), faktor sekitar O(n^¼ log n)', space: 'O(1)', why: 'Faktor terkecil p paling besar √n, dan pertemuan modulo p diperkirakan terjadi setelah sekitar √p langkah. Untuk n = 10¹⁸ itu puluhan ribu langkah. Angka ini perkiraan, belum pernah dibuktikan.' },
  when: [
    'Memfaktorkan atau menguji prima bilangan sampai 10¹⁸.',
    'Butuh banyak pembagi, φ, atau akar primitif dari satu bilangan besar.',
    'Jika n ≤ 10⁷ dan pertanyaannya banyak, sieve faktor terkecil jauh lebih cepat.',
  ],
  pitfalls: [
    { title: 'Perkalian meluap', body: 'x·x untuk x sekitar 10¹⁸ tidak muat di 64 bit. Gunakan __int128 untuk tiap perkalian modulo.' },
    { title: 'Memanggil rho untuk bilangan prima', body: 'Rho tidak akan pernah menemukan pembagi, jadi program berputar selamanya. Selalu uji prima dulu.' },
    { title: 'n = 4', body: 'Dengan titik awal 2, deretnya selalu gagal untuk c berapa pun. Tangani bilangan genap terpisah.' },
    { title: 'FPB di tiap langkah lambat', body: 'Jika waktunya mepet, kalikan dulu sekitar 100 selisih modulo n, baru hitung satu FPB. Jika hasilnya n, ulangi bagian itu satu per satu.' },
  ],
  sources: [
    { label: 'cp-algorithms: Integer factorization', url: 'https://cp-algorithms.com/algebra/factorization.html' },
    { label: 'cp-algorithms: Primality tests', url: 'https://cp-algorithms.com/algebra/primality_tests.html' },
    { label: 'OI Wiki: Pollard rho (Mandarin)', url: 'https://oi-wiki.org/math/number-theory/pollard-rho/' },
  ],
  code,
  fields: [{ name: 'n', label: 'Bilangan', hint: 'n ganjil, dari 9 sampai 999.' }],
  sample: { n: '851' },
  random: () => {
    const p = PRIMES[rand(0, 6)]
    const partners = PRIMES.filter((q) => p * q < 1000)
    return { n: String(rand(0, 4) ? p * partners[rand(0, partners.length - 1)] : [401, 577, 641, 769, 929][rand(0, 4)]) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Bilangan', min: 9, max: 999 })
    if (n % 2 === 0) throw new Error(`Bilangan: ${n} genap, jadi 2 langsung menjadi pembaginya. Gunakan bilangan ganjil.`)
    return toPlay(pollard(n), String)
  },
  quiz: 'Berapa faktor prima terbesar dari n? Jika n prima, jawabannya n.',
}
export default topic
