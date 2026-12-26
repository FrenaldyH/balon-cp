import { parseParents, randomParents } from '../../engine/graph.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { allRoots } from './steps.ts'

const topic: Topic = {
  hook: 'Jawaban untuk setiap akar, tanpa mengulang DP n kali.',
  idea: [
    'DP di tree memberi jawaban untuk satu akar. Jika soalnya meminta jawaban untuk setiap simpul, mengulang DP dari tiap simpul butuh O(n²).',
    'Pindahkan akarnya ke anak sebelahnya, dan lihat apa yang berubah: hanya hubungan antara dua simpul itu. Seperti memutar gantungan mobil-mobilan: bagian lain tetap di tempatnya.',
    'Untuk jumlah jarak: saat akar pindah dari u ke anaknya v, semua simpul di subtree v mendekat satu langkah, sisanya menjauh satu langkah.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Satu DFS mengumpulkan dari bawah ke atas, satu lagi membagikan dari atas ke bawah.' },
  when: [
    '"Untuk setiap simpul, hitung …" di sebuah tree.',
    'Memilih akar terbaik.',
    'Jawaban sebuah simpul terdiri dari bagian di bawahnya dan bagian di atasnya.',
  ],
  pitfalls: [
    { title: 'Tidak semua operasi bisa dibatalkan', body: 'Jumlah bisa dikurangi, tetapi maksimum tidak. Untuk jarak terjauh, simpan dua anak terbaik, supaya masih ada pengganti saat akarnya pindah ke anak yang terbaik.' },
    { title: 'Pembagian modular', body: 'Untuk hasil kali, membagi dengan nilai anak gagal jika nilainya 0 modulo m. Gunakan prefix dan suffix dari anak-anaknya.' },
    { title: 'Jumlahnya besar', body: 'Untuk rantai 2·10⁵ simpul, jumlah jaraknya sekitar 2·10¹⁰. Gunakan long long.' },
  ],
  sources: [
    { label: 'USACO Guide: Solving For All Roots', url: 'https://usaco.guide/gold/all-roots' },
    { label: 'CSES: Tree Distances II', url: 'https://cses.fi/problemset/task/1133' },
  ],
  code,
  fields: [{ name: 'parents', label: 'Induk simpul 2, 3, 4, …', hint: '1 sampai 11 bilangan. Simpul 1 adalah akar awal, dan induk harus bernomor lebih kecil.' }],
  sample: { parents: '1 1 2 2 3 5 5' },
  sampleSmall: { parents: '1 1 2 2 3' },
  random: () => ({ parents: randomParents(rand(6, 9), 4).join(' ') }),
  play: (raw) => toPlay(allRoots(parseParents(raw.parents, 1, 11)), (all) => all.join(' ')),
  quiz: 'Tulis jumlah jarak dari tiap simpul ke semua simpul lain, mulai dari simpul 1.',
}
export default topic
