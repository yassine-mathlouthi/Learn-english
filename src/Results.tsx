import { RotateCcw, BookOpen } from 'lucide-react'
import { score, type Run } from './engine'

type Props = {
  run: Run
  duration: number
  saved: boolean
  again: () => void
  review: () => void
  back: () => void
}
export function Results({ run, duration, saved, again, review, back }: Props) {
  const { wpm, accuracy, completed } = score(run, duration)
  return (
    <section className="panel results" aria-live="polite">
      <h2>Race complete</h2>
      <div className="summary">
        {wpm} WPM · {accuracy}% accuracy · {completed} phrases completed
      </div>
      <p>Missed words: {[...run.mistakes.keys()].join(', ') || 'None'}</p>
      {!saved && (
        <p>Browser storage unavailable. This run could not be saved.</p>
      )}
      <div className="actions">
        <button className="primary" onClick={again}>
          <RotateCcw />
          Race again
        </button>
        {!!run.mistakes.size && (
          <button onClick={review}>
            <BookOpen />
            Practice Mistakes
          </button>
        )}
        <button onClick={back}>Back to start</button>
      </div>
    </section>
  )
}
