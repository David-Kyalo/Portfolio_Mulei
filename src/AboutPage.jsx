import { Fragment, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { mountSystemScene } from './scene.js'
import { mountCorridorScene } from './corridor.js'
import SiteNav, { Brand, Roll } from './SiteNav.jsx'
import { EMAIL, practices, chapters } from './content.js'

gsap.registerPlugin(ScrollTrigger)

const initials = ['D.', 'M.', 'K.']

const principles = [
  'Documentation plain enough for the next person to follow.',
  'Changes small enough to reverse without guesswork.',
  'A system is finished only when it can be brought back.',
  'Setup and deploys that repeat the same way every time.',
  'Logs and alerts that explain what happened.',
  'Access and notes handed over in a state someone else can run.',
]

const facts = [
  { value: 2, copy: 'Roles in one person: software developer and systems administrator.' },
  { value: chapters.length, copy: 'Stages in every job, from building the service to keeping it understandable.' },
  { value: practices.length, copy: 'Areas of practice, covering the code and everything it runs on.' },
]

const navLinks = { home: '/', work: '/#work', practice: '#practice', about: '#top', contact: '#contact' }

const pad = (index) => String(index + 1).padStart(2, '0')
const practiceId = (title) => `practice-${title.toLowerCase().replace(/\s+/g, '-')}`

function Heading({ as: Tag = 'h2', text, className = '' }) {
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

function Reading({ paragraphs }) {
  return (
    <div className="ab-reading-copy" data-reading>
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>
          <span className="ab-sr">{paragraph}</span>
          <span aria-hidden="true">
            {paragraph.split(' ').map((word, index) => (
              <Fragment key={index}>
                {index > 0 && ' '}
                <span className="ab-read-word">{word}</span>
              </Fragment>
            ))}
          </span>
        </p>
      ))}
    </div>
  )
}

function Initials({ className }) {
  return (
    <p className={`ab-initials ${className}`} aria-hidden="true">
      {initials.map((letter) => <span key={letter}>{letter}</span>)}
    </p>
  )
}

