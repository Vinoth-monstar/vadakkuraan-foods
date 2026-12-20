import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MoveHorizontal,
  Pause,
  Play,
  Wheat,
} from 'lucide-react'
import { featured } from '@/lib/catalogue'
import { ingredientMix, shapeAt } from '@/lib/ingredient-mix'
import type { Motion } from '@/lib/harvest-scene'

const titles = [
  ['Poongar', 'Rice Noodles'],
  ['Kambu', 'Semiya'],
  ['Thuyamalli', 'Murungai Pasta'],
]
const dialAngle = (position: number) => (position - 1) * 102
const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))
const duration = 8200

// Keep a lightweight first paint, also used on devices without WebGL2.
const fallbackSeeds = Array.from({ length: 44 }, (_, i) => {
  const a = i * 2.39996,
    radius = 0.72 + 0.3 * Math.cos(i * 43.8)
  return {
    // Keep inline styles identical across the preview server and browser math engines.
    left: (50 + Math.cos(a) * radius * 47).toFixed(3) + '%',
    top: (48 + Math.sin(a) * radius * 39).toFixed(3) + '%',
    '--angle': ((i * 121) % 360) + 'deg',
    '--length': (1.2 + Math.sin(i * 4.1) * 0.53).toFixed(3) + 'em',
    animationDelay: -i * 730 + 'ms',
    animationDuration: 4000 + (i % 5) * 650 + 'ms',
  } as CSSProperties
})

function Dial() {
  return (
    <svg viewBox="0 0 500 500" aria-hidden="true" className="harvest-dial">
      <path
        d="M 78 422 A 243 243 0 1 1 422 422"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".52"
        strokeWidth="1"
      />
      {Array.from({ length: 91 }, (_, i) => (
        <line
          key={i}
          transform={'rotate(' + (i * 3 - 135) + ' 250 250)'}
          x1={250}
          x2={250}
          y1={i % 5 === 0 ? 3 : 7}
          y2={i % 5 === 0 ? 15 : 11}
          stroke="currentColor"
          strokeOpacity={i % 5 === 0 ? 0.88 : 0.5}
          strokeWidth={i % 5 === 0 ? 1.35 : 1}
        />
      ))}
      <g className="harvest-hand">
        <circle cx="250" cy="7" r="11" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="250" cy="7" r="6.3" fill="currentColor" />
      </g>
    </svg>
  )
}

type FeaturedPacksProps = {
  landing: boolean
  browseAll: () => void
  filmOpen: boolean
  watchFilm: () => void
}

