import { useFrame } from '@react-three/fiber'
import { Float, Html, Text } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import Truck from '../models/Truck'
import { useStore } from '../../../store/useStore'

function Rain({ active, count = 900 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 30
      a[i * 3 + 1] = Math.random() * 18
      a[i * 3 + 2] = (Math.random() - 0.5) * 40
    }
    return a
  }, [count])
  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.visible = active
    if (!active) return
    const arr = ref.current.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= delta * 18
      arr[i * 3 + 2] += delta * 3
      if (arr[i * 3 + 1] < 0) {
        arr[i * 3 + 1] = 18
        arr[i * 3] = (Math.random() - 0.5) * 30
        arr[i * 3 + 2] = (Math.random() - 0.5) * 40
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })
  return (
    <points ref={ref} position={[0, 0, -178]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#8fc7ff" size={0.06} transparent opacity={0.55} depthWrite={false} />
    </points>
  )
}

function LidarCone({ active }) {
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current) return
    ref.current.visible = active
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.55
    ref.current.rotation.x = Math.PI / 2 + Math.sin(state.clock.elapsedTime * 1.1) * 0.08
  })
  return (
    <group ref={ref} position={[0, 1.5, -175.5]}>
      <mesh>
        <coneGeometry args={[4.2, 10, 32, 1, true]} />
        <meshBasicMaterial color="#63ff9a" transparent opacity={0.07} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <pointLight color="#63ff9a" intensity={active ? 2.5 : 0} distance={12} decay={2} />
    </group>
  )
}

function CargoContainer({ position, color = '#b54a24', emissive = '#000' }) {
  const ribs = Math.floor(6 * 2.4)
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.4, 2.4, 6]} />
        <meshPhysicalMaterial color={color} metalness={0.35} roughness={0.45} clearcoat={0.25} clearcoatRoughness={0.4} />
      </mesh>
      {/* Corrugation ribs */}
      {Array.from({ length: ribs }).map((_, i) => (
        <mesh key={`r${i}`} position={[1.205, 0, -2.85 + i * 0.26]} castShadow>
          <boxGeometry args={[0.015, 2.35, 0.08]} />
          <meshStandardMaterial color={color} metalness={0.3} roughness={0.5} />
        </mesh>
      ))}
      {Array.from({ length: ribs }).map((_, i) => (
        <mesh key={`l${i}`} position={[-1.205, 0, -2.85 + i * 0.26]} castShadow>
          <boxGeometry args={[0.015, 2.35, 0.08]} />
          <meshStandardMaterial color={color} metalness={0.3} roughness={0.5} />
        </mesh>
      ))}
      {/* Frame */}
      <mesh position={[0, 1.22, 0]} castShadow><boxGeometry args={[2.46, 0.06, 6.06]} /><meshStandardMaterial color="#8f9aa6" metalness={0.85} roughness={0.25} /></mesh>
      <mesh position={[0, -1.22, 0]} castShadow><boxGeometry args={[2.46, 0.06, 6.06]} /><meshStandardMaterial color="#7f8a96" metalness={0.85} roughness={0.28} /></mesh>
      {[-1.2, 1.2].map((x) => [-3, 3].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0, z]} castShadow><boxGeometry args={[0.08, 2.45, 0.08]} /><meshStandardMaterial color="#8a95a1" metalness={0.85} roughness={0.25} /></mesh>
      )))}
      {emissive !== '#000' && (
        <mesh>
          <boxGeometry args={[2.43, 2.43, 6.03]} />
          <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={0.35} wireframe transparent opacity={0.12} />
        </mesh>
      )}
    </group>
  )
}

