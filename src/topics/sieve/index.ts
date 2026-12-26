import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { sieve } from './steps.ts'

const topic: Topic = {
  hook: 'Temukan semua bilangan prima dengan mencoret, bukan dengan membagi.',
  idea: [
    'Menguji tiap bilangan satu per satu itu mahal. Balik caranya: begitu tahu 2 prima, semua kelipatan 2 pasti bukan. Coret sekaligus. Bilangan berikutnya yang belum tercoret pasti prima.',
    'Pencoretan kelipatan p cukup mulai dari p × p. Kelipatan yang lebih kecil punya faktor prima di bawah p, jadi sudah dicoret. Karena itu juga kita boleh berhenti begitu p × p melewati n.',
  ],
  cost: { time: 'O(n log log n)', space: 'O(n)', why: 'Prima p mencoret sekitar n / p bilangan. Jumlah 1/p untuk semua prima sampai n tumbuh hanya secepat log log n.' },
  when: [
    'Butuh banyak bilangan prima sampai sekitar 10⁷.',
    'Faktorisasi banyak bilangan: simpan faktor prima terkecil saat mencoret.',
    'Menghitung sesuatu untuk semua kelipatan d, untuk tiap d. Loop-nya sama, totalnya O(n log n).',
  ],
  pitfalls: [
    { title: 'p × p meluap', body: 'Jika batas loop-nya p ≤ n, p × p bisa melewati int. Gunakan long long, atau berhenti di p × p ≤ n.' },
    { title: '0 dan 1', body: 'Keduanya bukan prima, dan tidak akan dicoret oleh loop. Tandai sendiri.' },
    { title: 'n terlalu besar', body: 'Untuk n = 10¹² array-nya tidak muat. Jika yang ditanya hanya rentang pendek, gunakan segmented sieve.' },
  ],
  sources: [
    { label: 'cp-algorithms: Sieve of Eratosthenes', url: 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html' },
    { label: 'USACO Guide: Divisibility', url: 'https://usaco.guide/gold/divisibility' },
  ],
  code,
  fields: [{ name: 'n', label: 'Batas n', hint: '10 sampai 120.' }],
  sample: { n: '60' },
  sampleSmall: { n: '42' },
  random: () => ({ n: String(rand(30, 90)) }),
  play: ({ n }) => toPlay(sieve(parseInt1(n, { name: 'Batas n', min: 10, max: 120 })), (p) => String(p.length)),
  quiz: 'Berapa banyak bilangan prima dari 1 sampai n?',
}
export default topic
