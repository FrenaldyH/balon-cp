import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { previousSmaller } from './steps.ts'

const topic: Topic = {
  hook: 'Temukan elemen lebih kecil terdekat untuk semua posisi, dalam satu kali jalan.',
  idea: [
    'Bayangkan antrean orang yang melihat ke kiri. Jika orang yang baru datang lebih pendek dari orang di depannya, orang di depan itu tidak akan pernah terlihat lagi sebagai "yang lebih pendek terdekat": pendatang baru lebih dekat dan lebih pendek.',
    'Jadi kita boleh melupakan elemen itu untuk selamanya. Yang tersisa di stack selalu urut naik, dan jawaban untuk elemen baru adalah puncaknya setelah semua yang ≥ dibuang.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Ada while di dalam for, tetapi tiap elemen masuk sekali dan keluar paling banyak sekali. Jumlah semua putaran while paling banyak n.' },
  when: [
    'Soal meminta elemen lebih kecil atau lebih besar terdekat di kiri atau kanan.',
    'Histogram: persegi panjang terbesar, atau seberapa jauh sebuah batang bisa melebar.',
    'Menghitung subarray menurut nilai minimum atau maksimumnya.',
  ],
  pitfalls: [
    { title: '≥ atau >', body: 'Dengan ≥, elemen yang sama ikut dibuang dan jawabannya benar-benar lebih kecil. Untuk menghitung subarray, gunakan ≥ di satu sisi dan > di sisi lain, supaya subarray dengan nilai kembar tidak terhitung dua kali.' },
    { title: 'Menyimpan nilai, bukan indeks', body: 'Hampir semua soal butuh jarak atau lebar. Simpan indeks; nilainya selalu bisa dilihat lewat a[indeks].' },
    { title: 'Lupa sisa stack', body: 'Pada versi histogram, batang yang masih di stack di akhir belum dihitung. Tambahkan batang setinggi 0 di ujung array.' },
  ],
  sources: [
    { label: 'USACO Guide: Stacks', url: 'https://usaco.guide/gold/stacks' },
    { label: 'cp-algorithms: Minimum stack / queue', url: 'https://cp-algorithms.com/data_structures/stack_queue_modification.html' },
  ],
  code,
  fields: [{ name: 'a', label: 'Array a', hint: '1 sampai 12 bilangan, masing-masing 1 sampai 99.' }],
  sample: { a: '3 7 5 8 2 6 4 9 6' },
  sampleSmall: { a: '3 7 5 2 6 4' },
  random: () => ({ a: Array.from({ length: rand(6, 9) }, () => rand(1, 20)).join(' ') }),
  play: ({ a }) => toPlay(previousSmaller(parseInts(a, { name: 'Array', min: 1, max: 99 }, 1, 12)), (r) => r.join(' ')),
  quiz: 'Untuk tiap elemen, tulis indeks (mulai 0) elemen lebih kecil terdekat di kirinya, atau -1. Pisahkan dengan spasi.',
}
export default topic
