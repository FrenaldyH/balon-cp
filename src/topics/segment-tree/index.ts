import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { segmentTree } from './steps.ts'

const topic: Topic = {
  hook: 'Jawab jumlah, minimum, atau maksimum rentang mana pun, walau isinya terus berubah.',
  idea: [
    'Array biasa cepat diubah tetapi lambat dijumlah. Prefix sum cepat dijumlah tetapi lambat diubah. Segment tree mengambil jalan tengah: simpan jumlah untuk potongan berukuran 1, 2, 4, 8, dan seterusnya.',
    'Rentang apa pun bisa disusun dari sedikit potongan itu, paling banyak dua per baris. Mengubah satu elemen hanya memengaruhi potongan yang memuatnya: satu per baris.',
  ],
  cost: { time: 'O(log n) per operasi', space: 'O(n)', why: 'Ada sekitar log₂ n baris, dan tiap baris disentuh O(1) kali. Versi ini memakai tepat 2n tempat.' },
  when: [
    'Query rentang dan perubahan nilai datang bercampur, dengan n dan q sekitar 2·10⁵.',
    'Operasinya bisa digabung dari dua potongan: jumlah, min, max, gcd, atau subarray terbesar.',
    'Sebagai alat bantu DP: "ambil nilai terbaik dari rentang indeks ini".',
  ],
  pitfalls: [
    { title: 'Batas kanan', body: 'Query di sini setengah terbuka: [l, r) tidak memuat r. Untuk rentang 2 sampai 5, panggil query(2, 6).' },
    { title: 'Nilai netral', body: 'Untuk minimum, mulai dari tak hingga, bukan 0. Nilai netral adalah yang tidak mengubah hasil saat digabung.' },
    { title: 'Operasi yang peduli urutan', body: 'Untuk operasi yang urutannya penting, potongan dari kiri dan kanan harus dikumpulkan terpisah lalu digabung di akhir. Jumlah tidak punya masalah ini.' },
  ],
  sources: [
    { label: 'cp-algorithms: Segment Tree', url: 'https://cp-algorithms.com/data_structures/segment_tree.html' },
    { label: 'USACO Guide: Point Update Range Sum', url: 'https://usaco.guide/gold/PURS' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: 'Tepat 4 atau 8 bilangan, 0 sampai 99, supaya pohonnya penuh. Kodenya sendiri menerima panjang berapa pun.' },
    { name: 'range', label: 'Rentang query', hint: 'Dua indeks mulai 0, kiri lalu kanan, keduanya ikut dijumlah.' },
    { name: 'set', label: 'Perubahan', hint: 'Indeks lalu nilai baru (0 sampai 99).' },
  ],
  sample: { a: '5 3 7 1 4 8 2 6', range: '1 6', set: '3 9' },
  sampleSmall: { a: '5 3 7 1', range: '1 3', set: '2 9' },
  random: () => {
    const l = rand(0, 5)
    return { a: Array.from({ length: 8 }, () => rand(1, 12)).join(' '), range: `${l} ${rand(l + 1, 7)}`, set: `${rand(0, 7)} ${rand(1, 20)}` }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 4, 8)
    if (a.length !== 4 && a.length !== 8) throw new Error(`Array: ada ${a.length} angka, seharusnya tepat 4 atau 8.`)
    const [l, r] = parseInts(raw.range, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (l > r) throw new Error(`Rentang: kiri (${l}) harus ≤ kanan (${r}).`)
    const [p, v] = parseInts(raw.set, { name: 'Perubahan', min: 0, max: 99 }, 2, 2)
    if (p >= a.length) throw new Error(`Perubahan: indeks ${p} di luar array, paling besar ${a.length - 1}.`)
    return toPlay(segmentTree(a, [l, r + 1], [p, v]), (sums) => String(sums[1]))
  },
  quiz: 'Berapa jumlah rentang itu setelah perubahan diterapkan?',
}
export default topic
