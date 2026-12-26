import { parseInt1, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { unionFind } from './steps.ts'

const topic: Topic = {
  hook: 'Gabungkan kelompok dan tanya "apakah mereka sekelompok?", nyaris tanpa biaya.',
  idea: [
    'Tiap kelompok punya satu wakil. Setiap anggota cukup tahu satu orang di atasnya; ikuti terus ke atas dan Anda sampai di wakilnya. Dua anggota sekelompok jika wakilnya sama.',
    'Dua kebiasaan menjaga pohonnya tetap pendek: tempelkan kelompok kecil ke kelompok besar, dan setiap kali mencari wakil, arahkan semua yang dilewati langsung ke sana.',
  ],
  cost: { time: 'Hampir O(1) per operasi', space: 'O(n)', why: 'Dengan kedua kebiasaan itu, rata-ratanya O(α(n)). α adalah invers fungsi Ackermann, yang nilainya tidak lebih dari 4 untuk n yang masuk akal.' },
  when: [
    'Hubungan hanya bertambah, tidak pernah dihapus, dan ditanya siapa terhubung dengan siapa.',
    'Kruskal: apakah sisi ini akan membentuk siklus?',
    'Sisi dihapus satu per satu: baca urutannya dari belakang, dan penghapusan berubah menjadi penggabungan.',
  ],
  pitfalls: [
    { title: 'Menggabungkan bukan akarnya', body: 'parent[b] = a memindahkan b saja dan memutus kelompoknya. Selalu cari akar keduanya dulu.' },
    { title: 'Membaca parent[v] sebagai wakil', body: 'Setelah beberapa penggabungan, parent[v] bisa basi. Panggil find(v) setiap kali butuh wakilnya.' },
    { title: 'Kompresi dan undo', body: 'Jika penggabungan harus bisa dibatalkan, jangan gunakan kompresi jalur. Cukup gabung menurut ukuran, dengan biaya O(log n).' },
  ],
  sources: [
    { label: 'cp-algorithms: Disjoint Set Union', url: 'https://cp-algorithms.com/data_structures/disjoint_set_union.html' },
    { label: 'USACO Guide: Disjoint Set Union', url: 'https://usaco.guide/gold/dsu' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak elemen', hint: '2 sampai 10.' },
    { name: 'pairs', label: 'Pasangan yang digabung', hint: 'Satu pasangan per baris, paling banyak 12. Contoh: 1 2', multiline: true },
  ],
  sample: { n: '8', pairs: '1 2\n3 4\n1 3\n5 6\n4 5\n2 6\n7 8' },
  sampleSmall: { n: '6', pairs: '1 2\n3 4\n1 3\n4 5\n2 5' },
  random: () => {
    const n = rand(6, 9)
    const pair = () => {
      const a = rand(1, n)
      return `${a} ${((a + rand(1, n - 1) - 1) % n) + 1}`
    }
    return { n: String(n), pairs: Array.from({ length: rand(4, 7) }, pair).join('\n') }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak elemen', min: 2, max: 10 })
    const pairs = parseRows(raw.pairs, { name: 'Pasangan', min: 1, max: n }, 2, 1, 12) as [number, number][]
    return toPlay(unionFind(n, pairs), String)
  },
  quiz: 'Berapa himpunan yang tersisa setelah semua pasangan digabung?',
}
export default topic
