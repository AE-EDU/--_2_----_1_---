import * as Tone from 'tone'
import { instruments } from './instruments.js'
import {
  arrange,
  chords,
  initialScore,
  MAX_DRUM_SHIFT,
  settings,
  tempoRange,
  voices,
  voiceForKey
} from './patterns.js'

function scoreWithTracks(options) {
  return { ...options, tracks: arrange(options) }
}

// SynthEngine — синхронизирует вступления и выходы партий с общей тактовой сеткой.
export class SynthEngine {
  constructor({ onFrame, onChange, onHit }) {
    this.onFrame = onFrame
    this.onChange = onChange
    this.onHit = onHit
    this.channels = new Map()
    this.nodes = []
    this.state = 'stopped'
    this.playbackId = 0
    this.stopping = Promise.resolve()
    this.liveNotes = new Map()
    this.defaults()
  }

  defaults() {
    this.settings = { ...settings }
    this.voices = voices.map((voice) => ({ ...voice }))
    this.score = scoreWithTracks(initialScore)
    this.next = this.score
  }

  get playing() {
    return this.state === 'playing' || this.state === 'ending'
  }

  snapshot() {
    return {
      state: this.state,
      panels: this.voices.map((voice) => ({ ...voice })),
      mix: { ...this.settings },
      score: this.score,
      next: this.next
    }
  }

  update(state = this.state) {
    this.state = state
    this.onChange(this.snapshot())
  }

  async createGraph() {
    this.gate = new Tone.Gain(0)
    this.volume = new Tone.Volume(this.settings.volume)
    const output = new Tone.Gain(Tone.dbToGain(6))
    const limiter = new Tone.Compressor({
      threshold: -6,
      ratio: 20,
      knee: 0,
      attack: 0.001,
      release: 0.1
    }).toDestination()
    const room = new Tone.Freeverb({
      roomSize: 0.55,
      dampening: 4500,
      wet: 1
    }).connect(this.gate)
    this.meter = new Tone.Meter({ normalRange: false, smoothing: 0.7 })
    this.gate.chain(this.volume, output, limiter)
    limiter.connect(this.meter)
    this.nodes.push(this.gate, this.volume, output, limiter, this.meter, room)
    const pending = []
    for (const voice of this.voices) {
      const create = instruments[voice.id]
      const instrument = create()
      const live = voice.drum || voice.id === 'saxophone' ? create() : null
      for (const source of [instrument, live].filter(Boolean)) {
        this.nodes.push(...source.nodes)
        if (source.ready) pending.push(source.ready)
        if (voice.mode) source.setMode(voice.mode)
      }
      const input = new Tone.Gain(voice.enabled ? 1 : 0)
      const highpass = new Tone.Filter(
        voice.id === 'saxophone' ? 120 : 32,
        'highpass'
      )
      const filter = new Tone.Filter(voice.cutoff, 'lowpass')
      const delay = new Tone.FeedbackDelay({
        delayTime: '8n.',
        feedback: 0.2,
        wet: voice.echo
      })
      const channel = new Tone.Channel({ volume: voice.volume, pan: voice.pan })
      const send = new Tone.Gain(voice.reverb)
      instrument.connect(input)
      live?.connect(highpass)
      input.chain(highpass, filter, delay, channel, this.gate)
      channel.chain(send, room)
      this.nodes.push(input, highpass, filter, delay, channel, send)
      this.channels.set(voice.id, {
        instrument,
        live,
        input,
        filter,
        delay,
        channel,
        send
      })
    }

    const steps = Array.from({ length: chords.length * 8 }, (_, i) => i)
    const sequence = new Tone.Sequence(
      (time, step) => this.playStep(time, step),
      steps,
      '8n'
    ).start(0)
    this.nodes.push(sequence)
    await Promise.all(pending)
  }

