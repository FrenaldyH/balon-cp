import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { sameSubstring } from './steps.ts'

const topic: Topic = {
  hook: 'Membandingkan dua potongan string hanya dengan satu angka.',
  idea: [
    'Membandingkan dua potongan huruf demi huruf butuh waktu sepanjang potongannya. Jika tiap potongan diwakili satu angka, cukup bandingkan angkanya.',
    'Anggap string sebagai bilangan: tiap huruf adalah satu digit, dan seluruhnya diambil sisanya modulo M. Hitung untuk semua awalan, persis seperti prefix sum.',
    'Hash potongan didapat dengan mengurangkan. Seperti mengambil 45 dari 12345: 12345 − 123 · 100. Bagian depannya digeser dulu, baru dikurangkan.',
  ],
  cost: { time: 'O(n), lalu O(1) per perbandingan', space: 'O(n)', why: 'Satu perkalian per huruf saat menyiapkan, dan satu perkalian per potongan.' },
  when: [
    'Membandingkan banyak pasangan potongan string.',
    'Mencari awalan bersama terpanjang: binary search di atas hash, O(log n).',
    'Mencari potongan yang muncul berulang, atau palindrom dengan hash dari depan dan belakang.',
  ],
  pitfalls: [
    { title: 'Tabrakan', body: 'Dua string berbeda bisa punya hash yang sama. Dengan modulus 10⁹ dan 10⁵ string yang dibandingkan semuanya, peluang ada tabrakan sudah besar. Gunakan modulus 2⁶¹ − 1 atau dua modulus.' },
    { title: 'Basis yang bisa ditebak', body: 'Di Codeforces orang bisa membuat test untuk menggagalkan basis tetap (hack). Pilih basis secara acak saat program berjalan.' },
    { title: 'Huruf bernilai 0', body: 'Jika a = 0, maka "a" dan "aa" punya hash yang sama. Mulai dari 1, atau gunakan kode ASCII.' },
    { title: 'Modulus 2⁶⁴', body: 'Membiarkan unsigned long long meluap memang cepat, tetapi ada string khusus (Thue-Morse) yang menggagalkannya untuk basis apa pun.' },
  ],
  sources: [
    { label: 'USACO Guide: Hashing', url: 'https://usaco.guide/gold/hashing' },
    { label: 'cp-algorithms: String hashing', url: 'https://cp-algorithms.com/string/string-hashing.html' },
  ],
  code,
  fields: [
    { name: 's', label: 'String', hint: '2 sampai 11 huruf a sampai z.' },
    { name: 'at', label: 'Awal dua potongan', hint: 'Dua indeks, mulai dari 0.' },
    { name: 'len', label: 'Panjang potongan', hint: 'Kedua potongan harus muat di dalam string.' },
  ],
  sample: { s: 'abcbabcab', at: '0 4', len: '3' },
  sampleSmall: { s: 'abcabc', at: '0 3', len: '3' },
  random: () => {
    const n = rand(7, 10)
    const len = rand(2, 3)
    const s = Array.from({ length: n }, () => 'abc'[rand(0, 2)])
    const [i, j] = [rand(0, 1), rand(3, n - len)]
    // Half of the time the two pieces are made equal.
    if (Math.random() < 0.5) s.splice(j, len, ...s.slice(i, i + len))
    return { s: s.join(''), at: `${i} ${j}`, len: String(len) }
  },
  play: (raw) => {
    const s = (raw.s ?? '').trim().toLowerCase()
    if (!/^[a-z]{2,11}$/.test(s)) throw new Error(`String: "${s || 'kosong'}" harus berisi 2 sampai 11 huruf a sampai z, tanpa spasi.`)
    const [i, j] = parseInts(raw.at, { name: 'Awal potongan', min: 0, max: s.length - 1 }, 2, 2)
    const len = parseInt1(raw.len, { name: 'Panjang potongan', min: 1, max: s.length })
    if (Math.max(i, j) + len > s.length) throw new Error(`Panjang potongan: mulai dari ${Math.max(i, j)}, paling panjang ${s.length - Math.max(i, j)}.`)
    return toPlay(sameSubstring(s, i, j, len), (same) => (same ? 'ya' : 'tidak'))
  },
  quiz: 'Apakah kedua potongan itu sama? Tulis ya atau tidak.',
}
export default topic
