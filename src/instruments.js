import * as Tone from 'tone'

// createSaxophone — воспроизводит семплы саксофона с разной артикуляцией.
export function createSaxophone() {
  let gate = 0.9
  let timer
  let resolveLoad
  let rejectLoad
  const loaded = new Promise((resolve, reject) => {
    resolveLoad = resolve
    rejectLoad = reject
  })
  const sampler = new Tone.Sampler({
    urls: {
      C4: 'C4.mp3',
      F4: 'F4.mp3',
      A4: 'A4.mp3',
      C5: 'C5.mp3',
      D5: 'D5.mp3'
    },
    baseUrl: `${import.meta.env.BASE_URL}samples/saxophone/`,
    attack: 0.025,
    release: 0.16,
    onload: resolveLoad,
    onerror: rejectLoad
  })
  const ready = Promise.race([
    loaded,
    new Promise((_, reject) => {
      timer = setTimeout(
        () => reject(new Error('Sample loading timed out')),
        20000
      )
    })
  ]).finally(() => clearTimeout(timer))

  return {
    nodes: [sampler],
    ready,
    connect: (destination) => sampler.connect(destination),
    attack: (note, time) => sampler.triggerAttack(note, time, 0.68),
    release: (note, time) => sampler.triggerRelease(note, time),
    play: (event, time) =>
      sampler.triggerAttackRelease(
        event.note,
        Tone.Time(event.duration).toSeconds() * gate,
        time,
        event.velocity
      ),
    setMode(mode) {
      const envelopes = {
        soft: [0.025, 0.16, 0.9],
        airy: [0.045, 0.28, 0.96],
        short: [0.005, 0.065, 0.6]
      }
      const [attack, release, length] = envelopes[mode]
      gate = length
      sampler.attack = attack
      sampler.release = release
    }
  }
}

function pitchedInstrument(synth, duration) {
  return {
    nodes: [synth],
    connect: (destination) => synth.connect(destination),
    play(event, time) {
      synth.triggerAttackRelease(
        event.notes ?? event.note,
        Tone.Time(event.duration).toSeconds() * duration,
        time,
        event.velocity
      )
    }
  }
}

function createPiano() {
  const piano = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2.01,
    modulationIndex: 2.6,
    oscillator: { type: 'sine' },
    modulation: { type: 'sine' },
    envelope: { attack: 0.008, decay: 0.68, sustain: 0.19, release: 0.47 },
    modulationEnvelope: {
      attack: 0.002,
      decay: 0.24,
      sustain: 0.05,
      release: 0.32
    },
    volume: -5
  })

  return pitchedInstrument(piano, 0.87)
}

function createBass() {
  const bass = new Tone.MonoSynth({
    oscillator: { type: 'triangle' },
    filter: { type: 'lowpass', Q: 1.15, rolloff: -12 },
    envelope: { attack: 0.012, decay: 0.38, sustain: 0.15, release: 0.16 },
    filterEnvelope: {
      attack: 0.001,
      decay: 0.14,
      sustain: 0.12,
      release: 0.18,
      baseFrequency: 155,
      octaves: 3.2
    },
    volume: -4
  })

  return pitchedInstrument(bass, 0.81)
}

function createKick() {
  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.035,
    octaves: 2.1,
    volume: -5,
    envelope: { attack: 0.003, decay: 0.3, sustain: 0, release: 0.1 }
  })
  return {
    nodes: [kick],
    connect: (destination) => kick.connect(destination),
    play: (event, time) =>
      kick.triggerAttackRelease('A1', '8n', time, event.kick)
  }
}

function createSnare() {
  const snareFilter = new Tone.Filter(450, 'highpass')
  const snare = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    volume: -3,
    envelope: { attack: 0.018, decay: 0.16, sustain: 0, release: 0.06 }
  }).connect(snareFilter)

  return {
    nodes: [snare, snareFilter],
    connect: (destination) => snareFilter.connect(destination),
    play: (event, time) => snare.triggerAttackRelease('32n', time, event.snare),
    setMode(mode) {
      const brushes = mode === 'brushes'
      snare.noise.type = brushes ? 'pink' : 'white'
      snare.envelope.attack = brushes ? 0.018 : 0.002
      snare.envelope.decay = brushes ? 0.16 : 0.1
      snare.volume.rampTo(brushes ? -3 : -6, 0.04)
    }
  }
}

function createCymbals() {
  const output = new Tone.Gain(1)
  const rideFilter = new Tone.Filter(3900, 'highpass').connect(output)
  const ride = new Tone.NoiseSynth({
    noise: { type: 'white' },
    volume: -16,
    envelope: { attack: 0.003, decay: 0.32, sustain: 0.055, release: 0.28 }
  }).connect(rideFilter)
  const bell = new Tone.FMSynth({
    harmonicity: 3.63,
    modulationIndex: 3.4,
    modulation: { type: 'sine' },
    modulationEnvelope: {
      attack: 0.001,
      decay: 0.05,
      sustain: 0.04,
      release: 0.04
    },
    envelope: { attack: 0.001, decay: 0.105, sustain: 0, release: 0.08 },
    volume: -25
  }).connect(output)
  const hatFilter = new Tone.Filter(4800, 'highpass').connect(output)
  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    volume: -10,
    envelope: { attack: 0.001, decay: 0.035, sustain: 0, release: 0.02 }
  }).connect(hatFilter)

  return {
    nodes: [ride, bell, hat, rideFilter, hatFilter, output],
    connect: (destination) => output.connect(destination),
    play(event, time) {
      if (event.ride) {
        ride.triggerAttackRelease('8n', time, event.ride)
        bell.triggerAttackRelease('F6', '16n', time, event.ride)
      }
      if (event.hat) hat.triggerAttackRelease('64n', time, event.hat)
    }
  }
}
export const instruments = {
  saxophone: createSaxophone,
  piano: createPiano,
  bass: createBass,
  kick: createKick,
  snare: createSnare,
  cymbals: createCymbals
}
