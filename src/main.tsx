import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import {
  Trophy,
  Volume2,
  VolumeX,
  CircleHelp,
  Timer,
  Gauge,
  Target,
  Zap,
  BookOpen,
  Flag,
  CornerDownLeft,
  RotateCcw,
  X,
} from 'lucide-react'
import { modes, settings, type Mode, type Prompt } from './content'
import { newRun, practice, score } from './engine'
import { best, load, save } from './storage'
import { Track, track, move } from './Track'
import { Typing } from './Typing'
import { Results } from './Results'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './style.css'

function key(mode: Mode) {
  return `type-racing:${track.id}:${modes[mode].id}`
}
const empty: number[] = []
function App() {
  const [mode, setMode] = useState<Mode>('speed')
  const [run, setRun] = useState(() => newRun(modes.speed.prompts))
  const [ghost, setGhost] = useState(() => best(load(key('speed'))))
  const [record, setRecord] = useState(ghost.length)
  const [reviewing, setReviewing] = useState(false)
  const [saved, setSaved] = useState(true)
  const [phase, setPhase] = useState<
    'ready' | 'countdown' | 'running' | 'finished'
  >('ready')
  const [start, setStart] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [count, setCount] = useState(settings.countdown)
  const [sound, setSound] = useState(true)
  const audio = useRef<AudioContext | null>(null)
  const player = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const ready = phase === 'ready',
    finished = phase === 'finished',
    running = phase === 'running'
  const duration =
    (reviewing ? settings.practiceSeconds : settings.seconds) * 1000
  const stats = score(run, elapsed)
  const seconds = Math.ceil((duration - elapsed) / 1000)
  function beep(frequency: number) {
    const ctx = audio.current
    if (!ctx || ctx.state !== 'running') return
    const osc = ctx.createOscillator(),
      gain = ctx.createGain()
    osc.frequency.value = frequency
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.23)
  }
  function reset(next: Mode, review?: Prompt[]) {
    setMode(next)
    setRun(newRun(review ?? modes[next].prompts))
    const leader = best(load(key(next)))
    setRecord(leader.length)
    setGhost(review ? empty : leader)
    setReviewing(!!review)
    setElapsed(0)
    setCount(settings.countdown)
    setStart(null)
    setPhase('ready')
    move(player.current, 0)
  }
  function begin(review?: Prompt[]) {
    reset(mode, review)
    if (sound && window.AudioContext) {
      audio.current ??= new AudioContext()
      void audio.current.resume()
    }
    // Reveal the input before the tap ends so mobile keyboards can open on replay.
    flushSync(() => {
      setStart(performance.now() + settings.countdown * 1000)
      setPhase('countdown')
    })
    input.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    function shortcuts(e: KeyboardEvent) {
      if (help.current?.open || e.repeat) return
      if (
        e.key === 'Enter' &&
        !(e.target instanceof HTMLButtonElement) &&
        (ready || finished)
      )
        begin()
      if (e.key === 'Escape' && !ready) reset(mode)
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  })
  useEffect(() => {
    if (start === null || finished) return
    const tick = () => {
      const ms = performance.now() - start
      if (ms < 0) {
        setCount(Math.ceil(-ms / 1000))
        return
      }
      if (ms >= duration) {
        clearInterval(timer)
        setElapsed(duration)
        setPhase('finished')
        if (!reviewing) {
          setSaved(save(key(mode), run.times))
          setRecord(Math.max(ghost.length, run.times.length))
        } else setSaved(true)
        return
      }
      setPhase('running')
      setElapsed(ms)
    }
    const timer = setInterval(tick, 100)
    return () => clearInterval(timer)
  }, [start, finished, duration, reviewing, run, mode, ghost])
  useEffect(() => {
    if (phase === 'countdown' || phase === 'running')
      input.current?.focus({ preventScroll: true })
  }, [phase])
  useEffect(() => {
    if (sound && !ready) beep(finished ? 1046 : running ? 880 : 440)
  }, [phase, count, sound])
  return (
    <>
      <header>
        <div className="wrap bar">
          <h1>
            <i />
            Type<span>Racing</span>
          </h1>
          <div className="best">
            <Trophy size={18} /> <span>Personal best</span>{' '}
            <b>
              {record ? Math.round((record * 12) / settings.seconds) : '—'} WPM
            </b>
          </div>
          <button
            className="icon"
            aria-label={sound ? 'Mute sound' : 'Enable sound'}
            onClick={() => setSound(!sound)}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="icon"
            disabled={!ready && !finished}
            aria-label="How to play"
            onClick={() => help.current?.showModal()}
          >
            <CircleHelp />
          </button>
        </div>
      </header>
      <main className="wrap" data-active={!ready && !finished}>
        <div className="toolbar">
          <nav aria-label="Race modes">
            {(['speed', 'english'] as const).map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                disabled={!ready && !finished}
                onClick={() => reset(m)}
              >
                {m === 'speed' ? <Zap /> : <BookOpen />}
                {modes[m].name}
              </button>
            ))}
          </nav>
          <div className="hud">
            <div>
              <Timer />
              Time
              <b>
                {Math.floor(seconds / 60)}:
                {String(seconds % 60).padStart(2, '0')}
              </b>
            </div>
            <div>
              <Gauge />
              WPM<b>{stats.wpm}</b>
            </div>
            <div>
              <Target />
              Accuracy<b>{stats.accuracy}%</b>
            </div>
          </div>
        </div>
        <div className="scene">
          <Track
            player={player}
            ghost={ghost}
            paceWpm={reviewing ? settings.practicePace : modes[mode].paceWpm}
            start={running ? start : null}
            duration={duration}
            finished={finished}
          />
          {phase === 'countdown' && (
            <strong role="status" key={count}>
              {count}
            </strong>
          )}
        </div>
        <div hidden={finished}>
          <Typing
            input={input}
            player={player}
            run={run}
            start={running ? start : null}
            duration={duration}
            ready={ready}
            begin={() => begin()}
          />
          <div className="actions">
            {ready ? (
              <button className="primary" onClick={() => begin()}>
                <Flag /> Start Race{' '}
                <kbd>
                  <CornerDownLeft size={15} />
                </kbd>
              </button>
            ) : (
              <>
                <button
                  onClick={() => begin(reviewing ? run.prompts : undefined)}
                >
                  <RotateCcw />
                  Restart
                </button>
                <button onClick={() => reset(mode)}>
                  <X />
                  Exit
                </button>
              </>
            )}
          </div>
        </div>
        {finished && (
          <Results
            run={run}
            duration={duration}
            saved={saved}
            again={() => begin()}
            review={() => begin(practice(run))}
            back={() => reset(mode)}
          />
        )}
      </main>
      <dialog ref={help}>
        <button
          className="icon"
          aria-label="Close"
          onClick={() => help.current?.close()}
        >
          <X />
        </button>
        <h2>How to play</h2>
        <p>
          Press Enter to start a {settings.seconds}-second race. Type the full
          sentence in Speed Race, or just the missing words in English Race.
        </p>
        <p>
          Every correct character advances your car. Press Backspace after a
          typo, then type the highlighted character. Five correct characters
          count as one word.
        </p>
        <p>
          The silver ghost sets a steady pace until you record a run, then
          follows your personal best in this mode. After a race,
          practice missed words in full sentences for {settings.practiceSeconds}{' '}
          seconds. Practice doesn’t affect your record.
        </p>
        <p>Press Escape to exit a race.</p>
      </dialog>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
