import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { phi } from './steps.ts'

const topic: Topic = {
  hook: 'Berapa banyak angka yang tidak punya faktor bersama dengan n?',
  idea: [
    'φ(n) adalah banyak angka dari 1 sampai n yang FPB-nya dengan n sama dengan 1. Memeriksa FPB satu per satu terlalu lambat untuk n yang besar.',
    'Sebuah angka gagal hanya karena faktor prima dari n. Jadi untuk tiap prima p yang membagi n, coret kelipatan p. Tepat 1 dari tiap p angka yang tersisa ikut tercoret, sehingga sisanya dikali (1 − 1/p).',
    'Kegunaan utamanya ada di pangkat. Jika a dan m tidak punya faktor bersama, a^φ(m) selalu bersisa 1 dibagi m. Jadi pangkat yang sangat besar boleh diganti dengan sisanya dibagi φ(m).',
  ],
  cost: { time: 'O(√n)', space: 'O(1)', why: 'Sama dengan faktorisasi biasa. Untuk semua angka sampai n sekaligus, gunakan saringan: O(n log log n).' },
  when: [
    'Menghitung pecahan paling sederhana, atau pasangan yang tidak punya faktor bersama.',
    'Banyak x sampai n dengan FPB(x, n) = d: jawabannya φ(n / d).',
    'Menara pangkat a^(b^(c^…)) modulo m: turunkan modulusnya menjadi φ(m) di tiap tingkat.',
  ],
  pitfalls: [
    { title: 'Teorema Euler butuh syarat', body: 'a^φ(m) = 1 (mod m) hanya jika FPB(a, m) = 1. Untuk a sembarang dan pangkat e ≥ log₂ m, gunakan a^e = a^(e mod φ(m) + φ(m)).' },
    { title: 'Bagi dulu, baru kurangi', body: 'Tulis left -= left / p. Mengalikan dengan (p − 1) lebih dulu bisa meluap, dan memakai double bisa salah pembulatan.' },
    { title: 'φ(1)', body: 'Nilainya 1. Jika pertanyaannya pecahan antara 0 dan 1, kasus n = 1 sering harus diperlakukan khusus.' },
  ],
  sources: [
    { label: 'cp-algorithms: Euler\'s totient function', url: 'https://cp-algorithms.com/algebra/phi-function.html' },
    { label: 'USACO Guide: Divisibility', url: 'https://usaco.guide/gold/divisibility' },
  ],
  code,
  fields: [{ name: 'n', label: 'n', hint: '1 sampai 48.' }],
  sample: { n: '36' },
  sampleSmall: { n: '20' },
  random: () => ({ n: String(rand(12, 48)) }),
  play: (raw) => toPlay(phi(parseInt1(raw.n, { name: 'Angka n', min: 1, max: 48 })), String),
  quiz: 'Berapa φ(n), banyak angka dari 1 sampai n yang tidak punya faktor bersama dengan n?',
}
export default topic
