import React, {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { chords, saxNotes, eighths } from './patterns.js'

const needle = 215
const spacing = 93
const pitch = (note) => 96 - saxNotes.indexOf(note) * 10

function Melody({ event, live }) {
  const width = live ? 55 : eighths[event.duration] * spacing - 22
  return (
    <rect
      x="-10"
      y={pitch(event.note) - 10}
      width={width}
      height="20"
      rx="10"
      fill={
        live ? 'currentColor' : event.velocity < 0.58 ? '#1a0e07' : '#820719'
      }
    />
  )
}

function Percussion({ event }) {
  return (
    <>
      {event.kick > 0 && <circle cy="200" r="11" fill="#190c08" />}
      {event.snare > 0 && <circle cy="170" r="12" />}
      {event.hat > 0 && (
        <path
          d="M-10 130l20 20m0-20l-20 20"
          fill="none"
          stroke="#1b0c08"
          strokeWidth="5"
        />
      )}
      {event.ride > 0 && (
        <circle cy="140" r="11" fill="none" stroke="#1b0c08" strokeWidth="4" />
      )}
    </>
  )
}

function SymbolForVoice({ id, event }) {
  if (id === 'saxophone') return <Melody event={event} />
  if (id === 'piano') return <path d="M-7 116l7 -6 7 6 -7 6Z" fill="#aa570f" />
  if (id === 'bass')
    return <rect x="-7" y="215" width="56" height="7" rx="3" fill="#5b230f" />
  return <Percussion event={event} />
}

const Events = memo(function Events({
  id,
  enabled,
  pending,
  pattern,
  upcoming,
  bar
}) {
  return Array.from({ length: 23 }, (_, i) => {
    const offset = i - 8
    const index = (bar * 8 + offset + pattern.length) % pattern.length
    const future = offset >= 8
    const event = (future ? upcoming : pattern)[index]
    if (!event) return null
    const active = future ? (pending ?? enabled) : enabled
    const waiting =
      future &&
      (pending !== null ||
        (active &&
          event !== pattern[index] &&
          Object.keys(event).some(
            (key) => event[key] !== pattern[index]?.[key]
          )))
    return (
      <g
        key={offset}
        transform={`translate(${offset * spacing} 0)`}
        opacity={active ? 1 : 0.22}
        className={waiting ? 'roll-pending' : ''}
      >
        <SymbolForVoice id={id} event={event} />
      </g>
    )
  })
})

function LiveMarks({ held, tempo }) {
  const [marks, setMarks] = useState([])
  const previous = useRef([])
  const counter = useRef(0)
  useEffect(() => {
    const hits = held.filter((key) => !previous.current.includes(key))
    previous.current = held
    if (!hits.length) return
    const additions = hits.map((key) => ({
      key,
      id: counter.current++,
      duration: (((needle + 40) / spacing) * 30) / tempo
    }))
    setMarks((list) => [...list, ...additions].slice(-24))
  }, [held, tempo])
  return (
    <g transform={`translate(${needle} 0)`} color="#f5420a" fill="currentColor">
      {marks.map(({ id, key, duration }) => (
        <g
          key={id}
          className="roll-trace"
          style={{ animationDuration: duration + 's' }}
          onAnimationEnd={() =>
            setMarks((list) => list.filter((mark) => mark.id !== id))
          }
        >
          {saxNotes.includes(key) ? (
            <circle cy={pitch(key)} r="9" />
          ) : (
            <Percussion event={{ [key]: 1 }} />
          )}
        </g>
      ))}
      <g className="roll-live">
        {held.map((key) =>
          saxNotes.includes(key) ? (
            <Melody key={key} event={{ note: key }} live />
          ) : (
            <Percussion key={key} event={{ [key]: 1 }} />
          )
        )}
      </g>
    </g>
  )
}

// MusicRoll — прокручивает партии относительно иглы по часам аудиодвижка.
export function MusicRoll({ engine, state, voices, bar, held, score, next }) {
  const track = useRef(null)
  useLayoutEffect(() => {
    if (['starting', 'tail', 'stopping'].includes(state)) return
    const group = track.current
    let frame
    const running = state === 'playing' || state === 'ending'
    const cycle = chords.length * 8
    function draw() {
      const step = running ? engine.getPosition() : 0
      const offset = ((step - bar * 8 + cycle * 1.5) % cycle) - cycle / 2
      group.setAttribute(
        'transform',
        `translate(${needle - offset * spacing} 0)`
      )
      if (running) frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [engine, state, bar])

  return (
    <svg
      className="music-roll"
      viewBox="0 0 780 224"
      preserveAspectRatio="none"
      aria-label="Партитура шести каналов"
      role="img"
    >
      {[31, 46, 61, 76, 91, 140, 170, 200].map((y) => (
        <path key={y} d={`M0 ${y}h780`} stroke="#2d160b" strokeWidth="1.8" />
      ))}
      <g ref={track} fill="#700813">
        {voices.map((voice) => (
          <Events
            key={voice.id}
            id={voice.id}
            enabled={voice.enabled}
            pending={voice.pending}
            pattern={score.tracks[voice.id]}
            upcoming={next.tracks[voice.id]}
            bar={bar}
          />
        ))}
      </g>
      <LiveMarks held={held} tempo={engine.settings.tempo} />
    </svg>
  )
}
