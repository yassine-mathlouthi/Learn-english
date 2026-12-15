import type { Prompt } from './content'

export type Run = {
  prompts: Prompt[]
  completed: number
  typed: string
  error: boolean
  attempts: number
  times: number[]
  mistakes: Map<string, Prompt>
}
export function newRun(prompts: Prompt[]): Run {
  return {
    prompts,
    completed: 0,
    typed: '',
    error: false,
    attempts: 0,
    times: [],
    mistakes: new Map(),
  }
}
export function current(run: Run) {
  return run.prompts[run.completed % run.prompts.length]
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
  run.times.push(elapsed)
  if (answers.includes(next)) {
    run.typed = ''
    run.completed++
  } else run.typed = next
}
export function score(run: Run, ms: number) {
  return {
    wpm: Math.round((run.times.length * 12000) / Math.max(ms, 1000)),
    accuracy: run.attempts
      ? Math.round((100 * run.times.length) / run.attempts)
      : 100,
    completed: run.completed,
  }
}
export function practice(run: Run) {
  return [...new Set(Array.from(run.mistakes.values(), (p) => p.text))].map(
    (text) => ({ text }),
  )
}
