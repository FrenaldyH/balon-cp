import { parseWord } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { palindromicTree } from './steps.ts'

const topic: Topic = {
  hook: 'Satu simpul untuk tiap palindrom yang berbeda.',
  idea: [
    'Sebuah kata sepanjang n bisa punya n² potongan, tetapi palindrom yang berbeda paling banyak n. Saat satu huruf ditambahkan di belakang, hanya palindrom terpanjang di ujung yang mungkin baru. Yang lebih pendek adalah cerminnya, dan sudah pernah muncul.',
    'Jadi tiap palindrom bisa menjadi satu simpul. Turun ke anak lewat huruf x berarti menulis x di kedua ujung: dari "b" ke "aba" ke "cabac".',
    'Tiap simpul juga punya link ke palindrom terpanjang berikutnya di ujungnya. Dari "abcba" ke "a". Saat huruf baru x datang, ikuti link sampai menemukan palindrom yang di sebelah kirinya juga ada x.',
  ],
  cost: { time: 'O(26 · n)', space: 'O(26 · n)', why: 'Awal palindrom di ujung hanya bergerak ke kanan setiap kali link diikuti, dan mundur paling banyak satu per huruf. Jadi banyak lompatannya O(n). Faktor 26 untuk menyiapkan panah tiap simpul.' },
  when: [
    'Banyak palindrom berbeda, atau berapa kali tiap palindrom muncul.',
    'Palindrom terpanjang yang berakhir di tiap posisi, dan dengan membalik kata, yang dimulai di tiap posisi.',
    'Memecah kata menjadi palindrom sesedikit mungkin dalam O(n log n), dengan mengelompokkan rantai link.',
  ],
  pitfalls: [
    { title: 'Dua akar', body: 'Akar −1 dan 0 berbeda peran. Link dari akar 0 harus ke akar −1, dan akar −1 selalu cocok, jadi pencarian pasti berhenti.' },
    { title: 'Link untuk palindrom satu huruf', body: 'Untuk panjang 1, link-nya ke akar 0. Jika dicari dengan cara biasa, hasilnya menunjuk ke dirinya sendiri.' },
    { title: 'Menghitung kemunculan', body: 'count di simpul hanya mencatat saat palindrom itu yang terpanjang di ujung. Jumlahkan dulu ke arah link, dari simpul terbaru ke yang terlama.' },
  ],
  sources: [
    { label: 'OI Wiki: Palindromic tree', url: 'https://oi-wiki.org/string/pam/' },
    { label: 'Library Checker: Eertree', url: 'https://judge.yosupo.jp/problem/eertree' },
  ],
  code,
  fields: [{ name: 's', label: 'Kata', hint: '1 sampai 7 huruf a sampai z.' }],
  sample: { s: 'abacaba' },
  sampleSmall: { s: 'abaab' },
  random: () => ({ s: word(rand(5, 7)) }),
  play: (raw) => toPlay(palindromicTree(parseWord(raw.s, 'Kata', 7)), (list) => String(list.length)),
  quiz: 'Ada berapa palindrom berbeda di kata itu? Satu huruf juga palindrom.',
}
export default topic
