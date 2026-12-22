import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Cockpit } from './Cockpit.jsx'
import { Mixer } from './Mixer.jsx'
import { SynthEngine } from './audio.js'
import { SpaceScene } from './space.js'
import '@fontsource-variable/roboto-condensed'
import './style.css'
import './cockpit.css'
import './gold-theme.css'

// Instrument — передаёт состояние исполнения пульту, микшеру и полёту.
function Instrument({ space }) {
  const mixer = useRef(null)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [frame, setFrame] = useState(null)
  const [display, setDisplay] = useState(null)
  const [engine] = useState(
    () =>
      new SynthEngine({
        onFrame: setFrame,
        onChange: (view) => {
          space.setPerformance(
            view.state === 'playing' || view.state === 'ending',
            view.mix.tempo
          )
          setDisplay(view)
        },
        onHit: (id, event) => space.hit(id, event)
      })
  )
  useEffect(() => {
    function visibility() {
      if (document.hidden) return
      engine.update()
    }
    const stop = () => engine.stop()
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', stop)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', stop)
      stop()
    }
  }, [engine])
  function openMixer() {
    if (mixer.current.open) mixer.current.close()
    else {
      setOpen(true)
      mixer.current.showModal()
    }
  }
  function audioError() {
    setError('Не удалось загрузить инструменты. Попробуйте ещё раз.')
  }
  function toggle(id) {
    setError('')
    engine.toggle(id).catch(audioError)
  }
  const props = { engine, frame, toggle, ...(display ?? engine.snapshot()) }
  return (
    <>
      <Cockpit {...props} openMixer={openMixer} audioError={audioError} />
      {!open && error && (
        <p role="alert" className="flight-error">
          {error}
        </p>
      )}
      <dialog
        ref={mixer}
        className="mixer"
        aria-label="Микшер"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === mixer.current) mixer.current.close()
        }}
      >
        {open && (
          <Mixer
            {...props}
            space={space}
            error={error}
            close={() => mixer.current.close()}
          />
        )}
      </dialog>
    </>
  )
}

const space = new SpaceScene(document.getElementById('flight'))
const root = createRoot(document.querySelector('#performance'))
root.render(<Instrument space={space} />)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    root.unmount()
    space.dispose()
  })
