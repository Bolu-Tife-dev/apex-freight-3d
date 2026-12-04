import { useFrame } from '@react-three/fiber'
import { Float, Html, Text } from '@react-three/drei'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import Truck from '../models/Truck'
import { useStore } from '../../../store/useStore'

const HOTSPOTS = {
  heavy: [
    { id: 'cab', pos: [0, 2.2, 1.0], label: 'CABIN SYSTEMS', stat: 'AI-assisted cockpit • 360° visibility • fatigue monitoring' },
    { id: 'engine', pos: [0, 0.9, 1.8], label: 'POWERTRAIN', stat: '16L Turbo Diesel • 510 HP • 1850 lb-ft torque' },
    { id: 'tire', pos: [1.25, 0.5, 1.55], label: 'SMART TIRES', stat: 'Live pressure telemetry • 140k mi compound • regen braking' },
    { id: 'cargo', pos: [0, 2.2, -5.2], label: 'CARGO BAY', stat: '53ft capacity • 45,000 lb payload • smart load locks' },
  ],
  electric: [
    { id: 'cab', pos: [0, 2.2, 1.0], label: 'CABIN SYSTEMS', stat: 'Silent cockpit • digital mirror array • driver assist' },
    { id: 'engine', pos: [0, 0.55, -0.2], label: 'BATTERY CORE', stat: '800 kWh pack • 500 mi range • 45 min fast charge' },
    { id: 'tire', pos: [1.25, 0.5, 1.55], label: 'AERO WHEELS', stat: 'Low-rolling resistance • thermal monitoring • regen capture' },
    { id: 'cargo', pos: [0, 2.2, -5.1], label: 'CARGO BAY', stat: '52ft aero trailer • 42,000 lb payload • smart seals' },
  ],
  reefer: [
    { id: 'cab', pos: [0, 2.2, 1.0], label: 'CABIN SYSTEMS', stat: 'Fleet command link • climate oversight • route AI' },
    { id: 'engine', pos: [0, 0.9, 1.8], label: 'POWERTRAIN', stat: '13L Efficient Diesel • 450 HP • optimized for uptime' },
    { id: 'tire', pos: [1.25, 0.5, 1.55], label: 'SMART TIRES', stat: 'Cold-chain rated • pressure telemetry • auto-inflate' },
    { id: 'cargo', pos: [0, 2.4, -5.6], label: 'REEFER UNIT', stat: '-20°F to 70°F • remote temp logs • 53ft insulated' },
  ],
}

function Hotspot({ spot, active, onClick }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3 + spot.pos[0]) * 0.15
      ref.current.scale.setScalar(active ? 1.4 : s)
    }
  })
  return (
    <group position={spot.pos}>
      <mesh ref={ref} onClick={(e) => { e.stopPropagation(); onClick(spot.id) }} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'crosshair' }}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color={active ? '#63e6ff' : '#ffb14a'} emissive={active ? '#63e6ff' : '#ffb14a'} emissiveIntensity={active ? 3 : 2} transparent opacity={0.9} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.22, 0.28, 32]} />
        <meshBasicMaterial color={active ? '#63e6ff' : '#ffb14a'} transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      {active && (
        <Html distanceFactor={10} position={[0.6, 0.4, 0]} style={{ pointerEvents: 'none' }}>
          <div style={{
            width: 240, padding: '14px 16px',
            background: 'rgba(8,14,24,0.72)', border: '1px solid rgba(99,230,255,0.35)',
            backdropFilter: 'blur(10px)', color: '#eef6ff',
            fontFamily: 'Rajdhani, sans-serif', boxShadow: '0 0 30px rgba(99,230,255,0.08)'
          }}>
            <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 11, letterSpacing: '0.2em', color: '#63e6ff', marginBottom: 6 }}>{spot.label}</div>
            <div style={{ fontSize: 14, lineHeight: 1.35, color: '#c9d9e8' }}>{spot.stat}</div>
          </div>
        </Html>
      )}
    </group>
  )
}

function InnerMechanics({ visible }) {
  const ref = useRef()
  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.visible = visible > 0.01
    ref.current.children.forEach((c) => { if (c.material) c.material.opacity = THREE.MathUtils.damp(c.material.opacity ?? 0, visible * 0.85, 6, delta) })
  })
  return (
    <group ref={ref}>
      {/* engine block */}
      <mesh position={[0, 0.85, 1.6]}>
        <boxGeometry args={[0.9, 0.55, 0.7]} />
        <meshStandardMaterial color="#63e6ff" emissive="#63e6ff" emissiveIntensity={1.2} transparent opacity={0} wireframe />
      </mesh>
      {/* drivetrain */}
      <mesh position={[0, 0.45, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 6.5, 12]} />
        <meshStandardMaterial color="#ffb14a" emissive="#ffb14a" emissiveIntensity={1.2} transparent opacity={0} />
      </mesh>
      {/* suspension */}
      {[-0.7, 0.7].map((x) => [-0.3, -4.0].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.45, z]}>
          <boxGeometry args={[0.45, 0.06, 0.5]} />
          <meshStandardMaterial color="#9fffa8" emissive="#9fffa8" emissiveIntensity={1} transparent opacity={0} />
        </mesh>
      )))}
    </group>
  )
}