export default function AboutPage() {
  const rootRef = useRef(null)
  const heroCanvasRef = useRef(null)
  const practiceCanvasRef = useRef(null)
  const lenisRef = useRef(null)
  const practiceScrollRef = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stopHero = mountCorridorScene(heroCanvasRef.current, { reducedMotion })
    let stopPractice = () => {}
    try {
      stopPractice = mountSystemScene(practiceCanvasRef.current, { reducedMotion })
    } catch {
      // The panel keeps its plain background when WebGL is unavailable.
    }
    return () => {
      stopHero()
      stopPractice()
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const all = (selector, scope = root) => gsap.utils.toArray(selector, scope)
    const one = (selector, scope = root) => scope.querySelector(selector)

    const mm = gsap.matchMedia(root)
    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 900px) and (min-height: 600px)',
      },
      ({ conditions }) => {
        if (!conditions.motion) return undefined
        const { desktop } = conditions
        root.classList.toggle('ab-pinned', desktop)

        const lenis = new Lenis({ autoRaf: false, lerp: 0.1 })
        lenisRef.current = lenis
        lenis.on('scroll', ScrollTrigger.update)
        const tick = (time) => lenis.raf(time * 1000)
        gsap.ticker.add(tick)
        gsap.ticker.lagSmoothing(0)

        all('[data-split]').forEach((heading) => {
          const inHero = heading.tagName === 'H1'
          gsap.from(all('.ab-char', heading), {
            scaleY: 0,
            transformOrigin: '50% 0%',
            duration: 0.6,
            ease: 'back.out(1.7)',
            stagger: 0.03,
            delay: inHero ? 0.15 : 0,
            scrollTrigger: inHero ? undefined : { trigger: heading, start: 'top 88%', once: true },
          })
        })

        gsap.from(all('.ab-hero [data-intro]'), {
          y: 24,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          delay: 0.5,
          ease: 'power3.out',
        })
        gsap.to(one('.ab-hero canvas'), {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: one('.ab-hero'), start: 'top top', end: 'bottom top', scrub: true },
        })

        all('[data-reading]').forEach((copy) => {
          const section = copy.closest('.ab-reading')
          gsap.fromTo(
            all('.ab-read-word', copy),
            { opacity: 0.12 },
            {
              opacity: 1,
              stagger: 0.05,
              ease: 'none',
              scrollTrigger: desktop
                ? { trigger: section, start: 'top 30%', end: 'bottom bottom', scrub: true }
                : { trigger: copy, start: 'top 85%', end: 'bottom 55%', scrub: true },
            },
          )
        })

        all('[data-grow]').forEach((panel) => {
          gsap.fromTo(
            panel,
            { scale: desktop ? 0.7 : 0.9 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: { trigger: panel.parentElement, start: 'top bottom', end: 'top 15%', scrub: true },
            },
          )
        })

        gsap.to(one('.ab-marquee-track'), { xPercent: -50, duration: 24, ease: 'none', repeat: -1 })

        all('[data-stagger]').forEach((group) => {
          gsap.from(group.children, {
            y: 60,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: group, start: 'top 85%', once: true },
          })
        })

        gsap.fromTo(
          one('.ab-principles .ab-progress span'),
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { trigger: one('.ab-principles'), start: 'top 112px', end: 'bottom bottom', scrub: true },
          },
        )

        const spread = all('.ab-note .ab-initials span')
        gsap.from(spread, {
          x: (index) => (1 - index) * (desktop ? 110 : 56),
          duration: 2,
          ease: 'power4.inOut',
          scrollTrigger: { trigger: one('.ab-note'), start: 'top 60%', once: true },
        })

        const counters = all('[data-count]')
        counters.forEach((node) => {
          const target = Number(node.dataset.count)
          const counter = { value: 0 }
          gsap.to(counter, {
            value: target,
            duration: 1.2,
            ease: 'power2.out',
            onStart: () => { node.textContent = '0' },
            onUpdate: () => { node.textContent = String(Math.round(counter.value)) },
            scrollTrigger: { trigger: node, start: 'top 90%', once: true },
          })
        })

        if (desktop) {
          const section = one('.ab-practice')
          const cards = all('.ab-practice-card', section)
          const steps = cards.length - 1
          gsap.set(cards.slice(1), { y: () => window.innerHeight })
          const timeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          cards.slice(1).forEach((card, index) => {
            timeline.fromTo(card, { y: () => window.innerHeight }, { y: 0, duration: 1 }, index)
            timeline.to(cards[index], { scale: 0.8, duration: 1 }, index)
          })
          timeline.fromTo(one('.ab-progress span', section), { scaleX: 0 }, { scaleX: 1, duration: steps }, 0)
          practiceScrollRef.current = (index) => {
            const { start, end } = timeline.scrollTrigger
            return start + ((end - start) * index) / steps
          }
        }

        return () => {
          counters.forEach((node) => { node.textContent = node.dataset.count })
          root.classList.remove('ab-pinned')
          practiceScrollRef.current = null
          gsap.ticker.remove(tick)
          lenis.destroy()
          lenisRef.current = null
        }
      },
    )

    let active = true
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh()
    })

    return () => {
      active = false
      mm.revert()
    }
  }, [])

  const scrollTo = (event) => {
    const id = event.currentTarget.getAttribute('href').slice(1)
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()

    let top = target.getBoundingClientRect().top + window.scrollY
    if (id === 'top') top = 0
    else if (target.dataset.index && practiceScrollRef.current) {
      top = practiceScrollRef.current(Number(target.dataset.index))
    } else if (target.dataset.offset) top -= Number(target.dataset.offset)

    window.history.replaceState(null, '', id === 'top' ? window.location.pathname : `#${id}`)
    if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.4 })
    else window.scrollTo({ top, behavior: 'instant' })
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <div className="ab" id="top" ref={rootRef}>
      <SiteNav links={navLinks} current="about" onNavigate={scrollTo} />

      <main>
        <section className="ab-hero">
          <canvas ref={heroCanvasRef} aria-hidden="true" />
          <div className="ab-hero-inner">
            <Heading as="h1" text="About me" />
            <div className="ab-hero-bar" data-intro>
              <Initials />
              <p>Software and systems</p>
            </div>
            <div className="ab-hero-copy" data-intro>
              <p className="ab-hero-lead">I'm David Mulei Kyalo, a software developer and systems administrator.</p>
              <p>I write software and look after the machines it runs on. The work is only finished when someone else can operate it.</p>
            </div>
          </div>
        </section>

        <section className="ab-reading" aria-label="Introduction">
          <div className="ab-reading-inner">
            <Reading
              paragraphs={[
                'I build the software and stay for the system that runs it.',
                'Writing the code, putting it on real machines, and keeping it understandable are three parts of the same job.',
              ]}
            />
          </div>
        </section>

        <section className="ab-wrap" id="why" data-offset="100">
          <div className="ab-panel ab-why" data-grow>
            <div className="ab-panel-bar">
              <p>Why me?</p>
              <p>David Mulei Kyalo</p>
            </div>
            <div className="ab-why-grid">
              <div>
                <Heading text="One owner, both sides" />
                <p>Software and the machines under it are often handled by different people. I work across both.</p>
                <p>That covers services, interfaces, and internal tools, along with the servers, networks, and monitoring that keep them running.</p>
              </div>
              <div>
                <p className="ab-why-lead">Plain documentation, small changes, and a system that can be restored.</p>
                <p>A clever setup that nobody can explain is not finished. I keep the shape of a system small enough to operate and write down how it works.</p>
                <p>Repeatable setup and deploys mean the same task does not depend on anyone's memory, including mine.</p>
                <a className="ab-button ab-button-light" href="#practice" onClick={scrollTo}><Roll>What I do</Roll></a>
              </div>
            </div>
            <div className="ab-marquee" aria-hidden="true">
              <div className="ab-marquee-track">
                {[0, 1, 2, 3].map((index) => <span key={index}>Build it. Run it. Explain it.</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="ab-wrap ab-section" id="approach">
          <Heading text="How I work" className="ab-title ab-center" />
          <div className="ab-cards" data-stagger>
            {chapters.map((chapter) => (
              <article className="ab-card" key={chapter.title}>
                <span className="ab-card-number" aria-hidden="true">{chapter.kicker}</span>
                <div>
                  <h3 className="ab-display">{chapter.title}</h3>
                  <p>{chapter.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="ab-wrap ab-principles" id="principles" data-offset="112">
          <div className="ab-principles-side">
            <Heading text="What I stand by" className="ab-title" />
            <div className="ab-progress" aria-hidden="true"><span /></div>
          </div>
          <ol className="ab-principles-list">
            {principles.map((principle, index) => (
              <li key={principle}>
                <span aria-hidden="true">{pad(index)}</span>
                <p>{principle}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="ab-reading ab-mission" id="mission">
          <div className="ab-reading-inner">
            <Heading text="My mission" className="ab-title" />
            <Reading
              paragraphs={[
                'To leave every system in a state its next owner can understand.',
                'When something fails, the record of the system should be enough to find the cause. When I step away, someone else should be able to run it.',
              ]}
            />
          </div>
        </section>

        <section className="ab-wrap">
          <div className="ab-panel ab-note" data-grow>
            <Initials />
            <Heading text="Systems that stay clear after they ship." />
          </div>
        </section>

        <section className="ab-wrap ab-section" id="glance">
          <Heading text="At a glance" className="ab-title ab-center" />
          <div className="ab-cards" data-stagger>
            {facts.map((fact) => (
              <article className="ab-card ab-fact" key={fact.copy}>
                <p className="ab-fact-value">
                  <span className="ab-sr">{fact.value}</span>
                  <span aria-hidden="true" data-count={fact.value}>{fact.value}</span>
                </p>
                <p>{fact.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ab-practice" id="practice">
          <div className="ab-practice-inner">
            <div className="ab-practice-stage">
              <canvas ref={practiceCanvasRef} aria-hidden="true" />
              <Heading text="What I do" className="ab-title" />
              <div className="ab-practice-foot">
                <a href="#contact" onClick={scrollTo}>Talk about your system <span aria-hidden="true">→</span></a>
                <div className="ab-progress" aria-hidden="true"><span /></div>
              </div>
            </div>
            <div className="ab-practice-stack">
              {practices.map((item, index) => (
                <article
                  className="ab-practice-card"
                  id={practiceId(item.title)}
                  data-index={index}
                  data-offset="96"
                  key={item.title}
                >
                  <span className="ab-practice-number" aria-hidden="true">{pad(index)}</span>
                  <div>
                    <h3 className="ab-display">{item.title}</h3>
                    <p>{item.copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ab-wrap ab-section" id="contact">
          <div className="ab-panel ab-contact" data-grow>
            <div className="ab-panel-bar">
              <p>Contact</p>
              <p>Software and systems</p>
            </div>
            <Heading text="Write if the system needs an owner." className="ab-title" />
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
      </main>

      <footer className="ab-footer">
        <div className="ab-footer-top">
          <Brand />
          <nav className="ab-footer-cols" aria-label="Footer">
            <div>
              <a className="ab-footer-head" href="#practice" onClick={scrollTo}>Practice</a>
              {practices.map((item) => (
                <a key={item.title} href={`#${practiceId(item.title)}`} onClick={scrollTo}>{item.title}</a>
              ))}
            </div>
            <div>
              <a className="ab-footer-head" href="#top" onClick={scrollTo}>About me</a>
              <a href="#why" onClick={scrollTo}>Why me?</a>
              <a href="#approach" onClick={scrollTo}>How I work</a>
              <a href="#principles" onClick={scrollTo}>What I stand by</a>
              <a href="#mission" onClick={scrollTo}>My mission</a>
            </div>
            <div>
              <a className="ab-footer-head" href="/">Home</a>
              <a href="/#work">Work</a>
              <a href="/#practice">Practice</a>
            </div>
            <div>
              <a className="ab-footer-head" href="#contact" onClick={scrollTo}>Contact</a>
              <a href={`mailto:${EMAIL}`}>Email me</a>
              <a href="#contact" onClick={scrollTo}>Contact me</a>
            </div>
          </nav>
        </div>
        <p className="ab-wordmark" aria-hidden="true">David Mulei Kyalo</p>
        <div className="ab-footer-bottom">
          <p>© 2026 David Mulei Kyalo</p>
          <a href="#top" onClick={scrollTo} aria-label="Back to top">Up <span aria-hidden="true">↑</span></a>
        </div>
      </footer>
    </div>
  )
}
