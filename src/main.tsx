import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import {
  Trophy,
  Github,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Music,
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
import { course, newRun, paceGhost, practice, score } from './engine'
import { best, load, save } from './storage'
import { Track, track, move } from './Track'
import { Typing } from './Typing'
import { Results } from './Results'
import { useRaceAudio } from './audio'
import FaultyTerminal from './FaultyTerminal'
import LetterGlitch from './LetterGlitch'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './style.css'

const RacingTerminal = memo(FaultyTerminal)
const IdleBackground = memo(function IdleBackground() {
  return (
    <LetterGlitch
      className="race-background"
      aria-hidden="true"
      glitchColors={['#ffffff', '#b99aff']}
      baseColor="#c7b8ff"
      fontFamily="'JetBrains Mono Variable', monospace"
      glitchAmount={0.35}
      speed={0.75}
      flow={0.5}
      clickEffect="tear"
      centerFade={0.6}
      dpr={1}
    />
  )
})

function key(mode: Mode, offset: number) {
  return `type-racing:${track.id}:${modes[mode].id}:${offset}:${modes[mode].phrases}`
}
function App() {
  const [mode, setMode] = useState<Mode>('speed')
  const [offset, setOffset] = useState(0)
  const [run, setRun] = useState(() => newRun(course('speed', 0)))
  const [ghost, setGhost] = useState(() => best(load(key('speed', 0))))
  const [record, setRecord] = useState(ghost.at(-1)?.ms)
  const [reviewing, setReviewing] = useState(false)
  const [saved, setSaved] = useState(true)
  const [phase, setPhase] = useState<
    'ready' | 'countdown' | 'running' | 'finished'
  >('ready')
  const [start, setStart] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [count, setCount] = useState(settings.countdown)
  const audio = useRaceAudio(phase, count, start)
  const pulse = useRef<
    ((event: 'start' | 'key' | 'shift' | 'error') => void) | null
  >(null)
  const player = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const ready = phase === 'ready',
    finished = phase === 'finished',
    running = phase === 'running'
  const paceWpm = reviewing ? settings.practicePace : modes[mode].paceWpm
  const timeline = useMemo(
    () => (ghost.length ? ghost : paceGhost(run.prompts, paceWpm)),
    [ghost, run, paceWpm],
  )
  const stats = score(run, elapsed)
  const seconds = Math.floor(elapsed / 1000)
  useEffect(() => {
    if (running) pulse.current?.('start')
  }, [running])
  function reset(
    next: Mode,
    review?: Prompt[],
    index = next === mode ? offset : 0,
  ) {
    setMode(next)
    setOffset(index)
    setRun(newRun(review ?? course(next, index)))
    const leader = best(load(key(next, index)))
    setRecord(leader.at(-1)?.ms)
    setGhost(review ? [] : leader)
    setReviewing(!!review)
    setElapsed(0)
    setCount(settings.countdown)
    setStart(null)
    setPhase('ready')
    move(player.current, 0)
  }
  function finish(ms: number) {
    setElapsed(ms)
    setPhase('finished')
    if (!reviewing) {
      setSaved(save(key(mode, offset), run.progress))
      setRecord(Math.min(record ?? Infinity, ms))
    } else setSaved(true)
  }
  function begin(review?: Prompt[]) {
    reset(mode, review)
    audio.prepare()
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
      setPhase('running')
      setElapsed(ms)
    }
    const timer = setInterval(tick, 100)
    return () => clearInterval(timer)
  }, [start, finished])
  useEffect(() => {
    if (phase === 'countdown' || phase === 'running')
      input.current?.focus({ preventScroll: true })
  }, [phase])
  function adjust(toggle: () => void) {
    toggle()
    if (!ready && !finished) input.current?.focus({ preventScroll: true })
  }
  const musicLabel = audio.music ? 'Mute music' : 'Enable music'
  const soundLabel = audio.sound ? 'Mute all audio' : 'Enable audio'
  const controls = (
    <>
      <button
        className="icon"
        disabled={!audio.sound}
        aria-label={musicLabel}
        title={musicLabel}
        onClick={() => adjust(audio.toggleMusic)}
      >
        <Music className={audio.music ? '' : 'music-off'} />
      </button>
      <button
        className="icon"
        aria-label={soundLabel}
        title={soundLabel}
        onClick={() => adjust(audio.toggleSound)}
      >
        {audio.sound ? <Volume2 /> : <VolumeX />}
      </button>
    </>
  )
  return (
    <>
      {ready || finished ? (
        <IdleBackground />
      ) : (
        <RacingTerminal
          className="race-background"
          aria-hidden="true"
          pulseRef={pulse}
          tint="#b99aff"
          glyphs="blocks"
          scale={1.5}
          digitSize={1.2}
          timeScale={0.3}
          brightness={0.75}
          mouseStrength={0.5}
          curvature={0.1}
          dpr={0.75}
          clickEffect="glitch"
        />
      )}
      <header>
        <div className="wrap bar">
          <h1>
            <i />
            Type<span>Racing</span>
          </h1>
          <div className="best">
            <Trophy size={18} /> <span>Personal best</span>{' '}
            <b>
              {record === undefined ? '—' : `${(record / 1000).toFixed(2)}s`}
            </b>
          </div>
          {controls}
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
            timeline={timeline}
            personal={ghost.length > 0}
            paceWpm={paceWpm}
            start={running ? start : null}
            finishTime={finished ? elapsed : null}
            ghostFinished={elapsed >= timeline.at(-1)!.ms}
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
            finish={finish}
            feedback={(event) => {
              pulse.current?.(event)
              if (event !== 'key') audio.feedback(event)
            }}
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
                <div className="mobile-audio">{controls}</div>
              </>
            )}
          </div>
        </div>
        {finished && (
          <Results
            run={run}
            duration={elapsed}
            ghostTime={timeline.at(-1)!.ms}
            next={() =>
              reset(
                mode,
                undefined,
                (offset + modes[mode].phrases) % modes[mode].prompts.length,
              )
            }
            saved={saved}
            again={() => begin()}
            review={() => begin(practice(run))}
            back={() => reset(mode)}
          />
        )}
      </main>
      <footer>
        <span>
          Built by{' '}
          <a
            href="https://github.com/yassine-mathlouthi"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Yassine Mathlouthi’s GitHub profile"
          >
            Yassine Mathlouthi <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </span>
        <a
          href="https://github.com/yassine-mathlouthi/Learn-english"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={16} aria-hidden="true" /> GitHub
        </a>
      </footer>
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
          Press Enter to start. Complete {modes.speed.phrases} sentences in
          Speed Race or fill {modes.english.phrases} blanks in English Race. The
          clock tracks your time. You can finish even if the ghost crosses
          first.
        </p>
        <p>
          Every correct character advances your car. After a typo, just type the
          highlighted character to continue. Five correct characters count as
          one word.
        </p>
        <p>
          The silver ghost sets a steady pace until you record a run, then
          follows your personal best in this mode. After a race, practice missed
          words by completing the sentences you missed. Practice doesn’t affect
          your record.
        </p>
        <p>Press Escape to exit a race.</p>
      </dialog>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
