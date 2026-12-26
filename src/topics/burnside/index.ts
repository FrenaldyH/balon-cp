import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { necklaces } from './steps.ts'

const topic: Topic = {
  hook: 'Menghitung benda berbeda saat putarannya dianggap sama.',
  idea: [
    'Kalung merah-biru-biru dan biru-merah-biru adalah kalung yang sama, hanya diputar. Membagi semua pewarnaan dengan banyaknya putaran hampir benar, tetapi gagal untuk kalung yang polanya berulang.',
    'Lemma Burnside memperbaikinya: untuk tiap putaran, hitung pewarnaan yang terlihat sama sesudah diputar. Banyaknya benda yang berbeda adalah rata-rata dari semua hitungan itu.',
    'Menghitungnya mudah. Putaran r langkah memaksa manik i dan i + r sewarna, sehingga manik-manik terbagi menjadi gcd(r, n) kelompok. Tiap kelompok bebas memilih satu dari k warna.',
  ],
  cost: { time: 'O(n log n)', space: 'O(1)', why: 'Untuk tiap putaran, satu FPB dan satu fast power.' },
  when: [
    '"Dua susunan dianggap sama jika bisa diputar atau dicerminkan."',
    'Banyaknya simetri kecil, atau punya pola yang mudah dihitung.',
    'Pewarnaan kalung, gelang, papan persegi, atau kubus.',
  ],
  pitfalls: [
    { title: 'Lupa putaran nol', body: 'Diam saja juga termasuk simetri, dan menyumbang kⁿ.' },
    { title: 'Cermin', body: 'Untuk gelang yang boleh dibalik, tambahkan n pencerminan dan bagi dengan 2n. Untuk n genap ada dua macam pencerminan.' },
    { title: 'Membagi modulo', body: 'Pembagian dengan n harus memakai invers modular.' },
  ],
  sources: [
    { label: "cp-algorithms: Burnside's lemma", url: 'https://cp-algorithms.com/combinatorics/burnside.html' },
    { label: 'CSES: Counting Necklaces', url: 'https://cses.fi/problemset/task/2209' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak manik', hint: '3 sampai 8.' },
    { name: 'k', label: 'Banyak warna', hint: '1 sampai 4.' },
  ],
  sample: { n: '6', k: '2' },
  sampleSmall: { n: '4', k: '3' },
  random: () => ({ n: String(rand(4, 8)), k: String(rand(2, 3)) }),
  play: (raw) => toPlay(necklaces(parseInt1(raw.n, { name: 'Banyak manik', min: 3, max: 8 }), parseInt1(raw.k, { name: 'Banyak warna', min: 1, max: 4 })), String),
  quiz: 'Berapa banyak kalung yang berbeda?',
}
export default topic
