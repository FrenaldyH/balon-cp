import { parseWord } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { minRotation } from './steps.ts'

const topic: Topic = {
  hook: 'Titik potong terbaik di sebuah kalung huruf.',
  idea: [
    'Kalung berisi huruf bisa dibaca mulai dari manik mana saja. Untuk membandingkan dua kalung, putar masing-masing ke bentuk yang paling awal di kamus. Kalau hasilnya sama, kalungnya sama.',
    'Mencoba semua titik awal butuh O(n²). Sebagai gantinya, adu dua calon awal i dan j, huruf demi huruf.',
    'Kalau i kalah setelah k huruf yang sama, bukan hanya i yang gugur. Awal i + 1 sampai i + k juga kalah dari j + 1 sampai j + k, dengan alasan yang sama persis. Jadi lompati semuanya.',
  ],
  cost: { time: 'O(n)', space: 'O(1)', why: 'Tiap k + 1 perbandingan mencoret k + 1 awal, dan yang bisa dicoret hanya sekitar 2n.' },
  when: [
    'Memeriksa apakah dua string melingkar sama: samakan bentuk terkecilnya.',
    'Menghitung string yang berbeda kalau rotasi dianggap sama: simpan bentuk terkecil di set.',
    'Rotasi terbesar: balik tanda perbandingannya.',
  ],
  pitfalls: [
    { title: 'Lupa modulo', body: 'Huruf yang dibandingkan ada di (i + k) mod n. Cara lain: tulis katanya dua kali, dengan memori dua kali lipat.' },
    { title: 'i sama dengan j', body: 'Setelah melompat keduanya bisa bertemu. Kalau tidak dipisahkan, satu calon diadu dengan dirinya sendiri, semua huruf sama, dan perulangan berhenti di jawaban yang salah.' },
    { title: 'Kata yang berulang', body: 'Di "abab" ada dua awal yang sama baiknya. Perhatikan apakah soal meminta posisi pertama.' },
  ],
  sources: [
    { label: 'cp-algorithms: Lyndon factorization', url: 'https://cp-algorithms.com/string/lyndon_factorization.html' },
    { label: 'OI Wiki: Minimal string', url: 'https://oi-wiki.org/string/minimal-string/' },
  ],
  code,
  fields: [{ name: 's', label: 'Kata', hint: '2 sampai 10 huruf a sampai z.' }],
  sample: { s: 'bbaabbab' },
  sampleSmall: { s: 'baabab' },
  random: () => ({ s: word(rand(6, 8)) }),
  play: (raw) => {
    const s = parseWord(raw.s, 'Kata', 10, 2)
    return toPlay(minRotation(s), (at) => s.slice(at) + s.slice(0, at))
  },
  quiz: 'Rotasi mana yang paling awal di kamus? Tulis katanya.',
}
export default topic
