export const settings = { tempo: 88, volume: -3, swing: 0.16 }
export const tempoRange = { min: 50, max: 150, step: 1 }
export const MAX_DRUM_SHIFT = 3
export const saxNotes = ['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5']
export const drumNames = ['kick', 'snare', 'hat', 'ride']
export const eighths = { '8n': 1, '4n': 2, '4n.': 3, '2n.': 6 }

export function soundingNote(pattern, step) {
  for (let i = step; i >= 0 && i > step - 6; i--) {
    const note = pattern[i]
    if (note) return step - i < eighths[note.duration] ? note.note : null
  }
  return null
}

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

const orbit = [
  [
    [1, 'D4', '8n', 0.46],
    [2, 'F4', '8n', 0.55],
    [3, 'A4', '4n.', 0.66],
    [7, 'G4', '8n', 0.4]
  ],
  [
    [0, 'F4', '4n', 0.56],
    [3, 'D4', '8n', 0.45],
    [4, 'C5', '4n', 0.63]
  ],
  [
    [2, 'A4', '8n', 0.58],
    [3, 'G4', '8n', 0.45],
    [4, 'F4', '4n.', 0.55]
  ],
  [
    [1, 'E4', '4n', 0.51],
    [4, 'G4', '8n', 0.45],
    [5, 'C5', '4n', 0.63],
    [7, 'A4', '8n', 0.49]
  ],
  [
    [0, 'D5', '4n.', 0.67],
    [3, 'C5', '8n', 0.51],
    [5, 'A4', '8n', 0.62],
    [6, 'G4', '8n', 0.44]
  ],
  [
    [1, 'Bb4', '8n', 0.54],
    [2, 'A4', '8n', 0.46],
    [3, 'F4', '4n.', 0.56]
  ],
  [
    [0, 'G4', '4n', 0.53],
    [3, 'E4', '8n', 0.4],
    [4, 'D4', '8n', 0.49],
    [5, 'E4', '8n', 0.46],
    [6, 'G4', '4n', 0.57]
  ],
  [
    [0, 'F4', '8n', 0.51],
    [1, 'D4', '4n.', 0.59]
  ]
].flatMap((notes) => {
  const bar = Array(8).fill(null)
  for (const [step, note, duration, velocity] of notes)
    bar[step] = { note, duration, velocity }
  return bar
})

const voicings = {
  Dm9: ['D3', 'F3', 'C4', 'E4'],
  Bbmaj7: ['Bb2', 'F3', 'A3', 'D4'],
  Fmaj7: ['F2', 'A3', 'C4', 'E4'],
  Cadd9: ['C3', 'G3', 'D4', 'E4']
}
const answers = [
  [0, 6],
  [2, 6],
  [0, 5],
  [0, 3],
  [0, 4],
  [0, 6],
  [2, 7],
  [0, 4, 7]
]
const piano = chords.flatMap((chord, index) => {
  const bar = Array(8).fill(null)
  answers[index].forEach((step, hit) => {
    bar[step] = {
      notes: hit ? voicings[chord].slice(1) : voicings[chord],
      duration: hit ? '8n' : '4n',
      velocity: hit ? 0.35 : 0.47
    }
  })
  return bar
})

const bass = [
  ['D2', 'A2', 'C3', 'B2'],
  ['Bb2', 'F2', 'A2', 'E2'],
  ['F2', 'A2', 'C3', 'B2'],
  ['C3', 'G2', 'E2', 'C#2'],
  ['D2', 'F2', 'A2', 'B2'],
  ['Bb2', 'D3', 'F2', 'B2'],
  ['C3', 'G2', 'E2', 'C#2'],
  ['D2', 'A2', 'D3', null]
].flatMap((bar) =>
  bar.flatMap((note, i) => [
    note && { note, duration: '4n', velocity: i % 2 === 0 ? 0.75 : 0.55 },
    null
  ])
)

