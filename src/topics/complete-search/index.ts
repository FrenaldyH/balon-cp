import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { farthest } from './steps.ts'

const topic: Topic = {
  hook: 'Jika kemungkinannya sedikit, periksa semuanya.',
  idea: [
    'Lupa di saku mana kunci Anda? Periksa semua saku. Tidak elegan, tetapi pasti ditemukan, dan tidak ada yang perlu dibuktikan.',
    'Bagian yang sulit adalah memilih apa yang dicoba. Sering kali cukup mencoba satu bagian jawaban, lalu sisanya sudah pasti. Mencoba dua sudut sebuah persegi, misalnya, sudah menentukan dua sudut lainnya.',
  ],
  cost: { time: 'O(n²)', space: 'O(1)', why: 'Untuk pasangan ada n(n − 1)/2 kemungkinan. Untuk tiga elemen O(n³), untuk semua himpunan bagian O(2ⁿ), untuk semua urutan O(n!).' },
  when: [
    'Batasannya kecil: n ≤ 20 untuk himpunan bagian, n ≤ 10 untuk urutan, n ≤ 400 untuk tiga loop.',
    'Butuh jawaban yang pasti benar untuk dibandingkan dengan solusi cepat (stress test).',
    'Jika satu bagian jawaban sudah dipilih, sisanya bisa dihitung langsung.',
  ],
  pitfalls: [
    { title: 'Memeriksa dua kali', body: 'Jika urutan tidak penting, mulai j dari i + 1. Mulai dari 0 membuat tiap pasangan dihitung dua kali dan elemen dipasangkan dengan dirinya sendiri.' },
    { title: 'Mencoba hal yang salah', body: 'Jika nilainya sampai 10⁹ tetapi hanya ada 100 elemen, coba elemennya, bukan semua nilai. Jawaban biasanya menempel pada salah satu elemen.' },
    { title: 'Menyerah terlalu cepat', body: 'Hitung dulu banyak kemungkinannya. Tiga loop dengan n = 300 hanya 27 juta putaran, jauh di bawah batas satu detik.' },
  ],
  sources: [
    { label: 'USACO Guide: Basic Complete Search', url: 'https://usaco.guide/bronze/intro-complete' },
    { label: "Competitive Programmer's Handbook, bab 5", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'p', label: 'Titik', hint: 'Satu titik per baris, 2 sampai 7 titik: x y. Koordinat 0 sampai 20.', multiline: true }],
  sample: { p: '2 4\n5 15\n9 8\n14 17\n18 6' },
  sampleSmall: { p: '3 5\n6 16\n13 14\n16 4' },
  random: () => ({ p: Array.from({ length: rand(4, 5) }, () => `${rand(1, 19)} ${rand(1, 19)}`).join('\n') }),
  play: ({ p }) => toPlay(farthest(parseRows(p, { name: 'Titik', min: 0, max: 20 }, 2, 2, 7) as [number, number][]), String),
  quiz: 'Berapa jarak kuadrat terbesar di antara dua titik? Jarak kuadrat = selisih x kuadrat + selisih y kuadrat.',
}
export default topic
