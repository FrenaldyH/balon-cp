import { parseInt1, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { offline } from './steps.ts'

const topic: Topic = {
  hook: 'DSU tidak bisa mencabut sisi. Jadi atur supaya yang dibutuhkan hanya membatalkan.',
  idea: [
    'DSU pandai menyatukan, tetapi tidak bisa memisahkan. Mencabut sisi dari tengah sejarah mengacaukan semua penyatuan sesudahnya. Yang mudah hanyalah membatalkan penyatuan terakhir, seperti Ctrl+Z.',
    'Jika semua perubahan boleh dibaca dulu, tiap sisi punya masa hidup: dari waktu dipasang sampai dicabut. Buat segment tree di atas waktu, dan titipkan tiap sisi ke O(log q) simpul yang menutupi masa hidupnya.',
    'Lalu jalan menyusuri tree itu. Masuk ke simpul: pasang sisi titipannya. Sampai di daun: semua sisi yang hidup saat itu, dan hanya itu, sedang terpasang, jadi jawab. Keluar dari simpul: batalkan yang tadi dipasang.',
  ],
  cost: { time: 'O(q log q log n)', space: 'O(q log q)', why: 'Tiap sisi dititipkan ke O(log q) simpul, dan tiap penyatuan mencari akar dalam O(log n) karena tidak memakai path compression.' },
  when: [
    'Sisi dipasang dan dicabut, ditanya terhubung atau banyak komponen, dan semua operasi boleh dibaca dulu.',
    'Struktur data yang mudah menambah tetapi sulit menghapus: DSU, DSU bipartite, XOR basis, atau knapsack.',
    '"Untuk tiap i, jawab tanpa elemen ke-i": elemen i hidup di semua waktu kecuali waktu i.',
  ],
  pitfalls: [
    { title: 'Path compression', body: 'Satu find bisa mengubah banyak induk sekaligus, dan semuanya harus dicatat untuk dibatalkan. Gunakan union by size saja.' },
    { title: 'Membatalkan yang tidak terjadi', body: 'Sisi yang kedua ujungnya sudah terhubung tidak mencatat apa pun. Batalkan sampai panjang catatan semula, bukan sebanyak sisi titipan.' },
    { title: 'Sisi yang tidak pernah dicabut', body: 'Masa hidupnya sampai waktu terakhir. Jika lupa dititipkan di akhir, sisi itu hilang sama sekali.' },
    { title: 'Arah sisi', body: 'Pasang "1 2" lalu cabut "2 1" adalah sisi yang sama. Urutkan kedua ujungnya sebelum disimpan di map.' },
  ],
  sources: [
    { label: 'cp-algorithms: Deleting from a data structure in O(T(n) log n)', url: 'https://cp-algorithms.com/data_structures/deleting_in_log_n.html' },
    { label: 'USACO Guide: Offline Deletion', url: 'https://usaco.guide/adv/offline-del' },
    { label: 'CSES: Dynamic Connectivity', url: 'https://cses.fi/problemset/task/2133' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak simpul', hint: 'n, dari 2 sampai 6.' },
    { name: 'e', label: 'Perubahan', hint: 'Satu sisi per baris, 1 sampai 7 baris. Jika belum ada, sisi itu dipasang. Jika sudah ada, dicabut.', multiline: true },
  ],
  sample: { n: '5', e: '1 2\n2 3\n4 5\n1 2\n1 3\n2 3' },
  sampleSmall: { n: '4', e: '1 2\n2 3\n1 2\n1 3' },
  random: () => {
    const n = rand(4, 5)
    const pool = Array.from({ length: 4 }, () => {
      const a = rand(1, n - 1)
      return `${a} ${rand(a + 1, n)}`
    })
    return { n: String(n), e: Array.from({ length: rand(5, 7) }, () => pool[rand(0, 3)]).join('\n') }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak simpul', min: 2, max: 6 })
    const rows = parseRows(raw.e, { name: 'Perubahan', min: 1, max: n }, 2, 1, 7)
    rows.forEach(([a, b], i) => {
      if (a === b) throw new Error(`Perubahan, baris ${i + 1}: simpul ${a} terhubung ke dirinya sendiri.`)
    })
    return toPlay(offline(n, rows.map(([a, b]) => [Math.min(a, b), Math.max(a, b)])), (list) => list.join(' '))
  },
  quiz: 'Ada berapa komponen setelah tiap perubahan? Tulis berurutan.',
}
export default topic
