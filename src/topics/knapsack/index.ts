import { parseInt1, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { knapsack, type Item } from './steps.ts'

const topic: Topic = {
  hook: 'Pilih barang paling bernilai yang masih muat di tas.',
  idea: [
    'Mencoba semua pilihan berarti 2ⁿ kemungkinan. Namun, saat memutuskan barang ke-i, yang penting hanya sisa kapasitasnya, bukan barang mana saja yang sudah diambil. Jadi cukup simpan satu angka per kapasitas.',
    'Tiap sel hanya punya dua pilihan: lewati barang (angka tepat di atasnya), atau ambil (angka di baris atas, sejauh berat barang ke kiri, ditambah nilainya).',
    'Tabel pada visualisasi digambar lengkap supaya asal angkanya terlihat. Kodenya cukup satu baris yang diisi dari kanan ke kiri, karena baris atas hanya dipakai untuk mengisi baris ini.',
  ],
  cost: { time: 'O(n W)', space: 'O(W)', why: 'Ada n barang dan W + 1 kapasitas, tiap sel O(1). Ini cepat hanya jika W kecil: W = 10⁹ tidak akan muat.' },
  when: [
    'Memilih sebagian barang dengan batas total yang kecil (total batas × banyak barang sekitar 10⁸ atau kurang).',
    '"Bisakah jumlahnya tepat X?" atau "berapa cara membentuk X?": tabelnya sama, isinya boolean atau banyak cara.',
    'Membagi benda menjadi dua kelompok yang selisihnya sekecil mungkin.',
  ],
  pitfalls: [
    { title: 'Arah kapasitas', body: 'Dari besar ke kecil: tiap barang paling banyak sekali. Dari kecil ke besar: barang yang sama bisa diambil berulang, dan itu soal lain (unbounded knapsack).' },
    { title: 'W besar', body: 'Jika W sampai 10⁹ tetapi total nilai kecil, tukar perannya: dp[nilai] = berat terkecil untuk mendapat nilai itu.' },
    { title: 'Urutan loop saat menghitung cara', body: 'Barang di luar, kapasitas di dalam: 1 + 2 dan 2 + 1 dihitung satu cara. Jika dibalik, keduanya dihitung berbeda.' },
  ],
  sources: [
    { label: 'cp-algorithms: Knapsack', url: 'https://cp-algorithms.com/dynamic_programming/knapsack.html' },
    { label: 'USACO Guide: Knapsack DP', url: 'https://usaco.guide/gold/knapsack' },
  ],
  code,
  fields: [
    { name: 'W', label: 'Kapasitas tas', hint: '1 sampai 12.' },
    { name: 'items', label: 'Barang', hint: 'Satu barang per baris, paling banyak 6: berat nilai. Masing-masing 1 sampai 99.', multiline: true },
  ],
  sample: { W: '7', items: '3 4\n2 3\n4 6\n5 7' },
  sampleSmall: { W: '5', items: '3 4\n2 3\n4 6' },
  random: () => ({ W: String(rand(6, 9)), items: Array.from({ length: rand(3, 4) }, () => `${rand(1, 5)} ${rand(1, 9)}`).join('\n') }),
  play: (raw) => {
    const W = parseInt1(raw.W, { name: 'Kapasitas', min: 1, max: 12 })
    return toPlay(knapsack(parseRows(raw.items, { name: 'Barang', min: 1, max: 99 }, 2, 1, 6) as Item[], W), String)
  },
  quiz: 'Berapa nilai terbaik yang bisa dibawa?',
}
export default topic
