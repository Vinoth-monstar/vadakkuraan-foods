import { mediaUrl } from '@/lib/storefront-assets'
import { useEffect, useRef } from 'react'
import { Sprout, Sunrise } from 'lucide-react'
import land from '@/lib/land-dots.json'

const rad = Math.PI / 180
const tau = 2 * Math.PI
const cx = 300,
  cy = 265,
  radius = 222
const clamp = (n: number) => Math.max(0, Math.min(1, n))
type Point = [number, number, number]

function sphere(longitude: number, latitude: number): Point {
  const ring = Math.cos(latitude * rad)
  return [ring * Math.sin(longitude * rad), Math.sin(latitude * rad), ring * Math.cos(longitude * rad)]
}

// Land polygons sampled from Natural Earth, 1:110m land (public domain).
// Each row stores latitude, dots per parallel and inclusive runs of land.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
const dots: Point[] = []
for (const [latitude, count, ...runs] of land) {
  for (let i = 0; i < runs.length; i += 2) {
    for (let n = runs[i]; n <= runs[i + 1]; n++) dots.push(sphere(((n + 0.5) * 360) / count - 180, latitude))
  }
}

const thanjavur = sphere(79.14, 10.79)
const arcs = [
  { end: sphere(0.1, 51.5), lift: 145 },
  { end: sphere(55.3, 25.2), lift: 54 },
  { end: sphere(139.7, 35.7), lift: 128 },
  { end: sphere(103.8, 1.3), lift: 69 },
]

function drawGlobe(ctx: CanvasRenderingContext2D, progress: number) {
  const rotation = (112 - progress * 78) * rad
  const sin = Math.sin(rotation),
    cos = Math.cos(rotation)
  const tilt = 12 * rad,
    up = Math.sin(tilt),
    front = Math.cos(tilt)
  function project([x, y, z]: Point): Point {
    const depth = z * cos + x * sin
    return [cx + radius * (x * cos - z * sin), cy + radius * (depth * up - y * front), depth * front + y * up]
  }
  ctx.clearRect(0, 0, 600, 600)
  const circle = (x: number, y: number, r: number) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
  }
  // Soft edge, longitude lines and a fine engraved border.
  circle(cx, cy, radius)
  const shade = ctx.createRadialGradient(cx - 64, cy - 75, 15, cx, cy, radius)
  shade.addColorStop(0, '#f5a85315')
  shade.addColorStop(0.85, '#560f1810')
  shade.addColorStop(1, '#ffce741e')
  ctx.fillStyle = shade
  ctx.fill()
  ctx.strokeStyle = '#ffda927d'
  ctx.lineWidth = 1
  ctx.stroke()
  circle(cx, cy, radius + 10)
  ctx.strokeStyle = '#f7cf844f'
  ctx.stroke()
  ctx.strokeStyle = '#ffdc9733'
  ctx.lineWidth = 0.85
  ctx.beginPath()
  for (let meridian = 0; meridian < 360; meridian += 20) {
    for (let lat = -90; lat <= 90; lat += 3) {
      const [x, y, z] = project(sphere(meridian, lat))
      if (z >= 0) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    let first = true
    for (let lon = -180; lon <= 180; lon += 3) {
      const [x, y, z] = project(sphere(lon, lat))
      if (z > 0 && !first) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
      first = z <= 0
    }
  }
  ctx.stroke()
  ctx.beginPath()
  for (const dot of dots) {
    const [x, y, z] = project(dot)
    if (z <= 0) continue
    const size = 0.55 + 1.17 * z
    ctx.moveTo(x + size, y)
    ctx.arc(x, y, size, 0, tau)
  }
  ctx.fillStyle = '#ffda91c7'
  ctx.fill()

  const [ox, oy] = project(thanjavur)
  // Traces radiate from home. Their endpoints are illustrative, not shipping locations.
  arcs.forEach(({ end, lift }, i) => {
    const [x, y, depth] = project(end)
    if (depth <= 0) return
    const portion = clamp((progress - 0.06 - i * 0.033) * 3.4)
    const mx = (ox + x) * 0.5,
      my = Math.min(oy, y) - lift
    const point = (t: number) =>
      [
        (1 - t) ** 2 * ox + 2 * (1 - t) * t * mx + t * t * x,
        (1 - t) ** 2 * oy + 2 * (1 - t) * t * my + t * t * y,
      ] as const
    ctx.globalAlpha = clamp(depth * 6) * portion
    ctx.strokeStyle = '#722619b5'
    ctx.lineWidth = 5.5
    ctx.beginPath()
    ctx.moveTo(ox, oy)
    ctx.quadraticCurveTo(ox + (mx - ox) * portion, oy + (my - oy) * portion, ...point(portion))
    ctx.stroke()
    ctx.strokeStyle = '#ffdd98'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#fff3bd'
    circle(...point(portion), 5)
    ctx.strokeStyle = '#802c21'
    ctx.stroke()
    ctx.fill()
    if (portion === 1) {
      const t = (progress * 2.1 + 0.24 * i) % 1
      const [px, py] = point(t)
      ctx.shadowColor = '#ffbd60'
      ctx.shadowBlur = 10
      circle(px, py, 4)
      ctx.fill()
      ctx.shadowBlur = 0
    }
    ctx.globalAlpha = 1
  })
  circle(ox, oy, 15)
  ctx.fillStyle = '#651611e0'
  ctx.fill()
  ctx.strokeStyle = '#ffdb8e'
  ctx.lineWidth = 1.4
  ctx.stroke()
  circle(ox, oy, 7)
  ctx.fillStyle = '#fff6cf'
  ctx.fill()
}

