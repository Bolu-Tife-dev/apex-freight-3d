import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function Tire({ position, speedRef, wireframe }) {
  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.x -= (speedRef.current || 0) * delta * 2.2
  })
  return (
    <group position={position} ref={ref}>
      {/* Rubber tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.46, 40]} />
        <meshStandardMaterial color="#1a1d22" roughness={0.95} metalness={0.05} wireframe={wireframe} />
      </mesh>
      {/* Tread hint */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.525, 0.525, 0.34, 40, 1, true]} />
        <meshStandardMaterial color="#111418" roughness={1} metalness={0} wireframe={wireframe} />
      </mesh>
      {/* Rim */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.48, 24]} />
        <meshStandardMaterial color="#c7ced6" roughness={0.18} metalness={0.95} wireframe={wireframe} />
      </mesh>
      {/* Hub */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.16, 0.5, 16]} />
        <meshStandardMaterial color="#9aa6b2" roughness={0.22} metalness={0.9} wireframe={wireframe} />
      </mesh>
      {/* Lug nuts */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} position={[0.245, Math.cos(a) * 0.2, Math.sin(a) * 0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 0.04, 8]} />
            <meshStandardMaterial color="#d5dde6" roughness={0.2} metalness={1} />
          </mesh>
        )
      })}
      {/* Sidewall ring */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.5, 0.025, 12, 40]} />
        <meshStandardMaterial color="#20252b" roughness={0.8} metalness={0.1} />
      </mesh>
    </group>
  )
}

function PaintMat({ color, wireframe }) {
  return <meshPhysicalMaterial color={color} metalness={0.25} roughness={0.18} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={1.4} wireframe={wireframe} />
}

function GlassMat() {
  return <meshPhysicalMaterial color="#bfe6ff" metalness={0} roughness={0.02} transmission={0.15} thickness={0.2} transparent opacity={0.35} envMapIntensity={2} clearcoat={1} clearcoatRoughness={0.05} />
}

