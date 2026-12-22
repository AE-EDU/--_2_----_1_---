import React, { useRef } from 'react'

export const formatDb = (value) =>
  `${value < 0 ? '−' : ''}${Math.abs(value)} дБ`
export const voiceControls = [
  {
    key: 'volume',
    label: 'Громкость',
    min: -36,
    max: 0,
    step: 1,
    format: formatDb
  },
  {
    key: 'pan',
    label: 'Панорама',
    min: -1,
    max: 1,
    step: 0.05,
    format: (value) =>
      value === 0
        ? 'Центр'
        : `${Math.round(Math.abs(value) * 100)}% ${value < 0 ? 'Л' : 'П'}`
  },
  {
    key: 'cutoff',
    label: 'Фильтр',
    min: 100,
    max: 8000,
    step: 100,
    format: (value) => `${(value / 1000).toLocaleString('ru-RU')} кГц`
  },
  {
    key: 'echo',
    label: 'Эхо',
    min: 0,
    max: 0.6,
    step: 0.01,
    format: (value) => `${Math.round(value * 100)}%`
  },
  {
    key: 'reverb',
    label: 'Пространство',
    min: 0,
    max: 1,
    step: 0.01,
    format: (value) => `${Math.round(value * 100)}%`
  }
]

export function ParameterSlider({ id, channel, control, value, onChange }) {
  const { key, label, min, max, step, format } = control
  const rotary = ['cutoff', 'echo', 'reverb'].includes(key)
  const drag = useRef(null)
  const fraction = (value - min) / (max - min)
  const title = channel ? channel + ' · ' + label : label
  function grab(event) {
    if (!rotary || event.button !== 0) return
    event.preventDefault()
    const input = event.currentTarget
    input.focus({ preventScroll: true })
    input.setPointerCapture(event.pointerId)
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      value
    }
  }
  function turn(event) {
    const from = drag.current
    if (from?.id !== event.pointerId) return
    const distance = from.y - event.clientY + event.clientX - from.x
    const raw = from.value + (distance * (max - min)) / 145
    const rounded = Number((Math.round(raw / step) * step).toFixed(3))
    onChange(Math.min(max, Math.max(min, rounded)))
  }
  return (
    <label
      className={'control ' + (rotary ? 'dial' : (key ?? 'master'))}
      htmlFor={id}
      title={title + ' · ' + format(value)}
      style={{
        '--turn': fraction * 270 - 135 + 'deg',
        '--fill': fraction * 100 + '%'
      }}
    >
      <span className="parameter-name">
        {key === 'reverb' ? 'Объём' : label}
      </span>
      <output htmlFor={id}>{format(value)}</output>
      <span className="mechanism">
        {rotary && <i aria-hidden="true" />}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={title}
          aria-valuetext={format(value)}
          aria-orientation={key === 'volume' ? 'vertical' : 'horizontal'}
          onPointerDown={grab}
          onPointerMove={turn}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onChange={(event) => onChange(event.target.valueAsNumber)}
        />
      </span>
    </label>
  )
}