  playStep(time, step) {
    if (!this.playing) return
    if (step === 0 && this.state === 'ending' && this.cycle) {
      this.beginTail(time)
      return
    }
    if (step === 0) this.cycle++
    let changed = false
    if (step % 8 === 0) {
      changed = this.score !== this.next
      this.score = this.next
      for (const voice of this.voices) {
        if (voice.pending === null) continue
        this.enable(voice, voice.pending, time)
        changed = true
      }
      if (!this.voices.some((voice) => voice.enabled)) {
        Tone.getTransport().stop(time)
        this.onFrame(null)
        this.update('stopped')
        this.scheduleIdle()
        return
      }
    }
    const drums = {}
    let melody
    for (const voice of this.voices) {
      if (!voice.enabled) continue
      const event = this.score.tracks[voice.id][step]
      if (!event) continue
      this.channels.get(voice.id).instrument.play(event, time)
      if (voice.drum) Object.assign(drums, event)
      if (voice.id === 'saxophone') melody = event
    }
    if (document.hidden) return
    const id = this.playbackId
    const frame = { step, bar: Math.floor(step / 8), cycle: this.cycle }
    Tone.getDraw().schedule(() => {
      if (!this.playing || id !== this.playbackId) return
      if (changed) this.update()
      this.onFrame(frame)
      if (melody) this.onHit('saxophone', melody)
      if (Object.keys(drums).length) this.onHit('drums', drums)
    }, time)
  }

  async prepare() {
    const playbackId = this.playbackId
    this.context = Tone.getContext()
    await this.context.resume()
    if (playbackId !== this.playbackId) return
    if (!this.ready) {
      const transport = Tone.getTransport()
      transport.bpm.value = this.settings.tempo
      transport.swing = this.settings.swing
      transport.swingSubdivision = '8n'
      this.ready = this.createGraph()
    }
    await this.ready
  }

  enable(voice, enabled, time) {
    voice.enabled = enabled
    voice.pending = null
    const gain = this.channels.get(voice.id)?.input.gain
    if (!gain) return
    if (time == null) gain.value = enabled ? 1 : 0
    else
      gain.rampTo(
        enabled ? 1 : 0,
        0.012,
        Math.max(time - 0.012, this.context.immediate())
      )
  }

  async toggle(id) {
    if (this.state === 'tail' || this.state === 'stopping') return
    const voice = this.voices.find((item) => item.id === id)
    if (!voice) return
    if (this.playing && this.cycle > 0) {
      voice.pending = voice.pending === null ? !voice.enabled : null
      this.update()
      return
    }
    this.enable(voice, !voice.enabled)
    if (this.state === 'starting' || this.playing) {
      this.update()
      return
    }
    clearTimeout(this.idleTimer)
    const playbackId = this.playbackId
    this.update('starting')
    try {
      await this.prepare()
      if (playbackId !== this.playbackId) return
      if (!this.voices.some((item) => item.enabled)) {
        this.update('stopped')
        this.scheduleIdle()
        return
      }
      this.cycle = 0
      this.gate.gain.rampTo(1, 0.02)
      this.update('playing')
      Tone.getTransport().start('+0.04', 0)
    } catch (error) {
      if (playbackId !== this.playbackId) return
      await this.stop()
      throw error
    }
  }

  setScore(property, value) {
    if (this.state === 'tail' || this.state === 'stopping') return
    if (
      property === 'shift' &&
      (!Number.isInteger(value) || Math.abs(value) > MAX_DRUM_SHIFT)
    )
      return
    if (this.next[property] === value) return
    const options = {
      melody: this.next.melody,
      rhythm: this.next.rhythm,
      shift: this.next.shift,
      [property]: value
    }
    this.next = Object.keys(options).every(
      (key) => options[key] === this.score[key]
    )
      ? this.score
      : scoreWithTracks(options)
    if (!this.playing) this.score = this.next
    this.update()
  }

  getPosition() {
    const transport = Tone.getTransport()
    return (
      (transport.getTicksAtTime(this.context.immediate()) * 2) / transport.PPQ
    )
  }

  async press(key) {
    if (['tail', 'stopping'].includes(this.state) || this.liveNotes.has(key))
      return
    clearTimeout(this.idleTimer)
    const id = voiceForKey(key)
    const token = {}
    this.liveNotes.set(key, token)
    const playbackId = this.playbackId
    try {
      await this.prepare()
      if (playbackId !== this.playbackId || this.state === 'tail') return
      const live = this.channels.get(id).live
      const time = this.context.immediate() + 0.005
      this.gate.gain.rampTo(1, 0.012, time)
      if (id === 'saxophone') {
        live.attack(key, time)
        if (this.liveNotes.get(key) === token) token.attack = time
        else live.release(key, time + 0.14)
        this.onHit(id, { note: key })
      } else {
        const event = { [key]: key === 'hat' ? 0.45 : 0.76 }
        live.play(event, time)
        this.onHit('drums', event)
      }
    } catch (error) {
      if (playbackId !== this.playbackId) return
      await this.stop()
      throw error
    }
  }

