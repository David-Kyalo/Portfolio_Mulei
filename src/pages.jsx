import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import SwapButton from './SwapButton.jsx'
import LiquidButton from './LiquidButton.jsx'
import CopyButton from './CopyButton.jsx'
import portrait from './assets/portrait.jpg'
import portfolioCover from './assets/portfolio-cover.webp'
import portfolioCutout from './assets/portfolio-cover-cutout.webp'
import HeroWaves from './HeroWaves.jsx'
import { EMAIL, practices, chapters } from './content.js'
import { paths } from './routes.js'
import { prefersReducedMotion, refreshScroll } from './scroll.js'

function Words({ text, as: Tag = 'h1', className = '' }) {
  return (
    <Tag className={`heading ${className}`} data-words aria-label={text}>
      {text.split(' ').map((word, index) => (
        <span className="word" aria-hidden="true" key={`${word}-${index}`}>
          {word}
        </span>
      ))}
    </Tag>
  )
}

export function PageShell({ children }) {
  return (
    <div className="page">
      <main>{children}</main>
      <footer className="footer">
        <p className="footer-name">Mulei Kyalo</p>
        <p>© 2026 David Mulei Kyalo</p>
      </footer>
    </div>
  )
}

// Measured from the top of the page, independent of the current scroll position.
const isBelowFold = (root, node) =>
  node.getBoundingClientRect().top - root.getBoundingClientRect().top > window.innerHeight

// Shared word and fade reveals, plus any page-specific motion.
function usePageMotion(setup, enabled = true) {
  const rootRef = useRef(null)
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return undefined
    const root = rootRef.current
    const all = (selector) => gsap.utils.toArray(selector, root)
    // Content on the first screen stays visible so the page arrives filled in.
    const belowFold = (node) => isBelowFold(root, node)

    const context = gsap.context(() => {
      all('[data-words]').filter(belowFold).forEach((heading) => {
        gsap.from(heading.querySelectorAll('.word'), {
          yPercent: 70,
          opacity: 0,
          duration: 0.7,
          stagger: 0.04,
          ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
        })
      })
      all('[data-appear]').filter(belowFold).forEach((node) => {
        gsap.from(node, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: node, start: 'top 92%', once: true },
        })
      })
      setup?.(root, all)
    }, root)

    let active = true
    document.fonts?.ready.then(() => active && refreshScroll())
    return () => {
      active = false
      context.revert()
    }
  }, [enabled])
  return rootRef
}

export function HomePage({ ready }) {
  const portraitRef = useRef(null)

  useEffect(() => {
    const node = portraitRef.current
    const observer = new IntersectionObserver(
      ([entry]) => node.classList.toggle('is-live', entry.isIntersecting),
      { threshold: 0.2 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const rootRef = usePageMotion((root) => {
    gsap.fromTo(
      root.querySelectorAll('.hero-waves path'),
      { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 2.2, stagger: 0.15, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' },
    )
    const portrait = root.querySelector('.about-portrait')
    gsap.from(root.querySelector('.quote-mark'), {
      scale: 0.72,
      opacity: 0,
      duration: 0.55,
      ease: 'power3.out',
      scrollTrigger: { trigger: root.querySelector('.quote-mark'), start: 'top 90%', once: true },
    })
    gsap.fromTo(
      root.querySelector('.portrait-photo'),
      { scale: 1.06 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: portrait, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
    gsap.from(portrait.querySelectorAll('.portrait-status li'), {
      x: 18,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: portrait, start: 'top 75%', once: true },
    })
  }, ready)

  return (
    <PageShell>
      <div ref={rootRef}>
        <section className="hero">
          <div className="hero-backdrop">
            <img
              src={portfolioCover}
              alt="A hand holding a dark folder labelled Portfolio 2028, Software Engineer, Systems Admin, Network Admin"
              width="1200"
              height="1800"
              fetchPriority="high"
            />
            <HeroWaves />
            {/* Repeats the folder and hand so the lines pass behind them. */}
            <img className="hero-cutout" src={portfolioCutout} alt="" width="1200" height="1800" />
          </div>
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
              <LiquidButton href={paths.work}>See the work</LiquidButton>
              <CopyButton email={EMAIL} />
            </div>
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
                <SwapButton className="about-more" href={paths.about} data-appear>More about me</SwapButton>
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
              <img className="portrait-photo" src={portrait} alt="Portrait of David Mulei Kyalo" width="682" height="1024" />
              <div className="about-portrait-inner">
                <p className="portrait-kicker">Operator</p>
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
      </div>
    </PageShell>
  )
}

export function WorkPage() {
  const rootRef = usePageMotion((root, all) => {
    const desktop = window.matchMedia('(min-width: 900px)').matches
    all('.chapter').forEach((card, index) => {
      const inView = !isBelowFold(root, card)
      gsap.from(card, {
        y: desktop ? 60 + index * 24 : 40,
        rotation: desktop ? [-6, 0, 6][index % 3] : 0,
        scale: 0.92,
        opacity: inView ? 1 : 0,
        duration: 1.1,
        delay: inView ? 0.7 + index * 0.1 : 0,
        ease: 'power3.out',
        scrollTrigger: inView ? undefined : { trigger: card, start: 'top 95%', once: true },
      })
    })
  })

  return (
    <PageShell>
      <section className="section page-section" id="work" ref={rootRef}>
        <p className="chip">Work</p>
        <Words text="Three parts of the same job." />
        <p className="section-copy" data-appear>
          Software, hosting, and the record that connects them. These chapters describe the work. They are not client case studies.
        </p>
        <div className="chapter-grid">
          {chapters.map((chapter) => (
            <article className="chapter" key={chapter.title}>
              <span>{chapter.kicker}</span>
              <h2>{chapter.title}</h2>
              <p>{chapter.copy}</p>
            </article>
          ))}
        </div>
        <div className="page-next">
          <LiquidButton href={paths.practice}>See what the work covers</LiquidButton>
        </div>
      </section>
    </PageShell>
  )
}

export function PracticePage() {
  const rootRef = usePageMotion((_, all) => {
    const cards = all('.practice-card')
    cards.slice(0, -1).forEach((card) => {
      gsap
        .timeline({
          scrollTrigger: { trigger: card, start: 'center center', end: '+=100%', scrub: true },
        })
        .set(card, { willChange: 'opacity' })
        .to(card, { ease: 'none', opacity: 0 })
    })
  })

  return (
    <PageShell>
      <section className="section page-section practice-section" id="practice" ref={rootRef}>
        <div className="practice-intro">
          <p className="chip">Practice</p>
          <Words text="What the work covers." />
        </div>
        <div className="practice-stack">
          {practices.map((item, index) => (
            <article className={`practice-card${index % 2 ? ' is-reverse' : ''}`} key={item.title}>
              <div className="practice-copy">
                <span className="practice-index">{index + 1}</span>
                <h2>{item.title}</h2>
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
    </PageShell>
  )
}
