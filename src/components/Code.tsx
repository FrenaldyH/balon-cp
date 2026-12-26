/** C++ with the running line lit. The markers are never shown or copied. */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { parseCode } from '../engine/code.ts'

/** Comments, strings, and keywords. Anything more needs a real highlighter. */
const TOKEN =
  /(\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:auto|bool|break|char|const|constexpr|continue|else|false|for|if|int|long|namespace|return|size_t|string|struct|true|using|vector|void|while)\b)/

function Line({ text }: { text: string }) {
  return text.split(TOKEN).map((part, i) =>
    i % 2 === 0 ? <Fragment key={i}>{part}</Fragment> : part.startsWith('//') ? <i key={i}>{part}</i> : /^["']/.test(part) ? <s key={i}>{part}</s> : <b key={i}>{part}</b>,
  )
}

export function Code({ code, line }: { code: string; line?: string }) {
  const lines = useMemo(() => parseCode(code), [code])
  const box = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState('')

  // Keeps the running line visible by scrolling the box only. Runs after every step, because the
  // height of the box can change while the line stays the same.
  useEffect(() => {
    const el = box.current
    const now = el?.querySelector<HTMLElement>('[data-now]')
    if (!el || !now || el.scrollHeight <= el.clientHeight) return
    const [top, height] = [now.offsetTop, now.offsetHeight]
    if (top < el.scrollTop + 20 || top + height > el.scrollTop + el.clientHeight - 20) {
      el.scrollTo({ top: top - (el.clientHeight - height) / 2 })
    }
  })

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(lines.map((l) => l.text).join('\n') + '\n')
      setCopied('Tersalin')
    } catch {
      setCopied('Browser menolak menyalin. Pilih kodenya lalu tekan Ctrl+C.')
    }
    setTimeout(() => setCopied(''), 4000)
  }

  return (
    <div className="code">
      <p className="code-bar">
        <span role="status">{copied || 'C++17'}</span>
        <button type="button" onClick={onCopy}>
          Salin
        </button>
      </p>
      <pre ref={box} tabIndex={0} aria-label="Kode C++">
        <code>
          {lines.map((l, i) => {
            // A long line wraps, and its rest starts four characters deeper than the line itself.
            const deep = `${l.text.search(/\S|$/) + 4}ch`
            return (
              <span
                key={i}
                className="line"
                style={{ paddingLeft: `calc(0.7rem + ${deep})`, textIndent: `-${deep}` }}
                data-now={(l.mark !== undefined && l.mark === line) || undefined}
              >
                <Line text={l.text} />
                {'\n'}
              </span>
            )
          })}
        </code>
      </pre>
    </div>
  )
}
