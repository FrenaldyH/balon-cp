import { parseGrid } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { queens } from './steps.ts'

/** The board must be square. */
function parseBoard(text?: string): string[] {
  const g = parseGrid(text, { name: 'Papan', allowed: '.#', maxRows: 5, maxCols: 5 })
  if (g.length !== g[0].length) throw new Error(`Papan: ukurannya ${g.length} × ${g[0].length}, seharusnya persegi.`)
  return g
}

const topic: Topic = {
  hook: 'Fungsi yang memanggil dirinya sendiri untuk mencoba, lalu membatalkan.',
  idea: [
    'Bayangkan menelusuri labirin sambil memegang benang. Di tiap persimpangan pilih satu jalan. Kalau buntu, ikuti benang mundur ke persimpangan terakhir dan pilih jalan lain.',
    'Fungsi rekursif cukup menjawab satu pertanyaan kecil: "ratu di baris r ditaruh di mana?". Sisanya diserahkan ke panggilan place(r + 1). Kasus dasar, yaitu saat semua baris terisi, membuat rekursinya berhenti.',
  ],
  cost: { time: 'O(n · n!)', space: 'O(n)', why: 'Tiap baris memakai kolom yang berbeda, jadi paling banyak n × (n − 1) × … × 1 susunan, dan tiap panggilan mencoba n kolom. Pemeriksaan serangan memotong sebagian besar cabang jauh sebelum itu.' },
  when: [
    'Jawabannya disusun dari serangkaian pilihan, dan semua susunan perlu dicoba.',
    'Pilihan yang salah bisa dikenali lebih awal, sehingga cabangnya bisa dipotong.',
    'Datanya sendiri berbentuk rekursif: pohon, tanda kurung, atau ekspresi.',
  ],
  pitfalls: [
    { title: 'Lupa membatalkan', body: 'Setiap perubahan sebelum panggilan harus dikembalikan sesudahnya. Kalau tidak, cabang berikutnya melihat ratu yang sebenarnya sudah diangkat.' },
    { title: 'Kasus dasar tidak tercapai', body: 'Tiap panggilan harus mendekati kasus dasar. Kalau tidak, rekursi tidak berhenti dan program mati karena stack penuh.' },
    { title: 'Memotong terlambat', body: 'Periksa serangan saat memasang ratu, bukan setelah papan penuh. Untuk n = 8 dengan satu ratu per baris, itu bedanya mencoba 8⁸ (sekitar 16,8 juta) papan dan hanya sebagian kecilnya.' },
  ],
  sources: [
    { label: 'USACO Guide: Complete Search with Recursion', url: 'https://usaco.guide/bronze/complete-rec' },
    { label: "Competitive Programmer's Handbook, bab 5.3", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'g', label: 'Papan', hint: 'Persegi, 1 × 1 sampai 5 × 5. # petak terlarang, titik petak biasa.', multiline: true }],
  sample: { g: '..#.\n....\n....\n....' },
  random: () => {
    const n = rand(3, 4)
    return { g: Array.from({ length: n }, () => Array.from({ length: n }, () => (Math.random() < 0.15 ? '#' : '.')).join('')).join('\n') }
  },
  play: ({ g }) => toPlay(queens(parseBoard(g)), String),
  quiz: 'Ada berapa cara memasang satu ratu di tiap baris tanpa saling menyerang? Petak # tidak boleh dipakai.',
}
export default topic
