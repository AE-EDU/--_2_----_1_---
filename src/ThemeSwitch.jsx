import React, { useId } from 'react'
import './theme-switch.css'

const themes = [
  { id: 'gold', label: 'Золотая тема' },
  { id: 'silver', label: 'Серебряная тема' }
]

function Saxophone({ playing }) {
  const id = useId()
  const metal = `url(#${id}-metal)`
  const bell = `url(#${id}-bell)`

  return (
    <svg
      className="theme-sax"
      viewBox="5 5 62 66"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-metal`} x2=".9" y2=".4">
          <stop stopColor="var(--metal-shade)" />
          <stop offset=".18" stopColor="var(--metal-mid)" />
          <stop offset=".34" stopColor="var(--metal-light)" />
          <stop offset=".48" stopColor="var(--metal-mid)" />
          <stop offset=".68" stopColor="var(--metal-shade)" />
          <stop offset=".86" stopColor="var(--metal-mid)" />
          <stop offset="1" stopColor="var(--metal-light)" />
        </linearGradient>
        <radialGradient id={`${id}-bell`} cx=".34" cy=".68" r=".73">
          <stop offset=".2" stopColor="var(--metal-bore)" />
          <stop offset=".78" stopColor="var(--metal-shade)" />
          <stop offset="1" stopColor="var(--metal-mid)" />
        </radialGradient>
      </defs>

      <g strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M18 14.7c4.5-1.7 6.5-6.8 11.2-6.3 5.4.6 6.4 6.1 4.5 14.6l-3.7-.8c1.3-6.5 2.1-10.1-1.1-10.4-3.3-.4-4.9 4-9.6 5.2Z"
          fill={metal}
          stroke="var(--metal-edge)"
          strokeWidth=".7"
        />
        <path
          d="m7.1 18.2 4.1-3.4 8.2-2.9 1.6 3.8-8.9 2.9-4.4.9Z"
          fill="#15202e"
          stroke="var(--metal-mid)"
          strokeWidth="1"
        />
        <path
          d="m8.4 19.4 12-3.7m-2.8-2.3 1 2.6"
          fill="none"
          stroke="var(--metal-light)"
          strokeWidth="1.1"
        />

        <path
          d="m30.4 20.8-7.3 31.1c-1.9 8.7.4 14.4 8.3 15.3 10.3 1.3 15.6-7 17.6-13.9 1.8-6.9 4.1-10.7 10-13.3L43.6 33c2.3 5 .8 12.1-1.5 18.1-2.3 6.4-5.8 10.6-9.5 9.8-3.1-.6-3.5-3.8-2.7-8.2l4.2-31Z"
          fill={metal}
          stroke="var(--metal-edge)"
          strokeWidth="1"
        />
        <path
          d="M29.9 26.3 24.4 51m-.6 8.6c1.4 6.2 8.4 8.1 14.4 4.5m5.7-12.6c2-5.5 3-9.4 2.2-13.7"
          fill="none"
          stroke="var(--metal-light)"
          strokeWidth="1.05"
        />
        <path
          d="m30.4 46.5 11.6 3.1m-2.8-5.7 2.8 5.7"
          fill="none"
          stroke="var(--metal-mid)"
          strokeWidth="1.4"
        />
        <path
          d="m34.2 24.5-6.4 29m1.3-4.2 2.1 2.2m-.8-7.1 2.1 2.2m-.8-7 2.1 2m-.9-7 2.3 2m-1-7 2.4 2"
          fill="none"
          stroke="var(--metal-light)"
          strokeWidth="1.15"
        />
        <g
          fill="var(--metal-light)"
          stroke="var(--metal-shade)"
          strokeWidth=".65"
        >
          <circle cx="36.9" cy="32.1" r="1.85" />
          <circle cx="35.7" cy="37.1" r="1.8" />
          <circle cx="34.4" cy="42.2" r="1.8" />
          <circle cx="33" cy="47" r="1.75" />
          <circle cx="31.7" cy="51.7" r="1.65" />
        </g>
        <ellipse
          cx="51.6"
          cy="36.5"
          rx="9.8"
          ry="3.4"
          transform="rotate(23 51.6 36.5)"
          fill={bell}
          stroke={metal}
          strokeWidth="2.1"
        />
        <path
          d="M42.7 32.7c.2 2.1 6.4 6.1 13.2 7.5"
          fill="none"
          stroke="var(--metal-light)"
          strokeWidth="1.05"
        />
      </g>

      {playing && (
        <g className="sax-notes" transform="translate(51.8 35.2)">
          {[0, 1, 2].map((index) => (
            <path
              key={index}
              className="sax-note"
              d="M.9.4c-.2.9-1.4 1.7-2.6 1.7-1.1 0-1.6-.6-1.3-1.4.3-1 1.6-1.8 2.8-1.6l.7-5.4c1 .9 2.1 1.5 3.4 1.6l-.2 1.2a5.3 5.3 0 0 1-2.3-.9Z"
            />
          ))}
        </g>
      )}
    </svg>
  )
}

export function ThemeSwitch({ theme, onChange }) {
  return (
    <div
      className="theme-switch"
      role="group"
      aria-label="Оформление инструмента"
    >
      {themes.map(({ id, label }) => (
        <button
          key={id}
          className={`theme-key theme-key--${id}`}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={id === theme}
          onClick={() => onChange(id)}
        >
          <Saxophone playing={id === theme} />
        </button>
      ))}
    </div>
  )
}
