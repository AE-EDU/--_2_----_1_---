import React, { useEffect, useRef, useState } from 'react'
import {
  drumNames,
  saxNotes,
  soundingNote,
  MAX_DRUM_SHIFT,
  formatShift,
  melodies,
  rhythms,
  settings,
  tempoRange,
  chords
} from './patterns.js'
import { MusicRoll } from './MusicRoll.jsx'
import { PartSwitch } from './PartSwitch.jsx'

const letters = 'ASDFGHJKZXCV'
const keys = [...saxNotes, ...drumNames]
const labels = [...saxNotes, 'Бочка', 'Малый барабан', 'Хай-хэт', 'Райд']

function TempoWheel({ engine, tempo }) {
  const wheel = useRef(null)
  const drag = useRef(null)
  const angle =
    ((tempo - tempoRange.min) / (tempoRange.max - tempoRange.min) - 0.5) * 270

  useEffect(() => {
    const dial = wheel.current
    let distance = 0
    let last = 0
    function scroll(event) {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return
      event.preventDefault()
      if (event.timeStamp - last > 180 || distance * event.deltaY < 0)
        distance = 0
      last = event.timeStamp
      const pixels = event.deltaMode ? event.deltaY * 18 : event.deltaY
      distance += Math.max(-72, Math.min(72, pixels))
      const steps = Math.trunc(distance / 18)
      distance -= steps * 18
      if (steps) engine.setTempo(engine.settings.tempo - steps)
    }
    dial.addEventListener('wheel', scroll, { passive: false })
    return () => dial.removeEventListener('wheel', scroll)
  }, [engine])

  function grab(event) {
    if (event.button !== 0 || drag.current) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, y: event.clientY, tempo }
  }
  function turn(event) {
    const start = drag.current
    if (start?.id === event.pointerId)
      engine.setTempo(start.tempo + (start.y - event.clientY) / 3)
  }
  return (
    <div className="bpm" ref={wheel} style={{ '--turn': angle + 'deg' }}>
      <span className="tempo-value" aria-hidden="true">
        {tempo}
        <small>BPM</small>
      </span>
      <span className="tempo-wheel" aria-hidden="true">
        <i />
      </span>
      <input
        type="range"
        {...tempoRange}
        value={tempo}
        aria-label="Темп"
        aria-valuetext={tempo + ' BPM'}
        aria-keyshortcuts="- ="
        title="Темп · Прокрутка или тяни ↕ · Двойной щелчок — 88 BPM"
        onChange={(event) => engine.setTempo(event.target.valueAsNumber)}
        onPointerDown={grab}
        onPointerMove={turn}
        onLostPointerCapture={() => {
          drag.current = null
        }}
        onDoubleClick={() => engine.setTempo(settings.tempo)}
      />
    </div>
  )
}

function ShiftLever({ shift, engine, locked }) {
  const pointer = useRef(null)
  const [drag, setDrag] = useState(null)
  const target = engine.next.shift
  const value = drag ?? target
  function move(value) {
    engine.setScore('shift', value)
  }
  function grab(event) {
    if (pointer.current || event.button !== 0) return
    const el = event.currentTarget
    el.setPointerCapture(event.pointerId)
    pointer.current = {
      id: event.pointerId,
      y: event.clientY,
      start: target,
      increment: Math.max(10, el.offsetHeight * 0.115)
    }
  }
  function position(y) {
    const start = pointer.current
    const value = start.start + (start.y - y) / start.increment
    return Math.max(-MAX_DRUM_SHIFT, Math.min(MAX_DRUM_SHIFT, value))
  }
  function slide(event) {
    if (pointer.current?.id === event.pointerId)
      setDrag(position(event.clientY))
  }
  function release(event) {
    if (pointer.current?.id !== event.pointerId) return
    if (event.type === 'pointerup') {
      const distance = Math.abs(pointer.current.y - event.clientY)
      move(distance < 4 ? 0 : Math.round(position(event.clientY)))
    }
    pointer.current = null
    setDrag(null)
  }
  return (
    <>
      <button
        className="stick"
        type="button"
        disabled={locked}
        style={{ '--tilt': value }}
        aria-label="Рычаг сдвига, вперёд и назад"
        title="От себя ↑ · К себе ↓ · Нажать для сброса"
        onPointerDown={grab}
        onPointerMove={slide}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onClick={(event) => {
          if (!event.detail) move(0)
        }}
      >
        <span className="shaft" />
        <span className="knob" />
      </button>
      <button
        type="button"
        className="shift-value"
        onClick={() => move(0)}
        disabled={locked}
        aria-label="Сбросить сдвиг"
        title="В ноль · 0"
      >
        <span>Сдвиг</span>
        <output className={shift !== target ? 'waiting' : ''}>
          {formatShift(Math.round(value))}
        </output>
      </button>
      {[-1, 1].map((delta) => (
        <button
          key={delta}
          className={'wing-arrow ' + (delta < 0 ? 'earlier' : 'later')}
          type="button"
          aria-label={delta < 0 ? 'На восьмую раньше' : 'На восьмую позже'}
          title={delta < 0 ? 'К себе · −⅛ · ↓' : 'От себя · +⅛ · ↑'}
          disabled={locked || Math.abs(target + delta) > MAX_DRUM_SHIFT}
          onClick={() => move(target + delta)}
        >
          <svg viewBox="0 0 32 28" aria-hidden="true">
            <path d="M12 26V13H4L16 2l12 11h-8v13Z" />
          </svg>
        </button>
      ))}
    </>
  )
}

