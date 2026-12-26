import { parseParents, randomParents } from '../../engine/graph.ts'
import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { bestParty } from './steps.ts'

const topic: Topic = {
  hook: 'Tiap subtree melaporkan jawabannya ke atas.',
  idea: [
    'Pilih simpul dengan total nilai terbesar, tetapi dua simpul yang terhubung langsung tidak boleh terpilih bersama. Seperti mengundang karyawan ke pesta tanpa mengundang siapa pun bersama atasan langsungnya.',
    'Subtree dari dua anak yang berbeda tidak saling terhubung, jadi bisa diselesaikan sendiri-sendiri. Satu-satunya hal yang perlu diketahui induknya: apakah anak itu diambil atau tidak.',
    'Karena itu tiap simpul menyimpan dua angka, bukan satu. DFS menghitungnya dari daun ke akar.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Tiap simpul dikunjungi sekali, dan tiap sisi dipakai sekali untuk melapor ke induk.' },
  when: [
    'Memilih simpul atau sisi di tree dengan aturan antara tetangga.',
    'Jawaban sebuah simpul bisa dihitung dari jawaban anak-anaknya saja.',
    'Graf dengan n simpul dan n − 1 sisi yang terhubung: itu pasti tree, walaupun soalnya tidak menyebutnya.',
  ],
  pitfalls: [
    { title: 'Kembali ke induk', body: 'Daftar tetangga memuat induknya juga. Lewati, jika tidak rekursinya tidak pernah berhenti.' },
    { title: 'Rekursi terlalu dalam', body: 'Tree berbentuk rantai dengan 10⁵ simpul atau lebih bisa menghabiskan stack di sebagian judge. Simpan urutan BFS, lalu proses dari belakang.' },
    { title: 'Simpul dilewati bukan berarti anaknya diambil', body: 'Jika u dilewati, tiap anak tetap bebas: ambil yang terbesar dari dua angkanya.' },
  ],
  sources: [
    { label: 'USACO Guide: DP on Trees', url: 'https://usaco.guide/gold/dp-trees' },
    { label: 'AtCoder Educational DP, soal P', url: 'https://atcoder.jp/contests/dp/tasks/dp_p' },
  ],
  code,
  fields: [
    { name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '1 sampai 11 bilangan. Simpul 1 adalah akar, dan induk harus bernomor lebih kecil.' },
    { name: 'w', label: 'Nilai simpul 1, 2, 3, …', hint: 'Satu lebih banyak dari daftar induk, masing-masing 1 sampai 99.' },
  ],
  sample: { parents: '1 1 2 2 3 3 5 5', w: '5 8 3 4 9 6 7 5 6' },
  sampleSmall: { parents: '1 1 2 2 3', w: '5 8 3 4 9 6' },
  random: () => {
    const n = rand(7, 9)
    return {
      parents: randomParents(n, 4).join(' '),
      w: Array.from({ length: n }, () => rand(1, 9)).join(' '),
    }
  },
  play: (raw) => {
    const parents = parseParents(raw.parents, 1, 11)
    const n = parents.length + 1
    return toPlay(bestParty(parents, parseInts(raw.w, { name: 'Nilai simpul', min: 1, max: 99 }, n, n)), String)
  },
  quiz: 'Berapa total nilai terbesar tanpa memilih dua simpul yang terhubung langsung?',
}
export default topic
