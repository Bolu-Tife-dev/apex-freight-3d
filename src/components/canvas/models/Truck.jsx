import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function Wheel({ position, speedRef, wireframe }) {
  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.x -= (speedRef.current || 0) * delta * 2.2
  })
  return (
    <group position={position} ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.42, 24]} />
        <meshStandardMaterial color="#151a21" roughness={0.85} metalness={0.2} wireframe={wireframe} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.32, 0.32, 0.44, 16]} />
        <meshStandardMaterial color="#8f9fb2" roughness={0.25} metalness={0.9} wireframe={wireframe} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.52, 0.06, 12, 24]} />
        <meshStandardMaterial color="#0b0f14" roughness={0.95} wireframe={wireframe} />
      </mesh>
    </group>
  )
}

export default function Truck({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  variant = 'heavy', // heavy | electric | reefer
  speedRef = { current: 0 },
  headlightsOn = true,
  wireframe = false,
  accent,
}) {
  const group = useRef()
  const glow = useRef()
  const cfg = useMemo(() => {
    const map = {
      heavy: { cab: '#c53a2f', trailer: '#d7dde5', accent: '#ffb14a', trailerLen: 6.2, label: 'HEAVY HAULER' },
      electric: { cab: '#dfe8f2', trailer: '#9fd3ff', accent: '#63e6ff', trailerLen: 6.0, label: 'ELECTRIC SEMI' },
      reefer: { cab: '#1f6feb', trailer: '#eef4fb', accent: '#9fffa8', trailerLen: 6.4, label: 'REEFER TRANSPORT' },
    }
    return map[variant] || map.heavy
  }, [variant])
  const a = accent || cfg.accent

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.position.y = position[1] + Math.sin(t * 8) * 0.003 * (0.3 + Math.abs(speedRef.current) * 0.2)
      group.current.rotation.z = Math.sin(t * 2.4) * 0.0015
    }
    if (glow.current) {
      glow.current.material.emissiveIntensity = (headlightsOn ? 2.2 : 0.1) + Math.sin(t * 6) * 0.12
    }
  })

  const trailerZ = -2.2 - cfg.trailerLen / 2

  return (
    <group ref={group} position={position} rotation={rotation} scale={scale}>
      {/* Chassis */}
      <mesh position={[0, 0.55, -1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.25, 8.5]} />
        <meshStandardMaterial color="#1a222d" metalness={0.7} roughness={0.35} wireframe={wireframe} />
      </mesh>

      {/* Cab lower */}
      <mesh position={[0, 1.0, 1.2]} castShadow>
        <boxGeometry args={[2.1, 1.0, 2.2]} />
        <meshStandardMaterial color={cfg.cab} metalness={0.45} roughness={0.28} wireframe={wireframe} />
      </mesh>
      {/* Cab upper */}
      <mesh position={[0, 1.75, 0.95]} castShadow>
        <boxGeometry args={[1.9, 0.9, 1.5]} />
        <meshStandardMaterial color={cfg.cab} metalness={0.4} roughness={0.3} wireframe={wireframe} />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 1.72, 1.72]} rotation={[-0.18, 0, 0]}>
        <planeGeometry args={[1.55, 0.75]} />
        <meshStandardMaterial color="#8fd3ff" emissive="#2a6f9a" emissiveIntensity={0.35} metalness={0.1} roughness={0.05} transparent opacity={0.65} />
      </mesh>
      {/* Grill */}
      <mesh position={[0, 0.85, 2.32]}>
        <boxGeometry args={[1.7, 0.8, 0.08]} />
        <meshStandardMaterial color="#111820" metalness={0.9} roughness={0.25} wireframe={wireframe} />
      </mesh>
      {/* Headlights */}
      {[-0.62, 0.62].map((x) => (
        <group key={x} position={[x, 0.78, 2.37]}>
          <mesh ref={x > 0 ? glow : undefined}>
            <boxGeometry args={[0.38, 0.2, 0.06]} />
            <meshStandardMaterial color="#fff6d8" emissive="#ffd68a" emissiveIntensity={headlightsOn ? 2.2 : 0.1} />
          </mesh>
          {headlightsOn && <pointLight color="#ffdca8" intensity={2.5} distance={8} decay={2} />}
        </group>
      ))}
      {/* Headlight beams */}
      {headlightsOn && [-0.62, 0.62].map((x) => (
        <mesh key={`b${x}`} position={[x, 0.75, 5.2]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[1.3, 6, 20, 1, true]} />
          <meshBasicMaterial color="#ffe6a8" transparent opacity={0.045} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* Side markers */}
      {[-1.06, 1.06].map((x) => (
        <mesh key={`m${x}`} position={[x, 0.95, 1.2]}>
          <boxGeometry args={[0.04, 0.08, 0.5]} />
          <meshStandardMaterial color={a} emissive={a} emissiveIntensity={1.4} />
        </mesh>
      ))}
      {/* Bumper */}
      <mesh position={[0, 0.35, 2.25]} castShadow>
        <boxGeometry args={[2.25, 0.3, 0.35]} />
        <meshStandardMaterial color="#aeb8c4" metalness={0.9} roughness={0.2} wireframe={wireframe} />
      </mesh>

      {/* Trailer */}
      <mesh position={[0, 1.75, trailerZ]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 2.4, cfg.trailerLen]} />
        <meshStandardMaterial color={cfg.trailer} metalness={0.15} roughness={0.45} wireframe={wireframe} />
      </mesh>
      {/* Trailer stripe */}
      <mesh position={[0, 1.1, trailerZ]}>
        <boxGeometry args={[2.38, 0.14, cfg.trailerLen + 0.02]} />
        <meshStandardMaterial color={a} emissive={a} emissiveIntensity={0.9} />
      </mesh>
      {/* Trailer top detail */}
      <mesh position={[0, 2.98, trailerZ]}>
        <boxGeometry args={[2.2, 0.06, cfg.trailerLen - 0.2]} />
        <meshStandardMaterial color="#93a4b8" metalness={0.8} roughness={0.25} wireframe={wireframe} />
      </mesh>
      {/* Rear lights */}
      {[-0.8, 0.8].map((x) => (
        <mesh key={`r${x}`} position={[x, 1.0, trailerZ - cfg.trailerLen / 2 - 0.02]}>
          <boxGeometry args={[0.3, 0.15, 0.05]} />
          <meshStandardMaterial color="#ff4d4d" emissive="#ff2a2a" emissiveIntensity={1.5} />
        </mesh>
      ))}

      {/* Electric variant battery glow */}
      {variant === 'electric' && (
        <mesh position={[0, 0.55, -0.2]}>
          <boxGeometry args={[1.72, 0.1, 2.8]} />
          <meshStandardMaterial color="#63e6ff" emissive="#63e6ff" emissiveIntensity={1.8} transparent opacity={0.8} />
        </mesh>
      )}
      {/* Reefer unit */}
      {variant === 'reefer' && (
        <mesh position={[0, 2.35, trailerZ + cfg.trailerLen / 2 - 0.25]} castShadow>
          <boxGeometry args={[1.8, 0.9, 0.5]} />
          <meshStandardMaterial color="#cfd8e3" metalness={0.5} roughness={0.3} wireframe={wireframe} />
        </mesh>
      )}

      {/* Wheels */}
      <Wheel position={[-0.95, 0.52, 1.55]} speedRef={speedRef} wireframe={wireframe} />
      <Wheel position={[0.95, 0.52, 1.55]} speedRef={speedRef} wireframe={wireframe} />
      <Wheel position={[-0.95, 0.52, -0.3]} speedRef={speedRef} wireframe={wireframe} />
      <Wheel position={[0.95, 0.52, -0.3]} speedRef={speedRef} wireframe={wireframe} />
      <Wheel position={[-0.95, 0.52, trailerZ - 1.6]} speedRef={speedRef} wireframe={wireframe} />
      <Wheel position={[0.95, 0.52, trailerZ - 1.6]} speedRef={speedRef} wireframe={wireframe} />
      <Wheel position={[-0.95, 0.52, trailerZ - 2.7]} speedRef={speedRef} wireframe={wireframe} />
      <Wheel position={[0.95, 0.52, trailerZ - 2.7]} speedRef={speedRef} wireframe={wireframe} />
    </group>
  )
}
