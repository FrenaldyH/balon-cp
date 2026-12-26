import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { fenwick } from './steps.ts'

const topic: Topic = {
  hook: 'Prefix sum yang boleh berubah, dalam beberapa baris kode.',
  idea: [
    'Prefix sum biasa menjawab dalam O(1), tetapi mengubah satu elemen merusak semua jumlah sesudahnya. Fenwick tree menyeimbangkannya: ubah dan tanya sama-sama O(log n).',
    'Tiap t[i] menyimpan jumlah satu blok yang berakhir di i. Panjang bloknya adalah bit terendah dari i, seperti uang pecahan 1, 2, 4, 8 yang bisa menyusun jumlah berapa pun.',
    'Untuk bertanya, ambil t[i] lalu hapus bit terendah i, ulangi sampai 0. Untuk mengubah, perbarui t[i] lalu tambahkan bit terendahnya, ulangi sampai melewati n.',
  ],
  cost: { time: 'O(log n) per operasi', space: 'O(n)', why: 'Tiap langkah menghapus atau menggeser satu bit, dan bilangan sampai n hanya punya sekitar log₂ n bit.' },
  when: [
    'Jumlah rentang, dan nilainya berubah di antara pertanyaan.',
    'Menghitung inversi, atau "berapa elemen sebelum ini yang lebih kecil".',
    'Operasinya bisa dibalik, seperti jumlah dan XOR. Untuk minimum atau maksimum gunakan segment tree.',
  ],
  pitfalls: [
    { title: 'Indeks mulai dari 1', body: 'Bit terendah dari 0 adalah 0, jadi add(0, x) berulang tanpa henti. Geser semua posisi dengan 1.' },
    { title: 'Mengubah bukan menambah', body: 'add menambahkan selisih. Untuk mengganti a[i] menjadi v, simpan nilai lamanya dan panggil add(i, v − a[i]).' },
    { title: 'Nilai terlalu besar untuk dijadikan indeks', body: 'Jika posisinya adalah nilai sampai 10⁹, lakukan kompresi koordinat dulu.' },
  ],
  sources: [
    { label: 'USACO Guide: Point Update Range Sum', url: 'https://usaco.guide/gold/PURS' },
    { label: 'cp-algorithms: Fenwick tree', url: 'https://cp-algorithms.com/data_structures/fenwick.html' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array', hint: '4 sampai 12 bilangan, masing-masing 0 sampai 99.' },
    { name: 'q', label: 'Hitung jumlah a[1] sampai a[?]', hint: '1 sampai panjang array.' },
    { name: 'add', label: 'Tambah: posisi dan nilai', hint: 'Posisi mulai dari 1. Nilainya 1 sampai 99.' },
  ],
  sample: { a: '3 1 4 1 5 9 2 6 5 3', q: '7', add: '3 10' },
  sampleSmall: { a: '3 1 4 1 5 9 2', q: '7', add: '3 10' },
  random: () => {
    const n = rand(8, 11)
    const q = rand(5, n)
    return { a: Array.from({ length: n }, () => rand(1, 9)).join(' '), q: String(q), add: `${rand(1, q)} ${rand(2, 9)}` }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 4, 12)
    const q = parseInt1(raw.q, { name: 'Ujung kanan', min: 1, max: a.length })
    const [p, x] = parseInts(raw.add, { name: 'Tambah', min: 1, max: 99 }, 2, 2)
    if (p > a.length) throw new Error(`Tambah: posisi ${p} di luar batas 1 sampai ${a.length}.`)
    return toPlay(fenwick(a, q, [p, x]), (r) => r.join(' '))
  },
  quiz: 'Tulis dua angka: jumlahnya sebelum penambahan, dan sesudahnya.',
}
export default topic
