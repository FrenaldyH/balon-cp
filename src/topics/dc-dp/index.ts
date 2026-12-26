import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { splitSquares } from './steps.ts'

const topic: Topic = {
  hook: 'Kalau batas terbaik tidak pernah mundur, sebagian besar percobaan bisa dilewati.',
  idea: [
    'Barisan dipotong menjadi k kelompok, dan biaya kelompok adalah jumlahnya dikuadratkan. DP biasa mengisi tabel baris demi baris, dan tiap kotak mencoba semua batas sebelumnya: O(k·n²).',
    'Perhatikan batas terbaiknya. Kalau barisannya bertambah panjang, kelompok terakhir makin berat, jadi batasnya ikut maju atau tetap, tidak pernah mundur. Seperti menggeser pembatas buku: bukunya bertambah di kanan, pembatasnya tidak pindah ke kiri.',
    'Jadi hitung kolom tengah dulu. Batas terbaiknya menjadi pagar: kolom di kiri cukup mencari di sebelah kiri pagar, kolom di kanan cukup di sebelah kanannya. Ulangi untuk tiap separuh.',
    'Optimasi Knuth memakai sifat yang sama untuk DP rentang: batas terbaik l..r selalu terjepit di antara batas l..r−1 dan l+1..r.',
  ],
  cost: { time: 'O(k · n log n)', space: 'O(n)', why: 'Ada log n tingkat pembagian. Di satu tingkat, daerah pencarian tiap bagian hanya bertemu di ujungnya, jadi totalnya sekitar n percobaan. Knuth mengubah O(n³) menjadi O(n²).' },
  when: [
    'dp[g][i] = min dari dp[g−1][j] + biaya(j, i), dan O(k·n²) terlalu lambat.',
    'Biayanya makin "tidak suka" kelompok panjang: jumlah kuadrat, banyak pasangan, atau jarak ke pos terdekat.',
    'Knuth: menggabung atau memotong rentang, dengan n sampai beberapa ribu.',
  ],
  pitfalls: [
    { title: 'Syaratnya belum diperiksa', body: 'Batas terbaik harus tidak pernah mundur. Kalau tidak bisa membuktikannya, cetak batas terbaik dari DP lambat pada banyak input acak dan lihat apakah urut.' },
    { title: 'Memakai baris yang sama', body: 'Cara ini hanya untuk dp[g] yang bergantung pada dp[g−1]. Kalau dp[i] bergantung pada dp[j] di baris yang sama, urutan hitungnya rusak.' },
    { title: 'Biaya yang sulit dihitung', body: 'Kalau biaya(j, i) tidak bisa O(1), geser dua penunjuk seperti Mo. Total gesernya tetap O(n log n) per baris.' },
  ],
  sources: [
    { label: 'cp-algorithms: Divide and Conquer DP', url: 'https://cp-algorithms.com/dynamic_programming/divide-and-conquer-dp.html' },
    { label: "cp-algorithms: Knuth's optimization", url: 'https://cp-algorithms.com/dynamic_programming/knuth-optimization.html' },
    { label: 'USACO Guide: Divide & Conquer DP', url: 'https://usaco.guide/plat/DC-DP' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Barisan', hint: '2 sampai 8 bilangan, masing-masing 1 sampai 20.' },
    { name: 'k', label: 'Banyak kelompok', hint: '1 sampai 4, dan tidak lebih dari panjang barisan.' },
  ],
  sample: { a: '3 1 4 2 5 1 2', k: '3' },
  sampleSmall: { a: '3 1 4 2 5', k: '3' },
  random: () => ({ a: Array.from({ length: rand(5, 6) }, () => rand(1, 6)).join(' '), k: '2' }),
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Barisan', min: 1, max: 20 }, 2, 8)
    const k = parseInt1(raw.k, { name: 'Banyak kelompok', min: 1, max: 4 })
    if (k > a.length) throw new Error(`Banyak kelompok: ${k}, padahal barisannya hanya ${a.length} elemen.`)
    return toPlay(splitSquares(a, k), String)
  },
  quiz: 'Biaya satu kelompok adalah jumlahnya dikuadratkan. Berapa total biaya termurah?',
}
export default topic
