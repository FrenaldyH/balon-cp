import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countSums } from './steps.ts'

const topic: Topic = {
  hook: 'Kerjakan 64 jawaban ya atau tidak dalam satu operasi.',
  idea: [
    'Banyak DP hanya menyimpan ya atau tidak. Memakai satu bool per jawaban berarti prosesor mengurus satu jawaban per langkah, padahal satu operasi bisa mengolah 64 bit sekaligus.',
    'Contohnya subset sum. "Jumlah s bisa dibentuk dengan barang x kalau s − x bisa dibentuk" berlaku untuk semua s sekaligus. Jadi seluruh baris cukup digeser x tempat, lalu digabung dengan baris lama memakai OR.',
    'Kompleksitasnya tidak berubah secara teori, hanya dibagi 64. Dalam praktik itu bisa mengubah 5·10⁹ langkah menjadi kurang dari 10⁸.',
  ],
  cost: { time: 'O(n · S / 64)', space: 'O(S / 8) byte', why: 'S adalah jumlah terbesar yang mungkin. Tiap barang butuh satu geseran dan satu OR, masing-masing S / 64 operasi.' },
  when: [
    'DP ya atau tidak dengan n · S sekitar 10⁹ sampai 10¹⁰.',
    'Irisan banyak himpunan: (a & b).count() untuk tetangga bersama atau segitiga di graf.',
    'Keterjangkauan di DAG: himpunan simpul yang terjangkau dari u adalah gabungan milik tetangganya.',
  ],
  pitfalls: [
    { title: 'Ukurannya harus tetap', body: 'Ukuran bitset ditentukan saat kompilasi, jadi pakai batas terbesar dari soal. Kalau terlalu besar untuk kasus kecil yang banyak, waktunya habis untuk bit kosong.' },
    { title: 'Bitset besar di dalam fungsi', body: 'bitset lokal berukuran puluhan juta bit bisa menghabiskan stack. Jadikan global atau static.' },
    { title: 'Jumlah atau banyak cara', body: 'Satu bit hanya menyimpan bisa atau tidak. Kalau ditanya banyak cara atau nilai terbaik, kembali ke knapsack biasa.' },
  ],
  sources: [
    { label: 'USACO Guide: Bitsets', url: 'https://usaco.guide/plat/bitsets' },
    { label: 'CSES: School Excursion', url: 'https://cses.fi/problemset/task/1706' },
  ],
  code,
  fields: [{ name: 'w', label: 'Berat barang', hint: '1 sampai 6 bilangan bulat positif, jumlah semuanya paling banyak 13.' }],
  sample: { w: '2 3 1 5' },
  sampleSmall: { w: '2 3 2' },
  random: () => {
    const w: number[] = []
    while (w.length < 4) w.push(rand(1, 4))
    return { w: (w.reduce((s, v) => s + v, 0) > 13 ? w.slice(1) : w).join(' ') }
  },
  play: ({ w }) => {
    const items = parseInts(w, { name: 'Berat', min: 1, max: 13 }, 1, 6)
    const total = items.reduce((s, v) => s + v, 0)
    if (total > 13) throw new Error(`Berat: jumlahnya ${total}, paling banyak 13 supaya barisnya muat di layar.`)
    return toPlay(countSums(items), String)
  },
  quiz: 'Berapa banyak jumlah berbeda yang bisa dibentuk, termasuk 0?',
}
export default topic
