import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { twoGroups } from './steps.ts'

const topic: Topic = {
  hook: 'Yang diminta bukan angka jawaban, melainkan contoh yang benar.',
  idea: [
    'Soal konstruktif seperti diminta merakit lemari tanpa petunjuk. Tidak ada satu algoritma untuk semuanya, tetapi ada dua pertanyaan yang selalu sama: kapan mustahil, dan jika tidak mustahil, resep apa yang selalu berhasil?',
    'Contoh di sini: bagi 1 sampai n menjadi dua kelompok berjumlah sama. Syaratnya jumlah total genap. Resepnya: dari yang terbesar, ambil setiap angka yang masih muat. Resep ini selalu berhasil karena kebutuhan yang tersisa tidak pernah melebihi jumlah angka yang belum dibagi.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Tiap angka dilihat sekali. Pada soal konstruktif, yang sulit biasanya menemukan resepnya, bukan menjalankannya.' },
  when: [
    'Kalimatnya "cetak susunan apa saja yang memenuhi", atau "jika ada beberapa jawaban, cetak yang mana saja".',
    'Batasannya besar, tetapi tidak ada yang perlu dimaksimalkan.',
    'Jawabannya hanya "mustahil" untuk beberapa n kecil atau untuk satu sifat seperti ganjil genap.',
  ],
  pitfalls: [
    { title: 'Berhenti di syarat perlu', body: '"Totalnya genap" hanya berarti tidak langsung mustahil. Resepnya tetap harus dibuktikan, atau dicek dengan brute force untuk semua n kecil.' },
    { title: 'Menebak dari satu contoh', body: 'Contoh di soal sering terlalu cantik. Tulis brute force untuk n sampai 8, lihat beberapa jawabannya, baru cari pola.' },
    { title: 'Kasus kecil yang menyimpang', body: 'Banyak resep baru berlaku mulai n tertentu. Tangani n terkecil satu per satu.' },
  ],
  sources: [
    { label: 'Codeforces 899C: Dividing the numbers', url: 'https://codeforces.com/contest/899/problem/C' },
    { label: 'CSES: Two Sets', url: 'https://cses.fi/problemset/task/1092' },
    { label: 'USACO Guide: Ad Hoc Problems', url: 'https://usaco.guide/bronze/ad-hoc' },
  ],
  code,
  fields: [{ name: 'n', label: 'n', hint: '1 sampai 12.' }],
  sample: { n: '8' },
  sampleSmall: { n: '7' },
  random: () => ({ n: String(rand(3, 12)) }),
  play: ({ n }) => toPlay(twoGroups(parseInt1(n, { name: 'Nilai n', min: 1, max: 12 })), String),
  quiz: 'Angka 1 sampai n dibagi menjadi dua kelompok berjumlah sama. Berapa jumlah tiap kelompok? Tulis -1 jika mustahil.',
}
export default topic
