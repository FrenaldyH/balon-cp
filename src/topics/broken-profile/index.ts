import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countTilings } from './steps.ts'

const topic: Topic = {
  hook: 'Mengisi papan sel demi sel, dan hanya mengingat garis depannya.',
  idea: [
    'Berapa cara menutup papan dengan domino? Kalau diisi berurutan dari kiri atas, bagian yang sudah penuh tidak penting lagi. Yang penting hanya garis depannya: sel mana yang sudah terlanjur tertutup domino sebelumnya.',
    'Domino hanya menjangkau satu sel ke kanan atau ke bawah, jadi garis depan itu tepat m sel. Tiap sel tertutup atau belum, jadi cukup satu bitmask berisi m bit.',
    'Garisnya patah di tengah baris, seperti salju di jalan yang baru dibersihkan separuh. Dari situ namanya: broken profile. Karena maju satu sel saja, tiap keadaan hanya punya dua pilihan.',
  ],
  cost: { time: 'O(n · m · 2^m)', space: 'O(2^m)', why: 'Ada n × m sel, dan di tiap sel ada 2^m keadaan dengan paling banyak dua pilihan. Kalau satu baris diproses sekaligus, tiap keadaan harus mencoba banyak susunan.' },
  when: [
    'Papan dengan satu sisi pendek, sampai sekitar 10 sampai 15, dan sisi lain boleh panjang.',
    'Aturan hanya melibatkan sel yang bertetangga: menutup dengan ubin, menaruh benda yang tidak boleh bersebelahan.',
    'Menghitung cara, mencari yang terbanyak, atau memeriksa mungkin tidaknya: hanya cara menggabungkannya yang berbeda.',
  ],
  pitfalls: [
    { title: 'Sisi panjang menjadi bitmask', body: 'Tukar baris dan kolom supaya m adalah sisi yang pendek. Untuk papan 1000 × 10, 2¹⁰ wajar dan 2¹⁰⁰⁰ mustahil.' },
    { title: 'Menimpa keadaan yang belum dibaca', body: 'Hasil untuk sel berikutnya ditulis ke tabel baru. Menulis langsung ke dp mencampur keadaan sebelum dan sesudah.' },
    { title: 'Lupa syarat akhir', body: 'Jawabannya hanya keadaan 0. Keadaan lain berarti ada domino yang keluar dari sisi bawah papan.' },
  ],
  sources: [
    { label: 'cp-algorithms: Broken profile', url: 'https://cp-algorithms.com/dynamic_programming/profile-dynamics.html' },
    { label: 'USACO Guide: DP on Broken Profile', url: 'https://usaco.guide/adv/dp-broken-profile' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak baris', hint: '1 sampai 6.' },
    { name: 'm', label: 'Banyak kolom', hint: '1 sampai 3. Sisi pendek, karena menjadi bitmask.' },
  ],
  sample: { n: '4', m: '3' },
  sampleSmall: { n: '3', m: '2' },
  random: () => {
    const m = rand(2, 3)
    return { n: String(m === 3 ? rand(1, 3) * 2 : rand(2, 6)), m: String(m) }
  },
  play: (raw) => toPlay(countTilings(parseInt1(raw.n, { name: 'Banyak baris', min: 1, max: 6 }), parseInt1(raw.m, { name: 'Banyak kolom', min: 1, max: 3 })), String),
  quiz: 'Ada berapa cara menutup papan ini dengan domino 1 × 2, tanpa sisa dan tanpa tumpang tindih?',
}
export default topic
