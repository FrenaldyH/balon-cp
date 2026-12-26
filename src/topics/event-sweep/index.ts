import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { mostGuests, type Guest } from './steps.ts'

const topic: Topic = {
  hook: 'Lihat hanya saat sesuatu berubah.',
  idea: [
    'Penjaga pintu restoran tidak perlu menghitung isi ruangan tiap detik. Cukup tambah satu saat orang masuk, dan kurangi satu saat orang keluar.',
    'Tiap rentang [datang, pergi) dipecah menjadi dua kejadian. Setelah semua kejadian diurutkan menurut waktu, garis sapu berjalan dari kiri ke kanan dan memperbarui satu angka saja.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Ada 2n kejadian yang diurutkan, lalu tiap kejadian O(1). Membandingkan semua pasangan rentang butuh O(n²).' },
  when: [
    'Banyak rentang waktu atau rentang posisi, dan ditanya kapan tumpukannya paling banyak.',
    'Panjang total yang tertutup oleh sedikitnya satu rentang.',
    'Waktunya sampai 10⁹, sehingga tidak bisa dijalani detik demi detik.',
  ],
  pitfalls: [
    { title: 'Waktu yang sama', body: 'Tentukan dulu apakah ujungnya ikut dihitung. Kalau tamu yang pergi di waktu t tidak bertemu yang datang di waktu t, proses −1 lebih dulu. Kalau bertemu, proses +1 lebih dulu.' },
    { title: 'Menjalani setiap detik', body: 'Kalau waktu paling besar kecil, difference array sudah cukup. Kalau sampai 10⁹, hanya kejadiannya yang boleh dikunjungi.' },
    { title: 'Perlu tahu siapa', body: 'Penghitung hanya memberi banyaknya. Kalau harus tahu rentang mana yang sedang aktif, simpan juga nomornya di dalam set.' },
  ],
  sources: [
    { label: "Competitive Programmer's Handbook, bab 30", url: 'https://cses.fi/book/book.pdf' },
    { label: 'USACO Guide: Sweep Line', url: 'https://usaco.guide/plat/sweep-line' },
  ],
  code,
  fields: [{ name: 'guests', label: 'Tamu', hint: '1 sampai 6 baris: waktu datang, waktu pergi. Dari 0 sampai 20, dan datang sebelum pergi.', multiline: true }],
  sample: { guests: '1 7\n3 9\n7 14\n5 12\n10 16' },
  sampleSmall: { guests: '1 7\n3 12\n7 15' },
  random: () => ({
    guests: Array.from({ length: rand(3, 6) }, () => {
      const from = rand(0, 14)
      return `${from} ${rand(from + 2, 20)}`
    }).join('\n'),
  }),
  play: ({ guests }) => {
    const rows = parseRows(guests, { name: 'Tamu', min: 0, max: 20 }, 2, 1, 6) as Guest[]
    rows.forEach(([from, to], i) => {
      if (from >= to) throw new Error(`Tamu, baris ${i + 1}: waktu datang (${from}) harus sebelum waktu pergi (${to}).`)
    })
    return toPlay(mostGuests(rows), String)
  },
  quiz: 'Paling banyak ada berapa tamu sekaligus? Tamu yang pergi tidak bertemu tamu yang datang di waktu yang sama.',
}
export default topic
