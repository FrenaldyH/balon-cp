/** Polygon area from signed triangles, then Pick's theorem for the points inside. */
import { cross, sides, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { PlanePanel, Step, Tone } from '../../engine/types.ts'

const num = (v: number) => String(v).replace('-', '−')
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** Returns twice the area, and the number of whole points strictly inside. */
export function* areaAndPoints(p: Point[]): Generator<Step, [number, number]> {
  const n = p.length
  let area = 0
  let border = 0
  let inside: number | '' = ''

  const show = (line: string, note: string, lit: number[] = [], extra: PlanePanel['lines'] = [], dots: Point[] = [], tone: Tone = 'active', end = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'plane',
        label: 'Titik sudut diberi nomor berurutan',
        points: [
          ...dots.map((q) => ({ id: `d${q.join()}`, x: q[0], y: q[1], tone: 'candidate' as const })),
          ...p.map((q, i) => ({ id: `${i}`, x: q[0], y: q[1], text: String(i + 1), tone: end ? ('done' as const) : lit.includes(i) ? tone : undefined })),
        ],
        lines: [...sides(p, () => (end ? 'done' : undefined)), ...extra],
      },
      {
        kind: 'array',
        label: 'Dua kali luas, titik di tepi, titik di dalam',
        slots: 3,
        cells: [
          { id: 'area', text: num(area), tone: line === 'triangle' && lit.length ? 'active' : undefined },
          { id: 'border', text: border || '', tone: line === 'side' && lit.length ? 'active' : undefined },
          { id: 'inside', text: inside, tone: end ? 'done' : undefined },
        ],
      },
    ],
  })

  yield show('triangle', 'Pecah poligon menjadi segitiga yang semuanya berpangkal di titik 1.')
  for (let i = 1; i + 1 < n; i++) {
    const value = cross(p[0], p[i], p[i + 1])
    const names = `1, ${i + 1}, ${i + 2}`
    const triangle: PlanePanel['lines'] = [[0, i], [i, i + 1], [i + 1, 0]].map(([a, b], k) => ({ id: `t${k}`, from: p[a], to: p[b], tone: value < 0 ? 'discard' : 'active' }))
    yield {
      ...show('triangle', `Segitiga ${names}. Ke arah mana jalurnya berbelok?`, [0, i, i + 1], triangle),
      ask: ask(
        `Cross product segitiga ${names} besarnya ${Math.abs(value)}. Ditambah atau dikurangi?`,
        value > 0 ? 'Ditambah' : value < 0 ? 'Dikurangi' : 'Tidak keduanya, luasnya nol',
        ['Ditambah', 'Dikurangi', 'Tidak keduanya, luasnya nol'],
        value > 0 ? 'Jalurnya berbelok ke kiri, jadi tandanya positif.' : value < 0 ? 'Jalurnya berbelok ke kanan, jadi tandanya negatif. Ini menghapus daerah yang dihitung berlebihan.' : 'Ketiga titiknya segaris.',
      ),
    }
    area += value
    yield show('triangle', `Tambahkan ${num(value)}: totalnya ${num(area)}.`, [0, i, i + 1], triangle)
  }
  yield show('area', `Dua kali luasnya ${Math.abs(area)}, jadi luasnya ${String(Math.abs(area) / 2).replace('.', ',')}.${area < 0 ? ' Tandanya negatif karena titiknya ditulis searah jarum jam.' : ''}`)

  for (let i = 0; i < n; i++) {
    const [a, b] = [p[i], p[(i + 1) % n]]
    const [dx, dy] = [Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])]
    const g = gcd(dx, dy)
    const dots = Array.from({ length: g - 1 }, (_, k): Point => [a[0] + ((b[0] - a[0]) / g) * (k + 1), a[1] + ((b[1] - a[1]) / g) * (k + 1)])
    const line = [{ id: 'now', from: a, to: b, tone: 'active' as const }]
    const name = `Sisi ${i + 1} ke ${((i + 1) % n) + 1}`
    const step = show('side', `${name}: selisih x ${dx}, selisih y ${dy}.`, [i, (i + 1) % n], line)
    yield { ...step, ask: ask(`${name} berselisih ${dx} dan ${dy}. Berapa titik bulat di situ, kalau hanya satu ujungnya dihitung?`, g, [g + 1, Math.max(dx, dy), Math.min(dx, dy), 1], `FPB(${dx}, ${dy}) = ${g}: sisi ini terbagi menjadi ${g} langkah bulat yang sama.`) }
    border += g
    yield show('side', `FPB(${dx}, ${dy}) = ${g}. Titik di tepi sejauh ini ${border}.`, [i, (i + 1) % n], line, dots)
  }
  const twice = Math.abs(area)
  inside = (twice - border + 2) / 2
  yield show('pick', `Teorema Pick: titik di dalam = (${twice} − ${border} + 2) / 2 = ${inside}.`, [], [], [], 'done', true)
  return [twice, inside]
}
