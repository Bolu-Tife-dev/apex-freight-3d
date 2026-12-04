import { useFrame } from '@react-three/fiber'
import { Float, Html, Text } from '@react-three/drei'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import Truck from '../models/Truck'
import { useStore } from '../../../store/useStore'

function CargoBox({ position, size, label, selected, onSelect }) {
  const ref = useRef()
  const [hover, setHover] = useState(false)
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.position.y = position[1] + Math.sin(t * 1.5 + position[0]) * 0.05
    ref.current.rotation.y += 0.004
    const s = selected ? 1.08 : hover ? 1.04 : 1
    ref.current.scale.lerp(new THREE.Vector3(s, s, s), 0.1)
  })
  const color = selected ? '#ffb14a' : '#2d6b8f'
  return (
    <group ref={ref} position={position}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = 'crosshair' }}
      onClick={(e) => { e.stopPropagation(); onSelect(size) }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.1, 1.1, 1.1]} />
        <meshPhysicalMaterial color={selected ? '#7a5320' : '#1f3f57'} metalness={0.45} roughness={0.38} clearcoat={0.35} clearcoatRoughness={0.3} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[0.555, 0, -0.45 + i * 0.18]}>
          <boxGeometry args={[0.01, 1.05, 0.04]} />
          <meshStandardMaterial color={selected ? '#946528' : '#294f69'} metalness={0.4} roughness={0.45} />
        </mesh>
      ))}
      <mesh>
        <boxGeometry args={[1.13, 1.13, 1.13]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={selected ? 0.9 : 0.25} wireframe transparent opacity={0.18} />
      </mesh>
      <Text position={[0, 0, 0.58]} fontSize={0.14} color="#eef6ff" anchorX="center" anchorY="middle">
        {label}
        <meshStandardMaterial color="#eef6ff" emissive={color} emissiveIntensity={0.4} />
      </Text>
    </group>
  )
}

function QuoteForm() {
  const cargoSize = useStore((s) => s.cargoSize)
  const setCargoSize = useStore((s) => s.setCargoSize)
  const quoteSent = useStore((s) => s.quoteSent)
  const setQuoteSent = useStore((s) => s.setQuoteSent)
  const [form, setForm] = useState({ name: '', company: '', email: '', origin: '', destination: '', notes: '' })

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    setQuoteSent(true)
    setTimeout(() => setQuoteSent(false), 4000)
  }

  const input = {
    width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(120,170,210,0.22)',
    color: '#eef6ff', padding: '8px 10px', fontSize: 12, outline: 'none', fontFamily: 'Rajdhani,sans-serif'
  }
  const label = { fontSize: 10, letterSpacing: '0.14em', color: '#93a7bd', fontFamily: 'Orbitron,sans-serif', marginBottom: 4, display: 'block' }

  return (
    <div style={{
      width: 760, maxWidth: '92vw', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 18,
      padding: 20, background: 'rgba(5,10,18,0.78)', border: '1px solid rgba(120,170,210,0.28)',
      backdropFilter: 'blur(10px)', color: '#eef6ff', fontFamily: 'Rajdhani,sans-serif',
      boxShadow: '0 0 60px rgba(255,177,74,0.06)'
    }}>
      <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
        <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 18, letterSpacing: '0.16em', color: '#ffb14a' }}>REQUEST A FREIGHT QUOTE</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div><span style={label}>NAME</span><input style={input} value={form.name} onChange={onChange('name')} required /></div>
          <div><span style={label}>COMPANY</span><input style={input} value={form.company} onChange={onChange('company')} /></div>
        </div>
        <div><span style={label}>EMAIL</span><input style={input} type="email" value={form.email} onChange={onChange('email')} required /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div><span style={label}>ORIGIN</span><input style={input} value={form.origin} onChange={onChange('origin')} placeholder="City, State" /></div>
          <div><span style={label}>DESTINATION</span><input style={input} value={form.destination} onChange={onChange('destination')} placeholder="City, State" /></div>
        </div>
        <div>
          <span style={label}>LOAD SIZE (CLICK 3D CARGO BOXES)</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {['20ft', '40ft', '53ft'].map((s) => (
              <button type="button" key={s} onClick={() => setCargoSize(s)} style={{
                flex: 1, padding: '8px', cursor: 'pointer', fontFamily: 'Orbitron,sans-serif', fontSize: 10, letterSpacing: '0.1em',
                background: cargoSize === s ? 'rgba(255,177,74,0.15)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${cargoSize === s ? 'rgba(255,177,74,0.8)' : 'rgba(120,170,210,0.2)'}`,
                color: cargoSize === s ? '#ffb14a' : '#9fb3c8'
              }}>{s}</button>
            ))}
          </div>
        </div>
        <div><span style={label}>CARGO NOTES</span><textarea style={{ ...input, minHeight: 54, resize: 'vertical' }} value={form.notes} onChange={onChange('notes')} /></div>
        <button type="submit" style={{
          background: 'linear-gradient(135deg, rgba(255,177,74,0.22), rgba(255,106,0,0.1))',
          border: '1px solid rgba(255,177,74,0.75)', color: '#ffb14a', padding: '11px 14px',
          fontFamily: 'Orbitron,sans-serif', fontSize: 11, letterSpacing: '0.2em', cursor: 'pointer'
        }}>{quoteSent ? 'MANIFEST RECEIVED // DISPATCHING' : 'DISPATCH QUOTE REQUEST'}</button>
      </form>

      <div style={{ borderLeft: '1px solid rgba(120,170,210,0.15)', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 14, letterSpacing: '0.16em', color: '#63e6ff' }}>CONTACT COMMAND</div>
        <div style={{ fontSize: 13, color: '#c9d9e8', lineHeight: 1.5 }}>
          <div style={{ color: '#93a7bd', fontSize: 10, fontFamily: 'Orbitron,sans-serif', letterSpacing: '0.14em' }}>24/7 DISPATCH</div>
          +1 (800) 555-APEX
        </div>
        <div style={{ fontSize: 13, color: '#c9d9e8', lineHeight: 1.5 }}>
          <div style={{ color: '#93a7bd', fontSize: 10, fontFamily: 'Orbitron,sans-serif', letterSpacing: '0.14em' }}>OPERATIONS</div>
          dispatch@apexfreight.io
        </div>
        <div style={{ fontSize: 13, color: '#c9d9e8', lineHeight: 1.5 }}>
          <div style={{ color: '#93a7bd', fontSize: 10, fontFamily: 'Orbitron,sans-serif', letterSpacing: '0.14em' }}>TERMINAL HQ</div>
          88 Freight Axis, Dock 7<br/>Chicago, IL 60601
        </div>
        <div style={{ marginTop: 'auto', padding: '12px', border: '1px solid rgba(99,230,255,0.18)', background: 'rgba(99,230,255,0.04)' }}>
          <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 10, letterSpacing: '0.14em', color: '#63e6ff', marginBottom: 6 }}>LIVE STATUS</div>
          <div style={{ fontSize: 13, color: '#9fffa8' }}>● ALL SYSTEMS OPERATIONAL</div>
          <div style={{ fontSize: 12, color: '#93a7bd', marginTop: 4 }}>Average quote response: 12 min</div>
        </div>
      </div>
    </div>
  )
}

