import { edgeText } from '../../engine/graph.ts'
import { parseInt1, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { twoSat } from './steps.ts'

const topic: Topic = {
  hook: 'Banyak syarat "ini atau itu", dan tiap hal hanya punya dua pilihan.',
  idea: [
    'Seorang panitia menerima permintaan: "undang Ani, atau jangan undang Budi". Tiap permintaan menyebut dua hal, dan cukup salah satunya dituruti. Bisakah semua orang puas?',
    'Syarat "x atau y" berarti: kalau x gagal, y wajib; kalau y gagal, x wajib. Jadi tiap syarat menjadi dua panah, dan memilih satu nilai menyeret semua yang terjangkau darinya.',
    'Kalau x memaksa ¬x dan ¬x memaksa x, keduanya satu SCC dan soalnya mustahil. Kalau tidak ada yang begitu, solusi selalu ada: untuk tiap variabel, pilih pernyataan yang SCC-nya lebih akhir dalam urutan topologis.',
  ],
  cost: { time: 'O(n + m)', space: 'O(n + m)', why: 'Ada 2n simpul dan 2m panah, lalu sekali mencari SCC. Kalau satu syarat menyebut tiga hal (3-SAT), belum ada cara cepat yang dikenal.' },
  when: [
    'Tiap benda punya tepat dua pilihan, dan tiap syarat melibatkan paling banyak dua benda.',
    '"Kalau A dipilih maka B tidak boleh": itu syarat ¬A atau ¬B.',
    'Digabung dengan binary search jawaban: tebak batasnya, lalu periksa dengan 2-SAT.',
  ],
  pitfalls: [
    { title: 'Hanya memasang satu panah', body: 'Tiap syarat selalu memberi dua panah: ¬x → y dan ¬y → x. Lupa yang kedua sering lolos di contoh, lalu gagal di data besar.' },
    { title: 'Memaksa satu nilai', body: 'Untuk "x harus benar", tulis syarat "x atau x". Hasilnya panah ¬x → x.' },
    { title: 'Terlalu banyak syarat', body: '"Paling banyak satu dari k benda" butuh k² syarat kalau ditulis langsung. Dengan variabel bantu untuk awalan, cukup sekitar 3k.' },
  ],
  sources: [
    { label: 'cp-algorithms: 2-SAT', url: 'https://cp-algorithms.com/graph/2SAT.html' },
    { label: 'USACO Guide: Strongly Connected Components', url: 'https://usaco.guide/adv/SCC' },
  ],
  code,
  fields: [
    { name: 'n', label: 'Banyak variabel', hint: '2 sampai 4: a, b, c, d.' },
    { name: 'clauses', label: 'Syarat', hint: 'Satu per baris, paling banyak 7: dua angka. 1 berarti a, −1 berarti bukan a, 2 berarti b, dan seterusnya.', multiline: true },
  ],
  sample: { n: '3', clauses: '1 2\n-1 3\n-2 -3\n-1 -2' },
  sampleSmall: { n: '2', clauses: '1 2\n-1 2\n-1 -2' },
  random: () => {
    const n = rand(3, 4)
    const some = () => (Math.random() < 0.5 ? -1 : 1)
    const clauses = Array.from({ length: rand(4, 6) }, () => {
      const x = rand(1, n)
      return [some() * x, some() * ((x % n) + 1)]
    })
    return { n: String(n), clauses: edgeText(clauses) }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Banyak variabel', min: 2, max: 4 })
    const clauses = parseRows(raw.clauses, { name: 'Syarat', min: -n, max: n }, 2, 1, 7)
    clauses.forEach(([x, y], i) => {
      if (!x || !y) throw new Error(`Syarat, baris ${i + 1}: 0 bukan variabel. Pakai 1 sampai ${n}, atau −1 sampai −${n}.`)
      if (x === -y) throw new Error(`Syarat, baris ${i + 1}: ${x} atau ${y} selalu terpenuhi, jadi tidak perlu ditulis.`)
    })
    return toPlay(twoSat(n, clauses), (value) => (value ? 'ya' : 'tidak'))
  },
  quiz: 'Bisakah semua syarat dipenuhi sekaligus? 1 berarti a, −1 berarti bukan a, dan tiap baris dibaca "atau". Tulis ya atau tidak.',
}
export default topic
