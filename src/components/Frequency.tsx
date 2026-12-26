/** Four dots that show how often a topic appears in contests. The label says the same in words. */
import { FREQUENCIES, frequencyOf } from '../contests.ts'

export function Dots({ level }: { level: number }) {
  return (
    <span className="dots" role="img" aria-label={FREQUENCIES[level]} title={FREQUENCIES[level]}>
      {[1, 2, 3, 4].map((n) => (
        <i key={n} data-on={n <= level || undefined} />
      ))}
    </span>
  )
}

export const Frequency = ({ id }: { id: string }) => <Dots level={frequencyOf(id)} />
