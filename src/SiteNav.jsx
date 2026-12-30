import { useEffect, useState } from 'react'
import { reviews } from './content.js'
import './site-nav.css'

export function Brand({ href = '/', onClick }) {
  return (
    <a className="ab-brand" href={href} onClick={onClick} aria-label="David Mulei Kyalo, home">
      <span className="ab-brand-mark" aria-hidden="true">DK</span>
      <span aria-hidden="true">Mulei Kyalo</span>
    </a>
  )
}

export function Roll({ children }) {
  return (
    <span className="ab-roll" data-text={children}>
      <span>{children}</span>
    </span>
  )
}

// `links` maps each destination to an href. In-page links go through `onNavigate`.
export default function SiteNav({ links, current, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleClick = (event) => {
    setMenuOpen(false)
    if (onNavigate && event.currentTarget.getAttribute('href').startsWith('#')) onNavigate(event)
  }

  const linkProps = (key) => ({
    href: links[key],
    onClick: handleClick,
    'aria-current': current === key ? 'page' : undefined,
  })

  return (
    <header className="ab-header">
      <div className="ab-box ab-header-brand"><Brand href={links.home} onClick={handleClick} /></div>
      <nav className={`ab-box ab-nav${menuOpen ? ' is-open' : ''}`} id="ab-nav" aria-label="Primary">
        <a {...linkProps('home')}><Roll>Home</Roll></a>
        <a {...linkProps('work')}><Roll>Work</Roll></a>
        <a {...linkProps('practice')}><Roll>Practice</Roll></a>
        <a {...linkProps('about')}><Roll>About</Roll></a>
        {reviews.length > 0 && <a {...linkProps('reviews')}><Roll>Reviews</Roll></a>}
        <a className="ab-nav-contact" {...linkProps('contact')}><Roll>Contact</Roll></a>
      </nav>
      <a className="ab-box ab-header-contact" {...linkProps('contact')}><Roll>Contact me</Roll></a>
      <button
        className="ab-box ab-menu"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="ab-nav"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
    </header>
  )
}
