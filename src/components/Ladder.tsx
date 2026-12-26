/** Table of practice problems, in the way judges show them: status, name, judge, rating. */
import type { ReactNode } from 'react'
import type { Problem } from '../engine/types.ts'
import { toggleAc, useProgress } from '../progress.ts'

/** Link that opens a judge in a new tab. */
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

/** Codeforces rank of a rating. Its colour is one that people on judges already know. */
const RANKS: [from: number, name: string][] = [
  [2400, 'red'],
  [2100, 'orange'],
  [1900, 'violet'],
  [1600, 'blue'],
  [1400, 'cyan'],
  [1200, 'green'],
  [0, 'gray'],
]
const rank = (rating: number) => RANKS.find(([from]) => rating >= from)![1]

interface Props<P extends Problem> {
  groups: { title: string; list: P[] }[]
  /** Adds a column with the topics of a problem. */
  topics?: (p: P) => ReactNode
}

export function ProblemTable<P extends Problem>({ groups, topics }: Props<P>) {
  const { ac } = useProgress()
  const columns = topics ? 6 : 5
  return (
    <table className="list problems">
      <thead>
        <tr>
          <th className="status">Status</th>
          <th>Soal</th>
          <th className="judge">Judge</th>
          <th className="rating">Rating</th>
          {topics && <th className="tags">Topik</th>}
          <th className="hint">Petunjuk</th>
        </tr>
      </thead>
      {groups.map(({ title, list }) => (
        <tbody key={title}>
          <tr className="group">
            <th colSpan={columns} scope="rowgroup">
              {title}
            </th>
          </tr>
          {!list.length && (
            <tr>
              <td colSpan={columns} className="none">
                Belum ada soal terverifikasi untuk tingkat ini.
              </td>
            </tr>
          )}
          {list.map((p) => {
            const done = Boolean(ac[p.url])
            return (
              <tr key={p.url} data-ac={done || undefined}>
                <td className="status">
                  <button type="button" aria-pressed={done} aria-label={`${p.name}: sudah AC`} title={done ? 'Hapus status AC' : 'Tandai sebagai AC'} onClick={() => toggleAc(p.url)}>
                    {done ? 'AC' : '-'}
                  </button>
                </td>
                <td>
                  <Out href={p.url}>{p.name}</Out>
                  <small>{p.judge}</small>
                </td>
                <td className="judge">{p.judge}</td>
                <td className="rating">{p.rating && <span data-rank={rank(p.rating)}>{p.rating}</span>}</td>
                {topics && <td className="tags">{topics(p)}</td>}
                <td className="hint">
                  <details>
                    <summary>Petunjuk</summary>
                    <p>
                      {p.note} <Out href={p.via.url}>[{p.via.label}]</Out>
                    </p>
                  </details>
                </td>
              </tr>
            )
          })}
        </tbody>
      ))}
    </table>
  )
}