export default function ZoneFleet({ scrollRef }) {
  const truckClass = useStore((s) => s.truckClass)
  const setTruckClass = useStore((s) => s.setTruckClass)
  const selectedHotspot = useStore((s) => s.selectedHotspot)
  const setSelectedHotspot = useStore((s) => s.setSelectedHotspot)
  const speedRef = useRef(1.5)
  const xrayRef = useRef(0)
  const swap = useRef({ from: 'heavy', to: 'heavy', t: 1 })
  const prevClass = useRef(truckClass)
  const [fromVariant, setFromVariant] = useState('heavy')
  const fromGroup = useRef()
  const toGroup = useRef()

  useFrame((_, delta) => {
    const t = scrollRef.current
    const inZone = t >= 0.16 && t <= 0.40
    const local = THREE.MathUtils.clamp((t - 0.18) / 0.18, 0, 1)
    xrayRef.current = THREE.MathUtils.damp(xrayRef.current, inZone ? Math.sin(local * Math.PI) : 0, 4, delta)

    if (prevClass.current !== truckClass) {
      swap.current = { from: prevClass.current, to: truckClass, t: 0 }
      setFromVariant(prevClass.current)
      prevClass.current = truckClass
    }
    if (swap.current.t < 1) swap.current.t = Math.min(1, swap.current.t + delta * 2.2)
    const s = swap.current
    const showFrom = s.t < 1 && s.from !== s.to
    if (fromGroup.current) {
      fromGroup.current.visible = showFrom
      const fs = 1 - s.t * 0.15
      fromGroup.current.scale.setScalar(fs)
    }
    if (toGroup.current) {
      const ts = showFrom ? 0.85 + s.t * 0.15 : 1
      toGroup.current.scale.setScalar(ts)
    }
  })

  const hotspots = HOTSPOTS[truckClass] || HOTSPOTS.heavy

  const classes = [
    { id: 'heavy', label: 'HEAVY HAULER' },
    { id: 'electric', label: 'ELECTRIC SEMI' },
    { id: 'reefer', label: 'REEFER TRANSPORT' },
  ]

  return (
    <group position={[0, 0, -60]}>
      {/* Garage environment */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[16, 48]} />
        <meshStandardMaterial color="#0c131b" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[7.8, 8.1, 64]} />
        <meshStandardMaterial color="#ffb14a" emissive="#ffb14a" emissiveIntensity={1.5} />
      </mesh>
      {/* pillars */}
      {[0,1,2,3,4,5].map((i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <group key={i} position={[Math.cos(a) * 11, 0, Math.sin(a) * 11]}>
            <mesh position={[0, 3.5, 0]}>
              <boxGeometry args={[0.5, 7, 0.5]} />
              <meshStandardMaterial color="#182433" metalness={0.6} roughness={0.35} />
            </mesh>
            <pointLight position={[0, 5.5, 0]} color="#63e6ff" intensity={2} distance={12} decay={2} />
          </group>
        )
      })}

      <Float speed={1} rotationIntensity={0} floatIntensity={0.15}>
        <Text position={[0, 7.2, -2]} fontSize={0.55} color="#eef6ff" anchorX="center" letterSpacing={0.1}>
          FLEET ENGINEERING
          <meshStandardMaterial color="#eef6ff" emissive="#ffb14a" emissiveIntensity={0.4} />
        </Text>
      </Float>

      {/* Truck display */}
      <group>
        <group ref={fromGroup} visible={false}>
          <Truck variant={fromVariant} speedRef={speedRef} headlightsOn={false} />
        </group>
        <group ref={toGroup}>
          <Truck variant={truckClass} speedRef={speedRef} headlightsOn />
          {/* X-ray wire overlay */}
          <group scale={1.002}>
            <Truck variant={truckClass} speedRef={{ current: 0 }} headlightsOn={false} wireframe />
          </group>
          <InnerMechanics visible={xrayRef.current} />
          {hotspots.map((spot) => (
            <Hotspot
              key={spot.id}
              spot={spot}
              active={selectedHotspot === spot.id}
              onClick={(id) => setSelectedHotspot(selectedHotspot === id ? null : id)}
            />
          ))}
        </group>
      </group>

      {/* Class selector HUD */}
      <Html position={[0, 0.2, 8]} transform distanceFactor={12} style={{ pointerEvents: 'auto' }}>
        <div style={{ display: 'flex', gap: 8, background: 'rgba(5,10,18,0.6)', padding: 8, border: '1px solid rgba(120,170,210,0.2)', backdropFilter: 'blur(10px)' }}>
          {classes.map((c) => (
            <button key={c.id} onClick={() => setTruckClass(c.id)} style={{
              background: truckClass === c.id ? 'rgba(255,177,74,0.15)' : 'transparent',
              border: `1px solid ${truckClass === c.id ? 'rgba(255,177,74,0.8)' : 'rgba(120,170,210,0.2)'}`,
              color: truckClass === c.id ? '#ffb14a' : '#9fb3c8',
              fontFamily: 'Orbitron,sans-serif', fontSize: 10, letterSpacing: '0.12em',
              padding: '10px 12px', cursor: 'pointer', whiteSpace: 'nowrap'
            }}>{c.label}</button>
          ))}
        </div>
      </Html>
    </group>
  )
}
