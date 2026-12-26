import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { mergeCost } from './steps.ts'

const topic: Topic = {
  hook: 'Selesaikan rentang panjang dari rentang yang lebih pendek.',
  idea: [
    'Beberapa tumpukan berjajar. Dua yang bersebelahan boleh digabung dengan biaya sebesar jumlah isinya, sampai tersisa satu. Selalu menggabung pasangan termurah lebih dulu terdengar masuk akal, tetapi bisa salah karena yang boleh digabung hanya tetangga.',
    'Pikirkan penggabungan terakhir. Saat itu hanya ada dua tumpukan: kumpulan l sampai k, dan k + 1 sampai r. Masing-masing adalah soal yang sama dengan rentang lebih pendek.',
    'Kita tidak tahu k yang terbaik, jadi coba semuanya. Isi tabel menurut panjang rentang, supaya kedua bagian selalu sudah jadi.',
  ],
  cost: { time: 'O(n³)', space: 'O(n²)', why: 'Ada sekitar n²/2 rentang, dan tiap rentang mencoba paling banyak n batas. Karena itu n biasanya paling besar sekitar 500.' },
  when: [
    'Operasinya selalu pada elemen bersebelahan, dan setelahnya sisanya merapat.',
    'Tanda kurung, urutan perkalian matriks, atau menghapus string sedikit demi sedikit.',
    'n paling besar ratusan, dan jawaban satu rentang bisa disusun dari dua bagiannya.',
  ],
  pitfalls: [
    { title: 'Urutan loop', body: 'Loop l lalu r dari kecil ke besar memakai rentang yang belum dihitung. Loop luarnya harus panjang rentang.' },
    { title: 'Bentuk melingkar', body: 'Jika elemen terakhir bersebelahan dengan yang pertama, gandakan barisannya menjadi 2n, lalu cari rentang sepanjang n yang terbaik.' },
    { title: 'n terlalu besar', body: 'Untuk n beberapa ribu, O(n³) tidak cukup cepat. Beberapa soal memenuhi syarat optimasi Knuth yang membuatnya O(n²).' },
  ],
  sources: [
    { label: 'USACO Guide: Range DP', url: 'https://usaco.guide/gold/dp-ranges' },
    { label: 'AtCoder Educational DP, soal N', url: 'https://atcoder.jp/contests/dp/tasks/dp_n' },
    { label: "cp-algorithms: Knuth's optimization", url: 'https://cp-algorithms.com/dynamic_programming/knuth-optimization.html' },
  ],
  code,
  fields: [{ name: 'a', label: 'Isi tumpukan', hint: '2 sampai 6 bilangan, masing-masing 1 sampai 99.' }],
  sample: { a: '10 20 30 40 5' },
  sampleSmall: { a: '10 20 30 5' },
  random: () => ({ a: Array.from({ length: rand(4, 5) }, () => rand(1, 9)).join(' ') }),
  play: (raw) => toPlay(mergeCost(parseInts(raw.a, { name: 'Isi tumpukan', min: 1, max: 99 }, 2, 6)), String),
  quiz: 'Berapa biaya termurah untuk menggabung semua tumpukan menjadi satu?',
}
export default topic
