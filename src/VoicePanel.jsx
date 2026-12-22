import React from 'react'
import { PartSwitch } from './PartSwitch.jsx'
import { ParameterSlider, voiceControls } from './ParameterSlider.jsx'

function Steps({ voice, frame, score, next }) {
  const start = (frame?.bar ?? 0) * 8
  const current = score.tracks[voice.id]
  const upcoming = next.tracks[voice.id]
  const preview = score !== next || voice.pending !== null
  return (
    <div className="steps" aria-label={'Рисунок партии «' + voice.name + '»'}>
      {Array.from({ length: 8 }, (_, i) => {
        const step = start + i
        const nextStep = (step + 8) % upcoming.length
        const change =
          preview &&
          !!upcoming[nextStep] &&
          (voice.pending ?? voice.enabled) &&
          (!voice.enabled || !current[nextStep])
        return (
          <i
            key={i}
            className={frame?.step === step ? 'is-current' : ''}
            data-hit={!!current[step]}
            data-preview={change}
          />
        )
      })}
    </div>
  )
}

// VoicePanel — полоса канала с партией, фейдером и обработкой.
export function VoicePanel({
  voice,
  engine,
  frame,
  toggle,
  locked,
  score,
  next
}) {
  return (
    <section className="strip" aria-label={voice.name} data-on={voice.enabled}>
      <PartSwitch voice={voice} toggle={toggle} locked={locked} />
      <Steps voice={voice} frame={frame} score={score} next={next} />
      <div className="strip-controls">
        {voiceControls.map((control) => (
          <ParameterSlider
            key={control.key}
            id={voice.id + '-' + control.key}
            channel={voice.name}
            control={control}
            value={voice[control.key]}
            onChange={(value) => engine.setVoice(voice.id, control.key, value)}
          />
        ))}
      </div>
    </section>
  )
}
