import './swap-button.css'

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

// On hover the arrow circle collapses on the right and grows back on the left.
export default function SwapButton({ href, children, className = '', ...rest }) {
  return (
    <a className={`swap-button ${className}`} href={href} {...rest}>
      <span className="swap-circle swap-circle-in" aria-hidden="true">
        <span className="swap-arrows"><Arrow /><Arrow /></span>
      </span>
      <span className="swap-label">{children}</span>
      <span className="swap-circle swap-circle-out" aria-hidden="true"><Arrow /></span>
    </a>
  )
}
