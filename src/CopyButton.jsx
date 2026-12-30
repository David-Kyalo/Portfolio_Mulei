import { useEffect, useState } from 'react'
import './copy-button.css'

// Copies an email address and confirms it with a fill, a rolling label and a drawn check.
export default function CopyButton({ email }) {
  const [copies, setCopies] = useState(0)
  const copied = copies > 0

  useEffect(() => {
    if (!copies) return undefined
    const timer = window.setTimeout(() => setCopies(0), 2200)
    return () => window.clearTimeout(timer)
  }, [copies])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopies((count) => count + 1)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <>
      <button className={`copy-button${copied ? ' is-copied' : ''}`} type="button" onClick={copy}>
        <span className="copy-fill" aria-hidden="true" />
        <span className="copy-state copy-idle" aria-hidden={copied}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="9" y="9" width="11" height="11" rx="2.5" />
            <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
          </svg>
          Copy email
        </span>
        <span className="copy-state copy-done" aria-hidden={!copied}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
          </svg>
          Copied
        </span>
      </button>
      <span className="copy-status" role="status">{copied ? 'Email address copied' : ''}</span>
    </>
  )
}
