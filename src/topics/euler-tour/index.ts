import { parseParents, randomParents } from '../../engine/graph.ts'
import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { eulerTour } from './steps.ts'

const topic: Topic = {
  hook: 'Mengubah pertanyaan subtree menjadi pertanyaan rentang.',
  idea: [
    'Kita sudah punya alat yang kuat untuk array: prefix sum, Fenwick tree, segment tree. Tree tidak punya kiri dan kanan, jadi alat itu tidak langsung bisa dipakai.',
    'Catat tiap simpul saat DFS pertama kali memasukinya. Sejak masuk ke u sampai keluar lagi, yang tercatat hanya keturunan u. Seperti daftar isi buku: semua subbab ditulis tepat setelah babnya, sebelum bab berikutnya.',
    'Jadi subtree u selalu menempati satu blok berurutan, dari in[u] sampai sebelum out[u]. Pertanyaan tentang subtree menjadi pertanyaan tentang rentang.',
  ],
  cost: { time: 'O(n), lalu O(1) per jumlah', space: 'O(n)', why: 'DFS mencatat tiap simpul sekali. Jika nilainya berubah, ganti prefix sum dengan Fenwick tree: O(log n).' },
  when: [
    'Jumlah, terbesar, atau banyak nilai berbeda di sebuah subtree.',
    'Mengubah nilai satu simpul atau satu subtree, lalu bertanya lagi.',
    'Memeriksa apakah u leluhur v: in[u] ≤ in[v] dan out[v] ≤ out[u].',
  ],
  pitfalls: [
    { title: 'Tertukar antara nomor dan tempat', body: 'Struktur datanya memakai tempat in[v], bukan nomor v. Nilai simpul v disimpan di posisi in[v].' },
    { title: 'Batas kanan', body: 'Di sini out[v] satu setelah elemen terakhir. Jika versi Anda memakai batas yang termasuk, sesuaikan semua rumusnya.' },
    { title: 'Pertanyaan jalur', body: 'Jalur antara dua simpul bukan satu blok. Jumlah dari akar ke v bisa lewat pembaruan subtree, tetapi jalur bebas butuh LCA atau heavy-light decomposition.' },
  ],
  sources: [
    { label: 'USACO Guide: Euler Tour Technique', url: 'https://usaco.guide/gold/tree-euler' },
    { label: 'CSES: Subtree Queries', url: 'https://cses.fi/problemset/task/1137' },
  ],
  code,
  fields: [
    { name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '1 sampai 9 bilangan. Simpul 1 adalah akar, dan induk harus bernomor lebih kecil.' },
    { name: 'w', label: 'Nilai simpul 1, 2, 3, …', hint: 'Satu lebih banyak dari daftar induk, masing-masing 1 sampai 99.' },
    { name: 'q', label: 'Subtree yang dijumlahkan', hint: 'Nomor simpulnya.' },
  ],
  sample: { parents: '1 1 2 2 3 5', w: '4 2 7 1 3 5 6', q: '2' },
  sampleSmall: { parents: '1 1 2 2 3', w: '4 2 7 1 3 5', q: '2' },
  random: () => {
    const n = rand(6, 9)
    const parents = randomParents(n, 4)
    return { parents: parents.join(' '), w: Array.from({ length: n }, () => rand(1, 9)).join(' '), q: String(parents[rand(1, n - 2)]) }
  },
  play: (raw) => {
    const parents = parseParents(raw.parents, 1, 9)
    const n = parents.length + 1
    const w = parseInts(raw.w, { name: 'Nilai simpul', min: 1, max: 99 }, n, n)
    return toPlay(eulerTour(parents, w, parseInt1(raw.q, { name: 'Subtree', min: 1, max: n })), String)
  },
  quiz: 'Berapa jumlah nilai di subtree yang diminta?',
}
export default topic
