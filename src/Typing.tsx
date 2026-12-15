import { useReducer, type RefObject } from 'react'
import { Keyboard, Lightbulb } from 'lucide-react'
import { current, options, typeCharacter, type Run } from './engine'
import { move } from './Track'

type Props = {
  run: Run
  input: RefObject<HTMLInputElement | null>
  player: RefObject<HTMLDivElement | null>
  start: number | null
  finish: (ms: number) => void
  feedback: (event: 'key' | 'shift' | 'error') => void
  ready: boolean
  begin: () => void
}
export function Typing({
  run,
  input,
  player,
  start,
  finish,
  feedback,
  ready,
  begin,
}: Props) {
  const [, refresh] = useReducer((x) => x + 1, 0)
  const prompt = current(run)
  const target = options(prompt).find((a) => a.startsWith(run.typed))!
  const [prefix, suffix] = prompt.answers ? prompt.text.split('_') : ['', '']
  const cursor = run.typed.length
  function enter(char: string) {
    if (start === null) return
    const elapsed = performance.now() - start
    const completed = run.completed
    typeCharacter(run, char, elapsed)
    move(player.current, run.progress.at(-1)?.distance ?? 0)
    if (run.completed === run.prompts.length) finish(elapsed)
    else if (run.error) feedback('error')
    else if (run.completed !== completed) feedback('shift')
    else if (char !== 'Backspace') feedback('key')
    refresh()
  }
  return (
    <section
      className="panel typing"
      onClick={() => (ready ? begin() : input.current?.focus())}
    >
      <div className="label">
        <Keyboard size={19} /> Phrase {run.completed + 1} / {run.prompts.length}
        <span role="status">
          {run.error
            ? `Type ${target[cursor] === ' ' ? 'Space' : `“${target[cursor]}”`} to fix`
            : prompt.answers
              ? 'Fill the blank'
              : 'Type the sentence'}
        </span>
      </div>
      <div className="phrase" aria-hidden="true">
        {prefix}
        <span
          className={prompt.answers ? 'blank' : ''}
          style={
            prompt.answers
              ? {
                  width: `${Math.max(9, ...prompt.answers.map((a) => a.length))}ch`,
                }
              : undefined
          }
        >
          <span className="done">{run.typed}</span>
          <span className={run.error ? 'cursor wrong' : 'cursor'}>
            {prompt.answers && !run.error ? '_' : target[cursor]}
          </span>
          {prompt.answers
            ? '_'.repeat(Math.max(0, 4 - cursor - 1))
            : target.slice(cursor + 1)}
        </span>
        {suffix}
      </div>
      {prompt.hint && (
        <div className="hint">
          <Lightbulb size={16} />
          {prompt.hint}
        </div>
      )}
      <input
        ref={input}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-label={`${prompt.text.replace('_', 'blank')} ${prompt.hint ?? ''}`}
        defaultValue=" "
        tabIndex={ready ? -1 : 0}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Backspace') {
            e.preventDefault()
            enter('Backspace')
          }
        }}
        onInput={(e) => {
          const event = e.nativeEvent as InputEvent
          if (event.inputType === 'deleteContentBackward') enter('Backspace')
          else if (event.data?.length === 1) enter(event.data)
          // Leave a deletable character for software keyboards.
          e.currentTarget.value = ' '
          e.currentTarget.setSelectionRange(1, 1)
        }}
      />
    </section>
  )
}
