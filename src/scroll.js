import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
let locked = false

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function startSmoothScroll() {
  if (prefersReducedMotion()) return () => {}
  lenis = new Lenis({ autoRaf: false, lerp: 0.09 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    lenis = null
  }
}

export function lockScroll(value) {
  locked = value
  if (!lenis) return
  if (value) lenis.stop()
  else {
    lenis.start()
    lenis.resize()
  }
}

export function resetScroll() {
  lenis?.scrollTo(0, { immediate: true, force: true })
  window.scrollTo({ top: 0, behavior: 'instant' })
}

export function scrollToY(top) {
  if (lenis) lenis.scrollTo(top, { duration: 1.4 })
  else window.scrollTo({ top, behavior: 'instant' })
}

// Measuring while pages are scaled mid-transition would give wrong positions.
export function refreshScroll() {
  if (!locked) ScrollTrigger.refresh()
}
