import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { crt, type Rule } from './steps.ts'

const topic: Topic = {
  hook: 'Satu bilangan dari beberapa sisa pembagian.',
  idea: [
    'Sebuah bilangan bersisa 2 kalau dibagi 3, dan bersisa 3 kalau dibagi 5. Bilangan berapa? Yang terkecil 8, lalu 23, 38, dan seterusnya, berjarak 15.',
    'Seperti dua lampu yang berkedip dengan periode berbeda: kapan keduanya menyala bersamaan? Sekali ketemu, kejadian itu berulang setiap KPK dari kedua periodenya.',
    'Dua syarat selalu bisa digabung menjadi satu syarat dengan modulus KPK, kecuali kalau bentrok. Gabungkan satu per satu sampai habis. Banyaknya lompatan tidak perlu dicari satu-satu: ada rumusnya dengan invers modular.',
  ],
  cost: { time: 'O(log m) per gabungan', space: 'O(1)', why: 'Yang dihitung hanya satu FPB dan satu invers modular dengan extended Euclid.' },
  when: [
    'Kejadian dengan periode berbeda, dan ditanya kapan terjadi bersamaan.',
    'Permutasi yang diulang: tiap siklus memberi satu syarat sisa.',
    'Jawaban modulo bilangan komposit: hitung modulo tiap faktornya, lalu gabungkan.',
  ],
  pitfalls: [
    { title: 'Modulus tidak saling prima', body: 'Bisa tidak ada jawaban. Periksa apakah selisih sisanya habis dibagi FPB kedua modulus.' },
    { title: 'KPK meluap', body: 'KPK dari sedikit saja modulus bisa melewati 10¹⁸. Kalau soal hanya meminta "ada atau tidak", periksa tiap pasangan syarat saja.' },
    { title: 'Perkalian di tengah', body: 'Untuk modulus sampai 10¹⁸, hasil kali sebelum diambil sisanya butuh __int128.' },
  ],
  sources: [{ label: 'cp-algorithms: Chinese remainder theorem', url: 'https://cp-algorithms.com/algebra/chinese-remainder-theorem.html' }],
  code,
  fields: [{ name: 'rules', label: 'Syarat', hint: 'Dua atau tiga baris: sisa, modulus. Modulusnya 2 sampai 12.', multiline: true }],
  sample: { rules: '2 3\n3 5\n2 7' },
  random: () => {
    const x = rand(0, 200)
    const mods = [3, 4, 5, 6, 7, 8, 9, 10].sort(() => Math.random() - 0.5).slice(0, rand(2, 3))
    return { rules: mods.map((m) => `${x % m} ${m}`).join('\n') }
  },
  play: (raw) => {
    const rules = parseRows(raw.rules, { name: 'Syarat', min: 0, max: 12 }, 2, 2, 3) as Rule[]
    for (const [r, m] of rules) {
      if (m < 2) throw new Error(`Syarat: modulus ${m} terlalu kecil, paling sedikit 2.`)
      if (r >= m) throw new Error(`Syarat: sisa ${r} harus lebih kecil dari modulusnya, ${m}.`)
    }
    return toPlay(crt(rules), String)
  },
  quiz: 'Berapa bilangan terkecil, mulai dari 0, yang memenuhi semua syarat? Tulis -1 kalau tidak ada.',
}
export default topic