export default function ZoneSafety({ scrollRef }) {
  const nightVision = useStore((s) => s.nightVision)
  const allWeather = useStore((s) => s.allWeather)
  const toggleNightVision = useStore((s) => s.toggleNightVision)
  const toggleAllWeather = useStore((s) => s.toggleAllWeather)
  const speedRef = useRef(0.5)
  const crane = useRef()
  const cargo = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (crane.current) crane.current.position.x = Math.sin(t * 0.45) * 2.2
    if (cargo.current) {
      cargo.current.position.y = 1.2 + (Math.sin(t * 0.45) > 0 ? 1.8 : 0.0)
      cargo.current.position.x = Math.sin(t * 0.45) * 2.2
    }
  })

  const perimeterColor = nightVision ? '#63ff9a' : '#ffb14a'

  return (
    <group>
      <Rain active={allWeather} />
      <group position={[0, 0, -178]}>
        <Text position={[0, 7.2, 0]} fontSize={0.55} color="#eef6ff" anchorX="center" letterSpacing={0.1}>
          SAFETY & CARGO SIMULATION
          <meshStandardMaterial color="#eef6ff" emissive={perimeterColor} emissiveIntensity={0.4} />
        </Text>

        {/* Test platform */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
          <planeGeometry args={[28, 28]} />
          <meshStandardMaterial color="#0c141d" metalness={0.4} roughness={0.7} />
        </mesh>
        {/* Safety perimeter */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[9.8, 10, 64]} />
          <meshStandardMaterial color={perimeterColor} emissive={perimeterColor} emissiveIntensity={2} />
        </mesh>
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 9.9, 0.03, Math.sin(a) * 9.9]} rotation={[-Math.PI / 2, 0, a]}>
              <planeGeometry args={[0.7, 0.14]} />
              <meshStandardMaterial color={perimeterColor} emissive={perimeterColor} emissiveIntensity={1.5} />
            </mesh>
          )
        })}

        {/* Truck under test */}
        <group position={[0, 0, -2]}>
          <Truck variant="heavy" speedRef={speedRef} headlightsOn accent={nightVision ? '#63ff9a' : undefined} />
        </group>

        <LidarCone active={nightVision} />

        {/* Cargo containers */}
        <CargoContainer position={[-6, 1.2, 4]} color="#b94a1f" />
        <CargoContainer position={[6, 1.2, 4]} color="#1f5f9f" />
        <CargoContainer position={[6, 3.6, 4]} color="#2a7a4a" />

        {/* Crane */}
        <group position={[0, 0, 4]}>
          <mesh position={[-4, 3, 0]}><boxGeometry args={[0.4, 6, 0.4]} /><meshStandardMaterial color="#556575" metalness={0.7} roughness={0.3} /></mesh>
          <mesh position={[4, 3, 0]}><boxGeometry args={[0.4, 6, 0.4]} /><meshStandardMaterial color="#556575" metalness={0.7} roughness={0.3} /></mesh>
          <mesh position={[0, 6.1, 0]}><boxGeometry args={[8.6, 0.35, 0.45]} /><meshStandardMaterial color="#556575" metalness={0.7} roughness={0.3} /></mesh>
          <group ref={crane}>
            <mesh position={[0, 4.8, 0]}><cylinderGeometry args={[0.03, 0.03, 2.4, 8]} /><meshStandardMaterial color="#9fb3c8" /></mesh>
          </group>
          <group ref={cargo} position={[0, 3, 0]}>
            <CargoContainer position={[0, 0, 0]} color="#d48a1f" emissive={perimeterColor} />
          </group>
        </group>

        {/* Weather stress beams */}
        {allWeather && (
          <group>
            <Float speed={6} floatIntensity={0.2} rotationIntensity={0.1}>
              <Text position={[-7, 4.5, -3]} fontSize={0.28} color="#8fc7ff" anchorX="center">WIND STRESS TEST
                <meshStandardMaterial color="#8fc7ff" emissive="#8fc7ff" emissiveIntensity={0.8} />
              </Text>
            </Float>
          </group>
        )}

        {/* HUD toggles */}
        <Html position={[0, 0.2, 8]} transform distanceFactor={12} style={{ pointerEvents: 'auto' }}>
          <div style={{ display: 'flex', gap: 10, background: 'rgba(5,10,18,0.65)', padding: 10, border: '1px solid rgba(120,170,210,0.2)', backdropFilter: 'blur(10px)' }}>
            <button onClick={toggleNightVision} style={{
              background: nightVision ? 'rgba(99,255,154,0.12)' : 'transparent',
              border: `1px solid ${nightVision ? 'rgba(99,255,154,0.8)' : 'rgba(120,170,210,0.25)'}`,
              color: nightVision ? '#63ff9a' : '#9fb3c8', fontFamily: 'Orbitron,sans-serif', fontSize: 10, letterSpacing: '0.12em', padding: '10px 14px', cursor: 'pointer'
            }}>{nightVision ? 'NIGHT VISION / LIDAR: ON' : 'NIGHT VISION / LIDAR: OFF'}</button>
            <button onClick={toggleAllWeather} style={{
              background: allWeather ? 'rgba(143,199,255,0.12)' : 'transparent',
              border: `1px solid ${allWeather ? 'rgba(143,199,255,0.8)' : 'rgba(120,170,210,0.25)'}`,
              color: allWeather ? '#8fc7ff' : '#9fb3c8', fontFamily: 'Orbitron,sans-serif', fontSize: 10, letterSpacing: '0.12em', padding: '10px 14px', cursor: 'pointer'
            }}>{allWeather ? 'ALL-WEATHER MODE: ON' : 'ALL-WEATHER MODE: OFF'}</button>
          </div>
        </Html>
      </group>
    </group>
  )
}
