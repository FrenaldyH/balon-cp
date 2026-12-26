import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { headCount, short } from './steps.ts'

const topic: Topic = {
  hook: 'Rata-rata hasil, tanpa mendaftar semua kemungkinan.',
  idea: [
    'Peluang bisa dihitung dengan DP: keadaan sekarang bercabang menurut kejadian berikutnya, dan tiap cabang dikalikan peluangnya. Yang berakhir di keadaan sama dijumlahkan.',
    'Harapan adalah rata-rata jika percobaannya diulang sangat banyak kali: tiap nilai dikali peluangnya, lalu dijumlahkan.',
    'Alat terkuatnya: harapan dari jumlah sama dengan jumlah dari harapan, walaupun kejadiannya saling memengaruhi. Daripada menghitung tabel, tanyakan "berapa sumbangan rata-rata tiap benda?", lalu jumlahkan. Seperti menghitung tamu dengan menjumlahkan peluang datang tiap undangan.',
  ],
  cost: { time: 'O(n²) dengan tabel, O(n) dengan jumlah harapan', space: 'O(n)', why: 'Tabelnya punya n baris, masing-masing sampai n + 1 kolom. Untuk harapan saja, cukup satu angka per koin.' },
  when: [
    'Ditanya peluang atau rata-rata, dan prosesnya bertahap.',
    'Harapan dari banyaknya sesuatu: jumlahkan peluang tiap benda ikut terhitung.',
    'Menunggu sampai berhasil: dengan peluang p tiap kali, rata-ratanya 1/p percobaan.',
  ],
  pitfalls: [
    { title: 'Mengalikan harapan', body: 'Harapan dari hasil kali tidak sama dengan hasil kali harapan, kecuali kejadiannya saling bebas.' },
    { title: 'Ketelitian', body: 'Cetak cukup banyak angka di belakang koma. Jika diminta modulo, jangan gunakan double: kerjakan semua pembagian dengan invers modular.' },
    { title: 'Keadaan yang bisa kembali', body: 'Jika E[a] bergantung pada E[b] dan sebaliknya, DP biasa tidak punya urutan. Tulis sebagai persamaan, lalu selesaikan dengan aljabar atau eliminasi Gauss.' },
  ],
  sources: [
    { label: 'USACO Guide: Combinatorics, bagian expected value', url: 'https://usaco.guide/gold/combo' },
    { label: 'AtCoder Educational DP, soal I', url: 'https://atcoder.jp/contests/dp/tasks/dp_i' },
  ],
  code,
  fields: [{ name: 'p', label: 'Peluang muka tiap koin, dalam persen', hint: '2 sampai 6 bilangan, masing-masing 0 sampai 100.' }],
  sample: { p: '30 60 80 50' },
  sampleSmall: { p: '30 60 80' },
  random: () => ({ p: Array.from({ length: rand(3, 5) }, () => 10 * rand(1, 9)).join(' ') }),
  play: (raw) => toPlay(headCount(parseInts(raw.p, { name: 'Peluang', min: 0, max: 100 }, 2, 6)), short),
  quiz: 'Berapa harapan banyaknya muka? Gunakan titik untuk desimal, misalnya 1.5.',
}
export default topic
