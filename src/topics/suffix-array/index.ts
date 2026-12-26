import { parseWord } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { suffixArray } from './steps.ts'

const topic: Topic = {
  hook: 'Semua akhiran string, terurut seperti isi kamus.',
  idea: [
    'Tiap potongan string adalah awalan dari sebuah akhiran. Jika semua akhiran sudah terurut seperti di kamus, mencari potongan apa pun tinggal binary search.',
    'Mengurutkan akhiran secara langsung lambat, karena satu perbandingan bisa butuh n huruf. Triknya: urutkan menurut 1 huruf, lalu 2, lalu 4, lalu 8. Untuk 2k huruf, lihat tempat akhiran i dan tempat akhiran i + k dari babak sebelumnya. Satu perbandingan menjadi dua angka.',
    'Setelah terurut, akhiran yang mirip bertetangga. LCP mencatat berapa huruf awal yang sama antara dua tetangga, dan hampir semua jawaban tentang potongan berulang dibaca dari sana.',
  ],
  cost: { time: 'O(n log² n)', space: 'O(n)', why: 'Ada O(log n) babak, dan tiap babak adalah satu pengurutan. Dengan radix sort tiap babak menjadi O(n), totalnya O(n log n). LCP dihitung dalam O(n).' },
  when: [
    'Banyak potongan berbeda: n(n + 1) / 2 dikurangi jumlah LCP.',
    'Potongan terpanjang yang muncul paling sedikit dua kali: LCP terbesar.',
    'Potongan bersama terpanjang dari dua string: gabungkan dengan pemisah, lalu lihat tetangga yang berasal dari string berbeda.',
  ],
  pitfalls: [
    { title: 'LCP dua akhiran yang tidak bertetangga', body: 'Nilainya adalah LCP terkecil di antara keduanya, jadi butuh sparse table. Bukan jumlahnya, dan bukan selisihnya.' },
    { title: 'Akhiran yang lebih pendek', body: '"a" datang sebelum "ab". Karena itu bagian yang sudah habis diberi −1, lebih kecil dari semua tempat.' },
    { title: 'Pemisah', body: 'Saat menggabungkan beberapa string, gunakan pemisah yang berbeda-beda dan lebih kecil dari semua huruf. Pemisah yang sama membuat LCP melewati batas string.' },
  ],
  sources: [
    { label: 'cp-algorithms: Suffix array', url: 'https://cp-algorithms.com/string/suffix-array.html' },
    { label: 'USACO Guide: Suffix Array', url: 'https://usaco.guide/adv/suffix-array' },
  ],
  code,
  fields: [{ name: 's', label: 'Kata', hint: '2 sampai 8 huruf a sampai z.' }],
  sample: { s: 'banana' },
  sampleSmall: { s: 'abab' },
  random: () => ({ s: word(rand(5, 7)) }),
  play: (raw) => toPlay(suffixArray(parseWord(raw.s, 'Kata', 8, 2)), (sa) => sa.join(' ')),
  quiz: 'Tulis posisi mulai semua akhiran (dari 0), menurut urutan kamus. Pisahkan dengan spasi.',
}
export default topic
