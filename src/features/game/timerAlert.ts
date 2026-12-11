let audio: AudioContext | undefined

export function prepareTimerAlert() {
  try {
    if (typeof AudioContext === 'undefined') return
    audio ??= new AudioContext()
    // Browsers may only enable audio in response to a tap or click.
    if (audio.state !== 'running') void audio.resume().catch(() => {})
  } catch {
    // The on-screen alert still works when audio is unavailable.
  }
}

export function playTimerAlert() {
  if (audio?.state !== 'running') return
  const context = audio
  const start = context.currentTime
  const notes = [
    { frequency: 659, offset: 0, duration: 0.18 },
    { frequency: 880, offset: 0.16, duration: 0.24 },
  ]

  for (const { frequency, offset, duration } of notes) {
    const tone = context.createOscillator()
    const volume = context.createGain()
    const beginsAt = start + offset
    const endsAt = beginsAt + duration

    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0, beginsAt)
    volume.gain.linearRampToValueAtTime(0.16, beginsAt + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.001, endsAt)
    tone.connect(volume)
    volume.connect(context.destination)
    tone.addEventListener('ended', () => {
      tone.disconnect()
      volume.disconnect()
    }, { once: true })
    tone.start(beginsAt)
    tone.stop(endsAt)
  }
}
