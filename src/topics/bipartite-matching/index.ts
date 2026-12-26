import { edgeText, type Edge } from '../../engine/graph.ts'
import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { matching } from './steps.ts'

const topic: Topic = {
  hook: 'Memasangkan sebanyak mungkin, dan boleh meminta orang lain bergeser.',
  idea: [
    'Tiap orang punya daftar tugas yang bisa ia kerjakan, dan tiap tugas hanya untuk satu orang. Kalau tugas dibagikan asal cepat, orang terakhir bisa tidak kebagian padahal sebenarnya cukup.',
    'Kuhn mengizinkan bergeser. Orang baru mau tugas yang sudah dipegang? Tanya pemegangnya: "bisa pindah ke tugas lain?" Kalau tugas itu juga dipegang orang, pertanyaannya diteruskan. Kalau rantainya berakhir di tugas kosong, semua bergeser dan pasangan bertambah satu.',
    'Rantai itu disebut augmenting path. Kalau tidak ada satu pun yang tersisa, banyaknya pasangan sudah maksimum.',
  ],
  cost: { time: 'O(V · E)', space: 'O(V + E)', why: 'Tiap orang memulai satu pencarian yang melihat tiap sisi paling banyak sekali. Hopcroft-Karp atau Dinic mencari banyak rantai sekaligus: O(E √V).' },
  when: [
    'Dua kelompok berbeda jenis, dan tiap anggota dipakai paling banyak sekali: orang dan tugas, baris dan kolom, sel hitam dan sel putih.',
    'Menutup semua sisi dengan simpul sesedikit mungkin di graf bipartit: jawabannya sama dengan matching terbesar (teorema Kőnig).',
    'Memilih simpul sebanyak mungkin tanpa ada yang bertetangga di graf bipartit: banyak simpul − matching terbesar.',
  ],
  pitfalls: [
    { title: 'Penanda tidak dikosongkan', body: 'Tugas yang sudah ditanya hanya ditandai selama satu giliran. Di sini cukup menyimpan nomor gilirannya, jadi tidak perlu mengosongkan array.' },
    { title: 'Greedy saja', body: 'Mengambil tugas kosong pertama bisa berhenti di separuh dari maksimum. Greedy bagus sebagai langkah awal supaya cepat, tapi tetap lanjutkan dengan Kuhn.' },
    { title: 'Grafnya tidak bipartit', body: 'Kalau siapa saja boleh berpasangan dengan siapa saja, algoritma ini salah. Itu matching umum, dan butuh algoritma Blossom.' },
  ],
  sources: [
    { label: "cp-algorithms: Kuhn's algorithm", url: 'https://cp-algorithms.com/graph/kuhn_maximum_bipartite_matching.html' },
    { label: 'USACO Guide: Maximum Flow', url: 'https://usaco.guide/adv/max-flow' },
  ],
  code,
  fields: [
    { name: 'size', label: 'Banyak orang dan tugas', hint: 'Dua angka, masing-masing 1 sampai 5.' },
    { name: 'pairs', label: 'Siapa bisa apa', hint: 'Satu per baris, paling banyak 14: nomor orang, nomor tugas.', multiline: true },
  ],
  sample: { size: '4 4', pairs: '1 1\n1 2\n2 1\n2 3\n3 1\n3 2\n4 3' },
  sampleSmall: { size: '3 3', pairs: '1 1\n1 2\n2 1\n2 3\n3 1' },
  random: () => {
    const [left, right] = [rand(4, 5), rand(3, 5)]
    const pairs = Array.from({ length: left }, (_, u) => Array.from({ length: right }, (_, v) => [u + 1, v + 1])).flatMap((row) => row.sort(() => Math.random() - 0.5).slice(0, rand(1, 3)))
    return { size: `${left} ${right}`, pairs: edgeText(pairs) }
  },
  play: (raw) => {
    const [left, right] = parseInts(raw.size, { name: 'Banyak orang dan tugas', min: 1, max: 5 }, 2, 2)
    const pairs = parseRows(raw.pairs, { name: 'Siapa bisa apa', min: 1, max: 5 }, 2, 1, 15) as Edge[]
    pairs.forEach(([u, v], i) => {
      const where = `Siapa bisa apa, baris ${i + 1}`
      if (u > left) throw new Error(`${where}: orang ${u} tidak ada, paling besar ${left}.`)
      if (v > right) throw new Error(`${where}: tugas ${v} tidak ada, paling besar ${right}.`)
      if (pairs.findIndex(([a, b]) => a === u && b === v) < i) throw new Error(`${where}: ${u} ${v} sudah ditulis sebelumnya.`)
    })
    return toPlay(matching(left, right, pairs), String)
  },
  quiz: 'Paling banyak berapa pasangan orang dan tugas yang bisa dibuat? Tiap orang dan tiap tugas hanya sekali.',
}
export default topic
