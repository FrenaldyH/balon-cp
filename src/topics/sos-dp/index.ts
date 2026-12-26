import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { subsetSums } from './steps.ts'

const topic: Topic = {
  hook: 'Jumlahkan semua himpunan bagian, untuk semua himpunan sekaligus.',
  idea: [
    'Untuk satu himpunan, kita bisa mencoba semua bagiannya. Untuk semua himpunan, caranya butuh 3^k langkah: tiap elemen bisa di luar, hanya di himpunan, atau di keduanya. Untuk k = 20 itu 3,5 miliar.',
    'Prefix sum 2D dihitung dengan menjumlah ke kanan dulu, lalu ke bawah. Himpunan k elemen adalah hal yang sama dengan k arah, dan tiap arah hanya punya dua tempat: 0 atau 1.',
    'Jadi proses bit satu per satu. Setelah bit b diproses, tiap baris sudah menjumlahkan semua himpunan yang boleh berbeda hanya di bit 0 sampai b.',
  ],
  cost: { time: 'O(k · 2^k)', space: 'O(2^k)', why: 'Tiap bit melewati semua 2^k himpunan sekali. Untuk k = 20 itu 20 juta langkah, bukan 3,5 miliar.' },
  when: [
    'Banyak pasangan dengan a AND b = 0, atau a yang seluruhnya termuat di b, dengan nilai sampai sekitar 2²⁰.',
    'Untuk tiap mask: jumlah, maksimum, atau dua nilai terbesar dari semua himpunan bagiannya.',
    'Arah sebaliknya, yaitu semua himpunan yang memuat mask: balik syaratnya menjadi "bit b tidak ada".',
  ],
  pitfalls: [
    { title: 'Urutan perulangan', body: 'Bit di luar, mask di dalam. Kalau dibalik, sebagian himpunan bagian dihitung lebih dari sekali.' },
    { title: 'Membatalkan jumlah', body: 'Untuk kembali ke nilai awal, jalankan perulangan yang sama dengan pengurangan. Itu inklusi-eksklusi dalam bentuk lain.' },
    { title: 'Memori', body: 'Versi satu array seperti di kode cukup. Tabel dengan satu kolom per bit hanya untuk dilihat di sini.' },
  ],
  sources: [
    { label: 'USACO Guide: Sum over Subsets DP', url: 'https://usaco.guide/plat/dp-sos' },
    { label: 'cp-algorithms: Submask Enumeration', url: 'https://cp-algorithms.com/algebra/all-submasks.html' },
  ],
  code,
  fields: [
    { name: 'f', label: 'Nilai awal', hint: 'Tepat 4 atau 8 bilangan 0 sampai 99, untuk mask 0, 1, 2, dan seterusnya.' },
    { name: 'q', label: 'Mask yang ditanya', hint: 'Bilangan 0 sampai 7 (atau sampai 3 kalau nilainya hanya 4).' },
  ],
  sample: { f: '3 1 4 1 5 9 2 6', q: '6' },
  random: () => ({ f: Array.from({ length: 8 }, () => rand(0, 9)).join(' '), q: String([3, 5, 6, 7][rand(0, 3)]) }),
  play: (raw) => {
    const f = parseInts(raw.f, { name: 'Nilai awal', min: 0, max: 99 }, 4, 8)
    if (f.length !== 4 && f.length !== 8) throw new Error(`Nilai awal: ada ${f.length} angka, seharusnya tepat 4 atau 8.`)
    const q = parseInt1(raw.q, { name: 'Mask', min: 0, max: f.length - 1 })
    return toPlay(subsetSums(f), (all) => String(all[q]))
  },
  quiz: 'Berapa jumlah nilai dari semua himpunan bagian mask yang ditanya?',
}
export default topic
