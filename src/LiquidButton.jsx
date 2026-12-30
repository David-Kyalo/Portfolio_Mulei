import { useId } from 'react'
import './liquid-button.css'

// On hover the arrow circle pulls away from the label through a liquid bridge.
export default function LiquidButton({ href, children }) {
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <a className="liquid-button" href={href}>
      <svg className="liquid-defs" aria-hidden="true" focusable="false">
        <filter id={filterId} x="-20%" y="-50%" width="140%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter>
      </svg>
      <span className="liquid-shape" style={{ filter: `url(#${filterId})` }} aria-hidden="true">
        <span className="liquid-body" />
        <span className="liquid-bridge" />
        <span className="liquid-drop" />
      </span>
      <span className="liquid-label">{children}</span>
      <span className="liquid-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </a>
  )
}
