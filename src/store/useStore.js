import { create } from 'zustand'

export const ZONES = [
  { id: 'ignition', label: 'IGNITION', name: 'Zone 01 // Ignition' },
  { id: 'fleet', label: 'FLEET', name: 'Zone 02 // Fleet Engineering' },
  { id: 'network', label: 'NETWORK', name: 'Zone 03 // Global Network' },
  { id: 'safety', label: 'SAFETY', name: 'Zone 04 // Safety & Cargo' },
  { id: 'terminal', label: 'TERMINAL', name: 'Zone 05 // Destination' },
]

export const useStore = create((set) => ({
  started: false,
  loaded: false,
  progress: 0,
  activeZone: 0,
  scrollProgress: 0,
  muted: true,
  truckClass: 'heavy', // heavy | electric | reefer
  selectedHotspot: null,
  selectedHub: null,
  nightVision: false,
  allWeather: false,
  cargoSize: '40ft',
  quoteSent: false,

  setStarted: () => set({ started: true }),
  setLoaded: () => set({ loaded: true }),
  setProgress: (progress) => set({ progress }),
  setActiveZone: (activeZone) => set({ activeZone }),
  setScrollProgress: (scrollProgress) => set({ scrollProgress }),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setTruckClass: (truckClass) => set({ truckClass, selectedHotspot: null }),
  setSelectedHotspot: (selectedHotspot) => set({ selectedHotspot }),
  setSelectedHub: (selectedHub) => set({ selectedHub }),
  toggleNightVision: () => set((s) => ({ nightVision: !s.nightVision })),
  toggleAllWeather: () => set((s) => ({ allWeather: !s.allWeather })),
  setCargoSize: (cargoSize) => set({ cargoSize }),
  setQuoteSent: (quoteSent) => set({ quoteSent }),
}))
