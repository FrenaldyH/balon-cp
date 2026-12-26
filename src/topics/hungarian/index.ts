import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { hungarian } from './steps.ts'

const topic: Topic = {
  hook: 'Pembagian tugas termurah, untuk ratusan orang.',
  idea: [
    'Soalnya sama dengan contoh di bitmask DP: tiap orang mendapat satu tugas, dan total harganya harus terkecil. Bitmask berhenti di sekitar 20 orang. Hungarian sanggup untuk ratusan.',
    'Kuncinya: mengurangi semua harga di satu baris dengan angka yang sama tidak mengubah pembagian mana yang terbaik, karena tiap baris dipakai tepat sekali. Begitu juga kolom. Jadi kurangi terus, tanpa membuat sel mana pun negatif.',
    'Jika semua orang bisa mendapat sel bernilai 0, itu pasti terbaik. Mencarinya sama seperti bipartite matching. Saat buntu, geser angka baris dan kolom sedikit supaya muncul satu sel 0 yang baru.',
  ],
  cost: { time: 'O(n² m)', space: 'O(n m)', why: 'Ada n orang, dan tiap orang memperluas pencariannya paling banyak n kali. Tiap perluasan hanya O(m) karena sisa terkecil tiap kolom disimpan di slack.' },
  when: [
    'Pasangan satu lawan satu dengan harga bebas, dan n sampai beberapa ratus.',
    'Graf bipartit yang padat, tempat min-cost flow terlalu lambat.',
    'Mencari total terbesar: balik tanda semua harga.',
  ],
  pitfalls: [
    { title: 'Baris lebih banyak dari kolom', body: 'Kode ini butuh n ≤ m. Jika orangnya lebih banyak dari tugas, tukar baris dan kolomnya.' },
    { title: 'Pasangan yang dilarang', body: 'Beri harga yang sangat besar, tetapi jauh di bawah batas long long. Setelah selesai, periksa apakah harga itu ikut terpakai.' },
    { title: 'Memilih yang termurah satu per satu', body: 'Greedy bisa salah: pilihan termurah untuk orang 1 mungkin satu-satunya pilihan murah untuk orang 2.' },
  ],
  sources: [
    { label: 'cp-algorithms: Hungarian algorithm', url: 'https://cp-algorithms.com/graph/hungarian-algorithm.html' },
    { label: 'cp-algorithms: Assignment problem with min-cost flow', url: 'https://cp-algorithms.com/graph/Assignment-problem-min-flow.html' },
  ],
  code,
  fields: [{ name: 'cost', label: 'Harga', hint: 'Satu baris per orang, sebanyak tugasnya. 2 sampai 4 orang, harga 1 sampai 99.', multiline: true }],
  sample: { cost: '3 2 7 5\n4 1 3 8\n2 5 2 4\n6 3 4 9' },
  sampleSmall: { cost: '3 2 7\n4 1 3\n2 1 6' },
  random: () => {
    const n = rand(3, 4)
    return { cost: Array.from({ length: n }, () => Array.from({ length: n }, () => rand(1, 9)).join(' ')).join('\n') }
  },
  play: (raw) => {
    const n = (raw.cost ?? '').split(/[\n;]+/).filter((r) => r.trim()).length
    return toPlay(hungarian(parseRows(raw.cost, { name: 'Harga', min: 1, max: 99 }, n, 2, 4)), String)
  },
  quiz: 'Tiap orang mendapat satu tugas yang berbeda. Berapa total harga termurahnya?',
}
export default topic
