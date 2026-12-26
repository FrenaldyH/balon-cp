import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countPairs } from './steps.ts'

const topic: Topic = {
  hook: 'Dua penunjuk yang tidak pernah berbalik arah.',
  idea: [
    'Bayangkan dua orang berjalan dari dua ujung lorong lemari yang sudah urut. Tiap kali melihat jumlahnya, salah satu pasti boleh melangkah, dan tidak ada alasan untuk kembali.',
    'Kuncinya keteraturan: menggeser l selalu menaikkan jumlah, menggeser r selalu menurunkannya. Karena itu satu perbandingan cukup untuk menyingkirkan satu elemen dari semua pasangan yang tersisa.',
  ],
  cost: { time: 'O(n log n)', space: 'O(1)', why: 'Tiap langkah menyingkirkan satu elemen, jadi paling banyak n − 1 langkah. Yang mahal justru pengurutannya; kalau sudah urut, totalnya O(n).' },
  when: [
    'Mencari atau menghitung pasangan di array urut menurut jumlah atau selisihnya.',
    'Mencari subarray terpanjang atau terpendek yang memenuhi syarat: kedua penunjuk berjalan searah.',
    'Menggabungkan dua daftar yang masing-masing sudah urut.',
  ],
  pitfalls: [
    { title: 'Syarat tidak monoton', body: 'Kalau menggeser penunjuk bisa membuat jumlah naik atau turun sesukanya, cara ini salah. Contohnya subarray berjumlah x dengan bilangan negatif: di situ pakai prefix sum dan map.' },
    { title: 'Menghitung satu, bukan r − l', body: 'Saat a[l] + a[r] cukup kecil, semua elemen di antara l dan r juga cocok dengan a[l]. Hitung semuanya sekaligus sebelum l maju.' },
    { title: 'Indeks asli hilang', body: 'Pengurutan mengacak posisi. Kalau yang diminta adalah posisi asal, urutkan pasangan (nilai, indeks).' },
  ],
  sources: [
    { label: 'USACO Guide: Two Pointers', url: 'https://usaco.guide/silver/two-pointers' },
    { label: "Competitive Programmer's Handbook, bab 8.1", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: '2 sampai 10 bilangan, masing-masing 1 sampai 99. Urutannya bebas.' },
    { name: 'x', label: 'Batas jumlah', hint: '1 sampai 198.' },
  ],
  sample: { a: '7 2 11 5 1 9 4', x: '10' },
  sampleSmall: { a: '7 2 9 5 1', x: '9' },
  random: () => ({ a: Array.from({ length: rand(5, 8) }, () => rand(1, 15)).join(' '), x: String(rand(8, 20)) }),
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 1, max: 99 }, 2, 10)
    return toPlay(countPairs(a, parseInt1(raw.x, { name: 'Batas', min: 1, max: 198 })), String)
  },
  quiz: 'Ada berapa pasangan elemen yang jumlahnya paling banyak sebesar batas itu?',
}
export default topic
