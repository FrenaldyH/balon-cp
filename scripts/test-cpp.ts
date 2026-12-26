/**
 * Tests the C++ shown on the pages: `pnpm test:cpp` (add topic names to run only those)
 *
 * tests/cpp/<id>.cpp includes src/topics/<id>/code.cpp and compares it with brute force, with
 * AddressSanitizer and UBSan on. A test whose files did not change since its last pass is skipped.
 */
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setPriority } from 'node:os'
import { promisify } from 'node:util'

/** Each compiler needs up to about 1 GB, so only two run together. */
const PARALLEL = 2
const FLAGS = ['-std=c++17', '-O1', '-g', '-Wall', '-Wextra', '-Wshadow', '-Werror', '-fsanitize=address,undefined', '-fno-sanitize-recover=all']

/** Memory limits for each test program. Without them, one endless push_back can fill the RAM and take the editor down. */
const LIMITS = { ...process.env, ASAN_OPTIONS: 'hard_rss_limit_mb=700:max_allocation_size_mb=512' }

/** Compilers and tests inherit this low CPU priority, so other programs stay responsive. */
setPriority(10)

const run = promisify(execFile)
const root = new URL('..', import.meta.url).pathname
const cache = `${root}.cache/`
mkdirSync(cache, { recursive: true })

const wanted = process.argv.slice(2)
const queue = readdirSync(`${root}src/topics`).filter((id) => !wanted.length || wanted.includes(id))
let failed = 0

async function test(id: string) {
  const [test, code] = [`${root}tests/cpp/${id}.cpp`, `${root}src/topics/${id}/code.cpp`]
  if (!existsSync(test)) throw new Error('tests/cpp file is missing')
  const hash = createHash('sha256').update(FLAGS.join()).update(readFileSync(test)).update(readFileSync(code)).digest('hex')
  const stamp = `${cache}${id}.ok`
  if (existsSync(stamp) && readFileSync(stamp, 'utf8') === hash) return 'unchanged'
  await run('g++', [...FLAGS, test, '-o', `${cache}${id}`])
  const { stdout } = await run(`${cache}${id}`, { timeout: 60_000, env: LIMITS })
  writeFileSync(stamp, hash)
  return stdout.trim()
}

/** Takes topics from the shared queue until it is empty. */
async function worker() {
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      console.log(`ok    ${id}: ${await test(id)}`)
    } catch (e) {
      failed++
      const { stderr, message } = e as { stderr?: string; message: string }
      console.error(`FAIL  ${id}\n${(stderr || message).slice(0, 2000)}`)
    }
  }
}
await Promise.all(Array.from({ length: PARALLEL }, worker))
process.exit(failed ? 1 : 0)
