import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { meetingPoint } from './steps.ts'

const topic: Topic = {
  hook: 'Mencari titik terendah dari fungsi yang turun lalu naik.',
  idea: [
    'Binary search butuh urutan yang naik terus atau turun terus. Kalau nilainya turun dulu lalu naik, satu pengukuran tidak cukup: kita tidak tahu sedang berada di sisi mana.',
    'Ukur di dua titik, a dan b. Kalau di b lebih tinggi, titik terendah tidak mungkin di kanan b. Kalau di a lebih tinggi, tidak mungkin di kiri a.',
    'Seperti mencari dasar lembah dalam kabut: berdiri di dua tempat, bandingkan ketinggiannya, lalu tinggalkan bagian di belakang tempat yang lebih tinggi. Tiap ronde membuang sepertiga.',
  ],
  cost: { time: 'O(log n) pengukuran', space: 'O(1)', why: 'Tiap ronde menyisakan dua pertiga dari rentang. Kalikan dengan biaya menghitung f sekali.' },
  when: [
    'Minimum fungsi yang turun lalu naik, atau maksimum fungsi yang naik lalu turun.',
    'Jumlah atau maksimum dari fungsi berbentuk V, misalnya total jarak ke banyak titik.',
    'Dua variabel yang sama-sama cembung: ternary search di dalam ternary search.',
  ],
  pitfalls: [
    { title: 'Bagian datar di lereng', body: 'Kalau dua titik bernilai sama padahal belum di dasar, kita tidak tahu harus membuang sisi mana. Bagian datar hanya aman di dasarnya.' },
    { title: 'Bilangan bulat', body: 'Berhenti saat tersisa sekitar tiga titik, lalu periksa semuanya. Tanpa itu, perulangannya bisa macet karena a dan b tidak bergerak.' },
    { title: 'Bilangan pecahan', body: 'Ulangi 100 kali saja, jangan menunggu selisihnya lebih kecil dari epsilon. Untuk nilai besar, selisih itu mungkin tidak pernah tercapai.' },
  ],
  sources: [
    { label: 'USACO Guide: Optimizing Unimodal Functions', url: 'https://usaco.guide/gold/ternary-search' },
    { label: 'cp-algorithms: Ternary search', url: 'https://cp-algorithms.com/num_methods/ternary_search.html' },
  ],
  code,
  fields: [{ name: 'houses', label: 'Posisi rumah', hint: '2 sampai 8 bilangan, masing-masing 0 sampai 15.' }],
  sample: { houses: '1 3 4 9 11 2' },
  sampleSmall: { houses: '1 2 5 3' },
  random: () => ({ houses: Array.from({ length: rand(3, 6) }, () => rand(0, 11)).join(' ') }),
  play: (raw) => toPlay(meetingPoint(parseInts(raw.houses, { name: 'Posisi rumah', min: 0, max: 15 }, 2, 8)), String),
  quiz: 'Berapa total jarak terkecil kalau tempat berkumpulnya dipilih sebaik mungkin?',
}
export default topic
