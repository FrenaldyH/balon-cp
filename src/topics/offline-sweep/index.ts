import { parseInts, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { distinctBySweep } from './steps.ts'

const topic: Topic = {
  hook: 'Baca semua query dulu, lalu jawab tiap query pada saat yang paling mudah.',
  idea: [
    'Pertanyaan "berapa nilai berbeda di l sampai r" punya dua batas yang sama-sama bergerak. Jika semua query boleh dibaca dulu, satu batas bisa dihilangkan: sapu array dari kiri, dan jawab query saat garis sapu tepat berada di r.',
    'Pada saat itu, r sudah pasti. Tinggal menghitung tiap nilai sekali saja. Caranya: beri tanda hanya di kemunculan terakhirnya. Nilai yang ada di l..r pasti punya kemunculan terakhir di l..r juga.',
    'Jadi jawabannya jumlah tanda di l..r. Menghapus tanda, memberi tanda, dan menjumlahkannya adalah pekerjaan Fenwick tree.',
  ],
  cost: { time: 'O((n + q) log n)', space: 'O(n + q)', why: 'Tiap indeks mengubah paling banyak dua tanda, dan tiap query menjumlah sekali. Semuanya O(log n).' },
  when: [
    'Query rentang tanpa perubahan nilai, dan semuanya diketahui di awal.',
    'Syarat dengan dua atau tiga batas, misalnya "di l..r dan nilainya ≤ x": sapu menurut x.',
    'Menghitung titik di dalam banyak persegi panjang, atau perpotongan garis datar dan tegak.',
  ],
  pitfalls: [
    { title: 'Query harus dijawab langsung', body: 'Jika query berikutnya bergantung pada jawaban sebelumnya, urutannya tidak boleh diubah. Gunakan persistent segment tree.' },
    { title: 'Urutan di titik yang sama', body: 'Proses elemen r dulu, baru jawab query yang berakhir di r. Terbalik berarti elemen terakhir tidak terhitung.' },
    { title: 'Memilih batas yang disapu', body: 'Menyapu dari kanan menurut l juga bisa, tetapi yang ditandai harus kemunculan pertama.' },
  ],
  sources: [
    { label: 'USACO Guide: Range Queries with Sweep Line', url: 'https://usaco.guide/plat/range-sweep' },
    { label: 'CSES: Distinct Values Queries', url: 'https://cses.fi/problemset/task/1734' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: '3 sampai 9 bilangan, 1 sampai 99.' },
    { name: 'q', label: 'Query', hint: 'Satu query per baris, 1 sampai 4 baris: indeks kiri lalu kanan (mulai 0).', multiline: true },
  ],
  sample: { a: '3 1 3 2 1 2 2 4 3', q: '4 8\n0 3\n1 6\n3 5' },
  sampleSmall: { a: '3 1 3 2 1 2 4', q: '3 6\n0 3\n1 5' },
  random: () => {
    const n = 8
    const query = () => {
      const l = rand(0, n - 2)
      return `${l} ${rand(l + 1, n - 1)}`
    }
    return { a: Array.from({ length: n }, () => rand(1, 5)).join(' '), q: Array.from({ length: rand(2, 4) }, query).join('\n') }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 1, max: 99 }, 3, 9)
    const q = parseRows(raw.q, { name: 'Query', min: 0, max: a.length - 1 }, 2, 1, 4)
    q.forEach(([l, r], i) => {
      if (l > r) throw new Error(`Query, baris ${i + 1}: kiri (${l}) harus ≤ kanan (${r}).`)
    })
    return toPlay(distinctBySweep(a, q), (v) => String(v[0]))
  },
  quiz: 'Berapa banyak nilai berbeda di query #1, yaitu baris pertama input?',
}
export default topic
