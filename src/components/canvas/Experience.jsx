import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useStore, ZONES } from '../../store/useStore'
import useScrollController from '../../hooks/useScrollController'
import ZoneHero from './zones/ZoneHero'
import ZoneFleet from './zones/ZoneFleet'
import ZoneNetwork from './zones/ZoneNetwork'
import ZoneSafety from './zones/ZoneSafety'
import ZoneTerminal from './zones/ZoneTerminal'
import AmbientParticles from './AmbientParticles'
import Road from './Road'

const ZONE_RANGES = [0, 0.18, 0.38, 0.58, 0.78, 1.0001]

function zoneFromScroll(t) {
  for (let i = 0; i < ZONES.length; i++) {
    if (t >= ZONE_RANGES[i] && t < ZONE_RANGES[i + 1]) return i
  }
  return ZONES.length - 1
}

const CAM_KEYS = [
  { t: 0.00, pos: [0, 3.2, 10], look: [0, 1.2, -2], fov: 52 },
  { t: 0.08, pos: [2.4, 2.4, 4], look: [0, 1.0, -8], fov: 50 },
  { t: 0.16, pos: [-0.5, 2.8, -8], look: [0, 1.2, -20], fov: 55 },
  { t: 0.20, pos: [6, 4.2, -42], look: [0, 1.4, -58], fov: 50 },
  { t: 0.30, pos: [-7, 3.4, -58], look: [0, 1.4, -60], fov: 48 },
  { t: 0.38, pos: [0, 4.5, -76], look: [0, 2.0, -92], fov: 52 },
  { t: 0.42, pos: [0, 14, -104], look: [0, 0, -120], fov: 50 },
  { t: 0.50, pos: [10, 12, -112], look: [0, 0, -120], fov: 48 },
  { t: 0.58, pos: [-2, 6, -136], look: [0, 1.5, -152], fov: 52 },
  { t: 0.64, pos: [7, 3.2, -164], look: [0, 1.2, -178], fov: 54 },
  { t: 0.74, pos: [-5, 3.8, -182], look: [0, 1.2, -192], fov: 50 },
  { t: 0.80, pos: [0, 4.2, -204], look: [0, 2.0, -224], fov: 50 },
  { t: 0.90, pos: [5, 3.0, -228], look: [0, 2.2, -242], fov: 48 },
  { t: 1.00, pos: [0, 3.6, -232], look: [0, 2.6, -246], fov: 46 },
]

function sampleKeys(keys, t, key) {
  if (t <= keys[0].t) return keys[0][key]
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1]
    if (t >= a.t && t <= b.t) {
      const f = THREE.MathUtils.smoothstep((t - a.t) / (b.t - a.t), 0, 1)
      return [
        THREE.MathUtils.lerp(a[key][0], b[key][0], f),
        THREE.MathUtils.lerp(a[key][1], b[key][1], f),
        THREE.MathUtils.lerp(a[key][2], b[key][2], f),
      ]
    }
  }
  return keys[keys.length - 1][key]
}
function sampleFov(t) {
  if (t <= CAM_KEYS[0].t) return CAM_KEYS[0].fov
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const a = CAM_KEYS[i], b = CAM_KEYS[i + 1]
    if (t >= a.t && t <= b.t) {
      const f = THREE.MathUtils.smoothstep((t - a.t) / (b.t - a.t), 0, 1)
      return THREE.MathUtils.lerp(a.fov, b.fov, f)
    }
  }
  return CAM_KEYS[CAM_KEYS.length - 1].fov
}

