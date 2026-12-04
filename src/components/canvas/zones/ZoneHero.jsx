import { useFrame } from '@react-three/fiber'
import { Float, Sparkles, Text } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import Truck from '../models/Truck'

function Exhaust({ speedRef }) {
  const ref = useRef()
  const count = 60
  const positions = useMemo(() => new Float32Array(count * 3), [])
  const velocities = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 0.3,
    y: 0.2 + Math.random() * 0.6,
    z: -0.2 - Math.random() * 0.6,
    life: Math.random(),
  })), [])

  useFrame((_, delta) => {
    if (!ref.current) return
    const arr = ref.current.geometry.attributes.position.array
    const intensity = 0.4 + Math.min(2, Math.abs(speedRef.current) * 0.15)
    for (let i = 0; i < count; i++) {
      const v = velocities[i]
      v.life += delta * (0.5 + intensity * 0.4)
      if (v.life > 1) {
        v.life = 0
        arr[i * 3] = 0.55 + (Math.random() - 0.5) * 0.15
        arr[i * 3 + 1] = 0.7 + Math.random() * 0.1
        arr[i * 3 + 2] = 0.7
        v.x = (Math.random() - 0.5) * 0.3
        v.y = 0.2 + Math.random() * 0.5
        v.z = -0.1 - Math.random() * 0.4
      }
      arr[i * 3] += v.x * delta
      arr[i * 3 + 1] += v.y * delta
      arr[i * 3 + 2] += v.z * delta * intensity
    }
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.material.opacity = 0.12 + intensity * 0.05
  })

  return (
    <points ref={ref} position={[0, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.22} color="#9aa8b6" transparent opacity={0.18} depthWrite={false} />
    </points>
  )
}

function BayStructure() {
  const mat = { color: '#1a2532', metalness: 0.6, roughness: 0.4 }
  return (
    <group position={[0, 0, -6]}>
      {/* pillars */}
      {[-7, 7].map((x) =>
        [-4, 4, 12].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 3.2, z]} castShadow>
            <boxGeometry args={[0.5, 6.4, 0.5]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        ))
      )}
      {/* top beams */}
      {[-4, 4, 12].map((z) => (
        <mesh key={`b${z}`} position={[0, 6.4, z]}>
          <boxGeometry args={[14.6, 0.35, 0.45]} />
          <meshStandardMaterial {...mat} />
        </mesh>
      ))}
      {/* roof panels */}
      <mesh position={[0, 6.7, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[15, 18]} />
        <meshStandardMaterial color="#0c141d" metalness={0.5} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* bay lights */}
      {[-4, 0, 4].map((x) =>
        [0, 8].map((z) => (
          <group key={`l${x}${z}`} position={[x, 6.1, z - 2]}>
            <mesh>
              <boxGeometry args={[1.6, 0.08, 0.3]} />
              <meshStandardMaterial color="#fff3d6" emissive="#ffcc7a" emissiveIntensity={2.2} />
            </mesh>
            <pointLight color="#ffcf80" intensity={6} distance={12} decay={2} />
          </group>
        ))
      )}
      {/* floor markings */}
      <mesh position={[0, 0.02, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 12]} />
        <meshStandardMaterial color="#101925" metalness={0.2} roughness={0.8} />
      </mesh>
    </group>
  )
}

export default function ZoneHero({ scrollRef }) {
  const speedRef = useRef(0)
  const truckGroup = useRef()
  const zPos = useRef(-2)

  useFrame((_, delta) => {
    const t = scrollRef.current
    // In zone 1, speed ramps up with scroll; after, keep cruising
    const targetSpeed = t < 0.18 ? THREE.MathUtils.lerp(0.2, 8, t / 0.18) : 8
    speedRef.current = THREE.MathUtils.damp(speedRef.current, targetSpeed, 3, delta)
    // Move truck forward as it "ignites" then settle
    const zTarget = t < 0.18 ? -2 - t * 40 : -9.2
    zPos.current = THREE.MathUtils.damp(zPos.current, zTarget, 3, delta)
    if (truckGroup.current) truckGroup.current.position.z = zPos.current
  })

  return (
    <group>
      <BayStructure />
      <group ref={truckGroup} position={[0, 0, -2]}>
        <Truck position={[0, 0, 0]} variant="heavy" speedRef={speedRef} headlightsOn />
        <Exhaust speedRef={speedRef} />
      </group>

      <Sparkles position={[0, 3, -10]} count={60} scale={[18, 8, 30]} size={2} speed={0.25} color="#ffcf80" opacity={0.35} />

      <Float speed={1.2} floatIntensity={0.25} rotationIntensity={0}>
        <Text position={[0, 5.8, -14]} fontSize={0.72} color="#eef6ff" anchorX="center" anchorY="middle" letterSpacing={0.08}>
          MOVE THE WORLD FORWARD
          <meshStandardMaterial color="#eef6ff" emissive="#ffb14a" emissiveIntensity={0.35} />
        </Text>
        <Text position={[0, 5.0, -14]} fontSize={0.22} color="#93a7bd" anchorX="center" anchorY="middle" letterSpacing={0.22}>
          APEX FREIGHT // PRECISION LOGISTICS
          <meshStandardMaterial color="#93a7bd" emissive="#63e6ff" emissiveIntensity={0.2} />
        </Text>
      </Float>

      {/* Distant highway lights */}
      {Array.from({ length: 18 }).map((_, i) => (
        <group key={i} position={[i % 2 === 0 ? -7.5 : 7.5, 0, -20 - i * 12]}>
          <mesh position={[0, 2.8, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 5.6, 8]} />
            <meshStandardMaterial color="#4a5a6a" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[i % 2 === 0 ? 1.2 : -1.2, 5.5, 0]}>
            <boxGeometry args={[2.6, 0.08, 0.12]} />
            <meshStandardMaterial color="#4a5a6a" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[i % 2 === 0 ? 2.2 : -2.2, 5.45, 0]}>
            <boxGeometry args={[0.5, 0.1, 0.25]} />
            <meshStandardMaterial color="#fff2cc" emissive="#ffcc66" emissiveIntensity={2.5} />
          </mesh>
          <pointLight position={[i % 2 === 0 ? 2.2 : -2.2, 5.0, 0]} color="#ffcc77" intensity={2.5} distance={14} decay={2} />
        </group>
      ))}
    </group>
  )
}
