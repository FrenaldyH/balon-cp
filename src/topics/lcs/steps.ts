/** Longest common subsequence: fills the table, then walks back to read the letters. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

type Spot = [row: number, col: number]

/** Returns one longest common subsequence. */
export function* lcs(s: string, t: string): Generator<Step, string> {
  const dp = Array.from({ length: s.length + 1 }, (_, i) => Array.from({ length: t.length + 1 }, (__, j): number => (i && j ? -1 : 0)))
  const heads = ['kosong', ...s]
  const columns = ['∅', ...t]
  const is = (spots: Spot[], r: number, c: number) => spots.some(([i, j]) => i === r && j === c)

  const show = (line: string, note: string, tone: (r: number, c: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [table('Panjang subsequence bersama untuk tiap pasangan awalan', '', columns, heads, (r, c) => (dp[r][c] < 0 ? '' : dp[r][c]), tone)],
  })

  /** Cells that the value of (i, j) is computed from. */
  const sources = (i: number, j: number): Spot[] => (s[i - 1] === t[j - 1] ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]])
  const value = (i: number, j: number) => (s[i - 1] === t[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]))

  /** Asks for the cell that comes next. */
  const question = (i: number, j: number) => {
    if (i > s.length || j > t.length) return undefined
    const [up, left, slant] = [dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]]
    const same = s[i - 1] === t[j - 1]
    return ask(
      `Berikutnya baris ${s[i - 1]}, kolom ${t[j - 1]}. Atas ${up}, kiri ${left}, serong ${slant}. Berapa isinya?`,
      value(i, j),
      [slant + 1, up, left, slant, Math.max(up, left) + 1],
      same ? `Hurufnya sama, jadi pasangan ini menyambung jawaban serong: ${slant} + 1.` : `Hurufnya berbeda, jadi salah satunya tidak dipakai: ambil yang lebih besar dari ${up} dan ${left}.`,
    )
  }

  yield { ...show('init', 'Dengan string kosong tidak ada huruf bersama, jadi baris dan kolom pertama 0.', () => undefined), ask: question(1, 1) }
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const from = sources(i, j)
      const same = s[i - 1] === t[j - 1]
      dp[i][j] = value(i, j)
      yield {
        ...show(
          same ? 'match' : 'skip',
          same ? `${s[i - 1]} = ${t[j - 1]}: pasangkan, nilai serong + 1 = ${dp[i][j]}.` : `${s[i - 1]} ≠ ${t[j - 1]}: ambil yang terbesar dari atas dan kiri, ${dp[i][j]}.`,
          (r, c) => (r === i && c === j ? 'active' : is(from, r, c) ? 'candidate' : undefined),
        ),
        ask: j < t.length ? question(i, j + 1) : question(i + 1, 1),
      }
    }
  }

  const taken: Spot[] = []
  let common = ''
  let [i, j] = [s.length, t.length]
  while (i > 0 && j > 0) {
    const now: Spot = [i, j]
    const same = s[i - 1] === t[j - 1]
    if (same) {
      taken.push(now)
      common = s[i - 1] + common
    }
    const up = dp[i - 1][j] >= dp[i][j - 1]
    yield show(
      same ? 'take' : 'back',
      same ? `Telusuri mundur: ${s[i - 1]} dipakai, lalu bergerak serong. Sejauh ini "${common}".` : `Telusuri mundur: hurufnya berbeda, ikuti nilai yang lebih besar ke ${up ? 'atas' : 'kiri'}.`,
      (r, c) => (is(taken, r, c) ? 'done' : is([now], r, c) ? 'active' : undefined),
    )
    if (same) [i, j] = [i - 1, j - 1]
    else if (up) i--
    else j--
  }
  yield show('end', common ? `Subsequence bersama terpanjang: "${common}", panjangnya ${common.length}.` : 'Tidak ada huruf yang sama, jadi panjangnya 0.', (r, c) => (is(taken, r, c) ? 'done' : undefined))
  return common
}
