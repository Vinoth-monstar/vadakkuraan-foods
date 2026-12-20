import { mediaUrl } from '@/lib/storefront-assets'
import { memo, useEffect, useRef, type CSSProperties } from 'react'
import { useScrollChapters } from './use-scroll-chapters'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Wheat } from 'lucide-react'
import { grainNames, grains, products, type Grain } from '@/lib/catalogue'

type Portrait = {
  cell: number
  variety: string
  note: string
  kernel: [number, number]
  colors: [string, string, string]
}

const portraits: Record<Grain, Portrait> = {
  Poongar: {
    cell: 0,
    variety: 'Red rice',
    note: 'Serve Poongar red rice semiya with coconut and cardamom for breakfast, or toss the noodles with crisp vegetables.',
    kernel: [27, 9],
    colors: ['#ffc584', '#c36433', '#70261b'],
  },
  Kambu: {
    cell: 1,
    variety: 'Pearl millet',
    note: 'For a bright start to the day, temper mustard seeds in hot oil and squeeze fresh lime over Kambu semiya.',
    kernel: [15, 14],
    colors: ['#fff0c7', '#b9ae88', '#765632'],
  },
  'Thuyamalli Murungai': {
    cell: 2,
    variety: 'Rice & moringa',
    note: 'We pair pale Thuyamalli rice with green moringa leaves. Try the pasta with tomato, garlic and fresh herbs.',
    kernel: [30, 9],
    colors: ['#fffef2', '#f1dfbf', '#b78e63'],
  },
  Rathasali: {
    cell: 3,
    variety: 'Red rice',
    note: 'These slender red grains go into our noodles and semiya. Stir roasted cashews and curry leaves into the semiya.',
    kernel: [28, 8],
    colors: ['#ffb68a', '#b6462e', '#61211c'],
  },
  Kuthiraivali: {
    cell: 4,
    variety: 'Barnyard millet',
    note: 'We use these tiny ivory grains in noodles and semiya. Serve the semiya with a spoonful of coconut chutney.',
    kernel: [11, 10],
    colors: ['#fffae9', '#f6d8a5', '#a77945'],
  },
  'Karuppu Kavuni': {
    cell: 5,
    variety: 'Black rice',
    note: 'Look closely for the deep purple in this black rice. Try the semiya with coconut milk and crushed cardamom.',
    kernel: [29, 10],
    colors: ['#c8a1a5', '#482937', '#130e19'],
  },
  Kullakar: {
    cell: 6,
    variety: 'Red rice',
    note: 'For a savoury bowl, toss Kullakar rice noodles with mushrooms, fresh ginger and a pinch of black pepper.',
    kernel: [22, 12],
    colors: ['#ffe0b2', '#da8961', '#8b4028'],
  },
  Varagu: {
    cell: 7,
    variety: 'Kodo millet',
    note: 'We turn these golden grains into noodles and semiya. Add mustard seeds, ginger and carrots for a quick upma.',
    kernel: [12, 11],
    colors: ['#fff2c2', '#e2ab53', '#84542a'],
  },
  Ragi: {
    cell: 8,
    variety: 'Finger millet',
    note: 'For a sweet breakfast, fold jaggery and freshly grated coconut into a warm bowl of Ragi semiya.',
    kernel: [9, 9],
    colors: ['#ffc293', '#9b4424', '#421c17'],
  },
}

function Bowl({ name, current }: { name: Grain; current?: boolean }) {
  const { cell } = portraits[name]
  return (
    <span
      className="grain-bowl"
      data-current={current}
      aria-hidden="true"
      style={{
        backgroundImage: 'url(' + mediaUrl('/grains/bowls.webp') + ')',
        backgroundPosition: (cell % 3) * 50 + '% ' + Math.floor(cell / 3) * 50 + '%',
      }}
    />
  )
}

// Reproducible positions keep the server-rendered scene and the hydrated scene aligned.
function scatter(name: Grain) {
  const {
    cell,
    kernel: [length, width],
  } = portraits[name]
  const millet = grains[name].family === 'Millet'
  let seed = 47 + cell
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: millet ? 100 : 54 }, (_, i) => {
    // Two loose trails of grain on opposite sides, with a few strays in between.
    const angle = (i % 2) * Math.PI + (random() + random() - 1) * 1.8 - 0.55 + cell * 0.22
    const radius = 295 + random() ** 2 * 157
    const scale = (0.46 + random() * 0.86) * (i % 3 === 0 ? 1.12 : 0.82)
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius * 0.95
    return {
      left: (50 + x / 5).toFixed(2) + '%',
      top: (50 + y / 5).toFixed(2) + '%',
      width: ((length * scale) / 5).toFixed(2) + '%',
      aspectRatio: length / width,
      rotate: Math.round(random() * 360) + 'deg',
      opacity: (0.52 + random() * 0.48).toFixed(2),
      animationDelay: Math.round(random() * 150) + 'ms',
    }
  })
}

