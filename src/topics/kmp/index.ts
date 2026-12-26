import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { kmp } from './steps.ts'

/** Checks a word of plain letters and digits. */
function parseWord(text: string | undefined, name: string, max: number) {
  const word = (text ?? '').trim()
  if (!/^[a-z0-9]+$/i.test(word)) throw new Error(`${name}: isi dengan huruf atau angka saja, tanpa spasi.`)
  if (word.length > max) throw new Error(`${name}: panjangnya ${word.length}, paling banyak ${max}.`)
  return word
}

const letters = (n: number) => Array.from({ length: n }, () => (Math.random() < 0.6 ? 'a' : 'b')).join('')

const topic: Topic = {
  hook: 'Cari kata di dalam teks tanpa pernah membaca ulang.',
  idea: [
    'Cara biasa: saat gagal, geser pola satu huruf dan mulai lagi dari awal. Padahal huruf-huruf yang baru saja cocok sudah kita ketahui isinya: sama dengan awal pola.',
    'Jadi pertanyaannya hanya tentang pola itu sendiri: dari j huruf yang cocok, berapa huruf terakhirnya yang juga menjadi awal pola? Jawabannya dihitung sekali untuk semua j, dan disimpan di tabel pi.',
    'Saat gagal, pola bergeser sejauh mungkin yang masih aman. Penunjuk di teks tidak pernah mundur.',
  ],
  cost: { time: 'O(|t| + |p|)', space: 'O(|p|)', why: 'j naik paling banyak satu per huruf teks, dan tiap putaran while menurunkannya. Jadi penurunannya tidak bisa lebih banyak dari kenaikannya.' },
  when: [
    'Mencari semua kemunculan satu pola di teks panjang.',
    'Border: awalan yang sekaligus akhiran. Rantainya pi[n−1], lalu pi[pi[n−1]−1], dan seterusnya.',
    'Periode string: n − pi[n−1] adalah periode terpendek.',
  ],
  pitfalls: [
    { title: 'Kemunculan tumpang tindih', body: 'Setelah pola ditemukan, jangan kembali ke j = 0. Lanjutkan dari pi[m−1], jika tidak "aa" di "aaa" hanya ditemukan sekali.' },
    { title: 'Karakter pemisah', body: 'Cara lain: hitung pi dari p + "#" + t. Pemisahnya harus karakter yang tidak ada di p maupun t.' },
    { title: 'Panjang atau indeks', body: 'pi[i] adalah panjang. Huruf berikutnya yang dibandingkan adalah p[pi[i]], bukan p[pi[i] + 1].' },
  ],
  sources: [
    { label: 'cp-algorithms: Prefix function, KMP', url: 'https://cp-algorithms.com/string/prefix-function.html' },
    { label: 'USACO Guide: String Searching', url: 'https://usaco.guide/adv/string-search' },
  ],
  code,
  fields: [
    { name: 't', label: 'Teks', hint: '1 sampai 20 huruf atau angka.' },
    { name: 'p', label: 'Pola', hint: '1 sampai 8 huruf atau angka.' },
  ],
  sample: { t: 'abacababacab', p: 'abacab' },
  sampleSmall: { t: 'ababac', p: 'abac' },
  random: () => {
    const p = letters(rand(3, 4))
    return { t: (letters(rand(2, 4)) + p + letters(rand(2, 4)) + p).slice(0, 14), p }
  },
  play: (raw) => toPlay(kmp(parseWord(raw.t, 'Teks', 20), parseWord(raw.p, 'Pola', 8)), (r) => (r.length ? r.join(' ') : '-1')),
  quiz: 'Di posisi mana saja (mulai 0) pola muncul di teks? Pisahkan dengan spasi, atau tulis -1 jika tidak ada.',
}
export default topic
