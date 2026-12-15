import { memo, useEffect, useRef, type RefObject } from 'react'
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
  start: number | null
  duration: number
  finished: boolean
}
export const Track = memo(function Track({
  player,
  ghost,
  start,
  duration,
  finished,
}: Props) {
  const rival = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const car = rival.current
    move(car, finished ? ghost.length : 0)
    if (!ghost.length || start === null || finished) return
    let index = 0
    let frame: number
    function playback() {
      const elapsed = Math.min(performance.now() - start!, duration)
      const previous = index
      while (index < ghost.length && ghost[index] <= elapsed) index++
      if (index !== previous) move(car, index)
      if (index < ghost.length && elapsed < duration)
        frame = requestAnimationFrame(playback)
    }
    playback()
    return () => cancelAnimationFrame(frame)
  }, [ghost, start, duration, finished])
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
              Ghost
              <img alt="Personal best ghost" src="/ghost.png" />
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
})
