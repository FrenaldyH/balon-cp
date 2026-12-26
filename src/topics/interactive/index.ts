import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { findHidden } from './steps.ts'

const topic: Topic = {
  hook: 'Datanya disembunyikan juri, dan tiap pertanyaan ada harganya.',
  idea: [
    'Di soal interaktif, program Anda bercakap-cakap dengan juri seperti bermain tebak angka: Anda mencetak pertanyaan, juri menjawab, dan jawaban itu menentukan pertanyaan berikutnya. Yang dihitung bukan waktunya, tetapi banyaknya pertanyaan.',
    'Batas pertanyaan adalah petunjuk terbesar. Untuk n = 1000 dan 10.000 pertanyaan, jatahnya 10 per posisi, dan 2¹⁰ sudah lebih dari 1000. Itu tanda binary search.',
    'Contoh pada visualisasi: susunan rahasia dicari hanya dengan pertanyaan "apakah a[i] < a[j]?". Tiap posisi baru disisipkan ke urutan yang sudah ada, dan tempatnya dicari dengan selalu bertanya ke yang di tengah.',
  ],
  cost: { time: 'O(n log n) pertanyaan', space: 'O(n)', why: 'Posisi ke-i punya i kemungkinan tempat, dan tiap jawaban membuang separuhnya. Menyisipkan ke vector O(n), tetapi itu tidak dihitung sebagai pertanyaan.' },
  when: [
    'Soal menulis "this is an interactive problem", dengan format seperti "? i j" dan "! jawaban".',
    'Data masukan hampir tidak ada, dan batas yang disebut adalah banyaknya pertanyaan.',
    'Jawaban juri ya atau tidak: k pertanyaan hanya bisa membedakan 2^k kemungkinan. Itu batas bawah sebelum mulai menulis kode.',
  ],
  pitfalls: [
    { title: 'Lupa flush', body: 'Cetakan masih tertahan di program, juri menunggu pertanyaan, dan Anda menunggu jawaban. Hasilnya idleness limit. Gunakan endl, atau cout << flush setelah "\\n".' },
    { title: 'Terus berjalan setelah ditolak', body: 'Jika pertanyaannya salah format atau melewati batas, banyak judge membalas dengan nilai khusus lalu berhenti. Baca dan segera keluar, supaya hasilnya tidak berubah menjadi time limit.' },
    { title: 'Menguji tanpa juri', body: 'Tulis juri palsu sendiri: satu fungsi yang memegang jawaban dan menghitung pertanyaan. Di kode ini, less(i, j) sengaja menjadi parameter supaya bisa diganti.' },
  ],
  sources: [
    { label: 'USACO Guide: Interactive and Communication Problems', url: 'https://usaco.guide/adv/interactive' },
    { label: 'CSES: Hidden Permutation', url: 'https://cses.fi/problemset/task/3139' },
  ],
  code,
  fields: [{ name: 'a', label: 'Angka rahasia', hint: 'Tiap angka 1 sampai n tepat sekali, urutan bebas. n dari 2 sampai 8.' }],
  sample: { a: '3 6 1 5 2 4' },
  sampleSmall: { a: '3 5 1 4 2' },
  random: () => {
    const n = rand(5, 7)
    return { a: Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5).join(' ') }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Angka rahasia', min: 1, max: 8 }, 2, 8)
    const missing = a.map((_, i) => i + 1).find((v) => !a.includes(v))
    if (missing) throw new Error(`Angka rahasia: ${missing} tidak ada. Isi tiap angka 1 sampai ${a.length} tepat sekali.`)
    return toPlay(findHidden(a), String)
  },
  quiz: 'Berapa pertanyaan yang diajukan program ini sampai semua angka ditemukan? Tengah dari lo dan hi dibulatkan ke bawah.',
}
export default topic