  release(key) {
    const token = this.liveNotes.get(key)
    if (!token) return
    this.liveNotes.delete(key)
    if (token.attack != null) {
      this.channels
        .get('saxophone')
        .live.release(
          key,
          Math.max(token.attack + 0.12, this.context.immediate())
        )
    }
    this.scheduleIdle()
  }

  scheduleIdle() {
    clearTimeout(this.idleTimer)
    if (!this.liveNotes.size && this.state === 'stopped')
      this.idleTimer = setTimeout(() => this.stop(), 4500)
  }

  finish() {
    if (this.playing)
      this.update(this.state === 'ending' ? 'playing' : 'ending')
  }

  clearParts() {
    this.next = this.score
    for (const voice of this.voices) {
      voice.enabled = false
      voice.pending = null
    }
  }

  beginTail(time) {
    Tone.getTransport().stop(time)
    this.clearParts()
    this.update('tail')
    this.gate.gain.setValueAtTime(1, time + 1)
    this.gate.gain.linearRampToValueAtTime(0, time + 4)
    this.tailTimer = setTimeout(
      () => this.stop(),
      Math.max(0, time + 4 - this.context.immediate()) * 1000
    )
  }

  stop() {
    if (this.state === 'stopping') return this.stopping
    const playbackId = ++this.playbackId
    this.ready = null
    this.clearParts()
    this.liveNotes.clear()
    clearTimeout(this.idleTimer)
    clearTimeout(this.tailTimer)
    this.onFrame(null)
    if (this.context) {
      Tone.getTransport().stop()
      Tone.getDraw().cancel(0)
    }
    if (!this.nodes.length) {
      this.update('stopped')
      return this.stopping
    }
    const nodes = this.nodes.splice(0)
    this.channels.clear()
    this.meter = null
    this.volume = null
    this.update('stopping')
    this.gate.gain.rampTo(0, 0.03, this.context.immediate())
    this.gate = null
    this.stopping = new Promise((resolve) => {
      setTimeout(
        () => {
          nodes.forEach((node) => node.dispose())
          resolve()
        },
        (this.context.lookAhead + 0.05) * 1000
      )
    }).then(async () => {
      if (playbackId !== this.playbackId) return
      await this.context.rawContext.suspend()
      this.update('stopped')
    })
    return this.stopping
  }

  reset() {
    if (this.state !== 'stopped') return
    if (this.ready) this.stop()
    this.defaults()
    this.update()
  }

  setVoice(id, property, value) {
    const voice = this.voices.find((item) => item.id === id)
    if (!voice) return
    voice[property] = value
    const nodes = this.channels.get(id)
    if (nodes) {
      if (property === 'mode') {
        nodes.instrument.setMode(value)
        nodes.live.setMode(value)
      }
      if (property === 'volume') nodes.channel.volume.rampTo(value, 0.04)
      if (property === 'pan') nodes.channel.pan.rampTo(value, 0.04)
      if (property === 'cutoff') nodes.filter.frequency.rampTo(value, 0.04)
      if (property === 'echo') nodes.delay.wet.rampTo(value, 0.04)
      if (property === 'reverb') nodes.send.gain.rampTo(value, 0.04)
    }
    this.update()
  }

  setTempo(value) {
    if (!Number.isFinite(value)) return
    const tempo = Math.max(
      tempoRange.min,
      Math.min(tempoRange.max, Math.round(value))
    )
    if (tempo === this.settings.tempo) return
    this.settings.tempo = tempo
    if (this.ready) Tone.getTransport().bpm.rampTo(tempo, 0.1)
    this.update()
  }

  setVolume(value) {
    this.settings.volume = value
    this.volume?.volume.rampTo(value, 0.04)
    this.update()
  }

  getLevel() {
    return this.meter ? this.meter.getValue() : -Infinity
  }
}
