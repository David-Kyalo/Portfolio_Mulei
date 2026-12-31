import { Fragment, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { reviews } from './content.js'
import './reviews.css'

gsap.registerPlugin(ScrollTrigger)

const W = 480
const H = 600

function seeded(seed) {
  let value = seed * 9301 + 49297
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

// Abstract stand-ins for photography, drawn once per card.
const patterns = [
  // Flowing contour lines
  (ctx) => {
    ctx.fillStyle = '#173f30'
    ctx.fillRect(0, 0, W, H)
    ctx.lineWidth = 1.6
    for (let i = -10; i < 90; i += 1) {
      ctx.strokeStyle = i % 9 === 0 ? 'rgba(231,161,90,0.9)' : 'rgba(125,206,160,0.55)'
      ctx.beginPath()
      for (let x = 0; x <= W; x += 8) {
        const ridge = Math.exp(-((x - 250 - Math.sin(i * 0.09) * 90) ** 2) / 5000) * 90
        const y = i * 9 + Math.sin(x * 0.014 + i * 0.12) * 18 - ridge
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  },
  // Dot field
  (ctx, random) => {
    ctx.fillStyle = '#2a1f15'
    ctx.fillRect(0, 0, W, H)
    for (let y = 10; y < H; y += 16) {
      for (let x = 8; x < W; x += 16) {
        const wave = (Math.sin(Math.hypot(x - 150, y - 380) * 0.035) + 1) / 2
        ctx.fillStyle = `rgba(231,161,90,${0.25 + wave * 0.75})`
        ctx.beginPath()
        ctx.arc(x, y, 1 + wave * 5 + random(), 0, Math.PI * 2)
        ctx.fill()
      }
    }
  },
  // Signal traces
  (ctx, random) => {
    ctx.fillStyle = '#1c2a33'
    ctx.fillRect(0, 0, W, H)
    for (let row = 0; row < 26; row += 1) {
      const base = 30 + row * 22
      let level = 0
      ctx.strokeStyle = row % 7 === 3 ? '#e7a15a' : `rgba(170,214,200,${0.3 + random() * 0.5})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, base)
      for (let x = 0; x <= W; x += 12) {
        ctx.lineTo(x, base - level)
        if (random() > 0.8) level = level ? 0 : 12
        ctx.lineTo(x, base - level)
      }
      ctx.stroke()
    }
  },
]

function Pattern({ index, image }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    patterns[index % patterns.length](ref.current.getContext('2d'), seeded(index + 1))
  }, [index])

  return (
    <div className="review-card review-visual" aria-hidden="true" data-rise>
      {image ? <img src={image} alt="" loading="lazy" /> : <canvas ref={ref} width={W} height={H} />}
    </div>
  )
}

export default function Reviews() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('[data-rise]', root).forEach((card) => {
        gsap
          .timeline({
            defaults: { ease: 'sine.inOut' },
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
          })
          .fromTo(card, { scale: 0.62 }, { scale: 1, duration: 0.42 })
          .to(card, { scale: 1, duration: 0.16 })
          .to(card, { scale: 0.62, duration: 0.42 })
      })
    })
    return () => mm.revert()
  }, [])

  if (!reviews.length) return null
  const hasSamples = reviews.some((review) => review.sample)

  return (
    <section className="reviews" id="reviews" ref={rootRef} aria-labelledby="reviews-title">
      <div className="reviews-stage">
        <p className="reviews-kicker">Reviews</p>
        <h1 id="reviews-title">The work,<br />in their words</h1>
        {hasSamples && <p className="reviews-note">Demo reviews. Names and roles are placeholders.</p>}
      </div>
      <div className="reviews-track">
        {reviews.map((review, index) => (
          <Fragment key={index}>
            <Pattern index={index} image={review.image} />
            <figure className={`review-card review-quote review-tone-${index % 3}`} data-rise>
              {review.sample && <span className="review-sample">Sample</span>}
              <blockquote>“{review.quote}”</blockquote>
              <figcaption>
                <strong>{review.name}</strong>
                {review.role && <span>{review.role}</span>}
              </figcaption>
            </figure>
          </Fragment>
        ))}
      </div>
    </section>
  )
}
