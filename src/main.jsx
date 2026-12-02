import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { SynthEngine } from './audio.js'
import { SpaceScene } from './space.js'
import { chords, settings, voices } from './patterns.js'
import { formatDb, ParameterSlider } from './ParameterSlider.jsx'
import { VoicePanel } from './VoicePanel.jsx'
import './style.css'
import './gold-theme.css'
import { ThemeSwitch } from './ThemeSwitch.jsx'

const tempoControl = {
  label: 'Темп',
  min: 50,
  max: 150,
  step: 1,
  ends: ['50', '150'],
  format: (value) => `${value} BPM`
}
const volumeControl = {
  label: 'Общая громкость',
  min: -36,
  max: 0,
  step: 1,
  ends: ['Тише', 'Громче'],
  format: formatDb
}
const playbackLabels = {
  stopped: 'Готов к исполнению',
  starting: 'Загружаем инструменты…',
  playing: 'Играет',
  ending: 'Доигрываем фразу…',
  tail: 'Затухание…',
  stopping: 'Останавливаем…'
}

function Transport({ state, bar, mix, onPlay, engine, onTempo, onVolume }) {
  let label = playbackLabels[state]
  if (state === 'ending') {
    const remaining = chords.length - bar
    const word = remaining === 1 ? 'такт' : remaining < 5 ? 'такта' : 'тактов'
    label = `Доигрываем фразу · ${remaining} ${word} до финала`
  }
  return (
    <section className="transport" aria-label="Общее управление">
      <div className="playback">
        <div className="status" role="status">
          <span className="status-dot" />
          <span id="status">{label}</span>
        </div>
        <div className="transport-buttons">
          <button
            id="play"
            className="play-button"
            type="button"
            disabled={state !== 'stopped'}
            onClick={onPlay}
          >
            <span aria-hidden="true">▶</span> Играть
          </button>
          <button
            id="stop"
            className="stop-button"
            type="button"
            disabled={!['playing', 'ending', 'tail'].includes(state)}
            onClick={() => engine.stop()}
          >
            <span aria-hidden="true">■</span> Стоп
          </button>
          <button
            id="finish"
            className="finish-button"
            type="button"
            aria-pressed={state === 'ending'}
            disabled={!['playing', 'ending'].includes(state)}
            onClick={() => engine.finish()}
          >
            {state === 'ending' ? 'Продолжить фразу' : 'Завершить фразу'}
          </button>
        </div>
      </div>
      <ParameterSlider
        id="tempo"
        control={tempoControl}
        value={mix.tempo}
        onChange={onTempo}
        className="master-control"
      />
      <ParameterSlider
        id="master"
        control={volumeControl}
        value={mix.volume}
        onChange={onVolume}
        className="master-control"
      />
    </section>
  )
}

