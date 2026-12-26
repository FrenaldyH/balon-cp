import { parseGrid } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { walk } from './steps.ts'

/** Letters F, L and R only. */
function parseCommands(text = ''): string {
  const s = text.replace(/\s/g, '').toUpperCase()
  if (s.length < 1 || s.length > 12) throw new Error(`Perintah: ada ${s.length} huruf, seharusnya 1 sampai 12.`)
  const bad = s.match(/[^FLR]/)
  if (bad) throw new Error(`Perintah: "${bad[0]}" tidak dikenal. Yang boleh hanya F L R.`)
  return s
}

/** A small board with a few walls, and commands that mostly go forward. */
function random() {
  const [rows, cols] = [rand(3, 4), rand(4, 5)]
  const cells: string[] = Array.from({ length: rows * cols }, () => (Math.random() < 0.18 ? '#' : '.'))
  cells[rand(0, rows - 1) * cols] = 'S'
  return {
    g: Array.from({ length: rows }, (_, i) => cells.slice(i * cols, (i + 1) * cols).join('')).join('\n'),
    commands: Array.from({ length: rand(6, 9) }, () => 'FFFLR'[rand(0, 4)]).join(''),
  }
}

const topic: Topic = {
  hook: 'Kerjakan persis seperti yang diceritakan soal, satu langkah demi satu langkah.',
  idea: [
    'Bayangkan Anda wasit permainan papan. Anda tidak perlu strategi; cukup mencatat keadaan sekarang dan menerapkan aturannya dengan teliti.',
    'Tentukan dulu keadaan sekecil mungkin yang cukup untuk melanjutkan. Untuk robot ini tiga angka: baris, kolom, dan arah. Setelah itu tiap aturan soal menjadi satu baris kode.',
  ],
  cost: { time: 'O(banyak langkah)', space: 'O(ukuran keadaan)', why: 'Tiap perintah dikerjakan sekali dalam waktu tetap. Kalau soal meminta 10¹⁸ langkah, simulasi langsung tidak mungkin: cari siklus atau rumusnya.' },
  when: [
    'Soal menceritakan sebuah proses lalu bertanya keadaan akhirnya, atau kapan sesuatu pertama kali terjadi.',
    'Banyak langkahnya cukup kecil untuk dikerjakan satu per satu.',
    'Kesulitannya ada di ketelitian: banyak aturan, bukan banyak data.',
  ],
  pitfalls: [
    { title: 'Mengubah sambil membaca', body: 'Kalau semua benda bergerak bersamaan, hitung keadaan baru dari salinan keadaan lama. Mengubah langsung di tempat membuat benda berikutnya melihat keadaan yang sudah tercampur.' },
    { title: 'Baris dan kolom tertukar', body: 'Naik berarti baris berkurang, bukan bertambah. Simpan arah di array dr dan dc supaya aturannya ditulis sekali saja.' },
    { title: 'Urutan aturan', body: 'Kalau dua hal terjadi pada saat yang sama, soal biasanya menentukan mana yang lebih dulu. Baca ulang kalimat itu sebelum menulis kode.' },
  ],
  sources: [{ label: 'USACO Guide: Simulation', url: 'https://usaco.guide/bronze/simulation' }],
  code,
  fields: [
    { name: 'g', label: 'Papan', hint: 'Paling besar 6 baris × 10 kolom. S awal, # tembok, titik jalan.', multiline: true },
    { name: 'commands', label: 'Perintah', hint: '1 sampai 12 huruf F, L, atau R.' },
  ],
  sample: { g: 'S.#..\n.....\n.#...\n...#.', commands: 'FFRFFLFFRF' },
  sampleSmall: { g: 'S.#.\n....\n.#..', commands: 'FFRFLF' },
  random,
  play: (raw) => {
    const g = parseGrid(raw.g, { name: 'Papan', allowed: '.#S', once: 'S', maxRows: 6, maxCols: 10 })
    return toPlay(walk(g, parseCommands(raw.commands)), (p) => p.join(' '))
  },
  quiz: 'Robot mulai di S menghadap kanan. Di baris dan kolom mana ia berhenti? Kiri atas adalah 0 0.',
}
export default topic
