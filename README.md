# APEX FREIGHT // 3D Logistics Experience

A high-energy, fully interactive 3D trucking and logistics website built as a continuous WebGL world. The entire experience — preloader, hero, fleet showcase, global network, safety simulation, and terminal/contact — lives inside one unified 3D scene. DOM is used only for minimal floating HUD overlays and the anchored terminal quote form.

## Tech Stack

- **Vite + React 18** — fast dev/build tooling
- **Three.js + React Three Fiber** — 3D rendering
- **@react-three/drei** — helpers (Html, Text, Stars, Sparkles, Float, Environment)
- **@react-three/postprocessing** — Bloom, vignette, chromatic aberration, noise
- **Zustand** — lightweight UI/scene state
- **Procedural 3D assets** — all trucks, containers, terminal, globe, roads, and particles are built from Three.js primitives/extrusions (no external .glb/.gltf files, no broken asset links)

## 3D Journey Zones

1. **Ignition (Hero)** — Semi-truck idling in a volumetric-lit logistics bay, exhaust particles, glowing headlights, spinning wheels, engine vibration. Mouse tilts camera; scrolling shifts truck into gear and accelerates down the highway.
2. **Fleet & Engineering** — Orbiting garage showcase with X-ray/wireframe overlay, clickable 3D hotspots with glassmorphic telemetry HUD cards, and live truck class switching (Heavy Hauler, Electric Semi, Refrigerated Transport).
3. **Global Logistics Network** — Interactive stylized 3D globe with glowing route arcs, moving miniature trucks, and pulsing hub beacons. Drag to rotate, hover routes, click hubs for delivery metrics.
4. **Safety, Tech & Cargo** — Container loading simulation, LiDAR sweep cone, glowing safety perimeter, animated rain/wind stress test. HUD toggles for Night Vision/LiDAR and All-Weather modes change lighting/post-processing in real time.
5. **Destination Terminal** — Truck pulls into a futuristic distribution terminal, 3D billboard rises with an anchored quote/contact form. Clickable 3D cargo boxes select load size.

## Controls

- **Scroll / Trackpad / Touch drag** — drive the camera journey forward and backward
- **Mouse move** — camera parallax / headlight flare feel
- **Click hotspots/hubs/boxes** — inspect components, hubs, and cargo sizes
- **Top nav** — jump to zones
- **Sound icon** — toggle synthesized Web Audio engine hum

## Setup & Run

### Prerequisites
- Node.js 18+ (tested with Node 22)
- npm 9+

### Install
```bash
npm install
```

### Development
```bash
npm run dev
```
Open the local URL Vite prints (usually `http://localhost:5173`).

### Production Build
```bash
npm run build
npm run preview
```

## Performance Notes

- Adaptive DPR (`[1, 1.75]`)
- Instanced/efficient procedural geometry
- No external model downloads
- Post-processing stack tuned for visual quality with multisampling disabled for speed

## Project Structure

```text
apex-freight-3d/
  index.html
  package.json
  vite.config.js
  src/
    main.jsx
    App.jsx
    index.css
    store/
      useStore.js
    hooks/
      useScrollController.js
    components/
      canvas/
        Experience.jsx
        Road.jsx
        AmbientParticles.jsx
        models/
          Truck.jsx
        zones/
          ZoneHero.jsx
          ZoneFleet.jsx
          ZoneNetwork.jsx
          ZoneSafety.jsx
          ZoneTerminal.jsx
      ui/
        Overlay.jsx
        Preloader.jsx
```
