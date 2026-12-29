// Sonidos y memoria del dispositivo.


export const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
export const guardar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin almacenamiento */ } }

let audio = null
let mudo = false
function nota(f, t = 0, dur = 0.5, vol = 0.08, tipo = 'sine') {
  const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + t
  o.type = tipo; o.frequency.value = f
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + dur + 0.05)
}
function roce(t = 0, dur = 0.05, vol = 0.15, freq = 1800) {
  const b = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const n = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain()
  n.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol
  n.connect(f).connect(g).connect(audio.destination); n.start(audio.currentTime + t)
}
const SONIDOS = {
  dados: () => [0.52, 0.61, 0.96, 1.05, 1.28, 1.37, 1.49, 1.58].forEach((t, i) => roce(t, 0.07, 0.42 - i * 0.04, 500 + Math.random() * 900)),
  viento: () => { roce(0, 0.9, 0.07, 520); roce(0.35, 1.1, 0.05, 900) },
  paso: () => { nota(420 + Math.random() * 60, 0.36, 0.1, 0.04, 'triangle'); roce(0.36, 0.05, 0.16, 380) },
  carta: () => { roce(0, 0.28, 0.12, 3200); nota(880, 0.15, 0.7, 0.04) },
  moneda: () => { nota(1175, 0, 0.25, 0.05); nota(1568, 0.08, 0.4, 0.05) },
  piedra: () => [659, 831, 988, 1319].forEach((f, i) => nota(f, i * 0.09, 1.1, 0.06)),
  turno: () => { nota(587, 0, 0.5, 0.05); nota(880, 0.14, 0.7, 0.05) },
  magia: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => nota(f, i * 0.13, 1.8, 0.07)),
}
export const callar = (si) => { mudo = si }
export function sonar(k) { if (audio?.state === 'running' && !mudo) try { SONIDOS[k]() } catch { /* el juego sigue sin sonido */ } }
export function despertarAudio() {
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume() } catch { /* sin audio */ }
}
