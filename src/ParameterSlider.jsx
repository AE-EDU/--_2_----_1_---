import React from 'react'

export const formatDb = (value) =>
  `${value < 0 ? '−' : ''}${Math.abs(value)} дБ`
export const voiceControls = [
  {
    key: 'volume',
    label: 'Громкость',
    min: -36,
    max: 0,
    step: 1,
    ends: ['Тише', 'Громче'],
    format: formatDb
  },
  {
    key: 'pan',
    label: 'Панорама',
    min: -1,
    max: 1,
    step: 0.05,
    ends: ['Лево', 'Право'],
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
    ends: ['Темнее', 'Ярче'],
    format: (value) => `${(value / 1000).toLocaleString('ru-RU')} кГц`
  },
  {
    key: 'echo',
    label: 'Эхо',
    min: 0,
    max: 0.6,
    step: 0.01,
    ends: ['Сухой звук', 'Больше эха'],
    format: (value) => `${Math.round(value * 100)}%`
  },
  {
    key: 'reverb',
    label: 'Пространство',
    min: 0,
    max: 1,
    step: 0.01,
    ends: ['Сухой звук', 'Больше объёма'],
    format: (value) => `${Math.round(value * 100)}%`,
    wide: true
  }
]

export function ParameterSlider({
  id,
  control,
  value,
  onChange,
  className = ''
}) {
  const { label, min, max, step, ends, format } = control
  const fill = `${((value - min) / (max - min)) * 100}%`

  return (
    <div className={`control ${className}`}>
      <label htmlFor={id}>
        {label}{' '}
        <output id={`${id}-value`} htmlFor={id}>
          {format(value)}
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        data-property={control.key}
        style={{ '--fill': fill }}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <div className="range-labels">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  )
}
