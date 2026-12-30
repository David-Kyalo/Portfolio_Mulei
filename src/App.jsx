import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import gsap from 'gsap'
import SiteNav from './SiteNav.jsx'
import AboutPage from './AboutPage.jsx'
import Reviews from './Reviews.jsx'
import Contact from './Contact.jsx'
import { HomePage, WorkPage, PracticePage, PageShell } from './pages.jsx'
import { routes, paths, routeFor } from './routes.js'
import { lockScroll, prefersReducedMotion, refreshScroll, resetScroll, scrollToY, startSmoothScroll } from './scroll.js'
import './transition.css'

const pages = {
  home: HomePage,
  work: WorkPage,
  practice: PracticePage,
  about: AboutPage,
  reviews: () => <PageShell><Reviews /></PageShell>,
  contact: () => <PageShell><Contact /></PageShell>,
}

const FRAME_SCALE = 0.82
const FRAME_GAP = 0.16

function currentRoute() {
  // Old links such as /#work now point at their own page.
  const legacy = window.location.hash.slice(1)
  if (window.location.pathname === '/' && legacy !== 'home' && Object.hasOwn(routes, legacy)) {
    window.history.replaceState(null, '', paths[legacy])
  }
  return routeFor(window.location.pathname) ?? 'home'
}

function frame(view, scrollTop = 0) {
  view.classList.add('is-framed')
  view.scrollTop = scrollTop
}

function unframe(view) {
  view.classList.remove('is-framed')
  view.removeAttribute('style')
  view.scrollTop = 0
}

export default function App() {
  const [initial] = useState(currentRoute)
  const [views, setViews] = useState([{ id: 0, route: initial }])
  const [ready, setReady] = useState(() => initial !== 'home' || prefersReducedMotion())
  const stageRef = useRef(null)
  const nav = useRef({ route: initial, id: 0, busy: false, pending: null })

  const active = views[views.length - 1]

  useEffect(() => startSmoothScroll(), [])

  useEffect(() => {
    if (ready) return undefined
    const timer = window.setTimeout(() => setReady(true), 1600)
    return () => window.clearTimeout(timer)
  }, [ready])

  useEffect(() => {
    const { title, description } = routes[active.route]
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [active.route])

  const go = useCallback((route) => {
    const state = nav.current
    if (state.busy) {
      state.pending = route
      return
    }
    if (route === state.route) return
    state.route = route
    state.id += 1
    const next = { id: state.id, route }

    if (prefersReducedMotion()) {
      flushSync(() => setViews([next]))
      resetScroll()
      stageRef.current.firstElementChild.focus({ preventScroll: true })
      return
    }

    // Freeze the outgoing page where it is, then let the next one mount in
    // normal flow so its scroll animations measure correctly.
    state.busy = true
    frame(stageRef.current.firstElementChild, window.scrollY)
    resetScroll()
    lockScroll(true)
    flushSync(() => setViews((list) => [list[list.length - 1], next]))
  }, [])

  useLayoutEffect(() => {
    if (views.length === 2) resetScroll()
  }, [views])

  useEffect(() => {
    if (views.length < 2) return undefined
    const stage = stageRef.current
    const [leaving, entering] = stage.children
    const state = nav.current
    leaving.inert = true
    stage.classList.add('is-transitioning')
    frame(entering)

    const height = window.innerHeight
    const pose = { scale: 1, shift: 0 }
    const draw = () => {
      const distance = height * (pose.scale + FRAME_GAP)
      leaving.style.transform = `translate3d(0, ${-pose.shift * distance}px, 0) scale(${pose.scale})`
      entering.style.transform = `translate3d(0, ${(1 - pose.shift) * distance}px, 0) scale(${pose.scale})`
    }
    draw()

    const timeline = gsap.timeline({
      onUpdate: draw,
      onComplete: () => {
        unframe(entering)
        stage.classList.remove('is-transitioning')
        flushSync(() => setViews([views[1]]))
        lockScroll(false)
        resetScroll()
        refreshScroll()
        entering.focus({ preventScroll: true })
        state.busy = false
        const { pending } = state
        state.pending = null
        if (pending) go(pending)
      },
    })
    timeline
      .to(pose, { scale: FRAME_SCALE, duration: 0.6, ease: 'power3.inOut' }, 0)
      .to(pose, { shift: 1, duration: 1, ease: 'power3.inOut' }, 0.25)
      .to(pose, { scale: 1, duration: 0.7, ease: 'power3.inOut' }, 0.95)
    return () => timeline.kill()
  }, [views, go])

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest?.('a[href]')
      if (!link || link.target || link.hasAttribute('download')) return
      const url = new URL(link.href)
      if (url.origin !== window.location.origin || url.hash) return
      const route = routeFor(url.pathname)
      if (!route) return
      event.preventDefault()
      if (nav.current.busy) return
      if (route === nav.current.route) {
        scrollToY(0)
        return
      }
      window.history.pushState(null, '', paths[route])
      go(route)
    }
    const onPop = () => go(currentRoute())
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPop)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPop)
    }
  }, [go])

  return (
    <>
      {initial === 'home' && (
        <div className={`loader ${ready ? 'is-done' : ''}`} aria-hidden={ready}>
          <p className="loader-name">David Mulei Kyalo</p>
          <span className="loader-bar" />
        </div>
      )}
      <SiteNav links={paths} current={active.route} />
      <div className="views" ref={stageRef}>
        {views.map(({ id, route }) => {
          const Page = pages[route]
          return (
            <div className="view" key={id} tabIndex={-1}>
              <Page ready={ready} />
            </div>
          )
        })}
      </div>
    </>
  )
}
