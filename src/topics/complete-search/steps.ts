/** Checks every pair of points and remembers the farthest one. */
import { ask } from '../../engine/run.ts'
import type { PlanePanel, Step } from '../../engine/types.ts'

export const nameOf = (i: number) => String.fromCharCode(65 + i)

export function* farthest(p: [number, number][]): Generator<Step, number> {
  const n = p.length
  let best = 0
  let champion: [number, number] | undefined

  const show = (line: string, note: string, now?: [number, number]): Step => {
    const lines: PlanePanel['lines'] = []
    if (champion) lines.push({ id: 'best', from: p[champion[0]], to: p[champion[1]], tone: 'done' })
    if (now) lines.push({ id: 'now', from: p[now[0]], to: p[now[1]], tone: 'active' })
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: `Jarak kuadrat terbesar sejauh ini: ${best}`,
          points: p.map(([x, y], i) => ({ id: nameOf(i), x, y, text: nameOf(i), tone: now?.includes(i) ? 'active' : champion?.includes(i) ? 'done' : undefined })),
          lines,
        },
      ],
    }
  }

  const pairs = p.flatMap((_, i) => p.slice(i + 1).map((__, k): [number, number] => [i, i + 1 + k]))
  const label = ([i, j]: [number, number]) => `${nameOf(i)} dan ${nameOf(j)}`
  yield {
    ...show('start', `Ada ${n} titik. Tidak ada trik: periksa semua pasangan, simpan yang terjauh.`),
    ask: ask(
      `Berapa pasangan yang harus diperiksa untuk ${n} titik?`,
      pairs.length,
      [n * n, n, n * (n - 1)],
      `Tiap titik punya ${n - 1} teman, dan tiap pasangan terhitung dua kali: ${n} × ${n - 1} / 2 = ${pairs.length}.`,
    ),
  }
  for (const [k, [i, j]] of pairs.entries()) {
    const [dx, dy] = [p[i][0] - p[j][0], p[i][1] - p[j][1]]
    const d = dx * dx + dy * dy
    const record = d > best
    if (record) [best, champion] = [d, [i, j]]
    const next = pairs[k + 1]
    yield {
      ...show('pair', `${label([i, j])}: ${Math.abs(dx)}² + ${Math.abs(dy)}² = ${d}. ${record ? 'Rekor baru.' : `Tidak melebihi ${best}.`}`, [i, j]),
      // Asked where the inner loop ends, because that is where people lose track.
      ask:
        next && next[0] !== i
          ? ask(
              'Pasangan mana yang diperiksa berikutnya?',
              label(next),
              [`${nameOf(next[0])} dan ${nameOf(0)}`, `${nameOf(next[0])} dan ${nameOf(next[0])}`],
              `j mulai dari i + 1, jadi pasangan yang sudah diperiksa dan pasangan dengan diri sendiri tidak pernah muncul.`,
            )
          : undefined,
    }
  }
  yield show('end', `Semua ${pairs.length} pasangan sudah diperiksa, jadi ${best} pasti yang terbesar. Tidak perlu bukti lain.`)
  return best
}
