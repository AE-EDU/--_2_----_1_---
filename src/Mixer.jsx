import React, { useEffect, useState } from 'react'
import { ThemeSwitch } from './ThemeSwitch.jsx'
import { VoicePanel } from './VoicePanel.jsx'
import { ParameterSlider, formatDb } from './ParameterSlider.jsx'
import {
  chords,
  melodies,
  rhythms,
  tempoRange,
  formatShift,
  MAX_DRUM_SHIFT
} from './patterns.js'

const tempo = {
  label: 'Темп',
  ...tempoRange,
  format: (value) => value + ' BPM'
}
const volume = {
  label: 'Общая громкость',
  min: -36,
  max: 0,
  step: 1,
  format: formatDb
}

function OutputMeter({ engine }) {
  const [level, setLevel] = useState(-Infinity)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) setLevel(Math.round(engine.getLevel()))
    }, 80)
    return () => clearInterval(timer)
  }, [engine])
  const position = Math.min(1, Math.max(0, (level + 45) / 48))
  return (
    <div
      className="vu"
      role="meter"
      aria-label="Уровень выхода"
      aria-valuemin={-45}
      aria-valuemax={3}
      aria-valuenow={Math.max(-45, Math.min(3, level))}
    >
      <svg viewBox="0 0 202 72" aria-hidden="true">
        <path
          d="M22 46Q101 -9 180 46"
          fill="none"
          stroke="#351710"
          strokeWidth="2"
        />
        <path
          d="M146 29Q164 34 180 46"
          fill="none"
          stroke="#a51a08"
          strokeWidth="3"
        />
        {Array.from({ length: 29 }, (_, i) => {
          const x = 22 + (158 * i) / 28
          const y = 46 - ((110 * i) / 28) * (1 - i / 28)
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x + (x - 101) * 0.046}
              y2={y - (i % 4 ? 4 : 8)}
              stroke={i >= 22 ? '#a51a08' : '#351710'}
              strokeWidth={i % 4 ? 1 : 2}
            />
          )
        })}
        <g textAnchor="middle" fill="#401a0c" fontSize="11">
          <text x="15" y="33">
            −45
          </text>
          <text x="50" y="15">
            −30
          </text>
          <text x="101" y="10">
            −18
          </text>
          <text x="150" y="16">
            −6
          </text>
          <text x="189" y="34" fill="#b01c0f">
            +3
          </text>
          <text x="101" y="42" fontSize="17" fontWeight="900">
            VU
          </text>
        </g>
        <path
          className="needle"
          d="M99 81L101 12L103 81Z"
          fill="#b61908"
          style={{ transform: 'rotate(' + (position * 124 - 62) + 'deg)' }}
        />
        <circle cx="101" cy="82" r="20" fill="#24120b" />
      </svg>
    </div>
  )
}

function Selector({ label, items, value, onChange, pending, disabled }) {
  return (
    <label className="selector" data-waiting={pending}>
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        disabled={disabled}
      >
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
    </label>
  )
}

function Mode({ voice, engine }) {
  return (
    <Selector
      label={voice.name}
      value={voice.mode}
      items={voice.modes.map(([id, name]) => ({ id, name }))}
      onChange={(value) => engine.setVoice(voice.id, 'mode', value)}
    />
  )
}

