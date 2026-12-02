export const settings = { tempo: 88, volume: -3, swing: 0.08 }
export const MAX_DRUM_SHIFT = 3

export const chords = [
  'Dm9',
  'Bbmaj7',
  'Fmaj7',
  'Cadd9',
  'Dm9',
  'Bbmaj7',
  'Cadd9',
  'Dm9'
]

const saxophone = [
  [
    null,
    ['A4', '8n', 0.56],
    ['D5', '4n', 0.76],
    null,
    ['C5', '8n', 0.64],
    ['A4', '4n', 0.68],
    null,
    null
  ],
  [
    ['F4', '4n.', 0.66],
    null,
    null,
    ['G4', '8n', 0.5],
    ['A4', '4n', 0.68],
    null,
    ['F4', '8n', 0.48],
    null
  ],
  [
    null,
    ['A4', '8n', 0.54],
    ['C5', '4n', 0.72],
    null,
    ['A4', '8n', 0.6],
    ['G4', '4n', 0.62],
    null,
    null
  ],
  [
    ['E4', '4n', 0.62],
    null,
    ['G4', '8n', 0.52],
    ['A4', '8n', 0.64],
    ['G4', '4n.', 0.65],
    null,
    null,
    ['E4', '8n', 0.48]
  ],
  [
    null,
    ['A4', '8n', 0.58],
    ['D5', '4n', 0.8],
    null,
    ['C5', '8n', 0.68],
    ['A4', '8n', 0.64],
    ['G4', '8n', 0.55],
    ['A4', '8n', 0.62]
  ],
  [
    ['F4', '4n.', 0.68],
    null,
    null,
    ['D4', '8n', 0.49],
    ['F4', '4n', 0.62],
    null,
    ['A4', '8n', 0.56],
    null
  ],
  [
    ['G4', '4n', 0.67],
    null,
    ['A4', '8n', 0.6],
    ['G4', '8n', 0.56],
    ['E4', '4n', 0.6],
    null,
    ['D4', '8n', 0.5],
    ['E4', '8n', 0.53]
  ],
  [['D4', '2n.', 0.66], null, null, null, null, null, null, null]
]
  .flat()
  .map(
    (note) => note && { note: note[0], duration: note[1], velocity: note[2] }
  )

const drums = Array.from({ length: chords.length }, (_, bar) => [
  { kick: 0.68, hat: bar % 4 === 0 ? 0 : 0.24, ride: bar % 4 === 0 ? 0.22 : 0 },
  { hat: 0.13 },
  { snare: 0.62, hat: 0.23 },
  { hat: 0.14, kick: bar % 2 === 1 ? 0.27 : 0 },
  { kick: 0.49, hat: 0.25 },
  { hat: 0.13, kick: bar % 2 === 0 ? 0.3 : 0 },
  { snare: 0.68, hat: 0.24 },
  { hat: 0.16, snare: bar % 4 === 3 ? 0.22 : 0 }
]).flat()

const saxophoneVariation = [
  [
    null,
    ['D5', '8n', 0.65],
    ['C5', '8n', 0.59],
    ['A4', '8n', 0.56],
    null,
    ['F4', '4n', 0.62],
    null,
    null
  ],
  [
    ['A4', '4n', 0.66],
    null,
    ['F4', '8n', 0.58],
    null,
    ['D4', '4n.', 0.6],
    null,
    null,
    null
  ],
  [
    null,
    null,
    ['C5', '4n', 0.69],
    null,
    ['A4', '8n', 0.6],
    ['G4', '8n', 0.54],
    ['F4', '4n', 0.63],
    null
  ],
  [
    ['G4', '4n.', 0.64],
    null,
    null,
    ['E4', '8n', 0.53],
    null,
    ['D4', '8n', 0.5],
    ['E4', '4n', 0.6],
    null
  ],
  [
    null,
    ['A4', '8n', 0.6],
    ['D5', '8n', 0.74],
    ['C5', '8n', 0.66],
    ['A4', '4n', 0.64],
    null,
    ['F4', '8n', 0.54],
    null
  ],
  [
    ['F4', '4n', 0.63],
    null,
    null,
    ['A4', '8n', 0.58],
    ['C5', '4n', 0.67],
    null,
    null,
    ['A4', '8n', 0.52]
  ],
  [
    ['G4', '4n', 0.66],
    null,
    ['E4', '8n', 0.55],
    ['G4', '8n', 0.58],
    ['A4', '8n', 0.64],
    ['G4', '8n', 0.55],
    ['E4', '4n', 0.57],
    null
  ],
  [['D4', '2n.', 0.62], null, null, null, null, null, null, null]
]
  .flat()
  .map(
    (note) =>
      note && {
        note: note[0],
        duration: note[1],
        velocity: note[2]
      }
  )

