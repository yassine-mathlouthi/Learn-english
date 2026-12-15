import { memo, useEffect, useRef, type RefObject } from 'react'
import type { Point } from './engine'
import { MapPin, Trophy, Flag } from 'lucide-react'
import { tracks } from './content'
import './track.css'

export const track = tracks[0]

export function move(car: HTMLDivElement | null, distance: number) {
  if (!car) return
  car.style.transform = `translateX(${100 * distance}%)`
  car.dataset.distance = String(distance)
}

type Props = {
  player: RefObject<HTMLDivElement | null>
  timeline: Point[]
  personal: boolean
  paceWpm: number
  start: number | null
  finishTime: number | null
  ghostFinished: boolean
}
export const Track = memo(function Track({
  player,
  timeline,
  personal,
  paceWpm,
  start,
  finishTime,
  ghostFinished,
}: Props) {
  const rival = useRef<HTMLDivElement>(null)
  const finished = finishTime !== null
  useEffect(() => {
    const car = rival.current
    if (start === null) {
      move(
        car,
        finishTime === null
          ? 0
          : (timeline.filter((p) => p.ms <= finishTime).at(-1)?.distance ?? 0),
      )
      return
    }
    let index = 0
    let frame: number
    function playback() {
      const elapsed = performance.now() - start!
      const previous = index
      while (index < timeline.length && timeline[index].ms <= elapsed) index++
      if (index !== previous) move(car, timeline[index - 1].distance)
      if (index < timeline.length) frame = requestAnimationFrame(playback)
    }
    playback()
    return () => cancelAnimationFrame(frame)
  }, [timeline, start, finishTime])
  return (
    <section
      className="track"
      aria-label={track.name}
      data-racing={start !== null}
      data-finished={finished}
    >
      <div className="sky">
        <div
          className="landscape"
          style={{
            backgroundImage: `url(${track.landscape})`,
            animationDuration: '60s',
          }}
        />
        <div className="guardrail" />
        {finished || ghostFinished ? (
          <Standings
            ghostFirst={ghostFinished}
            tied={finishTime === timeline.at(-1)!.ms}
          />
        ) : (
          <span>
            <MapPin size={15} />
            {track.name}
          </span>
        )}
      </div>
      <div className="road">
        <div className="lane">
          <div className="car" ref={player}>
            <figure>
              You
              <Vehicle />
            </figure>
          </div>
        </div>
        <div className="lane">
          <div className="car rival" ref={rival}>
            <figure>
              {personal ? 'Best ghost' : 'Pace ghost'}
              <Vehicle
                rival={
                  personal ? 'Personal best ghost' : `${paceWpm} WPM pace ghost`
                }
              />
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
})

function Standings({
  ghostFirst,
  tied,
}: {
  ghostFirst: boolean
  tied: boolean
}) {
  return (
    <div className="standings" role="status" aria-label="Race standings">
      <div className="ribbon">
        <Trophy /> {tied ? 'Tie' : '1st Place'}{' '}
        <b>{ghostFirst ? 'Ghost' : 'You'}</b>
      </div>
      <div className="ribbon">
        <Flag /> {tied ? 'Tie' : '2nd Place'}{' '}
        <b>{ghostFirst ? 'You' : 'Ghost'}</b>
      </div>
    </div>
  )
}

function Vehicle({ rival }: { rival?: string }) {
  return (
    <div className="vehicle">
      <img
        alt={rival ?? 'Player car'}
        src={rival ? '/ghost.png' : '/player.png'}
      />
      <i className="wheel" />
      <i className="wheel front" />
    </div>
  )
}