export default function ZoneTerminal({ scrollRef }) {
  const cargoSize = useStore((s) => s.cargoSize)
  const setCargoSize = useStore((s) => s.setCargoSize)
  const truckRef = useRef()
  const screenRef = useRef()
  const speedRef = useRef(0)

  useFrame((_, delta) => {
    const t = scrollRef.current
    const local = THREE.MathUtils.clamp((t - 0.76) / 0.24, 0, 1)
    // Truck pulls in and stops
    const z = THREE.MathUtils.lerp(-20, -6, THREE.MathUtils.smoothstep(local, 0, 0.7))
    speedRef.current = local < 0.7 ? 3 : 0
    if (truckRef.current) truckRef.current.position.z = z
    // Screen rises
    if (screenRef.current) {
      const sy = THREE.MathUtils.lerp(-2, 3.8, THREE.MathUtils.smoothstep(local, 0.25, 0.85))
      screenRef.current.position.y = sy
    }
  })

  return (
    <group position={[0, 0, -242]}>
      {/* Terminal floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0c141d" metalness={0.35} roughness={0.7} />
      </mesh>
      {/* Dock platform */}
      <mesh position={[0, 0.25, 5]} receiveShadow castShadow>
        <boxGeometry args={[18, 0.5, 8]} />
        <meshStandardMaterial color="#182433" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Terminal structure */}
      {[-8.5, 8.5].map((x) => (
        <mesh key={x} position={[x, 4, 7]} castShadow>
          <boxGeometry args={[0.8, 8, 0.8]} />
          <meshStandardMaterial color="#243447" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 8.2, 7]}>
        <boxGeometry args={[18, 0.5, 1.2]} />
        <meshStandardMaterial color="#243447" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Canopy */}
      <mesh position={[0, 7.5, 3]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[20, 0.15, 10]} />
        <meshStandardMaterial color="#101a26" metalness={0.5} roughness={0.4} transparent opacity={0.9} />
      </mesh>
      {/* Accent lights */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[-7 + i * 2, 7.3, 6.5]}>
          <boxGeometry args={[1.2, 0.06, 0.08]} />
          <meshStandardMaterial color="#ffb14a" emissive="#ffb14a" emissiveIntensity={2} />
        </mesh>
      ))}

      {/* Billboard / screen */}
      <group ref={screenRef} position={[0, -2, 6.2]}>
        <mesh>
          <boxGeometry args={[14.5, 8.2, 0.25]} />
          <meshStandardMaterial color="#0a111a" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[13.8, 7.5]} />
          <meshStandardMaterial color="#071018" emissive="#0a1824" emissiveIntensity={0.6} />
        </mesh>
        <Html transform position={[0, 0, 0.16]} distanceFactor={6.5} style={{ pointerEvents: 'auto' }}>
          <QuoteForm />
        </Html>
      </group>

      {/* Truck arriving */}
      <group ref={truckRef} position={[0, 0, -20]}>
        <Truck variant="heavy" speedRef={speedRef} headlightsOn />
      </group>

      {/* Interactive cargo boxes */}
      <CargoBox position={[-5.5, 1.1, -2]} size="20ft" label="20FT" selected={cargoSize === '20ft'} onSelect={setCargoSize} />
      <CargoBox position={[-3.8, 1.1, -2]} size="40ft" label="40FT" selected={cargoSize === '40ft'} onSelect={setCargoSize} />
      <CargoBox position={[-2.1, 1.1, -2]} size="53ft" label="53FT" selected={cargoSize === '53ft'} onSelect={setCargoSize} />

      <Float speed={1.4} floatIntensity={0.2} rotationIntensity={0}>
        <Text position={[0, 9.2, 4]} fontSize={0.5} color="#eef6ff" anchorX="center" letterSpacing={0.12}>
          DESTINATION REACHED
          <meshStandardMaterial color="#eef6ff" emissive="#ffb14a" emissiveIntensity={0.45} />
        </Text>
      </Float>
    </group>
  )
}
