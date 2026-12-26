import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countMultiples } from './steps.ts'

const topic: Topic = {
  hook: 'Hitung bilangan sampai 10¹⁸ dengan membangunnya digit demi digit.',
  idea: [
    'Berapa bilangan dari 1 sampai N yang jumlah digitnya habis dibagi D? Jika N punya 18 digit, memeriksanya satu per satu tidak mungkin. Namun, dua awalan dengan jumlah digit yang sama akan berlanjut dengan cara yang sama, jadi cukup dihitung banyaknya.',
    'Batas N ditangani dengan satu penanda. Selama awalannya masih sama dengan awalan N, digit berikutnya dibatasi. Begitu ada satu digit yang lebih kecil, semua digit sesudahnya bebas 0 sampai 9.',
    'Awalan yang masih sama dengan N selalu tepat satu, jadi cukup diingat sisanya. Semua yang lain masuk ke tabel.',
  ],
  cost: { time: 'O(10 · L · D)', space: 'O(D)', why: 'L adalah banyak digit N. Di tiap posisi, D sisa masing-masing mencoba 10 digit.' },
  when: [
    'Menghitung bilangan di rentang yang sangat besar, dengan syarat yang berbicara tentang digitnya.',
    'Batasnya diberikan sebagai string karena terlalu panjang untuk long long.',
    'Rentang [A, B]: hitung sampai B, lalu kurangi dengan hasil sampai A − 1.',
  ],
  pitfalls: [
    { title: 'Nol di depan', body: 'Bilangan pendek ditulis dengan nol di depan. Untuk jumlah digit itu tidak berpengaruh, tetapi untuk syarat seperti "tidak ada digit kembar" perlu penanda "bilangannya sudah dimulai".' },
    { title: 'Bilangan 0', body: 'Hitungan ini memuat 0, yang jumlah digitnya selalu habis dibagi. Kurangi satu jika soalnya mulai dari 1.' },
    { title: 'Memo yang salah digunakan', body: 'Jika ditulis sebagai rekursi, hasil untuk awalan yang masih sama dengan N tidak boleh disimpan bersama yang sudah bebas. Masukkan penandanya ke dalam keadaan.' },
  ],
  sources: [
    { label: 'USACO Guide: Digit DP', url: 'https://usaco.guide/gold/digit-dp' },
    { label: 'AtCoder Educational DP, soal S', url: 'https://atcoder.jp/contests/dp/tasks/dp_s' },
  ],
  code,
  fields: [
    { name: 'N', label: 'Batas N', hint: '1 sampai 99999.' },
    { name: 'D', label: 'Pembagi D', hint: '2 sampai 7.' },
  ],
  sample: { N: '3207', D: '4' },
  sampleSmall: { N: '325', D: '4' },
  random: () => ({ N: String(rand(100, 9999)), D: String(rand(2, 6)) }),
  play: (raw) => toPlay(countMultiples(String(parseInt1(raw.N, { name: 'Batas N', min: 1, max: 99999 })), parseInt1(raw.D, { name: 'Pembagi D', min: 2, max: 7 })), String),
  quiz: 'Berapa bilangan dari 1 sampai N yang jumlah digitnya habis dibagi D?',
}
export default topic
