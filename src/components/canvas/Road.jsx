import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function useAsphaltTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#2a3038'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 8000; i++) {
      const v = 30 + Math.floor(Math.random() * 60)
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},${0.08 + Math.random() * 0.12})`
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2)
    }
    for (let i = 0; i < 300; i++) {
      ctx.strokeStyle = `rgba(80,90,100,${Math.random() * 0.08})`
      ctx.lineWidth = Math.random() * 1.5
      ctx.beginPath()
      ctx.moveTo(Math.random() * 256, Math.random() * 256)
      ctx.lineTo(Math.random() * 256, Math.random() * 256)
      ctx.stroke()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(4, 40)
    tex.anisotropy = 8
    return tex
  }, [])
}

export default function Road() {
  const stripesRef = useRef()
  const stripeCount = 90
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const positions = useMemo(() => Array.from({ length: stripeCount }, (_, i) => -i * 6), [])
  const asphalt = useAsphaltTexture()

  useFrame(() => {
    if (!stripesRef.current) return
    for (let i = 0; i < stripeCount; i++) {
      dummy.position.set(0, 0.012, positions[i])
      dummy.updateMatrix()
      stripesRef.current.setMatrixAt(i, dummy.matrix)
    }
    stripesRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -140]} receiveShadow>
        <planeGeometry args={[22, 320]} />
        <meshStandardMaterial map={asphalt} color="#7b8794" roughness={0.95} metalness={0.03} />
      </mesh>
      {/* Lane edge lines */}
      {[-5.3, 5.3].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, -140]}>
          <planeGeometry args={[0.12, 320]} />
          <meshStandardMaterial color="#d8c48b" emissive="#ffcc66" emissiveIntensity={0.35} roughness={0.6} />
        </mesh>
      ))}
      {/* Center dashed stripes */}
      <instancedMesh ref={stripesRef} args={[null, null, stripeCount]} position={[0, 0, 10]}>
        <planeGeometry args={[0.24, 2.8]} />
        <meshStandardMaterial color="#dfe7ef" roughness={0.5} metalness={0.05} emissive="#ffffff" emissiveIntensity={0.08} />
      </instancedMesh>
      {/* Shoulders */}
      {[-8.5, 8.5].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.015, -140]} receiveShadow>
          <planeGeometry args={[6, 320]} />
          <meshStandardMaterial color="#1a2028" roughness={1} metalness={0} />
        </mesh>
      ))}
      {/* Ground base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -140]} receiveShadow>
        <planeGeometry args={[240, 360]} />
        <meshStandardMaterial color="#0b1016" roughness={1} metalness={0} />
      </mesh>
    </group>
  )
}
