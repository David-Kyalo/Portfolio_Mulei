import { Fragment, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Roll } from './SiteNav.jsx'
import { EMAIL } from './content.js'
import { refreshScroll } from './scroll.js'
import './contact.css'

gsap.registerPlugin(ScrollTrigger)

export function Heading({ as: Tag = 'h2', text, className = '' }) {
  return (
    <Tag className={`ab-display ${className}`} aria-label={text} data-split>
      {text.split(' ').map((word, wordIndex) => (
        <Fragment key={`${word}-${wordIndex}`}>
          {wordIndex > 0 && ' '}
          <span className="ab-word" aria-hidden="true">
            {[...word].map((char, index) => (
              <span className="ab-char" key={index}>{char}</span>
            ))}
          </span>
        </Fragment>
      ))}
    </Tag>
  )
}

export function revealHeading(heading) {
  const inHero = Boolean(heading.closest('.ab-hero'))
  gsap.from(heading.querySelectorAll('.ab-char'), {
    scaleY: 0,
    transformOrigin: '50% 0%',
    duration: 0.6,
    ease: 'back.out(1.7)',
    stagger: 0.03,
    delay: inHero ? 0.15 : 0,
    scrollTrigger: inHero ? undefined : { trigger: heading, start: 'top 88%', once: true },
  })
}

export function growPanel(panel, desktop) {
  // A panel already on screen at load has no room to grow while scrolling.
  if (panel.parentElement.getBoundingClientRect().top + window.scrollY < window.innerHeight * 0.15) return
  gsap.fromTo(
    panel,
    { scale: desktop ? 0.7 : 0.9 },
    {
      scale: 1,
      ease: 'none',
      scrollTrigger: { trigger: panel.parentElement, start: 'top bottom', end: 'top 15%', scrub: true },
    },
  )
}

export default function Contact() {
  const rootRef = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)
    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 900px) and (min-height: 600px)',
      },
      ({ conditions }) => {
        if (!conditions.motion) return
        growPanel(root.querySelector('.ab-contact'), conditions.desktop)
      },
    )
    const frame = requestAnimationFrame(refreshScroll)
    return () => {
      cancelAnimationFrame(frame)
      mm.revert()
    }
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <section className="ab-wrap ab-section ab-contact-section" id="contact" ref={rootRef}>
      <div className="ab-panel ab-contact">
        <div className="ab-panel-bar">
          <p>Contact</p>
          <p>Software and systems</p>
        </div>
        <Heading as="h1" text="Write if the system needs an owner." className="ab-title" />
        <div className="ab-contact-body">
          <p>Tell me what you are building or what needs looking after.</p>
          <a className="ab-button" href={`mailto:${EMAIL}`}><Roll>Send an email</Roll></a>
          <div className="ab-contact-mail">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button type="button" onClick={copyEmail}>{copied ? 'Copied' : 'Copy email'}</button>
            <span className="ab-sr" role="status">{copied ? 'Email address copied' : ''}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
