import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { mountSystemScene } from './scene.js'

gsap.registerPlugin(ScrollTrigger)

const EMAIL = 'david.kyalo@email.com'

const practices = [
  {
    title: 'Software',
    copy: 'Services, interfaces, and internal tools written so the next person can change them without guessing.',
  },
  {
    title: 'Linux systems',
    copy: 'Servers, users, packages, and the ordinary maintenance that keeps a machine predictable.',
  },
  {
    title: 'Automation',
    copy: 'Repeatable setup, deploys, and checks, so the same task does not depend on memory.',
  },
  {
    title: 'Networks',
    copy: 'How traffic moves, where it fails, and the small configuration that decides whether a service is reachable.',
  },
  {
    title: 'Observability',
    copy: 'Logs, metrics, and alerts that say what happened, not only that something broke.',
  },
  {
    title: 'Handover',
    copy: 'Notes, access, and a clear picture of the system, left in a state someone else can run.',
  },
]

const chapters = [
  {
    kicker: '01',
    title: 'Build the service',
    copy: 'Start from the job the software has to do, then keep the shape small enough to operate.',
  },
  {
    kicker: '02',
    title: 'Put it on real machines',
    copy: 'Installation, permissions, processes, and the path from a repository to a running host.',
  },
  {
    kicker: '03',
    title: 'Keep it understandable',
    copy: 'When something fails, the record of the system should be enough to find the cause.',
  },
]

