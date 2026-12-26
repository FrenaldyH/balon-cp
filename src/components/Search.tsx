/** Topic search. Opens with "/" and uses the browser's own dialog, which traps focus and closes on Esc. */
import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { CURRICULUM, LEVELS, levelOf } from '../curriculum.ts'
import { built } from '../topics.ts'

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')

  const open = () => {
    setQuery('')
    dialog.current?.showModal()
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || (e.target as HTMLElement).closest('input, textarea, select, dialog')) return
      e.preventDefault()
      open()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  // Every word must appear somewhere in the names. Built topics come first.
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = CURRICULUM.filter((e) => {
    const text = `${e.title} ${e.alias} ${e.chapter}`.toLowerCase()
    return words.every((w) => text.includes(w))
  }).sort((a, b) => Number(built.has(b.id)) - Number(built.has(a.id)))
  const shown = words.length ? found.slice(0, 12) : found.filter((e) => built.has(e.id)).slice(0, 12)

  const goFirst = (e: SyntheticEvent) => {
    e.preventDefault()
    const first = shown.find((t) => built.has(t.id))
    if (!first) return
    dialog.current?.close()
    location.hash = `#/t/${first.id}`
  }

  return (
    <>
      <button type="button" className="search-open" onClick={open}>
        <span>Cari topik</span> <kbd>/</kbd>
      </button>
      <dialog ref={dialog} aria-label="Cari topik" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <form onSubmit={goFirst}>
          <input type="text" enterKeyHint="go" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Contoh: lintasan terpendek" aria-label="Nama topik" autoFocus />
          <button type="button" onClick={() => dialog.current?.close()}>
            Tutup
          </button>
        </form>
        <ul>
          {shown.map((e) => (
            <li key={e.id}>
              {built.has(e.id) ? (
                <a href={`#/t/${e.id}`} onClick={() => dialog.current?.close()}>
                  {e.title} <span>{LEVELS[levelOf(e.id)]}</span>
                </a>
              ) : (
                <p>
                  {e.title} <span>menyusul</span>
                </p>
              )}
            </li>
          ))}
        </ul>
        <p role="status">{words.length && !found.length ? `Tidak ada topik untuk "${query.trim()}". Coba nama Inggrisnya.` : ''}</p>
      </dialog>
    </>
  )
}
