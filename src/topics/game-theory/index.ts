import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { stones } from './steps.ts'

const topic: Topic = {
  hook: 'Siapa yang menang kalau keduanya tidak pernah salah?',
  idea: [
    'Mulai dari akhir. Posisi tanpa langkah berarti kalah. Sebuah posisi menang kalau ada satu langkah saja ke posisi kalah, dan kalah kalau semua langkahnya menuju posisi menang.',
    'Untuk beberapa tumpukan sekaligus, menang atau kalah saja tidak cukup. Tiap posisi butuh sebuah angka: angka terkecil dari 0 yang tidak bisa dicapai dengan satu langkah. Itulah angka Grundy. Nilai 0 berarti kalah.',
    'Teorema Sprague-Grundy: gabungan beberapa permainan berperilaku seperti Nim, dan angkanya adalah XOR. Kalau XOR-nya bukan 0, pemain pertama selalu punya langkah yang membuatnya 0. Setelah itu apa pun balasan lawan merusaknya lagi.',
  ],
  cost: { time: 'O(n · m)', space: 'O(n)', why: 'n adalah tumpukan terbesar dan m banyak pilihan langkah. Dengan set ada tambahan faktor log m. Kalau n besar, cari pola di beberapa puluh angka pertama.' },
  when: [
    'Dua pemain bergantian, tidak ada keberuntungan, dan langkah yang tersedia sama untuk keduanya.',
    'Permainan yang terpecah menjadi bagian yang tidak saling memengaruhi: XOR-kan angka Grundy-nya.',
    'Nim biasa, boleh ambil berapa saja: angka Grundy sama dengan banyak batunya.',
  ],
  pitfalls: [
    { title: 'Yang terakhir jalan kalah', body: 'Aturan ini (misère) mengubah jawabannya. Untuk Nim biasa ada rumus khusus, tapi angka Grundy tidak bisa dipakai begitu saja.' },
    { title: 'Langkah kedua pemain berbeda', body: 'Kalau satu pemain hanya boleh menggerakkan bidak putih dan yang lain hitam, teorema ini tidak berlaku. Pakai DP menang-kalah biasa.' },
    { title: 'Permainan yang bisa berputar', body: 'Kalau posisi bisa terulang, hasil seri mungkin terjadi. Kerjakan mundur dari posisi akhir dengan BFS, bukan dengan rekursi.' },
  ],
  sources: [
    { label: 'cp-algorithms: Sprague-Grundy theorem, Nim', url: 'https://cp-algorithms.com/game_theory/sprague-grundy-nim.html' },
    { label: 'USACO Guide: Game Theory', url: 'https://usaco.guide/adv/game-theory' },
  ],
  code,
  fields: [
    { name: 'moves', label: 'Banyak batu yang boleh diambil', hint: '1 sampai 4 bilangan berbeda, 1 sampai 9.' },
    { name: 'piles', label: 'Tumpukan', hint: '1 sampai 5 bilangan, 0 sampai 10.' },
  ],
  sample: { moves: '1 3 4', piles: '5 8 2' },
  sampleSmall: { moves: '1 3 4', piles: '5 6 2' },
  random: () => ({ moves: [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, rand(2, 3)).sort((a, b) => a - b).join(' '), piles: Array.from({ length: rand(2, 3) }, () => rand(3, 8)).join(' ') }),
  play: (raw) => {
    const moves = parseInts(raw.moves, { name: 'Banyak batu', min: 1, max: 9 }, 1, 4)
    if (new Set(moves).size < moves.length) throw new Error('Banyak batu: ada bilangan yang ditulis dua kali.')
    return toPlay(stones(parseInts(raw.piles, { name: 'Tumpukan', min: 0, max: 10 }, 1, 5), moves), (first) => (first ? 'pertama' : 'kedua'))
  },
  quiz: 'Siapa yang menang kalau keduanya bermain sempurna? Tulis pertama atau kedua.',
}
export default topic
