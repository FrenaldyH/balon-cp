import { parseWord } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { zFunction } from './steps.ts'

const topic: Topic = {
  hook: 'Untuk tiap posisi, seberapa panjang ia meniru awal kata.',
  idea: [
    'z[i] adalah banyak huruf mulai dari posisi i yang sama dengan awal kata. Di "aabxaab", posisi 4 punya z = 3 karena "aab" muncul lagi di sana.',
    'Menghitungnya satu per satu butuh O(n²). Kuncinya: simpan salinan awal kata yang ujungnya paling kanan, sebut jendela [l, r). Isi jendela sudah kita kenal, karena sama persis dengan awal kata.',
    'Jadi posisi i di dalam jendela punya kembaran di i − l, dan jawabannya sudah dihitung. Gunakan angka itu, tetapi jangan lebih dari sisa jendela. Huruf baru hanya dibandingkan di luar r, dan r tidak pernah mundur.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Tiap perbandingan yang cocok di dalam while memajukan r satu langkah, dan tiap posisi paling banyak satu kali gagal.' },
  when: [
    'Mencari pola p di teks t: hitung z dari p + "#" + t, lalu cari nilai yang sama dengan panjang p.',
    'Membandingkan potongan mana pun dengan awal kata, dalam O(1).',
    'Periode: i terkecil dengan i + z[i] = n. Jika i membagi n, kata itu ulangan dari i huruf pertamanya.',
  ],
  pitfalls: [
    { title: 'Lupa min dengan sisa jendela', body: 'Yang diketahui hanya isi jendela. Mengambil z[i − l] bulat-bulat bisa memberi angka yang terlalu besar.' },
    { title: 'z[0]', body: 'Ada yang mengisinya 0, ada yang n. Di sini 0. Periksa apa yang diminta soal sebelum menyalin.' },
    { title: 'Z atau KMP', body: 'z melihat ke depan dari posisi i, sedangkan pi melihat ke belakang sampai posisi i. Hampir semua soal bisa dikerjakan dengan salah satunya, jadi kuasai satu sampai lancar.' },
  ],
  sources: [
    { label: 'cp-algorithms: Z-function', url: 'https://cp-algorithms.com/string/z-function.html' },
    { label: 'USACO Guide: String Searching', url: 'https://usaco.guide/adv/string-search' },
  ],
  code,
  fields: [{ name: 's', label: 'Kata', hint: '2 sampai 12 huruf a sampai z.' }],
  sample: { s: 'aabaacaab' },
  sampleSmall: { s: 'aabaab' },
  random: () => ({ s: word(rand(7, 9)) }),
  play: (raw) => toPlay(zFunction(parseWord(raw.s, 'Kata', 12, 2)), (z) => z.join(' ')),
  quiz: 'Tulis semua nilai z, mulai dari posisi 0 (yang diisi 0). Pisahkan dengan spasi.',
}
export default topic