const sparseDrums = Array.from({ length: chords.length }, (_, bar) => [
  { kick: 0.54, ride: bar % 4 === 0 ? 0.18 : 0 },
  null,
  { hat: 0.16 },
  null,
  { snare: 0.38 },
  null,
  { hat: 0.18 },
  bar % 4 === 3 ? { snare: 0.15 } : null
]).flat()

// shiftDrumAccents — сдвигает хэт и малый внутри такта, сохраняя бочку и райд.
export function shiftDrumAccents(pattern, shift) {
  if (shift === 0) return pattern
  return pattern.map((pulse, step) => {
    const beat = step % 8
    const barStart = step - beat
    const accents = pattern[barStart + ((beat - shift + 8) % 8)]
    if (!pulse?.kick && !pulse?.ride && !accents?.snare && !accents?.hat) {
      return null
    }
    return {
      kick: pulse?.kick ?? 0,
      ride: pulse?.ride ?? 0,
      snare: accents?.snare ?? 0,
      hat: accents?.hat ?? 0
    }
  })
}

export const voices = [
  {
    id: 'saxophone',
    name: 'Саксофон',
    description: 'Певучая тема · мягкая фразировка',
    mode: 'soft',
    modes: [
      ['soft', 'Мягко'],
      ['airy', 'Воздушно'],
      ['short', 'Коротко']
    ],
    volume: -4,
    pan: -0.2,
    cutoff: 5200,
    echo: 0.16,
    reverb: 0.13,
    muted: true,
    pendingMuted: null,
    variant: 'theme',
    pendingVariant: null,
    variants: [
      { id: 'theme', name: 'Тема', pattern: saxophone },
      { id: 'variation', name: 'Вариация', pattern: saxophoneVariation }
    ],
    pattern: saxophone
  },
  {
    id: 'drums',
    name: 'Барабаны',
    description: 'Ритмическая опора · два рисунка',
    mode: 'brushes',
    modes: [
      ['brushes', 'Щётки'],
      ['sticks', 'Палочки']
    ],
    volume: -1,
    pan: 0.2,
    cutoff: 6800,
    echo: 0.02,
    reverb: 0.06,
    muted: false,
    pendingMuted: null,
    shift: 0,
    pendingShift: null,
    variant: 'sparse',
    pendingVariant: null,
    variants: [
      { id: 'sparse', name: 'Редко', pattern: sparseDrums },
      { id: 'dense', name: 'Плотно', pattern: drums }
    ],
    pattern: sparseDrums
  }
]

export function getStepLabel(voice, step, pattern = voice.pattern) {
  const event = pattern[step]
  if (!event) return '—'
  if (voice.id === 'saxophone') return event.note
  return Object.entries({ kick: 'Б', snare: 'М', hat: 'Х', ride: 'Р' })
    .filter(([instrument]) => event[instrument])
    .map(([, label]) => label)
    .join('·')
}

export function getUpcomingDrumAccents(voice, bar) {
  if (voice.id !== 'drums' || voice.pendingShift == null) return Array(8).fill('')
  const variant = voice.pendingVariant ?? voice.variant
  const { pattern } = voice.variants.find(({ id }) => id === variant)
  const start = (bar * 8) % pattern.length
  const upcoming = shiftDrumAccents(pattern.slice(start, start + 8), voice.pendingShift)

  return upcoming.map((event, beat) => {
    const current = voice.pattern[start + beat]
    const accents = []
    if (event?.snare && event.snare !== current?.snare) accents.push('М')
    if (event?.hat && event.hat !== current?.hat) accents.push('Х')
    return accents.join('·')
  })
}
