import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Road() {
  const stripesRef = useRef()
  const stripeCount = 80
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const positions = useMemo(() => Array.from({ length: stripeCount }, (_, i) => -i * 6), [])

  useFrame((_, delta) => {
    if (!stripesRef.current) return
    for (let i = 0; i < stripeCount; i++) {
      // subtle scroll illusion - static in world, camera moves; keep stripes placed
      dummy.position.set(0, 0.01, positions[i])
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      stripesRef.current.setMatrixAt(i, dummy.matrix)
    }
    stripesRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      {/* Main road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -140]} receiveShadow>
        <planeGeometry args={[22, 320]} />
        <meshStandardMaterial color="#121821" roughness={0.92} metalness={0.08} />
      </mesh>
      {/* Shoulder glow lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5.4, 0.01, -140]}>
        <planeGeometry args={[0.08, 320]} />
        <meshStandardMaterial color="#ffb14a" emissive="#ffb14a" emissiveIntensity={1.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.4, 0.01, -140]}>
        <planeGeometry args={[0.08, 320]} />
        <meshStandardMaterial color="#ffb14a" emissive="#ffb14a" emissiveIntensity={1.2} />
      </mesh>
      {/* Center dashed stripes */}
      <instancedMesh ref={stripesRef} args={[null, null, stripeCount]} position={[0, 0, 10]}>
        <planeGeometry args={[0.28, 2.6]} />
        <meshStandardMaterial color="#d7e5f2" emissive="#a8c4de" emissiveIntensity={0.35} />
      </instancedMesh>
      {/* Ground base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -140]} receiveShadow>
        <planeGeometry args={[220, 360]} />
        <meshStandardMaterial color="#070b12" roughness={1} metalness={0} />
      </mesh>
    </group>
  )
}
