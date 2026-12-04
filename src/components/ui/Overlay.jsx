import { useEffect, useRef } from 'react'
import { useStore, ZONES } from '../../store/useStore'

function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#ffb14a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 16V8l9-5 9 5v8l-9 5-9-5Z" />
      <path d="M12 3v18M3 8l9 5 9-5" />
    </svg>
  )
}

function SoundIcon({ muted }) {
  return muted ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m23 9-6 6m0-6 6 6"/></svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>
  )
}

export default function Overlay({ targetScrollRef }) {
  const activeZone = useStore((s) => s.activeZone)
  const scrollProgress = useStore((s) => s.scrollProgress)
  const muted = useStore((s) => s.toggleMuted)
  const isMuted = useStore((s) => s.muted)
  const started = useStore((s) => s.started)
  const audioRef = useRef(null)

  // Simple Web Audio engine hum
  useEffect(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    if (isMuted) {
      if (audioRef.current) {
        audioRef.current.gain.gain.setTargetAtTime(0, audioRef.current.ctx.currentTime, 0.08)
      }
      return
    }
    if (!audioRef.current) {
      const ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const gain = ctx.createGain()
      const filter = ctx.createBiquadFilter()
      osc.type = 'sawtooth'; osc.frequency.value = 58;
      osc2.type = 'triangle'; osc2.frequency.value = 116;
      filter.type = 'lowpass'; filter.frequency.value = 420;
      gain.gain.value = 0.0001;
      osc.connect(filter); osc2.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc2.start();
      audioRef.current = { ctx, osc, osc2, gain, filter }
    }
    const a = audioRef.current
    if (a.ctx.state === 'suspended') a.ctx.resume()
    a.gain.gain.setTargetAtTime(0.035, a.ctx.currentTime, 0.12)
  }, [isMuted])

  // Modulate engine with scroll
  useEffect(() => {
    const a = audioRef.current
    if (!a || isMuted) return
    const t = scrollProgress
    a.osc.frequency.setTargetAtTime(55 + t * 55, a.ctx.currentTime, 0.15)
    a.filter.frequency.setTargetAtTime(300 + t * 900, a.ctx.currentTime, 0.15)
  }, [scrollProgress, isMuted])

  const jumpToZone = (i) => {
    const targets = [0, 0.19, 0.39, 0.59, 0.79]
    targetScrollRef.current = targets[i] ?? 0
  }

  return (
    <div className="overlay">
      <div className="brand">
        <div className="brand-mark"><BrandMark /></div>
        <div>
          <div className="brand-name">APEX FREIGHT<span className="brand-sub">3D LOGISTICS NETWORK</span></div>
        </div>
      </div>

      <nav className="nav" aria-label="Zone navigation">
        {ZONES.map((z, i) => (
          <button key={z.id} className={activeZone === i ? 'active' : ''} onClick={() => jumpToZone(i)}>
            {z.label}
          </button>
        ))}
      </nav>

      <div className="top-right">
        <button className="icon-btn" onClick={muted} title={isMuted ? 'Unmute audio' : 'Mute audio'} aria-label="Toggle audio">
          <SoundIcon muted={isMuted} />
        </button>
      </div>

      <div className="hud-left">
        <div className="zone-name">{ZONES[activeZone]?.name}</div>
        <div className="hud-bar"><div className="hud-bar-fill" style={{ width: `${scrollProgress * 100}%` }} /></div>
        <div>SCROLL / DRAG TO DRIVE THE JOURNEY</div>
      </div>

      <div className={`scroll-hint ${started && scrollProgress < 0.03 ? '' : 'hidden'}`}>
        <div className="scroll-wheel" />
        <span>SCROLL TO IGNITE</span>
      </div>
    </div>
  )
}