const GrainArt = memo(function GrainArt({ name }: { name: Grain }) {
  const plant = name === 'Thuyamalli Murungai' ? 'moringa' : grains[name].family.toLowerCase()
  const {
    colors: [light, base, dark],
  } = portraits[name]
  return (
    <div
      className="grain-art"
      aria-hidden="true"
      data-plant={plant}
      style={{ '--highlight': light, '--bran': base, '--husk': dark } as CSSProperties}
    >
      <div className="grain-halo" />
      <div className="grain-dial">
        <span />
      </div>
      <div className="grain-plant" key={plant} />
      <div className="grain-orbit">
        <div className="grain-kernels" key={name}>
          {scatter(name).map((style, i) => (
            <i key={i} style={style} />
          ))}
          {plant === 'moringa' && (
            <>
              <b />
              <b />
            </>
          )}
        </div>
      </div>
      <div className="grain-dish">
        {grainNames.map((grain) => (
          <Bowl key={grain} name={grain} current={grain === name} />
        ))}
      </div>
    </div>
  )
})

const total = grainNames.length
const number = (n: number) => String(n).padStart(2, '0')

export function GrainStory({ onBrowse }: { onBrowse: (name: Grain) => void }) {
  const { active, choose, root, frame } = useScrollChapters(total)
  const rail = useRef<HTMLDivElement>(null)
  const name = grainNames[active]
  const { variety, note } = portraits[name]
  const count = products.filter((item) => item.grain === name).length

  useEffect(() => {
    const strip = rail.current!
    const button = strip.children[active] as HTMLButtonElement
    strip.scrollTo({ left: button.offsetLeft + (button.offsetWidth - strip.clientWidth) / 2 })
  }, [active])

  return (
    <section
      className="grain-tour"
      id="grains"
      ref={root}
      aria-labelledby="grain-title"
      style={{ '--count': total } as CSSProperties}
    >
      <div className="grain-window" ref={frame}>
        <div className="grain-stage page-width">
          <div className="grain-heading">
            <h2 className="eyebrow" id="grain-title">
              <Wheat size={19} /> Our grains
            </h2>
            <a href="#kitchen-story">
              Inside our kitchen <ArrowDown size={16} />
            </a>
          </div>
          <div className="grain-scene">
            <GrainArt name={name} />
            <div className="grain-caption">
              <div aria-live="polite" aria-atomic="true">
                <div className="grain-folio">
                  <span>{number(active + 1)}</span> / {number(total)} <i /> {variety}
                </div>
                <div key={name} className="grain-description">
                  <h3
                    className="display"
                    data-length={name.length > 15 ? 'long' : name.length > 10 ? 'medium' : 'short'}
                  >
                    {name}
                  </h3>
                  <p lang="ta">{grains[name].ta}</p>
                  <p className="grain-note">{note}</p>
                </div>
              </div>
              <div className="grain-actions">
                <a className="button-dark" href="#products" onClick={() => onBrowse(name)}>
                  <span>{'Explore ' + count + (count === 1 ? ' product' : ' products')}</span>{' '}
                  <ArrowUpRight size={19} />
                </a>
                <div className="grain-arrows">
                  <button className="circle" aria-label="Previous grain" onClick={() => choose(active - 1)}>
                    <ArrowLeft />
                  </button>
                  <button className="circle" aria-label="Next grain" onClick={() => choose(active + 1)}>
                    <ArrowRight />
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="grain-picker">
            <div className="grain-rule" aria-hidden="true">
              <span style={{ transform: 'scaleX(' + (active + 1) / total + ')' }} />
            </div>
            <div className="grain-rail" ref={rail} role="group" aria-label="Choose a grain">
              {grainNames.map((grain, i) => (
                <button key={grain} aria-pressed={i === active} onClick={() => choose(i)}>
                  <Bowl name={grain} />
                  <span>{grain}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