function ScoreControls({ score, next, engine, panels, locked }) {
  return (
    <div className="registrations">
      <Selector
        label="Мелодия"
        items={melodies}
        value={next.melody}
        pending={score.melody !== next.melody}
        disabled={locked}
        onChange={(id) => engine.setScore('melody', id)}
      />
      <Mode voice={panels.find((v) => v.id === 'saxophone')} engine={engine} />
      <Selector
        label="Ритм"
        items={rhythms}
        value={next.rhythm}
        pending={score.rhythm !== next.rhythm}
        disabled={locked}
        onChange={(id) => engine.setScore('rhythm', id)}
      />
      <Mode voice={panels.find((v) => v.id === 'snare')} engine={engine} />
      <div
        className="shift-buttons"
        role="group"
        aria-label="Сдвиг малого и хэта"
      >
        <span>Сдвиг</span>
        <button
          disabled={locked || next.shift === -MAX_DRUM_SHIFT}
          aria-label="Раньше"
          onClick={() => engine.setScore('shift', next.shift - 1)}
        >
          ↓
        </button>
        <button
          disabled={locked}
          aria-label="Сбросить сдвиг"
          data-waiting={next.shift !== score.shift}
          onClick={() => engine.setScore('shift', 0)}
        >
          {formatShift(next.shift)}
        </button>
        <button
          disabled={locked || next.shift === MAX_DRUM_SHIFT}
          aria-label="Позже"
          onClick={() => engine.setScore('shift', next.shift + 1)}
        >
          ↑
        </button>
      </div>
    </div>
  )
}

export function Mixer({
  engine,
  space,
  panels,
  frame,
  mix,
  state,
  score,
  next,
  toggle,
  error,
  close
}) {
  const [motion, setMotion] = useState(space.enabled)
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const locked = state === 'tail' || state === 'stopping'
  const pending =
    score !== next || panels.some((voice) => voice.pending !== null)
  const status =
    state === 'starting'
      ? 'Загрузка…'
      : state === 'tail'
        ? 'Затухание'
        : state === 'ending'
          ? 'Финал'
          : pending
            ? 'Со след. такта'
            : frame
              ? 'Такт ' + (frame.bar + 1) + ' / 8'
              : 'Партии 1–6'
  return (
    <div className="console">
      <header className="console-head">
        <div className="console-brand">
          <strong>Сдвиг</strong>
          <h1>Микшер</h1>
        </div>
        <OutputMeter engine={engine} />
        <div className="console-tools">
          <ThemeSwitch
            theme={theme}
            onChange={(next) => {
              document.documentElement.dataset.theme = next
              setTheme(next)
            }}
          />
          <button
            className="hardware"
            aria-pressed={motion}
            onClick={() => {
              space.toggle()
              setMotion(space.enabled)
            }}
          >
            <i className="lamp" />
            Полёт
          </button>
          <button
            className="hardware return"
            onClick={close}
            title="К пульту · Esc"
          >
            К пульту ×
          </button>
        </div>
      </header>
      {error && <p role="alert">{error}</p>}
      <ScoreControls {...{ score, next, engine, panels, locked }} />
      <div className="strips">
        {panels.map((voice) => (
          <VoicePanel
            key={voice.id}
            {...{ voice, engine, frame, toggle, locked, score, next }}
          />
        ))}
      </div>
      <div className="phrase">
        <span role="status">{status}</span>
        <div className="harmony">
          {chords.map((name, i) => (
            <span key={i} className={frame?.bar === i ? 'current-chord' : ''}>
              {name}
            </span>
          ))}
        </div>
        <span>Круг {String(frame?.cycle || 1).padStart(2, '0')}</span>
      </div>
      <footer className="console-foot">
        <ParameterSlider
          id="tempo"
          control={tempo}
          value={mix.tempo}
          onChange={(value) => engine.setTempo(value)}
        />
        <ParameterSlider
          id="master"
          control={volume}
          value={mix.volume}
          onChange={(value) => engine.setVolume(value)}
        />
        <div className="console-actions">
          <button
            className="hardware"
            onClick={() => engine.reset()}
            disabled={state !== 'stopped'}
            title="Вернуть исходные настройки"
          >
            Сброс
          </button>
          <button
            className="hardware"
            aria-pressed={state === 'ending'}
            onClick={() => engine.finish()}
            disabled={!engine.playing}
          >
            {state === 'ending' ? 'Отмена финала' : 'Финал'}
          </button>
          <button className="hardware return" onClick={() => engine.stop()}>
            ■ Стоп
          </button>
        </div>
      </footer>
    </div>
  )
}
