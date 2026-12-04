import { useEffect } from 'react'

export default function useScrollController(targetRef, enabled = true) {
  useEffect(() => {
    if (!enabled) return

    let touchY = null
    const clamp = (v) => Math.max(0, Math.min(1, v))

    const onWheel = (e) => {
      const tag = document.activeElement?.tagName
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return
      e.preventDefault()
      const delta = e.deltaY * 0.00055
      targetRef.current = clamp(targetRef.current + delta)
    }

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return
      touchY = e.touches[0].clientY
    }
    const onTouchMove = (e) => {
      if (touchY == null || e.touches.length !== 1) return
      const y = e.touches[0].clientY
      const delta = (touchY - y) * 0.0012
      targetRef.current = clamp(targetRef.current + delta)
      touchY = y
    }
    const onTouchEnd = () => { touchY = null }

    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown') targetRef.current = clamp(targetRef.current + 0.045)
      if (e.key === 'ArrowUp' || e.key === 'PageUp') targetRef.current = clamp(targetRef.current - 0.045)
      if (e.key === 'Home') targetRef.current = 0
      if (e.key === 'End') targetRef.current = 1
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [targetRef, enabled])
}