function Parts({ voices, engine, score, next, drums = false, locked, toggle }) {
  const property = drums ? 'rhythm' : 'melody'
  const choices = drums ? rhythms : melodies
  const index = choices.findIndex((item) => item.id === next[property])
  const label = drums ? 'Ритм' : 'Мелодия'
  return (
    <div className={drums ? 'part-drums' : 'part-melody'}>
      <button
        type="button"
        className="part-name"
        disabled={locked}
        title={'Сменить ' + (drums ? 'ритм' : 'мелодию')}
        onClick={() =>
          engine.setScore(property, choices[(index + 1) % choices.length].id)
        }
      >
        {label}
        <span className={score[property] !== next[property] ? 'waiting' : ''}>
          {choices[index].name} ›
        </span>
      </button>
      <div className="part-presets" role="group" aria-label={label}>
        {voices.map((voice) => (
          <PartSwitch
            key={voice.id}
            voice={voice}
            toggle={toggle}
            locked={locked}
            compact
          />
        ))}
      </div>
    </div>
  )
}

function Keyboard({
  engine,
  state,
  frame,
  voices,
  held,
  setHeld,
  audioError,
  toggle,
  openMixer,
  score
}) {
  const active = useRef(new Map())
  const [strike, setStrike] = useState(-1)
  const sax = voices[0]
  const step = frame?.step ?? -1
  const running = state === 'playing' || state === 'ending'
  const note =
    running && sax.enabled && soundingNote(score.tracks.saxophone, step)
  const beat = {}
  if (running && step === strike) {
    voices
      .filter((voice) => voice.drum && voice.enabled)
      .forEach((voice) => Object.assign(beat, score.tracks[voice.id][step]))
  }

  useEffect(() => {
    if (!running || step < 0) return
    setStrike(step)
    const timer = setTimeout(() => setStrike(-1), 145)
    return () => clearTimeout(timer)
  }, [running, step])

  function press(key) {
    if (['tail', 'stopping'].includes(engine.state)) return
    const previous = active.current.get(key)
    if (previous && !previous.timer) return
    clearTimeout(previous?.timer)
    active.current.set(key, { time: performance.now() })
    setHeld([...active.current.keys()])
    engine.press(key).catch(audioError)
  }

  function release(key) {
    const hit = active.current.get(key)
    if (!hit || hit.timer) return
    engine.release(key)
    hit.timer = setTimeout(
      () => {
        active.current.delete(key)
        setHeld([...active.current.keys()])
      },
      Math.max(0, 130 - (performance.now() - hit.time))
    )
  }

  function clear() {
    for (const [key, hit] of active.current) {
      clearTimeout(hit.timer)
      engine.release(key)
    }
    active.current.clear()
    setHeld([])
  }

  useEffect(() => {
    if (state === 'stopping' || state === 'tail') clear()
  }, [state])

  useEffect(() => {
    function keyDown(event) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.target.closest(
          'input:not([type=range]), textarea, [contenteditable=true]'
        )
      )
        return
      const code = event.code
      if (event.target.closest('select') && !/^Digit[1-6]$/.test(code)) return
      const index = code.startsWith('Key') ? letters.indexOf(code.slice(3)) : -1
      if (index >= 0) {
        event.preventDefault()
        if (!event.repeat) press(keys[index])
        return
      }

      if (/^Digit[1-6]$/.test(code)) {
        event.preventDefault()
        if (!event.repeat) toggle(engine.voices[Number(code.slice(-1)) - 1].id)
        return
      }
      if (['Minus', 'Equal', 'NumpadAdd', 'NumpadSubtract'].includes(code)) {
        event.preventDefault()
        const faster = code === 'Equal' || code === 'NumpadAdd'
        if (!event.repeat)
          engine.setTempo(engine.settings.tempo + (faster ? 4 : -4))
        return
      }
      if (code === 'KeyM') {
        if (!event.repeat) openMixer()
        return
      }
      if (code === 'Space') {
        event.preventDefault()
        if (!event.repeat) engine.stop()
      } else if (['ArrowDown', 'ArrowUp', 'Digit0'].includes(code)) {
        if (event.target.closest('input')) return
        event.preventDefault()
        if (event.repeat) return
        engine.setScore(
          'shift',
          code === 'Digit0'
            ? 0
            : engine.next.shift + (code === 'ArrowUp' ? 1 : -1)
        )
      }
    }
    function keyUp(event) {
      if (event.code.startsWith('Key'))
        release(keys[letters.indexOf(event.code.slice(3))])
    }
    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', clear)
      clear()
    }
  }, [engine])

  return [saxNotes, drumNames].map((group, section) => (
    <div
      key={section}
      className={section ? 'pads' : 'ivories'}
      role="group"
      aria-label={section ? 'Ударные' : 'Клавиши саксофона'}
    >
      {group.map((key, index) => {
        const i = keys.indexOf(key)
        const label = letters[i] + ' · ' + labels[i]
        const down = held.includes(key) || !!beat?.[key] || note === key
        return (
          <button
            key={key}
            type="button"
            className="performance-key"
            style={{
              '--slant':
                ((group.length - 1) / 2 - index) * (section ? 8 : 4.8) + 'deg'
            }}
            title={label}
            aria-label={label}
            aria-pressed={down}
            aria-keyshortcuts={letters[i]}
            onPointerDown={(e) => {
              if (e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              press(key)
            }}
            onPointerUp={() => release(key)}
            onPointerCancel={() => release(key)}
            onLostPointerCapture={() => release(key)}
            onClick={(e) => {
              if (e.detail !== 0) return
              press(key)
              setTimeout(() => release(key), 240)
            }}
          >
            <span>{letters[i]}</span>
          </button>
        )
      })}
    </div>
  ))
}

