import { useFrame } from '@react-three/fiber'
import { Html, Line, Text } from '@react-three/drei'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useStore } from '../../../store/useStore'

const HUBS = [
  { id: 'la', name: 'LOS ANGELES', lat: 34, lon: -118, deliveries: '12,480', onTime: '99.2%', color: '#ffb14a' },
  { id: 'ny', name: 'NEW YORK', lat: 40.7, lon: -74, deliveries: '15,230', onTime: '98.8%', color: '#63e6ff' },
  { id: 'chi', name: 'CHICAGO', lat: 41.8, lon: -87.6, deliveries: '9,760', onTime: '99.5%', color: '#9fffa8' },
  { id: 'hou', name: 'HOUSTON', lat: 29.7, lon: -95.3, deliveries: '8,340', onTime: '98.9%', color: '#ffb14a' },
  { id: 'mia', name: 'MIAMI', lat: 25.8, lon: -80.2, deliveries: '6,120', onTime: '99.1%', color: '#63e6ff' },
  { id: 'sea', name: 'SEATTLE', lat: 47.6, lon: -122.3, deliveries: '5,880', onTime: '99.4%', color: '#9fffa8' },
]

const ROUTES = [['la','chi'],['chi','ny'],['hou','ny'],['la','hou'],['sea','chi'],['mia','ny'],['la','sea'],['hou','mia']]

function latLonToVec(lat, lon, r) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  )
}

function arcPoints(a, b, r, n = 48) {
  const va = latLonToVec(a.lat, a.lon, r).normalize()
  const vb = latLonToVec(b.lat, b.lon, r).normalize()
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const v = new THREE.Vector3().copy(va).lerp(vb, t).normalize()
    const lift = 1 + Math.sin(t * Math.PI) * 0.18
    pts.push(v.multiplyScalar(r * lift))
  }
  return pts
}

function MiniTruck({ points, offset, speed }) {
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current || points.length < 2) return
    const t = ((state.clock.elapsedTime * speed + offset) % 1 + 1) % 1
    const idx = t * (points.length - 1)
    const i0 = Math.floor(idx)
    const i1 = Math.min(points.length - 1, i0 + 1)
    const f = idx - i0
    ref.current.position.lerpVectors(points[i0], points[i1], f)
    const dir = new THREE.Vector3().subVectors(points[i1], points[i0]).normalize()
    if (dir.lengthSq() > 0) {
      const look = ref.current.position.clone().add(dir)
      ref.current.lookAt(look)
    }
  })
  return (
    <mesh ref={ref}>
      <boxGeometry args={[0.08, 0.04, 0.14]} />
      <meshStandardMaterial color="#ffcf80" emissive="#ffb14a" emissiveIntensity={2} />
    </mesh>
  )
}

