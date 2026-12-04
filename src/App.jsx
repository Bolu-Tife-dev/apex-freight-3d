import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import Experience from './components/canvas/Experience'
import Overlay from './components/ui/Overlay'
import Preloader from './components/ui/Preloader'
import { useStore } from './store/useStore'

function ProgressBridge() {
  const { progress, active } = useProgress()
  const setProgress = useStore((s) => s.setProgress)
  const setLoaded = useStore((s) => s.setLoaded)

  useEffect(() => {
    setProgress(progress)
    if (!active && progress >= 100) {
      const t = setTimeout(() => setLoaded(true), 450)
      return () => clearTimeout(t)
    }
  }, [progress, active, setProgress, setLoaded])

  return null
}

export default function App() {
  const scrollRef = useRef(0)
  const targetScrollRef = useRef(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  return (
    <>
      <Canvas
        className="canvas-root"
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: 4, toneMappingExposure: 1.18 }}
        camera={{ fov: 50, near: 0.1, far: 350, position: [0, 3.2, 10] }}
      >
        <color attach="background" args={['#02050a']} />
        <fog attach="fog" args={['#02050a', 18, 120]} />
        <Suspense fallback={null}>
          <ProgressBridge />
          <Experience scrollRef={scrollRef} targetScrollRef={targetScrollRef} />
        </Suspense>
      </Canvas>
      <Overlay scrollRef={scrollRef} targetScrollRef={targetScrollRef} />
      <Preloader />
    </>
  )
}