function WorldBowl() {
  const art = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const figure = art.current!
    const globe = canvas.current!
    const ctx = globe.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let inView = false
    let previous = -1
    const render = () => {
      frame = 0
      const rect = figure.getBoundingClientRect()
      const progress = reduced.matches
        ? 0.52
        : clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height))
      const pixels = Math.round(rect.width * Math.min(devicePixelRatio, 2))
      if (previous === progress && pixels === globe.width) return
      previous = progress
      if (pixels !== globe.width) {
        globe.width = globe.height = pixels
      }
      figure.style.setProperty('--world', String(progress))
      ctx.setTransform(pixels / 600, 0, 0, pixels / 600, 0, 0)
      drawGlobe(ctx, progress)
    }
    const schedule = () => {
      if (!frame && inView) frame = requestAnimationFrame(render)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting
        if (inView) schedule()
      },
      { rootMargin: '150px' },
    )
    observer.observe(figure)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div className="world-bowl" ref={art} aria-hidden="true">
      <canvas ref={canvas} width={600} height={600} />
      <svg className="world-stars" viewBox="0 0 600 600" fill="currentColor">
        <defs>
          <path id="world-star" d="M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14" />
        </defs>
        <use href="#world-star" x={74} y={103} />
        <use href="#world-star" x={537} y={340} />
        <use href="#world-star" x={485} y={69} />
        <use href="#world-star" x={42} y={312} />
        <circle cx={91} cy={86} r={2.2} />
        <circle cx={550} cy={324} r={2.5} />
        <circle cx={545} cy={153} r={2.1} />
        <circle cx={311} cy={12} r={2.6} />
        <circle cx={167} cy={37} r={3} />
        <circle cx={42} cy={239} r={1.8} />
      </svg>
      <img
        alt=""
        src={mediaUrl('/story/semiya.webp')}
        width={1050}
        height={700}
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}

