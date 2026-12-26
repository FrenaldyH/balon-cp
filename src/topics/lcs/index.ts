import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { lcs } from './steps.ts'

/** One to seven letters. */
function parseWord(text: string | undefined, name: string): string {
  const word = (text ?? '').trim().toUpperCase()
  if (!/^[A-Z]{1,7}$/.test(word)) throw new Error(`${name}: "${word || 'kosong'}" harus berisi 1 sampai 7 huruf, tanpa spasi.`)
  return word
}

const topic: Topic = {
  hook: 'Bandingkan dua string dari awalannya.',
  idea: [
    'Subsequence boleh melompati huruf, tapi urutannya tetap. String sepanjang n punya 2ⁿ subsequence, jadi mencoba semuanya tidak mungkin.',
    'Lihat huruf terakhir dari dua awalan. Kalau sama, pasangkan keduanya, dan sisanya soal yang lebih pendek. Kalau berbeda, paling tidak satu di antaranya tidak terpakai: buang salah satu, dan ambil yang hasilnya lebih baik.',
    'Edit distance (paling sedikit tambah, hapus, dan ganti huruf supaya dua string sama) memakai tabel yang persis sama. Bedanya: dp[i][0] = i dan dp[0][j] = j, huruf sama menyalin nilai serong, dan huruf berbeda mengambil 1 + minimum dari atas, kiri, dan serong.',
  ],
  cost: { time: 'O(n m)', space: 'O(n m)', why: 'Satu sel untuk tiap pasangan awalan, masing-masing O(1). Kalau hanya panjangnya yang diminta, dua baris sudah cukup.' },
  when: [
    'Dua string atau barisan dibandingkan, dan urutan hurufnya tidak boleh ditukar.',
    'Paling sedikit operasi untuk mengubah satu string menjadi string lain.',
    'Panjang keduanya beberapa ribu, karena tabelnya n × m.',
  ],
  pitfalls: [
    { title: 'Indeks bergeser satu', body: 'dp[i][j] berbicara tentang i huruf pertama, jadi huruf terakhirnya s[i − 1].' },
    { title: 'Subsequence bukan substring', body: 'Kalau potongannya harus menyambung, huruf berbeda membuat sel menjadi 0, dan jawabannya nilai terbesar di seluruh tabel.' },
    { title: 'Permutasi yang panjang', body: 'Untuk dua permutasi dengan n = 10⁵, tabelnya terlalu besar. Ganti tiap elemen dengan posisinya di permutasi lain, dan soalnya menjadi LIS.' },
  ],
  sources: [
    { label: 'USACO Guide: Paths on Grids', url: 'https://usaco.guide/gold/paths-grids' },
    { label: "Competitive Programmer's Handbook, bab 7", url: 'https://cses.fi/book/book.pdf' },
    { label: 'AtCoder Educational DP, soal F', url: 'https://atcoder.jp/contests/dp/tasks/dp_f' },
  ],
  code,
  fields: [
    { name: 's', label: 'String pertama', hint: '1 sampai 7 huruf.' },
    { name: 't', label: 'String kedua', hint: '1 sampai 7 huruf.' },
  ],
  sample: { s: 'TOUR', t: 'OPERA' },
  sampleSmall: { s: 'TOUR', t: 'OPER' },
  random: () => {
    const word = () => Array.from({ length: rand(4, 5) }, () => 'ABCD'[rand(0, 3)]).join('')
    return { s: word(), t: word() }
  },
  play: (raw) => toPlay(lcs(parseWord(raw.s, 'String pertama'), parseWord(raw.t, 'String kedua')), (common) => String(common.length)),
  quiz: 'Berapa panjang subsequence bersama terpanjang?',
}
export default topic