export default function Truck({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  variant = 'heavy',
  speedRef = { current: 0 },
  headlightsOn = true,
  wireframe = false,
  accent,
}) {
  const group = useRef()
  const glow = useRef()
  const cfg = useMemo(() => {
    const map = {
      heavy: { cab: '#b7332a', trailer: '#e3e8ee', accent: '#ffb14a', trailerLen: 6.2 },
      electric: { cab: '#e8eef5', trailer: '#b8dcff', accent: '#63e6ff', trailerLen: 6.0 },
      reefer: { cab: '#1f65d6', trailer: '#f2f6fb', accent: '#9fffa8', trailerLen: 6.4 },
    }
    return map[variant] || map.heavy
  }, [variant])
  const a = accent || cfg.accent
  const trailerZ = -2.2 - cfg.trailerLen / 2

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.position.y = position[1] + Math.sin(t * 8) * 0.0025 * (0.3 + Math.abs(speedRef.current) * 0.2)
      group.current.rotation.z = Math.sin(t * 2.4) * 0.001
    }
    if (glow.current) {
      glow.current.material.emissiveIntensity = (headlightsOn ? 3.2 : 0.1) + Math.sin(t * 6) * 0.15
    }
  })

  return (
    <group ref={group} position={position} rotation={rotation} scale={scale}>
      {/* Chassis frame */}
      <RoundedBox args={[1.65, 0.22, 8.6]} radius={0.03} smoothness={4} position={[0, 0.56, -1.55]} castShadow receiveShadow>
        <meshStandardMaterial color="#1b232d" metalness={0.75} roughness={0.35} wireframe={wireframe} />
      </RoundedBox>
      {/* Fuel tanks */}
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 0.58, 0.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 1.2, 24]} />
          <meshStandardMaterial color="#aeb8c3" metalness={0.9} roughness={0.2} wireframe={wireframe} />
        </mesh>
      ))}

      {/* Cab lower */}
      <RoundedBox args={[2.15, 1.05, 2.25]} radius={0.08} smoothness={6} position={[0, 1.02, 1.2]} castShadow receiveShadow>
        <PaintMat color={cfg.cab} wireframe={wireframe} />
      </RoundedBox>
      {/* Cab upper/sleeper */}
      <RoundedBox args={[1.95, 0.95, 1.55]} radius={0.1} smoothness={6} position={[0, 1.78, 0.92]} castShadow receiveShadow>
        <PaintMat color={cfg.cab} wireframe={wireframe} />
      </RoundedBox>
      {/* Roof fairing */}
      <RoundedBox args={[1.9, 0.18, 0.9]} radius={0.06} smoothness={4} position={[0, 2.32, 0.55]} castShadow>
        <PaintMat color={cfg.cab} wireframe={wireframe} />
      </RoundedBox>

      {/* Windshield */}
      <mesh position={[0, 1.74, 1.72]} rotation={[-0.16, 0, 0]}>
        <planeGeometry args={[1.52, 0.72]} />
        <GlassMat />
      </mesh>
      {/* Side windows */}
      {[-0.99, 0.99].map((x) => (
        <mesh key={x} position={[x, 1.72, 1.05]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[0.95, 0.55]} />
          <GlassMat />
        </mesh>
      ))}

      {/* Grill */}
      <RoundedBox args={[1.72, 0.82, 0.1]} radius={0.04} smoothness={4} position={[0, 0.86, 2.33]} castShadow>
        <meshStandardMaterial color="#1a212b" metalness={0.85} roughness={0.28} wireframe={wireframe} />
      </RoundedBox>
      {/* Grill slats */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[0, 0.58 + i * 0.11, 2.39]}>
          <boxGeometry args={[1.45, 0.035, 0.02]} />
          <meshStandardMaterial color="#aeb8c3" metalness={0.95} roughness={0.18} />
        </mesh>
      ))}

      {/* Bumper */}
      <RoundedBox args={[2.28, 0.32, 0.38]} radius={0.05} smoothness={4} position={[0, 0.36, 2.25]} castShadow>
        <meshStandardMaterial color="#bcc5cf" metalness={0.95} roughness={0.15} wireframe={wireframe} />
      </RoundedBox>

      {/* Headlights */}
      {[-0.64, 0.64].map((x) => (
        <group key={x} position={[x, 0.8, 2.37]}>
          <RoundedBox args={[0.42, 0.22, 0.08]} radius={0.03} smoothness={4}>
            <meshStandardMaterial ref={x > 0 ? glow : undefined} color="#fff7df" emissive="#ffd68a" emissiveIntensity={headlightsOn ? 3.2 : 0.1} roughness={0.1} metalness={0.1} />
          </RoundedBox>
          {headlightsOn && <pointLight color="#ffe0a6" intensity={3.5} distance={10} decay={2} />}
        </group>
      ))}
      {/* Beams */}
      {headlightsOn && [-0.64, 0.64].map((x) => (
        <mesh key={`b${x}`} position={[x, 0.72, 5.4]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[1.45, 6.4, 24, 1, true]} />
          <meshBasicMaterial color="#ffe6a8" transparent opacity={0.035} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Mirrors */}
      {[-1.18, 1.18].map((x) => (
        <group key={`mir${x}`} position={[x, 1.55, 1.55]}>
          <mesh castShadow>
            <boxGeometry args={[0.08, 0.28, 0.18]} />
            <meshStandardMaterial color="#202833" metalness={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[x > 0 ? 0.02 : -0.02, 0, 0]}>
            <planeGeometry args={[0.01, 0.22]} />
            <meshStandardMaterial color="#bcd7f5" metalness={0.1} roughness={0.05} emissive="#6ca8d9" emissiveIntensity={0.15} />
          </mesh>
        </group>
      ))}

      {/* Side markers / accents */}
      {[-1.09, 1.09].map((x) => (
        <mesh key={`m${x}`} position={[x, 0.95, 1.2]}>
          <boxGeometry args={[0.03, 0.06, 0.55]} />
          <meshStandardMaterial color={a} emissive={a} emissiveIntensity={1.8} />
        </mesh>
      ))}
      {/* Roof marker lights */}
      {[-0.6, -0.3, 0, 0.3, 0.6].map((x) => (
        <mesh key={`rm${x}`} position={[x, 2.3, 0.98]}>
          <boxGeometry args={[0.08, 0.03, 0.04]} />
          <meshStandardMaterial color="#ffcf7a" emissive="#ffb14a" emissiveIntensity={1.5} />
        </mesh>
      ))}

      {/* Trailer */}
      <RoundedBox args={[2.38, 2.45, cfg.trailerLen]} radius={0.05} smoothness={4} position={[0, 1.78, trailerZ]} castShadow receiveShadow>
        <meshPhysicalMaterial color={cfg.trailer} metalness={0.12} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.25} envMapIntensity={1.1} wireframe={wireframe} />
      </RoundedBox>
      {/* Trailer corrugation */}
      {Array.from({ length: Math.floor(cfg.trailerLen * 2.2) }).map((_, i) => (
        <mesh key={i} position={[1.195, 1.78, trailerZ - cfg.trailerLen / 2 + 0.25 + i * 0.45]}>
          <boxGeometry args={[0.01, 2.25, 0.06]} />
          <meshStandardMaterial color="#c4ccd6" metalness={0.25} roughness={0.4} transparent opacity={0.35} />
        </mesh>
      ))}
      {Array.from({ length: Math.floor(cfg.trailerLen * 2.2) }).map((_, i) => (
        <mesh key={`l${i}`} position={[-1.195, 1.78, trailerZ - cfg.trailerLen / 2 + 0.25 + i * 0.45]}>
          <boxGeometry args={[0.01, 2.25, 0.06]} />
          <meshStandardMaterial color="#c4ccd6" metalness={0.25} roughness={0.4} transparent opacity={0.35} />
        </mesh>
      ))}
      {/* Trailer stripe */}
      <mesh position={[0, 1.12, trailerZ]}>
        <boxGeometry args={[2.4, 0.16, cfg.trailerLen + 0.02]} />
        <meshStandardMaterial color={a} emissive={a} emissiveIntensity={0.8} />
      </mesh>
      {/* Rear lights */}
      {[-0.82, -0.55, 0.55, 0.82].map((x) => (
        <mesh key={`r${x}`} position={[x, 1.0, trailerZ - cfg.trailerLen / 2 - 0.02]}>
          <boxGeometry args={[0.2, 0.12, 0.04]} />
          <meshStandardMaterial color="#ff4040" emissive="#ff2020" emissiveIntensity={1.8} />
        </mesh>
      ))}
      {/* Rear bumper */}
      <RoundedBox args={[2.3, 0.25, 0.2]} radius={0.03} smoothness={4} position={[0, 0.38, trailerZ - cfg.trailerLen / 2 + 0.05]} castShadow>
        <meshStandardMaterial color="#aeb8c3" metalness={0.9} roughness={0.2} />
      </RoundedBox>

      {/* Electric battery glow */}
      {variant === 'electric' && (
        <mesh position={[0, 0.56, -0.2]}>
          <boxGeometry args={[1.7, 0.08, 2.9]} />
          <meshStandardMaterial color="#63e6ff" emissive="#63e6ff" emissiveIntensity={2.2} transparent opacity={0.85} />
        </mesh>
      )}
      {/* Reefer unit */}
      {variant === 'reefer' && (
        <RoundedBox args={[1.85, 0.95, 0.55]} radius={0.06} smoothness={4} position={[0, 2.35, trailerZ + cfg.trailerLen / 2 - 0.25]} castShadow>
          <meshStandardMaterial color="#d7dfe8" metalness={0.55} roughness={0.28} wireframe={wireframe} />
        </RoundedBox>
      )}

      {/* Wheels */}
      <Tire position={[-0.98, 0.52, 1.55]} speedRef={speedRef} wireframe={wireframe} />
      <Tire position={[0.98, 0.52, 1.55]} speedRef={speedRef} wireframe={wireframe} />
      <Tire position={[-0.98, 0.52, -0.3]} speedRef={speedRef} wireframe={wireframe} />
      <Tire position={[0.98, 0.52, -0.3]} speedRef={speedRef} wireframe={wireframe} />
      <Tire position={[-0.98, 0.52, trailerZ - 1.6]} speedRef={speedRef} wireframe={wireframe} />
      <Tire position={[0.98, 0.52, trailerZ - 1.6]} speedRef={speedRef} wireframe={wireframe} />
      <Tire position={[-0.98, 0.52, trailerZ - 2.7]} speedRef={speedRef} wireframe={wireframe} />
      <Tire position={[0.98, 0.52, trailerZ - 2.7]} speedRef={speedRef} wireframe={wireframe} />
    </group>
  )
}
