import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { aliens } from './steps.ts'

const topic: Topic = {
  hook: 'Hapus syarat "tepat k" dengan memberi harga pada tiap pemakaian.',
  idea: [
    'Soalnya: ambil paling banyak k segmen dengan jumlah terbesar. DP biasa harus mengingat "sudah berapa segmen", jadi keadaannya n × k, dan itu terlalu banyak.',
    'Caranya seperti tempat parkir yang penuh. Daripada menghitung mobil satu per satu di gerbang, naikkan tarifnya sampai jumlah yang mau parkir pas dengan tempatnya. Di sini tiap segmen dikenai pajak λ, dan DP tidak perlu lagi mengingat jumlahnya.',
    'Makin mahal pajaknya, makin sedikit segmen yang dipilih. Jadi λ dicari dengan binary search. Setelah ditemukan, pajak yang telanjur dipotong dikembalikan: tambah λ·k.',
    'Ini hanya sah jika tambahan untung dari segmen ke-1, ke-2, ke-3 makin lama makin kecil (konkaf). Jika tidak, ada jumlah segmen yang tidak pernah terpilih oleh pajak berapa pun.',
  ],
  cost: { time: 'O(n log S)', space: 'O(1) selain input', why: 'S adalah pajak terbesar yang masuk akal, di sini jumlah semua angka positif. Tiap tebakan menjalankan DP satu kali tanpa dimensi k.' },
  when: [
    'Soal "tepat k" atau "paling banyak k", dan tanpa syarat itu DP-nya mudah.',
    'Tambahan manfaatnya makin kecil (atau tambahan ongkosnya makin besar) saat k bertambah.',
    'DP-nya masih berat walau tanpa k: gabungkan dengan convex hull trick, seperti di soal Aliens dari IOI 2016.',
  ],
  pitfalls: [
    { title: 'Seri', body: 'Pada satu pajak, 2 dan 4 segmen bisa sama untungnya, sehingga 3 tidak pernah muncul. Tetap benar asalkan yang dihitung selalu jumlah paling sedikit, dan yang dikembalikan λ·k, bukan λ kali jumlah segmen yang didapat.' },
    { title: 'Konkafnya hanya ditebak', body: 'Teknik ini tetap mengeluarkan angka walau fungsinya tidak konkaf, dan angkanya salah. Buktikan, atau bandingkan dengan DP biasa untuk n kecil.' },
    { title: 'Pajak pecahan', body: 'Jika semua nilai bulat, selisih total antar k juga bulat, jadi λ cukup dicari di bilangan bulat. Nilai pecahan butuh binary search dengan double.' },
  ],
  sources: [
    { label: 'USACO Guide: Lagrangian Relaxation', url: 'https://usaco.guide/adv/lagrange' },
    { label: 'OI Wiki: WQS binary search (Mandarin)', url: 'https://oi-wiki.org/dp/opt/wqs-binary-search/' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Angka', hint: '2 sampai 8 angka, masing-masing −9 sampai 9.' },
    { name: 'k', label: 'Paling banyak segmen', hint: 'k, dari 1 sampai 4.' },
  ],
  sample: { a: '5 -2 4 -6 3 -1 7 -8', k: '2' },
  sampleSmall: { a: '5 -2 4 -6 3 7', k: '2' },
  random: () => ({ a: Array.from({ length: rand(6, 8) }, () => rand(-9, 9)).join(' '), k: String(rand(1, 3)) }),
  play: (raw) => toPlay(aliens(parseInts(raw.a, { name: 'Angka', min: -9, max: 9 }, 2, 8), parseInt1(raw.k, { name: 'Paling banyak segmen', min: 1, max: 4 })), String),
  quiz: 'Berapa total terbesar dari paling banyak k segmen yang tidak saling tumpang tindih?',
}
export default topic