function OutputMeter({ engine, state, space }) {
  const [level, setLevel] = useState(-Infinity)
  useEffect(() => {
    let timer
    function sample() {
      const value = engine.getLevel()
      setLevel(Math.round(value))
      space.energy = Math.max(0, Math.min(1, (value + 42) / 36))
    }
    function sync() {
      clearInterval(timer)
      engine.setVisible(!document.hidden)
      if (document.hidden) return
      sample()
      if (engine.playing) timer = setInterval(sample, 100)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [engine, state, space])
  const value = Math.max(-60, Math.min(0, level))
  return (
    <div className="output-level">
      <span>Выход</span>
      <meter
        id="level"
        aria-label="Уровень выхода"
        min="-60"
        max="0"
        low="-30"
        high="-6"
        optimum="-12"
        value={value}
      />
      <output id="level-value" aria-live="off">
        {level > -60 ? formatDb(value) : '−∞ дБ'}
      </output>
    </div>
  )
}

function Score({ frame }) {
  const bar = frame?.bar ?? 0
  const cycle = frame?.cycle ?? 1
  return (
    <div className="score" aria-label="Музыкальная фраза">
      <span className="score-label">
        КРУГ {String(cycle).padStart(2, '0')} / {chords.length} ТАКТОВ
      </span>
      <div id="chords" className="chords" aria-label="Гармония фразы">
        {chords.map((chord, index) => (
          <span
            key={index}
            className={`chord${frame && bar === index ? ' is-current' : ''}`}
          >
            {chord}
          </span>
        ))}
      </div>
      <span id="bar-position" className="bar-position">
        {String(bar + 1).padStart(2, '0')} /{' '}
        {String(chords.length).padStart(2, '0')}
      </span>
    </div>
  )
}

// Instrument — связывает состояние исполнения с панелями голосов и транспортом.
function Instrument({ space }) {
  const [state, setState] = useState('stopped')
  const [mix, setMix] = useState(settings)
  const [panels, setPanels] = useState(voices)
  const [frames, setFrames] = useState({})
  const [error, setError] = useState('')
  const [engine] = useState(() => {
    const players = voices.map((voice) => ({ ...voice }))
    const synth = new SynthEngine(
      players,
      { ...settings },
      {
        onStep(id, step, pattern, cycle) {
          if (step < 0) {
            const keepBar = synth.state === 'tail'
            setFrames((previous) => ({
              ...previous,
              [id]:
                keepBar && previous[id] ? { ...previous[id], step: -1 } : null
            }))
            return
          }
          const frame = { step, pattern, bar: Math.floor(step / 8), cycle }
          setFrames((previous) => ({ ...previous, [id]: frame }))
        },
        onVoiceChange(id) {
          const current = { ...players.find((voice) => voice.id === id) }
          setPanels((previous) =>
            previous.map((voice) => (voice.id === id ? current : voice))
          )
        },
        onStateChange(next) {
          setState(next)
          if (next === 'stopped') {
            setFrames({})
            setPanels(players.map((voice) => ({ ...voice })))
          }
        }
      }
    )
    return synth
  })

  useEffect(() => {
    document.body.dataset.playback = state
  }, [state])
  useEffect(() => {
    const dispose = () => engine.dispose()
    window.addEventListener('pagehide', dispose)
    return () => {
      window.removeEventListener('pagehide', dispose)
      dispose()
    }
  }, [engine])

  async function play() {
    setError('')
    try {
      await engine.start()
    } catch {
      setError('Не удалось загрузить инструменты. Попробуйте ещё раз.')
    }
  }
  function changeParameter(id, property, value) {
    engine.setVoice(id, property, value)
    setPanels((previous) =>
      previous.map((voice) =>
        voice.id === id ? { ...voice, [property]: value } : voice
      )
    )
  }
  function reset() {
    engine.reset()
    setMix({ ...engine.settings })
    setError('')
  }

  return (
    <>
      <Transport
        state={state}
        bar={frames.saxophone?.bar ?? 0}
        mix={mix}
        onPlay={play}
        engine={engine}
        onTempo={(value) => {
          engine.setTempo(value)
          setMix({ ...engine.settings })
        }}
        onVolume={(value) => {
          engine.setVolume(value)
          setMix({ ...engine.settings })
        }}
      />
      <p id="error" className="error" role="alert" hidden={!error}>
        {error}
      </p>
      <div id="voices" className="voices">
        {panels.map((voice, index) => (
          <VoicePanel
            key={voice.id}
            voice={voice}
            index={index}
            state={state}
            frame={frames[voice.id]}
            engine={engine}
            onParameter={changeParameter}
          />
        ))}
      </div>
      <Score frame={frames.saxophone} />
      <footer className="instrument-footer">
        <p>Появление → тема → сдвиг → удаление</p>
        <button
          id="reset"
          className="reset-button"
          type="button"
          disabled={state !== 'stopped'}
          onClick={reset}
        >
          К началу этюда
        </button>
        <OutputMeter state={state} engine={engine} space={space} />
      </footer>
    </>
  )
}

const space = new SpaceScene(
  document.querySelector('#starlight'),
  document.querySelector('#motion')
)
function Appearance({ space }) {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)

  function changeTheme(next) {
    if (next === theme) return
    document.documentElement.dataset.theme = next
    document.querySelector('meta[name="theme-color"]').content =
      next === 'gold' ? '#050b14' : '#07101c'
    space.setTheme(next)
    setTheme(next)
  }

  return createPortal(<ThemeSwitch theme={theme} onChange={changeTheme} />, document.body)
}

const root = createRoot(document.querySelector('#performance'))
root.render(
  <>
    <Instrument space={space} />
    <Appearance space={space} />
  </>
)
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    root.unmount()
    space.dispose()
  })
}
