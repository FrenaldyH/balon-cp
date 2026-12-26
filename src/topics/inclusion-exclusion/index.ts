import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { divisibleByAny } from './steps.ts'

const topic: Topic = {
  hook: 'Tambah, kurangi, tambah lagi, sampai semuanya terhitung tepat sekali.',
  idea: [
    'Di kelas, 15 orang suka bakso dan 10 suka sate. Berapa yang suka salah satunya? Bukan 25, karena yang suka keduanya terhitung dua kali. Kurangi mereka sekali.',
    'Dengan tiga makanan, yang suka ketiganya ditambah tiga kali lalu dikurangi tiga kali, jadi hilang sama sekali. Tambahkan kembali sekali. Polanya: himpunan berukuran ganjil ditambah, genap dikurangi.',
    'Ini berguna karena "memenuhi semua syarat yang dipilih" sering mudah dihitung, sedangkan "memenuhi paling sedikit satu" atau "tidak memenuhi satu pun" sulit.',
  ],
  cost: { time: 'O(2^k · k)', space: 'O(1)', why: 'k adalah banyak syarat. Tiap himpunan syarat dihitung sekali. Untuk k = 20 itu sekitar 20 juta langkah.' },
  when: [
    'Menghitung yang memenuhi paling sedikit satu syarat, atau tidak satu pun, dengan syarat paling banyak sekitar 20.',
    'Bilangan sampai n yang saling prima dengan m: syaratnya adalah faktor prima dari m.',
    'Jalur di grid yang menghindari beberapa sel, atau susunan tanpa elemen di tempat asalnya.',
  ],
  pitfalls: [
    { title: 'Tanda untuk himpunan kosong', body: 'Untuk "tidak memenuhi satu pun", mulai dari seluruhnya (himpunan kosong, tanda +), lalu ukuran ganjil dikurangi. Tandanya terbalik dari kode di sini.' },
    { title: 'Hasil kali, bukan KPK', body: 'Habis dibagi 4 dan 6 berarti habis dibagi 12, bukan 24. Hasil kali hanya benar kalau semuanya saling prima.' },
    { title: 'Terlalu banyak syarat', body: 'Untuk k besar, kelompokkan himpunan yang nilainya sama. Kalau hanya ukurannya yang berpengaruh, cukup k + 1 suku dengan koefisien binomial.' },
  ],
  sources: [
    { label: 'cp-algorithms: The Inclusion-Exclusion Principle', url: 'https://cp-algorithms.com/combinatorics/inclusion-exclusion.html' },
    { label: 'USACO Guide: Inclusion-Exclusion Principle', url: 'https://usaco.guide/plat/PIE' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Batas n', hint: '6 sampai 30.' },
    { name: 'd', label: 'Pembagi', hint: '2 atau 3 bilangan berbeda, 2 sampai 15.' },
  ],
  sample: { n: '30', d: '2 3 5' },
  random: () => {
    const pool = [2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5)
    return { n: String(rand(20, 30)), d: pool.slice(0, rand(2, 3)).sort((a, b) => a - b).join(' ') }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Batas n', min: 6, max: 30 })
    const d = parseInts(raw.d, { name: 'Pembagi', min: 2, max: 15 }, 2, 3)
    if (new Set(d).size < d.length) throw new Error('Pembagi: ada bilangan yang sama. Semuanya harus berbeda.')
    return toPlay(divisibleByAny(n, d), String)
  },
  quiz: 'Berapa bilangan dari 1 sampai n yang habis dibagi paling sedikit satu dari pembagi itu?',
}
export default topic
