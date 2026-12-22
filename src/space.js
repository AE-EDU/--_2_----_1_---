import { saxNotes, settings, tempoRange } from './patterns.js'

const clamp = (x) => Math.max(0, Math.min(1, x))
const lerp = (a, b, t) => a + (b - a) * t

function surface(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')
}

// asteroid — рассчитывает рельеф и боковое освещение камня перед полётом.
function asteroid() {
  const size = 216
  const ctx = surface(size, size)
  const pixels = ctx.createImageData(size, size)
  const elevation = new Float32Array(size * size)
  const noise = Float32Array.from(elevation, () => Math.random() - 0.5)
  function sample(x, y, period) {
    const u = x / period
    const v = y / period
    const i = Math.floor(u) + Math.floor(v) * size
    const tx = u % 1
    return lerp(
      lerp(noise[i], noise[i + 1], tx),
      lerp(noise[i + size], noise[i + size + 1], tx),
      v % 1
    )
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      let height = 0
      for (let period = 64; period >= 2; period /= 2) {
        height += sample(x, y, period) * period
      }
      const u = (x - 108) / 84
      const v = (y - 108) / 77
      const r = 1 - u * u - v * v + height / 79
      if (r > 0)
        elevation[y * size + x] = 15 + Math.sqrt(r) * 55 + height * 0.56
    }
  }
  for (let i = 0; i < elevation.length; i++) {
    if (!elevation[i]) continue
    const dx = (elevation[i - 1] - elevation[i + 1]) / 2
    const dy = (elevation[i - size] - elevation[i + size]) / 2
    const normal = Math.hypot(dx, dy, 1)
    const sun = clamp((-dx - 0.25 * dy - 0.48) / normal)
    const fill = clamp((dx * 0.25 - dy - 0.51) / normal)
    const grain = 0.85 + noise[i] * 0.55
    pixels.data[i * 4] = (24 + 520 * sun + 144 * fill) * grain
    pixels.data[i * 4 + 1] = (18 + 223 * sun + 154 * fill) * grain
    pixels.data[i * 4 + 2] = (20 + 81 * sun + 187 * fill) * grain
    pixels.data[i * 4 + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  return ctx.canvas
}

function streak(color) {
  const ctx = surface(144, 16)
  const glow = ctx.createLinearGradient(0, 0, 144, 0)
  glow.addColorStop(0, 'transparent')
  glow.addColorStop(0.72, color)
  glow.addColorStop(0.94, '#fff')
  glow.addColorStop(1, 'transparent')
  ctx.fillStyle = glow
  ctx.shadowColor = color
  ctx.shadowBlur = 5
  ctx.fillRect(0, 7, 144, 2)
  ctx.fillRect(20, 7, 124, 2)
  return ctx.canvas
}

function sky() {
  const ctx = surface(1800, 720)
  const core = ctx.createRadialGradient(900, 360, 0, 900, 360, 860)
  core.addColorStop(0, '#192e56')
  core.addColorStop(0.12, '#0a152b')
  core.addColorStop(0.36, '#050911')
  core.addColorStop(1, '#040309')
  ctx.fillStyle = core
  ctx.fillRect(0, 0, 1800, 720)
  for (let i = 0; i < 7200; i++) {
    const x = Math.random() * 1800
    const y = Math.random() * 720
    const size = Math.random() ** 3 * 1.7 + 0.4
    ctx.fillStyle = i % 6 === 0 ? '#ffd6aa' : '#cddfff'
    ctx.globalAlpha = Math.random() * 0.82
    ctx.fillRect(x, y, size, size)
  }
  ctx.globalAlpha = 1
  const star = ctx.createRadialGradient(900, 360, 0, 900, 360, 42)
  star.addColorStop(0, 'white')
  star.addColorStop(0.07, '#f0faff')
  star.addColorStop(0.24, '#8ebaff85')
  star.addColorStop(1, '#3366ff00')
  ctx.fillStyle = star
  ctx.fillRect(858, 318, 84, 84)
  ctx.fillStyle = '#d7efffde'
  ctx.fillRect(882, 359.5, 36, 1)
  ctx.fillRect(899.5, 342, 1, 36)
  return ctx.canvas
}

// SpaceScene — проецирует звёзды и астероиды, связывая скорость с ритмом, а подъём с мелодией.
export class SpaceScene {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
    this.enabled = !matchMedia('(prefers-reduced-motion: reduce)').matches
    this.sky = sky()
    const colors = ['#96c9ff', '#fff8ee', '#3c8bff', '#ff6a0a']
    const trails = colors.map(streak)
    this.stars = Array.from({ length: 1120 }, (_, i) => ({
      x: (Math.random() - 0.5) * 0.32,
      y: (Math.random() - 0.5) * 0.46,
      z: Math.random(),
      size: 0.36 + Math.random() ** 5 * 1.65,
      exposure: 0.035 + Math.random() ** 2 * 0.135,
      sprite: trails[i % 4],
      color: colors[i % 4]
    }))
    const rocks = Array.from({ length: 5 }, asteroid)
    this.rocks = Array.from({ length: 9 }, (_, i) => ({
      sprite: rocks[i % rocks.length],
      x: (i % 2 ? -1 : 1) * (0.08 + 0.04 * Math.random()),
      y: [-0.074, -0.046, 0.06, 0.12, -0.16, 0.04, -0.03, -0.12, 0.09][i],
      size: [0.058, 0.042, 0.017, 0.024, 0.053, 0.038, 0.016, 0.026, 0.032][i],
      z: (i + 0.4) / 9,
      spin: ((i % 3) - 1.2) * 0.48
    }))
    this.time = 0
    this.travel = 0
    this.density = 0
    this.setPerformance(false, settings.tempo)
    this.speed = this.cruise
    this.pitch = 0
    this.pulse = 0
    this.targetPitch = 0
    this.lastNote = -3
    this.tick = this.tick.bind(this)
    this.sync = this.sync.bind(this)
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(canvas)
    document.addEventListener('visibilitychange', this.sync)
    this.resize()
    this.sync()
  }

  resize() {
    const ratio = Math.min(1.5, devicePixelRatio)
    this.canvas.width = Math.round(this.canvas.clientWidth * ratio)
    this.canvas.height = Math.round(this.canvas.clientHeight * ratio)
    this.draw()
  }

  toggle() {
    this.enabled = !this.enabled
    this.sync()
  }

  setPerformance(playing, tempo) {
    const pace = (tempo - tempoRange.min) / (tempoRange.max - tempoRange.min)
    this.cruise = 0.036 + (playing ? 1.15 : 0.55) * pace ** 2.5
    if (this.playing === playing) return
    this.playing = playing
    if (!playing) {
      this.density = 0
      this.targetPitch = 0
    }
  }

  hit(id, event) {
    if (!this.enabled || document.hidden) return
    if (id === 'drums') {
      const accents = Object.values(event).filter(Boolean).length
      this.density = Math.min(6, this.density + 1 + 0.26 * (accents - 1))
      this.pulse = 1
    } else if (id === 'saxophone') {
      this.lastNote = this.time
      this.targetPitch = (saxNotes.indexOf(event.note) - 3.5) / 3.5
    }
  }

  sync() {
    cancelAnimationFrame(this.frame)
    this.last = 0
    if (this.enabled && !document.hidden)
      this.frame = requestAnimationFrame(this.tick)
  }

  tick(now) {
    this.frame = requestAnimationFrame(this.tick)
    const interval = 1000 / (this.playing || this.density > 0.5 ? 30 : 18)
    if (now - this.last < interval - 1) return
    const dt = Math.min(0.09, (now - this.last) / 1000)
    this.last = now
    this.time += dt
    this.density *= Math.exp(-dt)
    this.pulse *= Math.exp(-dt * 5)
    const thrust = clamp((this.density - 1.55) / 2.3)
    this.speed = lerp(
      this.speed,
      this.cruise + thrust * 0.64 + this.pulse * 0.12,
      1 - Math.exp(-dt * 2)
    )
    this.travel = (this.travel + dt * this.speed * 0.34) % 1
    if (this.time - this.lastNote > 1.25) this.targetPitch = 0
    this.pitch = lerp(this.pitch, this.targetPitch, 1 - Math.exp(-dt * 3.1))
    this.draw()
  }

  draw() {
    const { ctx, speed, travel } = this
    const { width, height } = this.canvas
    const cx = width * 0.5
    const cy =
      height *
      (0.55 +
        this.pitch * 0.17 +
        Math.sin(this.time * 0.66) * 0.018 +
        this.pulse * 0.012)
    const skyWidth = Math.max(width, 5 * height)
    ctx.drawImage(
      this.sky,
      cx - skyWidth / 2,
      cy - height,
      skyWidth,
      height * 2
    )
    for (const star of this.stars) {
      const z = (star.z - travel + 1) % 1
      if (z < 0.015) continue
      const dx = (star.x * width) / z
      const dy = (star.y * height) / z
      if (Math.abs(dx) > width * 0.8 || Math.abs(dy) > height) continue
      const size = star.size * Math.min(2, 0.5 / z)
      const length =
        Math.hypot(dx, dy) * Math.min(0.54, (speed * star.exposure) / z)
      ctx.globalAlpha = clamp((1 - z) * 5) * Math.min(0.95, size)
      if (length < 2) {
        ctx.fillStyle = star.color
        ctx.fillRect(cx + dx, cy + dy, size, size)
      } else {
        const angle = Math.atan2(dy, dx)
        ctx.setTransform(
          Math.cos(angle),
          Math.sin(angle),
          -Math.sin(angle),
          Math.cos(angle),
          cx + dx,
          cy + dy
        )
        ctx.drawImage(star.sprite, -length, -4 * size, length, size * 8)
        ctx.resetTransform()
      }
    }
    for (const rock of this.rocks) {
      const z = (rock.z - travel + 1) % 1
      if (z < 0.06) continue
      const x = (width * rock.x) / z
      const y = (height * rock.y) / z
      const size = (width * rock.size) / z
      if (Math.abs(x) > cx + size * 0.5 || Math.abs(y) > height + size * 0.5)
        continue
      const blur = Math.min(0.17, (speed * 0.032) / z)
      const samples = Math.min(
        12,
        1 + Math.floor((Math.hypot(x, y) * blur) / 4)
      )
      ctx.save()
      ctx.translate(cx + x, cy + y)
      ctx.scale(Math.sign(x), 1)
      const angle = 0.4 * Math.sin(rock.spin * this.time)
      ctx.rotate(angle)
      const vx = Math.abs(x) * Math.cos(angle) + y * Math.sin(angle)
      const vy = y * Math.cos(angle) - Math.abs(x) * Math.sin(angle)
      for (let i = 0; i < samples; i++) {
        const dt = (i * blur) / samples
        ctx.globalAlpha = clamp((1 - z) * 7) / (i + 1)
        ctx.drawImage(
          rock.sprite,
          -size / 2 + vx * dt,
          -size / 2 + vy * dt,
          size,
          size
        )
      }
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    document.removeEventListener('visibilitychange', this.sync)
  }
}
