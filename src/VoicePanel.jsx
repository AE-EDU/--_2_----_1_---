import React from 'react'
import {
  chords,
  getStepLabel,
  getUpcomingDrumAccents,
  MAX_DRUM_SHIFT
} from './patterns.js'
import { ParameterSlider, voiceControls } from './ParameterSlider.jsx'

function formatShift(value) {
  if (!value) return '0'
  return `${value > 0 ? '+' : '−'}${Math.abs(value)}/8`
}

function DrumShift({ voice, locked, onChange }) {
  const next = voice.pendingShift ?? voice.shift

  return (
    <div
      className="drum-shift"
      role="group"
      aria-label="Сдвиг малого барабана и хэта"
    >
      <div className="shift-title">
        <strong>Сдвиг акцентов</strong>
        <span>Малый и хэт</span>
      </div>
      <output id="drum-shift-value" aria-label="Текущий сдвиг">
        {formatShift(voice.shift)}
      </output>
      <div className="shift-buttons">
        <button
          type="button"
          id="shift-earlier"
          disabled={locked || next <= -MAX_DRUM_SHIFT}
          aria-label="Сдвинуть акценты на восьмую раньше"
          onClick={() => onChange(next - 1)}
        >
          ← ⅛
        </button>
        <button
          type="button"
          id="shift-reset"
          disabled={locked || next === 0}
          aria-label="Вернуть исходный ритм"
          onClick={() => onChange(0)}
        >
          В ноль
        </button>
        <button
          type="button"
          id="shift-later"
          disabled={locked || next >= MAX_DRUM_SHIFT}
          aria-label="Сдвинуть акценты на восьмую позже"
          onClick={() => onChange(next + 1)}
        >
          ⅛ →
        </button>
      </div>
    </div>
  )
}

function Pattern({ voice, frame, lastBarEnding }) {
  const step = frame?.step ?? -1
  const bar = frame?.bar ?? 0
  const pattern = frame?.pattern ?? voice.pattern
  const isDrums = voice.id === 'drums'
  const nextBar = frame ? (bar + 1) % chords.length : 0
  const nextMuted = voice.pendingMuted ?? voice.muted
  const showShift =
    isDrums && voice.pendingShift != null && !nextMuted && !lastBarEnding
  const accents = showShift ? getUpcomingDrumAccents(voice, nextBar) : []
  let caption = isDrums
    ? 'Б — бочка · М — малый · Р — райд · Х — хэт'
    : `Мелодическая фраза · ${chords.length} тактов`
  if (accents.some(Boolean)) {
    caption = `В рамке — акценты такта ${nextBar + 1} · М — малый · Х — хэт`
  }

  return (
    <>
      <div
        className={isDrums ? 'pattern drum-pattern' : 'pattern'}
        aria-label={`Партия голоса ${voice.name}`}
      >
        {Array.from({ length: 8 }, (_, index) => {
          const note = getStepLabel(voice, bar * 8 + index, pattern)
          const active = step >= 0 && step % 8 === index
          return (
            <span
              key={index}
              className={`step${active ? ' is-active' : ''}${note === '—' ? ' is-rest' : ''}`}
            >
              <span className="step-index">
                {index % 2 === 0 ? index / 2 + 1 : '·'}
              </span>
              <span className="step-note">{note}</span>
              {accents[index] && (
                <span
                  className="step-upcoming"
                  role="img"
                  aria-label={`Изменение акцента в такте ${nextBar + 1}, шаг ${index + 1}: ${accents[index]}`}
                >
                  {accents[index]}
                </span>
              )}
            </span>
          )
        })}
      </div>
      <p className="pattern-caption">{caption}</p>
    </>
  )
}

// VoicePanel — управление партией, тембром и обработкой одного голоса.
export function VoicePanel({
  voice,
  index,
  state,
  frame,
  engine,
  onParameter
}) {
  const locked = ['starting', 'stopping', 'tail'].includes(state)
  const lastBarEnding = state === 'ending' && frame?.bar === chords.length - 1
  const hasMuteRequest = voice.pendingMuted !== null
  const toggleMute = () =>
    engine.setVoice(voice.id, 'muted', !(voice.pendingMuted ?? voice.muted))
  let muteLabel = voice.muted ? 'Выключен' : 'Включён'
  const pending = []
  if (hasMuteRequest) {
    muteLabel = voice.pendingMuted ? 'Выключится…' : 'Включится…'
    pending.push(voice.pendingMuted ? 'голос затихнет' : 'голос вступит')
  }
  const selected = voice.variants.find(
    (item) => item.id === (voice.pendingVariant ?? voice.variant)
  )
  if (voice.pendingVariant) pending.push(selected.name)
  if (voice.pendingShift != null)
    pending.push(`сдвиг ${formatShift(voice.pendingShift)}`)

  return (
    <section
      className={`voice${voice.muted ? ' is-muted' : ''}`}
      data-voice={voice.id}
      aria-labelledby={`${voice.id}-title`}
    >
      <header className="voice-header">
        <div>
          <span className="voice-number">0{index + 1} / ГОЛОС</span>
          <h2 id={`${voice.id}-title`}>{voice.name}</h2>
          <p>{voice.description}</p>
        </div>
        <button
          type="button"
          className={`mute-button${hasMuteRequest ? ' is-pending' : ''}`}
          disabled={locked}
          aria-pressed={voice.muted}
          onClick={toggleMute}
          aria-label={
            hasMuteRequest
              ? `Отменить ${voice.pendingMuted ? 'выключение' : 'включение'} голоса ${voice.name}`
              : `${voice.muted ? 'Включить' : 'Выключить'} голос ${voice.name}`
          }
        >
          <span className="voice-dot" />
          <span className="mute-label">{muteLabel}</span>
        </button>
      </header>
      <div
        className="variant-control"
        role="group"
        aria-label={`Партия: ${voice.name}`}
      >
        {voice.variants.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            data-variant={id}
            disabled={locked}
            className={`variant-button${voice.pendingVariant === id ? ' is-pending' : ''}`}
            aria-pressed={id === voice.variant}
            onClick={() => engine.setVariant(voice.id, id)}
          >
            {name}
          </button>
        ))}
      </div>
      <p
        className="variant-status"
        role="status"
        data-pending={pending.length > 0}
      >
        {pending.length
          ? `${lastBarEnding ? 'При продолжении фразы' : 'Со следующего такта'}: ${pending.join(' · ')}`
          : `Партия: ${selected.name}`}
      </p>
      <Pattern voice={voice} frame={frame} lastBarEnding={lastBarEnding} />
      <div className="voice-options">
        <div className="mode-control">
          <label htmlFor={`${voice.id}-mode`}>
            {voice.id === 'saxophone' ? 'Характер' : 'Игра'}
          </label>
          <select
            id={`${voice.id}-mode`}
            value={voice.mode}
            onChange={(event) =>
              onParameter(voice.id, 'mode', event.target.value)
            }
          >
            {voice.modes.map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {voice.id === 'drums' && (
          <DrumShift
            voice={voice}
            locked={locked}
            onChange={(value) => engine.setDrumShift(value)}
          />
        )}
      </div>
      <div className="voice-controls">
        {voiceControls.map((control) => (
          <ParameterSlider
            key={control.key}
            className={control.wide ? 'control-wide' : ''}
            id={`${voice.id}-${control.key}`}
            control={control}
            value={voice[control.key]}
            onChange={(value) => onParameter(voice.id, control.key, value)}
          />
        ))}
      </div>
    </section>
  )
}
