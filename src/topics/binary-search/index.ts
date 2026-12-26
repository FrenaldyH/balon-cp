import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { lowerBound } from './steps.ts'

const sorted = (list: number[]) => list.sort((a, b) => a - b).join(' ')

const topic: Topic = {
  hook: 'Buang setengah kemungkinan dengan satu pertanyaan.',
  idea: [
    'Syaratnya bukan "array urut", melainkan ada pertanyaan ya/tidak yang jawabannya berubah tepat sekali: tidak, tidak, tidak, ya, ya, ya. Di array urut pertanyaannya "apakah a[i] ≥ x?".',
    'l selalu berada di wilayah "tidak" dan r di wilayah "ya". Tiap langkah menanyai titik tengah lalu memindahkan salah satunya. Saat keduanya bersebelahan, r pasti "ya" yang pertama.',
  ],
  cost: { time: 'O(log n)', space: 'O(1)', why: 'Jarak l dan r dibagi dua tiap langkah. Untuk sejuta elemen, sekitar 20 langkah sudah cukup.' },
  when: [
    'Data urut, dan soal bertanya "yang pertama ≥ x" atau "berapa yang ≤ x".',
    '"Minimalkan nilai maksimum" atau "maksimalkan nilai minimum": cari jawabannya, dengan pertanyaan "apakah X cukup?".',
    'Mengecek satu jawaban mudah, dan kalau X cukup maka X + 1 juga cukup.',
  ],
  pitfalls: [
    { title: 'Loop tak berhenti', body: 'Pada bentuk while (l < r) dengan l = m, l bisa berhenti bergerak saat jaraknya 1. Bentuk di atas (l dan r tidak pernah diperiksa, berhenti saat bersebelahan) tidak punya masalah ini.' },
    { title: 'l + r meluap', body: '(l + r) / 2 bisa melewati batas int. Bug ini pernah hidup sekitar 9 tahun di pustaka Java. Tulis l + (r − l) / 2.' },
    { title: 'Pertanyaan tidak monoton', body: 'Kalau jawabannya bisa kembali dari "ya" ke "tidak", binary search tetap memberi angka, tapi angkanya salah. Buktikan dulu sifat monotonnya.' },
  ],
  sources: [
    { label: 'cp-algorithms: Binary search', url: 'https://cp-algorithms.com/num_methods/binary_search.html' },
    { label: 'USACO Guide: Binary Search', url: 'https://usaco.guide/silver/binary-search' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array urut', hint: '1 sampai 16 bilangan, 0 sampai 999, urut dari kecil ke besar.' },
    { name: 'x', label: 'Nilai yang dicari', hint: '0 sampai 999.' },
  ],
  sample: { a: '2 3 5 8 8 11 14 19 21 27 30 34', x: '20' },
  sampleSmall: { a: '2 5 8 11 14 19', x: '12' },
  random: () => ({ a: sorted(Array.from({ length: rand(7, 12) }, () => rand(1, 60))), x: String(rand(1, 62)) }),
  play: ({ a, x }) => {
    const list = parseInts(a, { name: 'Array', min: 0, max: 999 }, 1, 16)
    const wrong = list.findIndex((v, i) => i > 0 && v < list[i - 1])
    if (wrong > 0) throw new Error(`Array harus urut naik: ${list[wrong]} muncul setelah ${list[wrong - 1]}.`)
    return toPlay(lowerBound(list, parseInt1(x, { name: 'Nilai yang dicari', min: 0, max: 999 })), String)
  },
  quiz: 'Berapa indeks (mulai 0) elemen pertama yang ≥ nilai yang dicari? Tulis n jika tidak ada, dengan n = banyak elemen.',
}
export default topic
