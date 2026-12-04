import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function AmbientParticles({ count = 400 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 80
      arr[i * 3 + 1] = Math.random() * 25
      arr[i * 3 + 2] = -Math.random() * 280
    }
    return arr
  }, [count])
  const speeds = useMemo(() => Array.from({ length: count }, () => 0.2 + Math.random() * 0.8), [count])

  useFrame((state, delta) => {
    if (!ref.current) return
    const pos = ref.current.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += delta * speeds[i] * 0.15
      pos[i * 3 + 2] += delta * 2.2 // passing speed lines feel
      if (pos[i * 3 + 1] > 25) pos[i * 3 + 1] = 0
      if (pos[i * 3 + 2] > 10) pos[i * 3 + 2] = -280
    }
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.02) * 0.01
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.07} color="#89b7d6" transparent opacity={0.45} depthWrite={false} sizeAttenuation />
    </points>
  )
}
