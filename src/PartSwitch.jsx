import React from 'react'

export function PartSwitch({ voice, locked, toggle, compact = false }) {
  const next = voice.pending ?? voice.enabled
  const label =
    voice.pending !== null
      ? 'Отменить смену в следующем такте'
      : voice.enabled
        ? 'Вывести'
        : 'Ввести'
  return (
    <button
      type="button"
      className="part-switch"
      disabled={locked}
      title={label + ' · ' + voice.name + ' · ' + voice.number}
      aria-label={voice.name}
      aria-pressed={voice.enabled}
      data-waiting={voice.pending !== null}
      data-next={next}
      aria-keyshortcuts={String(voice.number)}
      onClick={() => toggle(voice.id)}
    >
      <i className="lamp" aria-hidden="true" />
      <span>{compact ? (voice.short ?? voice.name) : voice.name}</span>
      <kbd aria-hidden="true">{voice.number}</kbd>
    </button>
  )
}
