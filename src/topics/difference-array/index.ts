import { parseInt1, parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { applyAll, type Update } from './steps.ts'

/** Checks the positions against n, which the general parser does not know. */
function parseUpdates(text: string | undefined, n: number): Update[] {
  const rows = parseRows(text, { name: 'Update', min: 0, max: 99 }, 3, 1, 5) as Update[]
  rows.forEach(([l, r, v], i) => {
    if (l > r || r >= n) throw new Error(`Update, baris ${i + 1}: rentang ${l} sampai ${r} tidak sah. Kiri ≤ kanan, dan kanan paling besar ${n - 1}.`)
    if (!v) throw new Error(`Update, baris ${i + 1}: nilai yang ditambahkan tidak boleh 0.`)
  })
  return rows
}

const topic: Topic = {
  hook: 'Menambah satu rentang panjang dengan dua perubahan kecil.',
  idea: [
    'Bayangkan pintu masuk dan pintu keluar. Untuk tahu berapa orang di dalam pada tiap jam, cukup catat "+3 masuk pukul 2" dan "−3 keluar pukul 6". Tidak perlu menulis angka 3 di setiap jam.',
    'Ini kebalikan prefix sum. d[i] mencatat beda a[i] dengan a[i − 1], dan menjumlahkan d dari kiri mengembalikan a.',
  ],
  cost: { time: 'O(n + q)', space: 'O(n)', why: 'Tiap update hanya menyentuh dua entri, lalu satu prefix sum di akhir. Cara langsung bisa O(n × q).' },
  when: [
    'Banyak update rentang, dan nilainya baru ditanya setelah semua update selesai.',
    'Menghitung berapa selang yang menutupi tiap titik.',
    'Kontribusi tiap elemen berlaku untuk rentang jawaban yang berurutan.',
  ],
  pitfalls: [
    { title: 'Batas kanan', body: 'Pengurangannya di r + 1, bukan r. Sediakan n + 1 entri supaya rentang yang berakhir di ujung tidak menulis ke luar array.' },
    { title: 'Bertanya di tengah', body: 'Nilai a baru benar setelah dijumlahkan. Kalau pertanyaan datang di antara update, pakai Fenwick tree di atas d.' },
    { title: 'Koordinat besar', body: 'Kalau posisinya sampai 10⁹, d tidak muat. Simpan perubahannya di map, atau kompres koordinatnya dulu.' },
  ],
  sources: [{ label: 'USACO Guide: More on Prefix Sums', url: 'https://usaco.guide/silver/more-prefix-sums' }],
  code,
  fields: [
    { name: 'n', label: 'Panjang array', hint: '2 sampai 10.' },
    { name: 'updates', label: 'Update', hint: 'Satu per baris, 1 sampai 5 update: kiri kanan nilai. Indeks mulai 0, nilai 1 sampai 99.', multiline: true },
  ],
  sample: { n: '8', updates: '1 4 3\n3 6 2\n0 2 5' },
  sampleSmall: { n: '5', updates: '1 3 3\n2 4 2' },
  random: () => {
    const n = rand(6, 8)
    return {
      n: String(n),
      updates: Array.from({ length: rand(2, 3) }, () => {
        const l = rand(0, n - 2)
        return `${l} ${rand(l + 1, n - 1)} ${rand(1, 9)}`
      }).join('\n'),
    }
  },
  play: (raw) => {
    const n = parseInt1(raw.n, { name: 'Panjang', min: 2, max: 10 })
    return toPlay(applyAll(n, parseUpdates(raw.updates, n)), (r) => r.join(' '))
  },
  quiz: 'Array mulai dari 0 semua. Bagaimana isinya setelah semua update diterapkan? Pisahkan dengan spasi.',
}
export default topic
