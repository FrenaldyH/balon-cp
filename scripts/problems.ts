/**
 * Checks problems.json of every topic against the live lists: `pnpm problems`
 *
 * Codeforces pages refuse automated requests, so its public API is used instead.
 * Codeforces Gym, QOJ and other judges cannot be checked this way; the script counts and reports them.
 * Kattis does not allow automated access and is never contacted.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net'
import type { Problem } from '../src/engine/types.ts'

// Node gives up on an address after 250 ms by default, which is too short for a distant server.
setDefaultAutoSelectFamilyAttemptTimeout(5000)

const root = new URL('../src/topics/', import.meta.url)
const errors: string[] = []

/** Fetches with a time limit, and stops with a clear message when the site does not answer. */
async function get(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(40_000) })
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return res
}

const [api, cses] = await Promise.all([
  get('https://codeforces.com/api/problemset.problems').then((r) => r.json()),
  get('https://cses.fi/problemset/').then((r) => r.text()),
])
const cf = new Map<string, { name: string; rating?: number }>(
  api.result.problems.map((p: { contestId: number; index: string }) => [`${p.contestId}/${p.index}`, p]),
)
const tasks = new Set([...cses.matchAll(/\/problemset\/task\/(\d+)/g)].map((m) => m[1]))

let checked = 0
let other = 0
for (const id of readdirSync(root)) {
  const list: Problem[] = JSON.parse(readFileSync(new URL(`${id}/problems.json`, root), 'utf8'))
  for (const p of list) {
    const where = `${id}: ${p.name}`
    const c = p.url.match(/codeforces\.com\/contest\/(\d+)\/problem\/(\w+)/)
    const s = p.url.match(/cses\.fi\/problemset\/task\/(\d+)/)
    if (c) {
      const live = cf.get(`${c[1]}/${c[2]}`)
      if (!live) errors.push(`${where}: not on Codeforces`)
      else if (live.name !== p.name) errors.push(`${where}: Codeforces calls it "${live.name}"`)
      else if (live.rating !== p.rating) errors.push(`${where}: rating is ${live.rating}, file says ${p.rating}`)
      checked++
    } else if (s) {
      if (!tasks.has(s[1])) errors.push(`${where}: not on CSES`)
      checked++
    } else other++
  }
}
for (const e of errors) console.error(e)
console.log(`${checked} problems checked, ${errors.length} wrong. ${other} on judges that cannot be checked here.`)
process.exit(errors.length ? 1 : 0)