function drumPattern(kick, cymbals) {
  return chords.flatMap((_, bar) => {
    const fill = bar % 4 === 3
    const kicks = kick
      ? [0.76, 0, 0, 0.45, 0.58, bar % 2 ? 0.29 : 0, 0, fill ? 0 : 0.38]
      : [0.62, 0, 0, 0, 0.37, 0, 0, 0]
    const hats = cymbals
      ? [0, 0.18, 0, 0, 0, 0.19, 0, 0]
      : [0, 0, 0.28, 0, 0, 0, 0.33, 0]
    const rides = cymbals
      ? [0.37, 0, 0.48, 0.24, 0.33, 0, 0.52, 0.26]
      : [bar % 2 ? 0 : 0.29, 0, 0, 0, 0, 0, 0, 0]
    const snares = [0, 0, 0.36, 0, 0, fill ? 0.2 : 0, 0.48, fill ? 0.32 : 0]
    return kicks.map((level, i) => {
      if (!level && !snares[i] && !hats[i] && !rides[i]) return null
      return { kick: level, snare: snares[i], hat: hats[i], ride: rides[i] }
    })
  })
}

export const rhythms = [
  { id: 'sparse', name: 'Редко', kick: false, cymbals: false },
  { id: 'pulse', name: 'Бочка +', kick: true, cymbals: false },
  { id: 'swing', name: 'Тарелки +', kick: false, cymbals: true },
  { id: 'dense', name: 'Плотно', kick: true, cymbals: true }
].map((item) => ({ ...item, pattern: drumPattern(item.kick, item.cymbals) }))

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

export const melodies = [
  { id: 'orbit', name: 'Орбита', pattern: orbit },
  { id: 'theme', name: 'Тема', pattern: saxophone },
  { id: 'variation', name: 'Вариация', pattern: saxophoneVariation }
]

export const voices = [
  {
    id: 'saxophone',
    name: 'Саксофон',
    short: 'Сакс',
    volume: -6,
    pan: -0.2,
    cutoff: 5200,
    echo: 0.16,
    reverb: 0.13,
    mode: 'soft',
    modes: [
      ['soft', 'Мягко'],
      ['airy', 'Воздушно'],
      ['short', 'Коротко']
    ]
  },
  {
    id: 'piano',
    name: 'Электропиано',
    short: 'Пиано',
    volume: -6,
    pan: 0.15,
    cutoff: 3600,
    echo: 0.04,
    reverb: 0.14
  },
  {
    id: 'bass',
    name: 'Бас',
    volume: -5,
    pan: 0,
    cutoff: 2200,
    echo: 0,
    reverb: 0.035
  },
  {
    id: 'kick',
    name: 'Бочка',
    drum: true,
    volume: -1,
    pan: 0,
    cutoff: 6800,
    echo: 0,
    reverb: 0.02
  },
  {
    id: 'snare',
    name: 'Малый',
    drum: true,
    volume: -1,
    pan: 0.15,
    cutoff: 6800,
    echo: 0.02,
    reverb: 0.06,
    mode: 'brushes',
    modes: [
      ['brushes', 'Щётки'],
      ['sticks', 'Палочки']
    ]
  },
  {
    id: 'cymbals',
    name: 'Тарелки',
    drum: true,
    volume: -1,
    pan: 0.25,
    cutoff: 6800,
    echo: 0.02,
    reverb: 0.06
  }
].map((voice, index) => ({
  ...voice,
  number: index + 1,
  enabled: false,
  pending: null
}))

export const voiceForKey = (key) => {
  if (saxNotes.includes(key)) return 'saxophone'
  return key === 'hat' || key === 'ride' ? 'cymbals' : key
}

export const initialScore = { melody: 'orbit', rhythm: 'sparse', shift: 0 }

// arrange — раскладывает выбранный рисунок по независимым партиям на общей сетке.
export function arrange({ melody, rhythm, shift }) {
  const pattern = rhythms.find((item) => item.id === rhythm).pattern
  const drums = shiftDrumAccents(pattern, shift)
  return {
    saxophone: melodies.find((item) => item.id === melody).pattern,
    piano,
    bass,
    kick: drums.map((event) => (event?.kick ? { kick: event.kick } : null)),
    snare: drums.map((event) => (event?.snare ? { snare: event.snare } : null)),
    cymbals: drums.map((event) =>
      event?.hat || event?.ride ? { hat: event.hat, ride: event.ride } : null
    )
  }
}

export function formatShift(value) {
  return (
    (value > 0 ? '+' : value < 0 ? '−' : '') +
    ['0', '⅛', '¼', '⅜'][Math.abs(value)]
  )
}
