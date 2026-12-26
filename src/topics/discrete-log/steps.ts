/** Baby step giant step: a list of small steps from b, and big jumps from 1 until they meet. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the smallest x >= 0 with a^x = b (mod m), or -1. a and m are coprime. */
export function* discreteLog(a: number, b: number, m: number): Generator<Step, number> {
  const k = Math.floor(Math.sqrt(m)) + 1
  const baby: number[] = []
  const jumps: number[] = []
  let giant = 1

  /** `hit` is the index in the baby list where both meet. */
  const show = (line: string, note: string, hit = -1): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: `Langkah kecil: ${b} × ${a}^j mod ${m} (angka kecil = j)`, slots: k, cells: baby.map((v, j) => ({ id: j, text: v, sub: j, tone: j === hit ? 'done' : line === 'baby' && j === baby.length - 1 ? 'active' : undefined })) },
      { kind: 'array', label: `Lompatan besar: pangkat kelipatan ${k} dari ${a} (angka kecil = pangkatnya)`, slots: k, cells: jumps.map((v, i) => ({ id: i, text: v, sub: (i + 1) * k, tone: i < jumps.length - 1 ? 'discard' : hit >= 0 ? 'done' : 'active' })) },
    ],
  })

  yield show('zero', `Cari x dengan ${a}^x ≡ ${b} (mod ${m}). Akar dari ${m} dibulatkan ke atas menjadi ${k}, jadi x ditulis ${k}·i − j.`)
  if (b === 1) {
    yield show('zero', `${a}^0 = 1, jadi x = 0.`)
    return 0
  }
  let cur = b
  for (let j = 0; j < k; j++) {
    baby.push(cur)
    cur = (cur * a) % m
    giant = (giant * a) % m
    const next = cur
    const last = baby[j]
    yield {
      ...show('baby', j ? `Catat ${b} × ${a}^${j} = ${last}.` : `Catat ${b} untuk j = 0.`),
      ask: j === 1 && k > 2 ? ask(`Isi berikutnya, untuk j = ${j + 1}?`, next, [(last + a) % m, (last * last) % m, (next * a) % m], `Kalikan dengan ${a}: ${last} × ${a} mod ${m} = ${next}.`) : undefined,
    }
  }
  yield show('giant', `Sekali lompat = ${a}^${k} mod ${m} = ${giant}. Sekarang melompat dari 1 dengan mengalikan ${giant}.`)
  cur = 1
  for (let i = 1; i <= k; i++) {
    cur = (cur * giant) % m
    jumps.push(cur)
    // The last equal value gives the largest j, and so the smallest x.
    const j = baby.lastIndexOf(cur)
    if (j < 0) {
      yield show('step', `${a}^${i * k} = ${cur}. Tidak ada di daftar langkah kecil, lompat lagi.`)
      continue
    }
    const x = i * k - j
    yield {
      ...show('step', `${a}^${i * k} = ${cur}, dan ${cur} ada di daftar langkah kecil.`),
      ask: ask(`${a}^${i * k} sama dengan ${b} × ${a}^${j}. Berapa x?`, x, [i * k + j, i * k, j, x + 1], `Bagi kedua ruas dengan ${a}^${j}: ${a}^(${i * k} − ${j}) = ${b}.`),
    }
    yield show('found', `Bertemu: x = ${i * k} − ${j} = ${x}. Yang dihitung ${k} + ${i} nilai, bukan ${m}.`, j)
    return x
  }
  yield show('none', `Semua lompatan habis tanpa bertemu, jadi ${b} bukan pangkat dari ${a} modulo ${m}.`)
  return -1
}
