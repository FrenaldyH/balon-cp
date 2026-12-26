/** Divide and conquer optimisation: the best cut never moves left, so half of the cuts can be skipped. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the lowest total cost of k groups, where a group costs its sum squared. */
export function* splitSquares(a: number[], k: number): Generator<Step, number> {
  const n = a.length
  const pre = [0]
  for (const v of a) pre.push(pre[pre.length - 1] + v)
  const price = (j: number, i: number) => (pre[i] - pre[j]) ** 2
  const upTo = (m: number) => Array.from({ length: m }, (_, i) => i + 1)
  const dp = upTo(k + 1).map((): number[] => [])
  const cut = upTo(k + 1).map((): number[] => [])

  /** Row g is being filled at column `mid`. Cuts from..to are allowed, `j` is the one looked at. */
  const show = (line: string, note: string, g = 0, mid = 0, from = 1, to = 0, j = 0, end = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: 'Kuning: kelompok lama. Oranye: kelompok baru',
        slots: n,
        cells: a.map((v, i) => ({ id: i, text: v, sub: i + 1, tone: end ? 'done' : i >= mid || !j ? undefined : i < j ? 'candidate' : 'active' })),
      },
      table('Biaya termurah untuk i elemen pertama', 'kelompok \\ i', upTo(n), upTo(k), (r, c) => dp[r + 1][c + 1] ?? '', (r, c) => {
        const [row, i] = [r + 1, c + 1]
        if (row === g && i === mid) return end ? 'done' : 'active'
        if (row !== g - 1 || i >= mid || end || i < g - 1) return undefined
        return i === j ? 'active' : i >= from && i <= to ? 'candidate' : 'discard'
      }),
    ],
  })

  for (let i = 1; i <= n; i++) {
    dp[1][i] = price(0, i)
    cut[1][i] = 0
  }
  yield show('first', 'Baris pertama: semua elemen menjadi satu kelompok, jadi biayanya jumlahnya dikuadratkan.')

  function* solve(g: number, lo: number, hi: number, optLo: number, optHi: number): Generator<Step> {
    if (lo > hi) return
    const mid = (lo + hi) >> 1
    const last = Math.min(mid - 1, optHi)
    const range = (p: number, q: number) => (p === q ? `Hanya ${p}` : `${p} sampai ${q}`)
    yield {
      ...show('mid', `Baris ${g}: hitung kolom ${mid} dulu, yang di tengah ${lo} sampai ${hi}.`, g, mid, optLo, last),
      ask: ask(
        `Batas terbaik kolom ${mid} ada di antara ${optLo} dan ${optHi}, dan harus sebelum ${mid}. Batas mana yang dicoba?`,
        range(optLo, last),
        [range(g - 1, mid - 1), range(optLo, mid - 1), range(g - 1, last)],
        optLo > g - 1 || last < mid - 1 ? 'Kolom tengah yang sudah dihitung membatasi pencarian ini, jadi batas di luarnya tidak perlu disentuh.' : 'Belum ada kolom lain yang membatasi, jadi semua batas sebelum kolom ini dicoba.',
      ),
    }
    let opt = optLo
    for (let j = optLo; j <= last; j++) {
      const total = dp[g - 1][j] + price(j, mid)
      const better = dp[g][mid] === undefined || total < dp[g][mid]
      if (better) {
        dp[g][mid] = total
        opt = j
      }
      yield show('scan', `Batas ${j}: ${dp[g - 1][j]} + ${pre[mid] - pre[j]}² = ${total}. ${better ? 'Terbaik sejauh ini.' : 'Tidak lebih murah.'}`, g, mid, optLo, last, j)
    }
    cut[g][mid] = opt
    if (lo < hi) yield show('split', `Batas terbaiknya ${opt}. Kolom di kiri ${mid} cukup mencoba sampai ${opt}, kolom di kanannya mulai dari ${opt}.`, g, mid, opt, opt)
    yield* solve(g, lo, mid - 1, optLo, opt)
    yield* solve(g, mid + 1, hi, opt, optHi)
  }
  for (let g = 2; g <= k; g++) {
    yield show('layer', `Baris ${g}: ${g} kelompok. Kelompok terakhir ditempel di belakang hasil baris ${g - 1}.`)
    yield* solve(g, g, n, g - 1, n - 1)
  }

  const groups: string[] = []
  for (let g = k, i = n; g >= 1; i = cut[g][i], g--) groups.unshift(a.slice(cut[g][i], i).join(' + '))
  yield show('end', `Biaya termurah ${dp[k][n]}, dengan kelompok: ${groups.join(' | ')}.`, k, n, 1, 0, 0, true)
  return dp[k][n]
}
