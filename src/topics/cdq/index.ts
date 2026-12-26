import { pointText } from '../../engine/geometry.ts'
import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { growingPairs, MAX, type Person } from './steps.ts'

const topic: Topic = {
  hook: 'Tiga syarat sekaligus? Hilangkan satu dengan membelah waktu.',
  idea: [
    'Hitung pasangan orang yang datang belakangan, lebih tinggi, dan lebih berat. Dengan dua syarat, cukup urutkan yang satu dan gunakan Fenwick tree untuk yang lain. Syarat ketiga tidak punya tempat.',
    'Belah barisan kedatangan menjadi dua. Semua orang di bagian kiri pasti datang lebih dulu daripada semua orang di bagian kanan. Jadi untuk pasangan yang menyeberang, syarat waktu sudah pasti benar dan boleh dilupakan.',
    'Yang tersisa soal dua syarat: urutkan kedua bagian menurut x, jalankan dua penunjuk, dan tanya y ke Fenwick tree. Pasangan di dalam satu bagian diselesaikan dengan cara yang sama, lebih dalam.',
  ],
  cost: { time: 'O(n log² n)', space: 'O(n)', why: 'Ada log n tingkat pembelahan. Di tiap tingkat, semua orang masuk dan ditanya sekali di Fenwick tree, masing-masing O(log n).' },
  when: [
    'Menghitung atau mencari yang terbaik di antara titik dengan tiga syarat urutan.',
    'Operasi tambah dan tanya bercampur, tetapi semuanya boleh dibaca dulu: waktu menjadi syarat ketiga.',
    'Ingin menghindari segment tree di dalam segment tree, yang memorinya besar.',
  ],
  pitfalls: [
    { title: 'Mengosongkan Fenwick tree', body: 'Mengisi ulang seluruh array dengan 0 di tiap pemanggilan menjadi O(n²). Batalkan satu per satu yang tadi dimasukkan.' },
    { title: 'Nilai yang sama', body: 'Tentukan < atau ≤ untuk tiap syarat, lalu samakan di urutan dan di Fenwick tree. Titik yang persis sama perlu digabung dulu jika syaratnya ≤.' },
    { title: 'Jawaban bergantung pada jawaban lain', body: 'Untuk DP, urutannya harus kiri, lalu sumbangan kiri ke kanan, baru kanan. Jika tidak, bagian kanan memakai nilai yang belum jadi.' },
  ],
  sources: [
    { label: 'OI Wiki: CDQ divide and conquer', url: 'https://oi-wiki.org/misc/cdq-divide/' },
    { label: 'USACO Guide: 2D Range Queries', url: 'https://usaco.guide/plat/2DRQ' },
  ],
  code,
  fields: [{ name: 'p', label: 'Orang', hint: `Satu orang per baris menurut urutan datang, 2 sampai 8 baris: x y, masing-masing 1 sampai ${MAX}.`, multiline: true }],
  sample: { p: '2 3\n5 1\n3 6\n1 4\n6 5\n4 8\n7 7' },
  sampleSmall: { p: '2 3\n5 1\n3 6\n6 5\n4 8' },
  random: () => ({ p: pointText(Array.from({ length: rand(5, 6) }, () => [rand(1, MAX), rand(1, MAX)])) }),
  play: (raw) => toPlay(growingPairs(parseRows(raw.p, { name: 'Orang', min: 1, max: MAX }, 2, 2, 8) as Person[]), String),
  quiz: 'Berapa pasangan yang datang belakangan dengan x lebih besar dan y lebih besar?',
}
export default topic