export function FounderStory() {
  return (
    <section id="founder" className="founder-story" aria-labelledby="founder-title">
      <div className="founder-layout page-width">
        <figure className="founder-portrait">
          <img
            src={mediaUrl('/story/founder.jpeg')}
            width={604}
            height={810}
            loading="lazy"
            decoding="async"
            alt="Black-and-white portrait of the founder"
          />
          <figcaption>Founder, Vadakkuraan Foods</figcaption>
        </figure>
        <div className="founder-copy">
          <p className="eyebrow">Vadakkur, Tamil Nadu</p>
          <h2 id="founder-title" className="display">
            The story behind <em>Vadakkuraan.</em>
          </h2>
          <p>
            We named Vadakkuraan after Vadakkur, our home village in Tamil Nadu. In its kitchens,
            our elders passed down recipes along with the knowledge of how to choose grains,
            prepare them and preserve food. Our name honours the people who taught us.
          </p>
          <p>
            We carry that knowledge into our kitchen today. We make semiya with kambu and noodles
            with Poongar rice, so the grains our elders cooked with still have a place at the table
            on a busy evening.
          </p>
          <details className="story-translation" lang="ta">
            <summary>எங்கள் கதையைத் தமிழில் படிக்க</summary>
            <p>
              எங்கள் சொந்த ஊரான வடக்கூரின் பெயரையே எங்கள் நிறுவனத்திற்குச் சூட்டினோம்.
              எங்கள் ஊரில் எந்தத் தானியத்தை எப்படித் தேர்ந்தெடுப்பது, எப்படிச் சமைப்பது,
              உணவை எப்படிப் பாதுகாப்பது என்பதையெல்லாம் எங்கள் முன்னோர்கள் தலைமுறை
              தலைமுறையாகக் கற்றுத் தந்தார்கள். அவர்களுக்கு நாங்கள் செலுத்தும் நன்றியின்
              அடையாளமே வடக்கூரான் என்ற பெயர்.
            </p>
            <p>
              இன்று அந்த அறிவோடு கம்பில் சேமியாவும் பூங்கார் அரிசியில் நூடுல்ஸும் செய்கிறோம்.
              வேலைகள் நிறைந்த நாளிலும் நம் முன்னோர்கள் சமைத்த தானியங்களுக்கு நம் உணவில்
              இடம் இருக்க வேண்டும் என்பதே எங்கள் விருப்பம்.
            </p>
          </details>
        </div>
      </div>
    </section>
  )
}

export function MissionStory() {
  return (
    <section className="mission" id="mission" aria-labelledby="mission-title">
      <div className="mission-layout page-width">
        <WorldBowl />
        <div className="mission-copy">
          <h2 className="display" id="mission-title">
            From Vadakkur
            <br />
            <em>to the world.</em>
          </h2>
          <div className="mission-message">
            <h3 className="eyebrow">
              <Sprout size={21} /> Our mission
            </h3>
            <p>
              We make Tamil Nadu’s traditional rice and millets easy to cook with today. We want to
              keep village recipes and ways of preparing food in use, and to support the farmers
              and rural communities who grow these grains.
            </p>
          </div>
          <div className="mission-message">
            <h3 className="eyebrow">
              <Sunrise size={21} /> Our vision
            </h3>
            <p>
              We want the next generation, in Tamil Nadu and in Indian communities around the world,
              to grow up knowing the taste of our native grains and spices, and to pass the recipes
              they love on to their own children.
            </p>
          </div>
          <details className="story-translation" lang="ta">
            <summary>எங்கள் நோக்கங்களைத் தமிழில் படிக்க</summary>
            <h3>எங்கள் பணி</h3>
            <p>
              தமிழகத்தின் பாரம்பரிய அரிசி வகைகளையும் சிறுதானியங்களையும் இன்றைய
              சமையலில் எளிதாகப் பயன்படுத்த வழி செய்கிறோம். எங்கள் ஊரின் சமையல்
              குறிப்புகளையும் உணவு தயாரிக்கும் முறைகளையும் தொடர்ந்து பயன்படுத்துவதும்,
              இந்தத் தானியங்களை விளைவிக்கும் விவசாயிகளுக்கும் கிராம மக்களுக்கும்
              துணை நிற்பதும் எங்கள் நோக்கம்.
            </p>
            <h3>எங்கள் தொலைநோக்கு</h3>
            <p>
              தமிழகத்திலும் உலகெங்கும் வாழும் இந்தியக் குடும்பங்களிலும் வளரும் குழந்தைகள்
              நம் நாட்டுத் தானியங்கள் மற்றும் நறுமணப் பொருட்களின் சுவையை அறிந்து வளர
              வேண்டும். தங்களுக்குப் பிடித்த உணவுகளைச் சமைக்கத் தங்கள் குழந்தைகளுக்கும்
              அவர்கள் கற்றுத் தர வேண்டும் என்பதே எங்கள் கனவு.
            </p>
          </details>
        </div>
      </div>
    </section>
  )
}