function Words({ text, as: Tag = 'p', className = '' }) {
  return (
    <Tag className={className} data-words aria-label={text}>
      {text.split(' ').map((word, index) => (
        <span className="word" aria-hidden="true" key={`${word}-${index}`}>
          {word}
        </span>
      ))}
    </Tag>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef(null)
  const heroRef = useRef(null)
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const portraitRef = useRef(null)
  const portraitInnerRef = useRef(null)
  const practiceRefs = useRef([])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setReady(true)
      return undefined
    }
    const timer = window.setTimeout(() => setReady(true), 1600)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return mountSystemScene(canvas, { reducedMotion: reduced })
  }, [])

  useEffect(() => {
    const node = portraitRef.current
    if (!node) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        node.classList.toggle('is-live', entry.isIntersecting)
      },
      { threshold: 0.2 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    const lenis = new Lenis({ autoRaf: false, lerp: 0.08 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const context = gsap.context(() => {
      gsap.utils.toArray('[data-words]').forEach((heading) => {
        gsap.from(heading.querySelectorAll('.word'), {
          yPercent: 70,
          opacity: 0,
          duration: 0.7,
          stagger: 0.04,
          ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 82%', once: true },
        })
      })

      gsap.utils.toArray('[data-appear]').forEach((node) => {
        gsap.from(node, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: node, start: 'top 86%', once: true },
        })
      })

      const cards = cardRefs.current.filter(Boolean)
      const stage = stageRef.current
      if (window.matchMedia('(min-width: 900px)').matches && cards.length && stage && heroRef.current) {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: '+=120%',
            scrub: 1,
          },
        })
        cards.forEach((card, index) => {
          gsap.set(card, {
            y: -220 - index * 18,
            rotation: index === 1 ? 0 : index === 0 ? -6 : 6,
            scale: 0.92,
            zIndex: 6 - index,
          })
          timeline.to(card, { y: 0, rotation: 0, scale: 1, ease: 'none' }, 0)
        })
      }

      const quoteMark = document.querySelector('.quote-mark')
      if (quoteMark) {
        gsap.from(quoteMark, {
          scale: 0.72,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          scrollTrigger: { trigger: quoteMark, start: 'top 90%', once: true },
        })
      }

      if (portraitRef.current && portraitInnerRef.current) {
        gsap.fromTo(
          portraitInnerRef.current,
          { scale: 1.18 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: portraitRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
        gsap.from(portraitRef.current.querySelectorAll('.portrait-status li'), {
          x: 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: portraitRef.current, start: 'top 75%', once: true },
        })
      }

      const practiceCards = practiceRefs.current.filter(Boolean)
      practiceCards.forEach((card, index) => {
        const last = index === practiceCards.length - 1
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              start: 'center center',
              end: '+=100%',
              scrub: true,
            },
          })
          .set(card, { willChange: 'opacity' })
          .to(card, { ease: 'none', opacity: last ? 1 : 0 })
      })
    })

    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      context.revert()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [ready])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="page">
      <div className={`loader ${ready ? 'is-done' : ''}`} aria-hidden={ready}>
        <p className="loader-name">David Mulei Kyalo</p>
        <span className="loader-bar" />
      </div>

      <header className="nav-wrap">
        <nav className="nav" aria-label="Primary">
          <a className="brand" href="#top" onClick={closeMenu}>
            <span className="brand-mark">DK</span>
            David Mulei Kyalo
          </a>
          <button
            className="menu-button"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
          <div className={`nav-panel ${menuOpen ? 'is-open' : ''}`}>
            <a href="#work" onClick={closeMenu}>Work</a>
            <a href="#practice" onClick={closeMenu}>Practice</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero" ref={heroRef}>
          <div className="hero-copy">
            <p className="chip">Software developer and systems administrator</p>
            <h1>
              Systems that stay
              <span> clear after they ship.</span>
            </h1>
            <p className="lede">
              I write software and look after the machines it runs on. The work is only finished when someone else can operate it.
            </p>
            <div className="hero-actions">
              <a className="button" href="#work">See the work</a>
              <button className="button button-quiet" type="button" onClick={copyEmail}>
                {copied ? 'Email copied' : 'Copy email'}
              </button>
            </div>
          </div>
          <div className="hero-stage" ref={stageRef}>
            <canvas ref={canvasRef} aria-hidden="true" />
            <p className="stage-label">Live system view</p>
          </div>
        </section>

        <section className="section" id="work">
          <p className="chip">Work</p>
          <Words as="h2" text="Three parts of the same job." />
          <p className="section-copy" data-appear>
            Software, hosting, and the record that connects them. These chapters describe the work. They are not client case studies.
          </p>
          <div className="chapter-grid">
            {chapters.map((chapter, index) => (
              <article
                className="chapter"
                key={chapter.title}
                ref={(node) => {
                  cardRefs.current[index] = node
                }}
              >
                <span>{chapter.kicker}</span>
                <h3>{chapter.title}</h3>
                <p>{chapter.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section practice-section" id="practice">
          <div className="practice-intro">
            <p className="chip">Practice</p>
            <Words as="h2" text="What the work covers." />
          </div>
          <div className="practice-stack">
            {practices.map((item, index) => (
              <article
                className={`practice-card${index % 2 ? ' is-reverse' : ''}`}
                key={item.title}
                ref={(node) => {
                  practiceRefs.current[index] = node
                }}
              >
                <div className="practice-copy">
                  <span className="practice-index">{index + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </div>
                <div className={`practice-media practice-media-${index + 1}`} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section about" id="about">
          <div className="about-stage">
            <article className="about-quote">
              <span className="quote-mark" aria-hidden="true">“</span>
              <div className="about-quote-copy">
                <p className="chip">About</p>
                <Words
                  as="h2"
                  className="about-statement"
                  text="I build the software and stay for the system that runs it."
                />
                <p className="about-byline" data-appear>
                  <strong>David Mulei Kyalo</strong>
                  <span>Software developer and systems administrator</span>
                </p>
                <p className="about-note" data-appear>
                  Plain documentation, small changes, and a system that can be restored. A clever setup that nobody can explain is not finished.
                </p>
              </div>
              <div className="about-rail">
                <article data-appear>
                  <span>Documentation</span>
                  <p>Plain enough for the next person to follow.</p>
                </article>
                <article data-appear>
                  <span>Changes</span>
                  <p>Small enough to reverse without guesswork.</p>
                </article>
                <article data-appear>
                  <span>Restore</span>
                  <p>Finished only when the system can be brought back.</p>
                </article>
              </div>
            </article>
            <div className="about-portrait" ref={portraitRef}>
              <div className="about-portrait-inner" ref={portraitInnerRef}>
                <span className="portrait-grid" aria-hidden="true" />
                <span className="portrait-glow" aria-hidden="true" />
                <p className="portrait-kicker">Operator</p>
                <p className="portrait-mark">DK</p>
                <p className="portrait-name">David Mulei Kyalo</p>
                <ul className="portrait-status">
                  <li><span /> Software in service</li>
                  <li><span /> Hosts kept ordinary</li>
                  <li><span /> Handover left clear</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="section contact" id="contact">
          <p className="chip">Contact</p>
          <Words as="h2" text="Write if the system needs an owner." />
          <div className="contact-row" data-appear>
            <a className="email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button className="button" type="button" onClick={copyEmail}>
              {copied ? 'Copied' : 'Copy email'}
            </button>
          </div>
          <p className="fine">GitHub and LinkedIn links can be added when the profiles are ready.</p>
        </section>
      </main>

      <footer className="footer">
        <p className="footer-name">Mulei Kyalo</p>
        <p>© 2026 David Mulei Kyalo</p>
      </footer>
    </div>
  )
}