export default function ZoneNetwork({ scrollRef }) {
  const group = useRef()
  const globe = useRef()
  const dragging = useRef(false)
  const lastX = useRef(0)
  const vel = useRef(0.12)
  const [hoverHub, setHoverHub] = useState(null)
  const selectedHub = useStore((s) => s.selectedHub)
  const setSelectedHub = useStore((s) => s.setSelectedHub)

  const R = 5.2
  const hubMap = useMemo(() => Object.fromEntries(HUBS.map((h) => [h.id, h])), [])
  const routeData = useMemo(() => ROUTES.map(([a, b]) => {
    const ha = hubMap[a], hb = hubMap[b]
    return { a, b, points: arcPoints(ha, hb, R) }
  }), [hubMap])

  useFrame((_, delta) => {
    if (!globe.current) return
    if (!dragging.current) globe.current.rotation.y += vel.current * delta
    vel.current = THREE.MathUtils.damp(vel.current, 0.12, 0.5, delta)
  })

  const onDown = (e) => { e.stopPropagation(); dragging.current = true; lastX.current = e.nativeEvent?.clientX ?? 0 }
  const onUp = () => { dragging.current = false }
  const onMove = (e) => {
    if (!dragging.current || !globe.current) return
    e.stopPropagation()
    const x = e.nativeEvent?.clientX ?? lastX.current
    const dx = x - lastX.current
    lastX.current = x
    globe.current.rotation.y += dx * 0.005
    vel.current = dx * 0.02
  }

  return (
    <group position={[0, 2, -120]} ref={group}>
      <Text position={[0, 8.5, 0]} fontSize={0.55} color="#eef6ff" anchorX="center" letterSpacing={0.1}>
        GLOBAL LOGISTICS NETWORK
        <meshStandardMaterial color="#eef6ff" emissive="#63e6ff" emissiveIntensity={0.4} />
      </Text>

      <group ref={globe}
        onPointerDown={onDown} onPointerUp={onUp} onPointerLeave={onUp} onPointerMove={onMove}
      >
        {/* Globe */}
        <mesh>
          <sphereGeometry args={[R, 48, 48]} />
          <meshStandardMaterial color="#0b1622" metalness={0.3} roughness={0.8} transparent opacity={0.95} />
        </mesh>
        <mesh>
          <sphereGeometry args={[R * 1.001, 24, 24]} />
          <meshStandardMaterial color="#63e6ff" wireframe transparent opacity={0.08} />
        </mesh>
        {/* Atmosphere glow */}
        <mesh scale={1.08}>
          <sphereGeometry args={[R, 32, 32]} />
          <meshBasicMaterial color="#63e6ff" transparent opacity={0.03} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
        </mesh>

        {/* Routes */}
        {routeData.map((r, i) => {
          const active = hoverHub === r.a || hoverHub === r.b || selectedHub === r.a || selectedHub === r.b
          return (
            <group key={i}>
              <Line points={r.points} color={active ? '#ffb14a' : '#2d6b8f'} lineWidth={active ? 2.2 : 1} transparent opacity={active ? 0.95 : 0.35} />
              {active && <MiniTruck points={r.points} offset={i * 0.17} speed={0.08 + (i % 3) * 0.02} />}
              <MiniTruck points={r.points} offset={i * 0.13 + 0.5} speed={0.05 + (i % 4) * 0.01} />
            </group>
          )
        })}

        {/* Hubs */}
        {HUBS.map((h) => {
          const pos = latLonToVec(h.lat, h.lon, R)
          const active = hoverHub === h.id || selectedHub === h.id
          return (
            <group key={h.id} position={pos}>
              <mesh
                onPointerOver={(e) => { e.stopPropagation(); setHoverHub(h.id); document.body.style.cursor = 'pointer' }}
                onPointerOut={() => { setHoverHub(null); document.body.style.cursor = 'crosshair' }}
                onClick={(e) => { e.stopPropagation(); setSelectedHub(selectedHub === h.id ? null : h.id) }}
              >
                <sphereGeometry args={[active ? 0.16 : 0.11, 16, 16]} />
                <meshStandardMaterial color={h.color} emissive={h.color} emissiveIntensity={active ? 3 : 1.8} />
              </mesh>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.5, 8]} />
                <meshStandardMaterial color={h.color} emissive={h.color} emissiveIntensity={1.5} transparent opacity={0.7} />
              </mesh>
              <pointLight color={h.color} intensity={active ? 2.5 : 0.8} distance={3} decay={2} />
              {(active) && (
                <Html distanceFactor={12} position={[0, 0.7, 0]} style={{ pointerEvents: 'none' }}>
                  <div style={{
                    minWidth: 180, padding: '12px 14px', background: 'rgba(8,14,24,0.78)',
                    border: `1px solid ${h.color}55`, backdropFilter: 'blur(10px)', color: '#eef6ff', fontFamily: 'Rajdhani,sans-serif'
                  }}>
                    <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 10, letterSpacing: '0.18em', color: h.color, marginBottom: 6 }}>{h.name}</div>
                    <div style={{ fontSize: 13, color: '#c9d9e8' }}>Weekly deliveries: <span style={{ color: '#fff' }}>{h.deliveries}</span></div>
                    <div style={{ fontSize: 13, color: '#c9d9e8' }}>On-time rate: <span style={{ color: '#9fffa8' }}>{h.onTime}</span></div>
                  </div>
                </Html>
              )}
            </group>
          )
        })}
      </group>

      <Text position={[0, -7.2, 0]} fontSize={0.22} color="#93a7bd" anchorX="center" letterSpacing={0.18}>
        DRAG TO ROTATE  •  HOVER ROUTES  •  CLICK HUBS
        <meshStandardMaterial color="#93a7bd" emissive="#63e6ff" emissiveIntensity={0.15} />
      </Text>
    </group>
  )
}