// Cockpit — связывает живую клавиатуру с переключателями партий и лентой.
export function Cockpit({
  engine,
  panels,
  score,
  next,
  mix,
  state,
  frame,
  toggle,
  audioError,
  openMixer
}) {
  const [held, setHeld] = useState([])
  const locked = state === 'tail' || state === 'stopping'
  const pending = score !== next || panels.some((v) => v.pending !== null)
  let status = 'Партии 1–6'
  if (state === 'starting') status = 'Загрузка…'
  else if (state === 'tail') status = 'Финал'
  else if (frame) {
    const phase = state === 'ending' ? 'Финал' : 'Круг ' + frame.cycle
    status = phase + ' · ' + (frame.bar + 1) + '/' + chords.length
  }

  const parts = { engine, score, next, locked, toggle }
  return (
    <div className="cockpit">
      <button
        type="button"
        className="open-mixer"
        onClick={openMixer}
        title="Микшер и эффекты · M"
      >
        <svg viewBox="0 0 24 20" aria-hidden="true">
          <path
            d="M1 4h22M1 10h22M1 16h22M7 1v6m10 0v6M9 13v6"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
        Микшер
      </button>
      <MusicRoll
        engine={engine}
        state={state}
        bar={frame?.bar ?? 0}
        held={held}
        voices={panels}
        score={score}
        next={next}
      />
      <div className="read-head" aria-hidden="true" />
      <Parts {...parts} voices={panels.filter((v) => !v.drum)} />
      <Parts {...parts} voices={panels.filter((v) => v.drum)} drums />
      <span
        className="roll-status"
        role="status"
        title={pending ? 'Смена со следующего такта' : undefined}
      >
        {status}
        {pending && ' →'}
        {frame && !locked && (
          <span className="beats" aria-hidden="true">
            {[0, 1, 2, 3].map((beat) => (
              <i
                key={beat}
                className={
                  Math.floor((frame.step % 8) / 2) === beat ? 'current' : ''
                }
              />
            ))}
          </span>
        )}
      </span>
      <button
        className="finish"
        type="button"
        disabled={!engine.playing}
        aria-label="Финал"
        aria-pressed={state === 'ending'}
        title={
          state === 'ending' ? 'Отменить финал' : 'Завершить на восьмом такте'
        }
        onClick={() => engine.finish()}
      >
        <span>Финал</span>
      </button>
      <button
        className="halt"
        type="button"
        title="Снять все партии · Пробел"
        aria-label="Стоп"
        onClick={() => engine.stop()}
        disabled={state === 'stopping'}
      >
        <span />
      </button>
      <TempoWheel engine={engine} tempo={mix.tempo} />
      <Keyboard
        engine={engine}
        state={state}
        voices={panels}
        frame={frame}
        held={held}
        setHeld={setHeld}
        audioError={audioError}
        toggle={toggle}
        openMixer={openMixer}
        score={score}
      />
      <ShiftLever shift={score.shift} engine={engine} locked={locked} />
    </div>
  )
}
