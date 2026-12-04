import { useEffect, useState } from 'react'
import { useStore } from '../../store/useStore'

export default function Preloader() {
  const progress = useStore((s) => s.progress)
  const loaded = useStore((s) => s.loaded)
  const started = useStore((s) => s.started)
  const setStarted = useStore((s) => s.setStarted)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (loaded && started) {
      const t = setTimeout(() => setDismissed(true), 900)
      return () => clearTimeout(t)
    }
  }, [loaded, started])

  if (dismissed) return null

  const pct = Math.min(100, Math.round(progress))

  return (
    <div className={`preloader ${loaded && started ? 'done' : ''}`}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 60%, rgba(255,120,30,0.12), transparent 50%)' }} />
        <div style={{ position: 'absolute', left: '10%', right: '10%', top: '50%', height: 1, background: 'linear-gradient(90deg,transparent,rgba(255,177,74,0.15),transparent)' }} />
      </div>
      <div style={{ position: 'relative', textAlign: 'center', padding: '0 24px' }}>
        <div className="preloader-title">APEX FREIGHT</div>
        <div className="preloader-sub">GLOBAL LOGISTICS COMMAND</div>
        <div className="preloader-track">
          <div className="preloader-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="preloader-meta">
          <span>SYSTEMS {pct}%</span>
          <span>{loaded ? 'READY' : 'INITIALIZING'}</span>
        </div>
        <button
          onClick={() => setStarted(true)}
          disabled={!loaded}
          style={{
            marginTop: 28,
            background: loaded ? 'linear-gradient(135deg, rgba(255,177,74,0.18), rgba(255,106,0,0.08))' : 'rgba(120,140,160,0.06)',
            border: `1px solid ${loaded ? 'rgba(255,177,74,0.65)' : 'rgba(120,140,160,0.2)'}`,
            color: loaded ? '#ffb14a' : '#6f8498',
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '0.65rem',
            letterSpacing: '0.28em',
            padding: '14px 28px',
            cursor: loaded ? 'pointer' : 'default',
            transition: 'all .3s ease',
            boxShadow: loaded ? '0 0 30px rgba(255,177,74,0.12)' : 'none',
          }}
        >
          {loaded ? 'ENTER THE NETWORK' : 'LOADING 3D WORLD'}
        </button>
      </div>
    </div>
  )
}
