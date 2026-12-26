import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { xorBasis } from './steps.ts'

const topic: Topic = {
  hook: 'Ringkas ribuan angka menjadi paling banyak 60, tanpa kehilangan satu pun hasil XOR.',
  idea: [
    'Dari sekumpulan angka, pilih beberapa lalu XOR-kan. Ada 2^n pilihan, tapi banyak yang hasilnya sama. Contoh: dari 5, 3, dan 6, angka 6 tidak menambah apa pun, karena 5 ⊕ 3 = 6.',
    'Simpan hanya angka yang benar-benar baru. Aturannya: tiap angka di basis punya bit terbesar yang berbeda. Angka baru dibersihkan dari bit terbesar ke bawah dengan XOR. Kalau habis menjadi 0, ia tidak baru. Kalau tersisa, simpan sisanya.',
    'Ini eliminasi Gauss, hanya saja penjumlahannya XOR. Karena bit terbesarnya berbeda-beda, XOR terbesar bisa dicari secara serakah: dari bit tertinggi, ambil baris itu kalau membuat hasilnya lebih besar.',
  ],
  cost: { time: 'O(b) per angka', space: 'O(b)', why: 'b adalah banyak bit, misalnya 60. Tiap angka melewati tiap bit paling banyak sekali.' },
  when: [
    'XOR terbesar dari sebagian angka, atau apakah nilai x bisa dibuat.',
    'Banyak hasil XOR yang berbeda: 2 pangkat ukuran basis. Tiap hasil dibuat dengan 2^(n − ukuran) cara.',
    'XOR jalur di graf: semua siklus masuk ke basis, lalu gabungkan dengan satu jalur mana saja.',
  ],
  pitfalls: [
    { title: 'Potongan berurutan', body: 'Basis hanya untuk memilih angka secara bebas. Untuk XOR sebuah rentang, pakai prefix XOR dan trie biner.' },
    { title: 'Himpunan kosong', body: 'Hasil 0 selalu bisa dari tidak memilih apa pun. Kalau soal mewajibkan paling sedikit satu angka, 0 hanya mungkin kalau ada angka yang gagal masuk.' },
    { title: 'Isi basis bukan angka aslinya', body: 'Yang disimpan adalah sisa setelah dibersihkan. Kalau perlu tahu angka asli mana yang dipilih, simpan juga nomor-nomornya.' },
  ],
  sources: [
    { label: 'USACO Guide: XOR Basis', url: 'https://usaco.guide/adv/xor-basis' },
    { label: 'OI Wiki: Linear basis', url: 'https://oi-wiki.org/math/linear-algebra/basis/' },
  ],
  code,
  fields: [{ name: 'a', label: 'Angka', hint: '1 sampai 6 bilangan, masing-masing 0 sampai 31.' }],
  sample: { a: '12 10 6 21 3' },
  sampleSmall: { a: '12 10 6 3' },
  random: () => ({ a: Array.from({ length: rand(4, 5) }, () => rand(1, 31)).join(' ') }),
  play: (raw) => toPlay(xorBasis(parseInts(raw.a, { name: 'Angka', min: 0, max: 31 }, 1, 6)), String),
  quiz: 'Berapa XOR terbesar dari sebagian angka itu? Boleh memilih berapa pun.',
}
export default topic
