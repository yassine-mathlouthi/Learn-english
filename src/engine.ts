import { modes, type Mode, type Prompt } from './content'

export type Point = { ms: number; distance: number }

export function course(mode: Mode, offset: number) {
  const { prompts, phrases } = modes[mode]
  return Array.from(
    { length: phrases },
    (_, i) => prompts[(offset + i) % prompts.length],
  )
}

export function paceGhost(prompts: Prompt[], wpm: number): Point[] {
  const length = prompts.reduce((sum, p) => sum + options(p)[0].length, 0)
  return Array.from({ length }, (_, i) => ({
    ms: ((i + 1) * 12000) / wpm,
    distance: (i + 1) / length,
  }))
}

export type Run = {
  prompts: Prompt[]
  completed: number
  typed: string
  error: boolean
  attempts: number
  progress: Point[]
  mistakes: Map<string, Prompt>
}
export function newRun(prompts: Prompt[]): Run {
  return {
    prompts,
    completed: 0,
    typed: '',
    error: false,
    attempts: 0,
    progress: [],
    mistakes: new Map(),
  }
}
export function current(run: Run) {
  return run.prompts[Math.min(run.completed, run.prompts.length - 1)]
}
export function options(prompt: Prompt) {
  return prompt.answers ?? [prompt.text]
}
function remember(run: Run, prompt: Prompt, answer: string) {
  const before = answer.slice(0, run.typed.length)
  const after = answer.slice(run.typed.length)
  const word =
    (before.match(/[\w'-]+$/)?.[0] ?? '') +
      (after.match(/^[\w'-]+/)?.[0] ?? '') ||
    answer.slice(0, run.typed.length + 1).match(/[\w'-]+(?=\W*$)/)?.[0] ||
    answer.match(/[\w'-]+/)?.[0]
  if (word)
    run.mistakes.set(word.toLowerCase(), {
      text: prompt.answers ? prompt.text.replace('_', answer) : prompt.text,
    })
}
export function typeCharacter(run: Run, char: string, elapsed: number) {
  if (run.completed === run.prompts.length) return
  if (char === 'Backspace') {
    run.error = false
    return
  }
  if (char.length !== 1) return
  run.attempts++
  if (run.error) return
  const prompt = current(run)
  const answers = options(prompt)
  const next = run.typed + char
  if (!answers.some((answer) => answer.startsWith(next))) {
    run.error = true
    remember(
      run,
      prompt,
      answers.find((answer) => answer.startsWith(run.typed))!,
    )
    return
  }
  if (answers.includes(next)) {
    run.typed = ''
    run.completed++
  } else run.typed = next
  // Reserve equal track sections for blanks even when synonyms vary in length.
  const remaining = answers.filter((a) => a.startsWith(next))
  const fraction =
    run.typed.length / Math.max(...remaining.map((a) => a.length))
  run.progress.push({
    ms: elapsed,
    distance: (run.completed + fraction) / run.prompts.length,
  })
}
export function score(run: Run, ms: number) {
  return {
    wpm: Math.round((run.progress.length * 12000) / Math.max(ms, 1000)),
    accuracy: run.attempts
      ? Math.round((100 * run.progress.length) / run.attempts)
      : 100,
    completed: run.completed,
  }
}
export function practice(run: Run) {
  return [...new Set(Array.from(run.mistakes.values(), (p) => p.text))].map(
    (text) => ({ text }),
  )
}
