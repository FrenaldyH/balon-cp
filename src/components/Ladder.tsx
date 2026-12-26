/** Practice problems of one topic, from the first try up to the World Finals. */
import { PRACTICE_LEVELS } from '../curriculum.ts'
import type { Problem } from '../engine/types.ts'
import { toggleAc, useProgress } from '../progress.ts'
import { Balloon } from './Balloon.tsx'

/** Link that opens a judge in a new tab. */
export function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

function Row({ p }: { p: Problem }) {
  const done = Boolean(useProgress().ac[p.url])
  return (
    <li>
      <button type="button" className="ac" aria-pressed={done} aria-label={`${p.name}: sudah AC`} title={done ? 'Batalkan tanda AC' : 'Tandai sudah AC'} onClick={() => toggleAc(p.url)}>
        <Balloon filled={done} size={36} />
      </button>
      <div>
        <p className="problem">
          <Out href={p.url}>{p.name}</Out>{' '}
          <span>
            {p.judge}
            {p.rating ? `, rating ${p.rating}` : ''}
          </span>
        </p>
        <p>{p.note}</p>
        <p className="via">
          Rujukan: <Out href={p.via.url}>{p.via.label}</Out>
        </p>
      </div>
    </li>
  )
}

export function Ladder({ problems }: { problems: Problem[] }) {
  return (
    <ol className="ladder">
      {PRACTICE_LEVELS.map((name, i) => {
        const list = problems.filter((p) => p.level === i + 1)
        return (
          <li key={name}>
            <h3>{name}</h3>
            {list.length ? (
              <ul>
                {list.map((p) => (
                  <Row key={p.url} p={p} />
                ))}
              </ul>
            ) : (
              <p className="none">Belum ada soal yang terbukti memakai topik ini.</p>
            )}
          </li>
        )
      })}
    </ol>
  )
}
