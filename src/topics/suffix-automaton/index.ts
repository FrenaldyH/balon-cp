import { parseWord } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { distinct, suffixAutomaton } from './steps.ts'

const topic: Topic = {
  hook: 'Semua potongan string di dalam satu graf yang ukurannya hanya O(n).',
  idea: [
    'Masukkan semua akhiran sebuah kata ke trie, dan tiap potongan menjadi satu jalan dari akar. Sayangnya trie itu bisa punya n² simpul. Suffix automaton adalah versi paling ringkasnya.',
    'Dua potongan digabung ke satu keadaan kalau selalu berakhir di posisi yang sama. Di "abcbc", potongan "bc" dan "c" selalu muncul bersama, jadi tidak perlu dibedakan.',
    'Huruf ditambahkan satu per satu. Tiap keadaan punya link ke keadaan yang berisi akhiran lebih pendek. Saat huruf baru datang, ikuti link dan pasang panah. Kalau ada keadaan yang isinya sekarang berbeda nasib, pecah menjadi dua.',
  ],
  cost: { time: 'O(26 · n)', space: 'O(26 · n)', why: 'Paling banyak 2n − 1 keadaan dan 3n − 4 panah. Panah yang dipasang tidak pernah dibuang, dan pemindahan panah terbukti O(n) seluruhnya. Faktor 26 berasal dari menyalin array panah.' },
  when: [
    'Memeriksa banyak pola di satu teks: ikuti panah, O(panjang pola).',
    'Banyak potongan berbeda, potongan ke-k menurut kamus, atau berapa kali tiap potongan muncul.',
    'Teksnya bertambah huruf demi huruf. Suffix array harus dibangun ulang, automaton tidak.',
  ],
  pitfalls: [
    { title: 'Ukuran array', body: 'Keadaannya sampai 2n − 1, bukan n. Ini penyebab runtime error yang paling sering.' },
    { title: 'Menghitung kemunculan', body: 'Beri angka 1 ke tiap keadaan yang dibuat dari huruf, dan 0 ke keadaan hasil pecahan. Lalu jumlahkan ke arah link, dari len terbesar.' },
    { title: 'Link dan panah', body: 'Panah menambah huruf di belakang. Link membuang huruf dari depan. Keduanya membentuk dua graf yang berbeda di atas simpul yang sama.' },
  ],
  sources: [
    { label: 'cp-algorithms: Suffix automaton', url: 'https://cp-algorithms.com/string/suffix-automaton.html' },
    { label: 'USACO Guide: String Suffix Structures', url: 'https://usaco.guide/adv/string-suffix' },
  ],
  code,
  fields: [{ name: 's', label: 'Kata', hint: '1 sampai 6 huruf a sampai z.' }],
  sample: { s: 'abcbc' },
  sampleSmall: { s: 'abb' },
  random: () => ({ s: word(rand(4, 5), Math.random() < 0.5 ? 'ab' : 'abc') }),
  play: (raw) => toPlay(suffixAutomaton(parseWord(raw.s, 'Kata', 6)), (st) => String(distinct(st))),
  quiz: 'Ada berapa potongan berbeda di kata itu? String kosong tidak dihitung.',
}
export default topic