export default function Experience({ scrollRef, targetScrollRef }) {
  const { camera, pointer } = useThree()
  const lookAt = useRef(new THREE.Vector3(0, 1, -2))
  const desiredLook = useRef(new THREE.Vector3())
  const desiredPos = useRef(new THREE.Vector3())
  const started = useStore((s) => s.started)
  const setActiveZone = useStore((s) => s.setActiveZone)
  const setScrollProgress = useStore((s) => s.setScrollProgress)
  const nightVision = useStore((s) => s.nightVision)
  const selectedHotspot = useStore((s) => s.selectedHotspot)
  const truckClass = useStore((s) => s.truckClass)
  const lastZone = useRef(-1)
  const lastProgressPush = useRef(0)

  useScrollController(targetScrollRef, started)

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05)
    scrollRef.current = THREE.MathUtils.damp(scrollRef.current, targetScrollRef.current, 4.5, d)
    const t = scrollRef.current

    // Night vision atmosphere
    const targetFog = nightVision ? new THREE.Color('#021208') : new THREE.Color('#02050a')
    if (state.scene.fog) state.scene.fog.color.lerp(targetFog, 1 - Math.pow(0.01, d))
    if (state.scene.background && state.scene.background.isColor) state.scene.background.lerp(targetFog, 1 - Math.pow(0.01, d))

    let pos = sampleKeys(CAM_KEYS, t, 'pos')
    let look = sampleKeys(CAM_KEYS, t, 'look')
    let fov = sampleFov(t)

    // Hotspot focus in Fleet zone
    if (selectedHotspot && t > 0.16 && t < 0.40) {
      const focus = {
        cab:    { pos: [2.8, 2.8, -56.5], look: [0, 1.8, -59.2], fov: 42 },
        engine: { pos: [2.5, 1.4, -55.5], look: [0, 0.9, -58.5], fov: 40 },
        tire:   { pos: [3.6, 1.0, -57.5], look: [1.0, 0.5, -58.5], fov: 38 },
        cargo:  { pos: [4.5, 3.0, -62.0], look: [0, 1.8, -65.5], fov: 44 },
      }[selectedHotspot]
      if (focus) { pos = focus.pos; look = focus.look; fov = focus.fov }
    }

    // mouse parallax
    const parallax = selectedHotspot ? 0.15 : 0.8
    const px = pointer.x * parallax
    const py = pointer.y * (parallax * 0.5)
    desiredPos.current.set(pos[0] + px, pos[1] + py * 0.5, pos[2])
    desiredLook.current.set(look[0] + px * 1.5, look[1] + py, look[2])

    camera.position.lerp(desiredPos.current, 1 - Math.pow(0.001, d))
    lookAt.current.lerp(desiredLook.current, 1 - Math.pow(0.001, d))
    camera.lookAt(lookAt.current)

    const targetFov = fov + (started ? 0 : 5)
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4, d)
    camera.updateProjectionMatrix()

    const z = zoneFromScroll(t)
    if (z !== lastZone.current) {
      lastZone.current = z
      setActiveZone(z)
    }
    // throttle progress updates for UI
    if (Math.abs(t - lastProgressPush.current) > 0.002) {
      lastProgressPush.current = t
      setScrollProgress(t)
    }
  })

  const chromaOffset = useMemo(() => new THREE.Vector2(0.0006, 0.0006), [])

  return (
    <>
      <ambientLight intensity={nightVision ? 0.12 : 0.28} />
      <hemisphereLight args={['#9fd4ff', '#1a1f26', nightVision ? 0.18 : 0.55]} />
      <directionalLight
        position={[18, 28, 12]}
        intensity={nightVision ? 0.35 : 2.2}
        color={nightVision ? '#7effa0' : '#ffe8c8'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={90}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
        shadow-bias={-0.0002}
      />
      <directionalLight position={[-12, 10, -20]} intensity={nightVision ? 0.08 : 0.45} color="#7ec8ff" />
      <Environment preset="city" environmentIntensity={nightVision ? 0.25 : 0.9} />
      <Stars radius={140} depth={80} count={2200} factor={2.6} saturation={0.15} fade speed={0.5} />

      <Road />
      <AmbientParticles count={450} />

      <Suspense fallback={null}>
        <ZoneHero scrollRef={scrollRef} />
        <ZoneFleet scrollRef={scrollRef} />
        <ZoneNetwork scrollRef={scrollRef} />
        <ZoneSafety scrollRef={scrollRef} />
        <ZoneTerminal scrollRef={scrollRef} />
      </Suspense>

      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.9} mipmapBlur intensity={nightVision ? 1.2 : 0.45} />
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={chromaOffset} radialModulation={false} modulationOffset={0} />
        <Noise opacity={0.015} blendFunction={BlendFunction.SOFT_LIGHT} />
        <Vignette eskil={false} offset={0.1} darkness={nightVision ? 0.9 : 0.55} />
      </EffectComposer>
    </>
  )
}
