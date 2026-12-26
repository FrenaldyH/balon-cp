import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { coprime } from './steps.ts'

const topic: Topic = {
  hook: 'Inklusi-eksklusi untuk pembagi, dengan tanda plus-minus yang sudah disiapkan.',
  idea: [
    'Menghitung pasangan yang FPB-nya tepat 1 itu sulit, tapi menghitung pasangan yang sama-sama kelipatan d itu mudah: ⌊n/d⌋ × ⌊m/d⌋. Tinggal menggabungkan yang mudah untuk mendapat yang sulit.',
    'Mulai dari semua pasangan, buang yang sama-sama genap, buang yang sama-sama kelipatan 3. Sekarang yang kelipatan 6 terbuang dua kali, jadi kembalikan sekali. Itu inklusi-eksklusi, dan fungsi Möbius adalah daftar tandanya.',
    'μ(d) = −1 kalau d hasil kali ganjil banyaknya prima berbeda, +1 kalau genap, dan 0 kalau ada prima yang muncul dua kali. Seperti kasir yang mencatat potongan harga: yang telanjur dipotong dua kali dikembalikan sekali.',
    'Sifat yang dipakai: jumlah μ(d) untuk semua pembagi d dari g bernilai 1 kalau g = 1, dan 0 selain itu. Jadi syarat "FPB = 1" boleh diganti dengan jumlah atas pembagi, lalu urutan penjumlahannya ditukar.',
  ],
  cost: { time: 'O(C) menyiapkan μ, lalu O(√n) per pertanyaan', space: 'O(C)', why: '⌊n/d⌋ hanya punya sekitar 2√n nilai berbeda. Semua d dengan hasil bagi yang sama dijumlah sekaligus lewat prefix sum dari μ.' },
  when: [
    'Menghitung pasangan, tuple, atau himpunan bagian yang FPB-nya tepat 1 atau tepat k.',
    'Menjumlah f(FPB(x, y)) atas semua pasangan.',
    'Menghitung bilangan yang tidak habis dibagi kuadrat.',
    'Nilai "untuk kelipatan d" mudah dihitung, dan yang ditanya nilai "tepat d".',
  ],
  pitfalls: [
    { title: 'FPB tepat k', body: 'Bagi dulu: pasangan dengan FPB k sampai n sama banyaknya dengan pasangan ber-FPB 1 sampai ⌊n/k⌋.' },
    { title: 'Batas blok', body: 'Akhir blok adalah yang terkecil dari n/(n/d) dan m/(m/d), dan d berhenti di min(n, m). Lewat dari itu akan membagi dengan nol.' },
    { title: 'Sisa bagi negatif', body: 'μ bisa −1. Setelah dimodulo, tambahkan modulus sebelum dipakai lagi.' },
    { title: 'n sampai 10¹⁰', body: 'Prefix sum μ tidak bisa disimpan semuanya. Butuh teknik lanjutan yang menghitung jumlahnya hanya di titik ⌊n/d⌋.' },
  ],
  sources: [
    { label: 'OI Wiki: Möbius inversion (Mandarin)', url: 'https://oi-wiki.org/math/number-theory/mobius/' },
    { label: 'USACO Guide: Prefix Sums of Number-Theoretic Functions', url: 'https://usaco.guide/adv/prefix-sums-nt-1' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Batas x', hint: 'n, dari 1 sampai 8.' },
    { name: 'm', label: 'Batas y', hint: 'm, dari 1 sampai 8.' },
  ],
  sample: { n: '6', m: '8' },
  sampleSmall: { n: '6', m: '6' },
  random: () => ({ n: String(rand(5, 7)), m: String(rand(5, 8)) }),
  play: (raw) => toPlay(coprime(parseInt1(raw.n, { name: 'Batas x', min: 1, max: 8 }), parseInt1(raw.m, { name: 'Batas y', min: 1, max: 8 })), String),
  quiz: 'Ada berapa pasangan (x, y) dengan x ≤ n dan y ≤ m yang FPB-nya 1?',
}
export default topic