export function FeaturedPacks({ landing, browseAll, filmOpen, watchFilm }: FeaturedPacksProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [inView, setInView] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [focused, setFocused] = useState(false)
  const [ready, setReady] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const origin = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const flight = useRef<HTMLDivElement>(null)
  const action = useRef<{ x: number; y: number; rotary: boolean; position: number } | null>(null)
  const controls = useRef<Motion>({
    index: 0,
    direction: 1,
    drag: 0,
    x: 0,
    y: 0,
    paused: false,
    still: false,
    landing: 0,
  })
  const render = useRef<() => void>(() => {})
  const item = featured[index]
  const [reading, setReading] = useState(false)
  const suspended = paused || filmOpen
  const canAdvance = !suspended && !reduced && inView && !focused && !dragging && !reading

  function select(next: number) {
    const id = (next + featured.length) % featured.length
    if (id === controls.current.index) return
    controls.current.direction = next > controls.current.index ? 1 : -1
    controls.current.index = id
    setIndex(id)
    render.current()
  }

  useEffect(() => {
    const el = stage.current!
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const preference = () => {
      controls.current.still = media.matches
      setReduced(media.matches)
      render.current()
    }
    preference()
    media.addEventListener('change', preference)
    const visibility = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio > 0.74), {
      threshold: [0, 0.74, 1],
    })
    visibility.observe(el)
    const background = () =>
      setInView(!document.hidden && el.getBoundingClientRect().top >= -el.clientHeight * 0.24)
    document.addEventListener('visibilitychange', background)
    return () => {
      visibility.disconnect()
      media.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', background)
    }
  }, [])

  useEffect(() => {
    controls.current.paused = suspended
    render.current()
  }, [suspended])

  useEffect(() => {
    if (!canAdvance) return
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector('dialog[open]')) select(index + 1)
    }, duration)
    return () => clearInterval(timer)
  }, [canAdvance, index])

  useEffect(() => {
    const el = canvas.current!
    const source = origin.current!
    const images = [...source.querySelectorAll('img')]
    let cancelled = false
    let instance: ReturnType<typeof import('@/lib/harvest-scene').createHarvestScene> | undefined
    async function start() {
      if (!window.WebGL2RenderingContext) return
      const gl = el.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
      if (!gl) return
      const [{ createHarvestScene }] = await Promise.all([
        import('@/lib/harvest-scene'),
        Promise.all(images.map((img) => img.decode())),
      ])
      if (cancelled) return
      instance = createHarvestScene(el, images, source, controls.current, gl)
      render.current = instance.schedule
      setReady(true)
    }
    function lost(e: Event) {
      e.preventDefault()
      setReady(false)
      instance?.dispose()
      instance = undefined
    }
    const restore = () => {
      start().catch(() => setReady(false))
    }
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', restore)
    start().catch(() => {
      if (!cancelled) setReady(false)
    })
    return () => {
      cancelled = true
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', restore)
      instance?.dispose()
      render.current = () => {}
    }
  }, [])

  // As the hero exits the viewport, its pouch settles into the matching product card.
  useEffect(() => {
    const source = origin.current
    const flyer = flight.current
    const destination = document.getElementById('pack-' + item.id)
    const catalogue = document.getElementById('products')
    if (!source || !flyer || !destination || !catalogue || reduced || !landing) return
    const desktop = window.matchMedia('(min-width: 901px)')
    let frame = 0
    const clear = () => {
      controls.current.landing = 0
      flyer.removeAttribute('style')
      flyer.classList.remove('in-flight')
      destination.style.removeProperty('opacity')
      render.current()
    }
    const draw = () => {
      frame = 0
      const start = source.getBoundingClientRect()
      const end = destination.getBoundingClientRect()
      // On tall screens, the first row becomes visible well before the catalogue reaches the top.
      const rowEntry = end.top + scrollY - window.innerHeight
      const finish = Math.min(
        catalogue.getBoundingClientRect().top + scrollY - 100,
        Math.max(480, rowEntry / 0.7),
      )
      const progress = clamp((scrollY - 85) / Math.max(1, finish - 85))
      if (!desktop.matches || progress === 0 || progress === 1) {
        if (controls.current.landing) clear()
        return
      }
      const t = progress * progress * (3 - 2 * progress)
      const x = (end.left + end.width / 2 - start.left - start.width / 2) * t
      const y = (end.top + end.height / 2 - start.top - start.height / 2) * t
      const scale = 1 + (end.height / start.height - 1) * t - 0.31 * Math.sin(t * Math.PI)
      controls.current.landing = progress
      flyer.classList.add('in-flight')
      flyer.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
      flyer.style.opacity = ready ? String(clamp(progress / 0.16)) : '1'
      destination.style.opacity = '0'
      render.current()
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      clear()
    }
  }, [item.id, landing, reduced, ready])

  function move(e: PointerEvent<HTMLDivElement>) {
    const el = stage.current!
    const rect = el.getBoundingClientRect()
    const m = controls.current
    m.x = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
    m.y = clamp(1 - ((e.clientY - rect.top) / rect.height) * 2, -1, 1)
    const input = action.current
    if (input) {
      if (input.rotary) {
        const bounds = ring.current!.getBoundingClientRect()
        const angle = Math.atan2(
          e.clientX - bounds.left - bounds.width / 2,
          bounds.top + bounds.height / 2 - e.clientY,
        )
        input.position = clamp(1 + (angle * 180) / Math.PI / 102, 0, 2)
        // A little hysteresis keeps the chosen variety stable near a dial notch.
        if (Math.abs(input.position - m.index) > 0.56) select(Math.round(input.position))
        m.drag = clamp((m.index - input.position) * 0.85, -1, 1)
      } else {
        m.drag = clamp((e.clientX - input.x) / Math.min(rect.width * 0.4, 320), -1, 1)
        input.position = index - m.drag
      }
      el.style.setProperty('--scrub', dialAngle(input.position) + 'deg')
    }
    el.style.setProperty('--lean', m.x * 12 + m.drag * 37 + 'deg')
    el.style.setProperty('--push', m.drag * 20 + '%')
    render.current()
  }

  function release() {
    action.current = null
    controls.current.x = controls.current.y = controls.current.drag = 0
    for (const name of ['--scrub', '--lean', '--push']) stage.current?.style.removeProperty(name)
    setDragging(false)
    render.current()
  }

  return (
    <section
      className="harvest"
      data-tone={item.info.tone}
      data-ready={ready}
      data-paused={suspended || reduced}
      aria-label="Featured products"
      aria-roledescription="carousel"
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) setFocused(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          select(index + (e.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div aria-hidden="true" className="harvest-colours">
        {featured.map((p, i) => (
          <div key={p.id} data-tone={p.info.tone} style={{ opacity: i === index ? 1 : 0 }} />
        ))}
      </div>
      <div className="harvest-inner">
        <div
          className="harvest-scene"
          data-dragging={dragging}
          ref={stage}
          style={{ '--marker': dialAngle(index) + 'deg' } as CSSProperties}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            const b = ring.current!.getBoundingClientRect()
            const radius = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2)
            const rotary = Math.abs(radius - b.width * 0.487) < 24 && e.clientY < b.top + b.height * 0.84
            action.current = { x: e.clientX, y: e.clientY, rotary, position: index }
            e.currentTarget.setPointerCapture(e.pointerId)
            setDragging(true)
            move(e)
          }}
          onPointerMove={move}
          onPointerLeave={() => {
            if (!action.current) release()
          }}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onPointerUp={(e) => {
            const a = action.current
            if (a) {
              move(e)
              if (a.rotary) select(Math.round(a.position))
              else if (Math.abs(e.clientX - a.x) > 36) select(index + (e.clientX < a.x ? 1 : -1))
            }
            release()
          }}
        >
          <div className="harvest-type" key={item.category} aria-hidden="true">
            <svg viewBox="0 0 1200 245" preserveAspectRatio="none">
              <text x="600" y="209" textAnchor="middle" textLength="1170" lengthAdjust="spacingAndGlyphs">
                {item.category.toUpperCase()}
              </text>
            </svg>
          </div>
          <div ref={ring} className="harvest-ring">
            <Dial />
          </div>
          <div className="harvest-shadow" aria-hidden="true" />
          <div className="harvest-fallback" aria-hidden="true" key={item.id}>
            {fallbackSeeds.map((style, i) => (
              <i key={i} style={style} data-shape={shapeAt(index, i)} />
            ))}
          </div>
          <canvas ref={canvas} className="harvest-canvas" aria-hidden="true" />
          <div className="harvest-origin" ref={origin}>
            <div ref={flight} className="harvest-flight">
              {featured.map((p, i) => (
                <img
                  key={p.id}
                  crossOrigin="anonymous"
                  src={p.image}
                  alt={p.name + ' pouch'}
                  aria-hidden={i !== index}
                  draggable={false}
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  className={i === index ? 'active' : ''}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="harvest-top page-width">
          <span>
            <Wheat size={17} />
            <span>
              Thanjavur<span className="harvest-state">, Tamil Nadu</span>
            </span>
          </span>
          <div className="harvest-actions">
            <button className="watch-film" onClick={watchFilm} aria-haspopup="dialog">
              <span>
                <Play size={11} fill="currentColor" />
              </span>
              Watch our film <small>· 10s</small>
            </button>
            {!reduced && (
              <button
                className="harvest-pause"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Play animation' : 'Pause animation'}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
                <span>{paused ? 'Play' : 'Pause'}</span>
              </button>
            )}
          </div>
        </div>
        <div
          className="harvest-content page-width"
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setReading(true)
          }}
          onPointerLeave={() => setReading(false)}
        >
          <div className="harvest-copy" aria-live={canAdvance ? 'off' : 'polite'} aria-atomic="true">
            <div key={item.id} className="harvest-reveal">
              <div className="harvest-meta">
                0{index + 1} / 03 <span /> {ingredientMix[index].name}
              </div>
              <h1>
                {titles[index][0]} <em>{titles[index][1]}</em>
              </h1>
              <p lang="ta">{item.tamil}</p>
            </div>
            <Link className="button-dark" to="/products/$slug" params={{ slug: item.slug }}>
              View product <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="harvest-note">
            <div key={index} className="harvest-reveal">
              <div className="harvest-meta">Serving idea</div>
              <p>{item.serving}</p>
            </div>
            <a className="text-link" href="#products" onClick={browseAll}>
              Browse all products <ArrowDown size={17} />
            </a>
          </div>
        </div>
        <div className="harvest-switch">
          <span className="harvest-hint">
            <MoveHorizontal size={17} /> Drag to explore
          </span>
          <div
            className="harvest-options"
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setReading(true)
            }}
            onPointerLeave={() => setReading(false)}
          >
            <button aria-label="Previous product" className="harvest-arrow" onClick={() => select(index - 1)}>
              <ArrowLeft size={19} />
            </button>
            {featured.map((p, i) => (
              <button
                aria-label={p.name}
                title={p.name}
                key={p.id}
                aria-pressed={i === index}
                className="harvest-swatch"
                data-tone={p.info.tone}
                onClick={() => select(i)}
              >
                <img src={p.small} alt="" />
              </button>
            ))}
            <button aria-label="Next product" className="harvest-arrow" onClick={() => select(index + 1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
