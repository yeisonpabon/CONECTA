export const categories = [
  { id: 'communication', label: 'Comunicación', color: '#B9E98C' },
  { id: 'empathy', label: 'Empatía', color: '#BDB2ED' },
  { id: 'creativity', label: 'Creatividad', color: '#F4A261' },
  { id: 'teamwork', label: 'Trabajo en equipo', color: '#A7C7E7' },
  { id: 'leadership', label: 'Liderazgo', color: '#F5D77B' },
  { id: 'emotional_intelligence', label: 'Inteligencia emocional', color: '#E8A9BA' },
] as const

export const modes = [
  { id: 'conversation', label: 'Conversemos', description: 'Preguntas para compartir y escuchar.' },
  { id: 'challenge', label: 'Atrévete', description: 'Retos prácticos y breves.' },
  { id: 'collaborative', label: 'Conectemos', description: 'Actividades para hacer en grupo.' },
] as const

export type Category = (typeof categories)[number]['id']
export type Mode = (typeof modes)[number]['id']

export function isCategory(value: unknown): value is Category {
  return categories.some(({ id }) => id === value)
}

export function isMode(value: unknown): value is Mode {
  return modes.some(({ id }) => id === value)
}
