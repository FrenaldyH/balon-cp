/** Loads data that is split out of the first download: a topic, or all practice problems. */
import { useEffect, useState } from 'react'
import type { Problem, Raw, Topic } from '../engine/types.ts'
import { loadTopic } from '../topics.ts'

export function useTopic(id: string) {
  const [state, setState] = useState<{ id: string; topic?: Topic; failed?: boolean }>({ id })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    loadTopic(id).then(
      (topic) => live && setState({ id, topic }),
      () => live && setState({ id, failed: true }),
    )
    return () => {
      live = false
    }
  }, [id, attempt])
  // Until the new topic arrives, the old one must not be shown under the new address.
  const now = state.id === id ? state : { id }
  return { ...now, retry: () => (setState({ id }), setAttempt((a) => a + 1)) }
}

export function useProblems() {
  const [all, setAll] = useState<Record<string, Problem[]>>()
  useEffect(() => {
    // If this fails, the pages still work; only the counts and the ladder stay empty.
    import('../problems.ts').then((m) => setAll(m.PROBLEMS)).catch(() => setAll({}))
  }, [])
  return all
}

/** On a narrow screen the smaller sample is used, if the topic has one. */
export const startInput = (topic: Topic): Raw =>
  topic.sampleSmall && matchMedia('(max-width: 640px)').matches ? topic.sampleSmall : topic.sample
