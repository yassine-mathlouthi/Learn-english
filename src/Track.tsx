import { memo, useEffect, useMemo, useRef, type RefObject } from 'react'
import { MapPin } from 'lucide-react'
import { tracks } from './content'
import './track.css'

export const track = tracks[0]

export function move(car: HTMLDivElement | null, count: number) {
  if (!car) return
  // Keep increasing distance even for unusually fast runs.
  car.style.transform = `translateX(${100 * (1 - Math.exp(-count / track.pace))}%)`
  car.dataset.distance = String(count)
}

type Props = {
  player: RefObject<HTMLDivElement | null>
  ghost: number[]
  paceWpm: number
  start: number | null
  duration: number
  finished: boolean
}
export const Track = memo(function Track({
  player,
  ghost,
  paceWpm,
  start,
  duration,
  finished,
}: Props) {
  const rival = useRef<HTMLDivElement>(null)
  const timeline = useMemo(() => {
    if (ghost.length) return ghost
    const interval = 12000 / paceWpm
    return Array.from({ length: Math.floor(duration / interval) }, (_, i) => (i + 1) * interval)
  }, [ghost, paceWpm, duration])
  useEffect(() => {
    const car = rival.current
    move(car, finished ? timeline.length : 0)
    if (start === null || finished) return
    let index = 0
    let frame: number
    function playback() {
      const elapsed = Math.min(performance.now() - start!, duration)
      const previous = index
      while (index < timeline.length && timeline[index] <= elapsed) index++
      if (index !== previous) move(car, index)
      if (index < timeline.length && elapsed < duration)
        frame = requestAnimationFrame(playback)
    }
    playback()
    return () => cancelAnimationFrame(frame)
  }, [timeline, start, duration, finished])
  return (
    <section className="track" aria-label={track.name}>
      <div
        className="sky"
        style={{ backgroundImage: `url(${track.landscape})` }}
      >
        <span>
          <MapPin size={15} />
          {track.name}
        </span>
      </div>
      <div className="road">
        <div className="lane">
          <div className="car" ref={player}>
            <figure>
              You
              <img alt="Player car" src="/player.png" />
            </figure>
          </div>
        </div>
        <div className="lane">
          <div className="car rival" ref={rival}>
            <figure>
              {ghost.length ? 'Best ghost' : 'Pace ghost'}
              <img alt={ghost.length ? 'Personal best ghost' : `${paceWpm} WPM pace ghost`} src="/ghost.png" />
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
})
