/** Smallest rotation with two candidates. The loser takes a whole block of starts with it. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the first start of the smallest rotation. */
export function* minRotation(s: string): Generator<Step, number> {
  const n = s.length
  let [i, j, k] = [0, 1, 0]
  const gone = new Set<number>()
  const turn = (from: number) => s.slice(from % n) + s.slice(0, from % n)

  /** `clash` marks the letters at offset k, which are different. */
  const show = (line: string, note: string, clash = false, best = -1): Step => {
    const row = (from: number) => Array.from(from < n ? turn(from) : ' '.repeat(n), (c, x) => ({ id: x, text: c, tone: from >= n ? ('discard' as const) : best >= 0 || x < k ? ('done' as const) : clash && x === k ? ('active' as const) : undefined }))
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: 'Kata. Garis putus = bukan awal rotasi terkecil',
          cells: Array.from(s, (c, x) => ({ id: x, text: c, sub: x, tone: x === best ? 'done' : gone.has(x) ? 'discard' : x === i || x === j ? 'candidate' : undefined })),
          pointers: best >= 0 ? [{ at: best, label: 'awal' }] : [{ at: Math.min(i, n), label: 'i' }, { at: Math.min(j, n), label: 'j' }],
        },
        { kind: 'text', label: 'Dua calon, huruf demi huruf', slots: n, rows: [{ label: 'Rotasi mulai dari i', shift: 0, cells: row(best >= 0 ? best : i) }, { label: 'Rotasi mulai dari j', shift: 0, cells: row(best >= 0 ? best : j) }] },
      ],
    }
  }

  yield show('start', 'Rotasi: pindahkan beberapa huruf depan ke belakang. Mana yang paling awal di kamus? Adu dua calon dulu.')
  while (i < n && j < n && k < n) {
    const [a, b] = [s[(i + k) % n], s[(j + k) % n]]
    if (a === b) {
      k++
      yield show('equal', k < n ? `"${a}" = "${b}". Sudah ${k} huruf sama, belum ada yang kalah.` : `Semua ${n} huruf sama: kedua rotasi itu kembar, dan tidak ada yang lebih kecil.`)
      continue
    }
    const loser = a > b ? i : j
    const [name, other] = a > b ? ['i', 'j'] : ['j', 'i']
    const span = (from: number, to: number) => (from === to ? `Hanya ${from}` : `${from} sampai ${to}`)
    yield {
      ...show(a > b ? 'dropi' : 'dropj', `"${a}" ≠ "${b}". Rotasi dari ${name} kalah, karena hurufnya lebih besar.`, true),
      ask: ask(
        `Rotasi dari ${loser} kalah setelah ${k} huruf yang sama. Awal mana saja yang bisa dicoret sekaligus?`,
        span(loser, loser + k),
        [span(loser, loser), span(loser + k, loser + k), span(loser, loser + k + 1), span(i + j - loser, i + j - loser + k)],
        k ? `Mulai dari ${loser} + x selalu ada lawannya di ${other} + x: hurufnya sama, lalu kalah di tempat yang sama. Jadi semuanya bukan yang terkecil.` : 'Belum ada huruf yang sama, jadi hanya calon itu sendiri yang terbukti kalah.',
      ),
    }
    for (let x = loser; x <= loser + k; x++) gone.add(x % n)
    if (a > b) i += k + 1
    else j += k + 1
    const tie = i === j
    if (tie) j++
    k = 0
    yield show(tie ? 'apart' : a > b ? 'dropi' : 'dropj', `${name} melompat ke ${a > b ? i : tie ? j - 1 : j}.${tie ? ' Sekarang i dan j sama, jadi j maju satu.' : ''}${Math.max(i, j) >= n ? ' Sudah melewati ujung, tidak ada calon lagi.' : ''}`)
  }
  const best = Math.min(i, j)
  yield show('end', `Yang bertahan mulai dari posisi ${best}: "${turn(best)}".`, false, best)
  return best
}
