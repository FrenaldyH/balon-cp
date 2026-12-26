/**
 * Player
 *
 * Holds the current step index and the timer. With `guess` on, playback stops at a step that has
 * a question. Going forward by hand is never blocked: a learner may skip a question.
 */
import { useCallback, useEffect, useState } from 'react'
import type { Step } from './types.ts'

/** Time per step at speed 1. Transitions take 260 ms, so even speed 2 finishes each move. */
const STEP_MS = 1100

export function usePlayer(steps: Step[], guess: boolean, speed: number, startAt = 0) {
  const [index, setIndex] = useState(startAt)
  const [playing, setPlaying] = useState(false)
  /** Chosen option per step index. */
  const [answers, setAnswers] = useState<Record<number, number>>({})
  /** True after a manual move. Only then is the note announced to screen readers. */
  const [manual, setManual] = useState(false)

  // New input: start over, but keep the component mounted so keyboard focus stays where it was.
  const [seen, setSeen] = useState(steps)
  if (seen !== steps) {
    setSeen(steps)
    setIndex(0)
    setPlaying(false)
    setAnswers({})
  }

  const last = steps.length - 1
  const at = Math.min(index, last)
  const question = guess ? steps[at].ask : undefined
  const waiting = question !== undefined && answers[at] === undefined

  /** Playback waits at a question and stops at the end. */
  const running = playing && !waiting && at < last

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setIndex(at + 1), STEP_MS / speed)
    return () => clearTimeout(timer)
  }, [running, at, speed])

  /** Moves by hand and stops playback. */
  const go = useCallback(
    (to: number) => {
      setPlaying(false)
      setManual(true)
      setIndex(Math.max(0, Math.min(last, to)))
    },
    [last],
  )

  /** Plays or pauses. At the end it restarts, and at an unanswered question it skips the question. */
  const toggle = useCallback(() => {
    setManual(false)
    if (at >= last) {
      setAnswers({})
      setIndex(0)
      setPlaying(true)
      return
    }
    if (waiting) setIndex(at + 1)
    setPlaying(!running)
  }, [at, last, waiting, running])

  /** Records an answer and pauses, so there is time to read the explanation. */
  const answer = useCallback(
    (option: number) => {
      setPlaying(false)
      setAnswers((a) => ({ ...a, [at]: option }))
    },
    [at],
  )

  return { at, last, step: steps[at], playing: running, question, chosen: answers[at], manual, go, toggle, answer }
}
