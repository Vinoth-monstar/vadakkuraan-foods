import { useEffect, useRef, useState } from 'react'
import { useFilters } from './catalogue-state'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Plus, Search, ChevronDown, X } from 'lucide-react'
import { categories, grainNames, products } from '@/lib/catalogue'
import type { Product, Grain } from '@/lib/catalogue'
import { useOrders } from './ordering-guide'
import { FeaturedPacks } from './featured-packs'
import { GrainStory } from './grain-story'
import { PromoFilm } from './promo-film'

const groups = (['All', ...categories] as const).map((name) => ({
  name,
  count: products.filter((p) => name === 'All' || p.category === name).length,
}))

export function ProductCard({ item }: { item: Product }) {
  const { add } = useOrders()
  const plant = item.grain === 'Thuyamalli Murungai' ? 'moringa' : item.info.family.toLowerCase()
  return (
    <article className="product-card" data-tone={item.info.tone} data-plant={plant}>
      <Link to="/products/$slug" params={{ slug: item.slug }}>
        <div className="product-art">
          <div className="pack-garden" aria-hidden="true" />
          <div className="pack-shadow" aria-hidden="true" />
          <div className="pack-position" id={'pack-' + item.id}>
            <div className="pack-reveal">
              <img
                alt=""
                width={330}
                height={440}
                src={item.small}
                srcSet={item.small + ' 1x, ' + item.image + ' 2x'}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <span className="pack-link" aria-hidden="true">
            View product <ArrowUpRight size={16} />
          </span>
        </div>
        <div className="pack-caption">
          <h3>{item.name}</h3>
          <p lang="ta">{item.tamil}</p>
        </div>
      </Link>
      <button
        className="circle quick-add"
        onClick={() => add(item.id)}
        aria-label={'Add ' + item.name + ' to enquiry'}
        title="Add to enquiry"
      >
        <Plus />
      </button>
    </article>
  )
}

export function FoodExplorer() {
  const [filmOpen, setFilmOpen] = useState(false)
  const { category, setCategory, grain, setGrain, search, setSearch } = useFilters()
  const grid = useRef<HTMLDivElement>(null)
  const tools = useRef<HTMLDivElement>(null)
  const words = search.trim().toLowerCase().normalize().split(/\s+/)
  const matches = products.filter(
    (item) =>
      (!grain || item.grain === grain) &&
      (category === 'All' || item.category === category) &&
      words.every((w) => item.keywords.includes(w)),
  )
  const filtered = Boolean(grain || category !== 'All' || search.trim())

  // Reveal each pack once as its row arrives. Offscreen cards never block browsing or keyboard focus.
  useEffect(() => {
    if (
      !grid.current ||
      !window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-arrived', '')
        observer.unobserve(entry.target)
      }
    })
    grid.current
      .querySelectorAll('.product-card:not([data-arrived])')
      .forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [category, grain, search])

  // Changing a sticky filter from deep in the range should show the first matching row.
  function startOfResults() {
    const bar = tools.current
    if (bar && grid.current && grid.current.getBoundingClientRect().top < bar.offsetHeight) {
      bar.parentElement?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  function reset(selected: Grain | '' = '') {
    setCategory('All')
    setSearch('')
    setGrain(selected)
  }

  return (
    <>
      <FeaturedPacks
        filmOpen={filmOpen}
        watchFilm={() => setFilmOpen(true)}
        landing={!filtered}
        browseAll={() => reset()}
      />
      <PromoFilm open={filmOpen} onOpenChange={setFilmOpen} />
      <section className="catalogue page-width" id="products" aria-labelledby="catalogue-title">
        <div className="catalogue-intro">
          <h2 id="catalogue-title" className="display">
            <span>
              Explore the <em>range</em>
            </span>
          </h2>
        </div>
        <div className="catalogue-tools" ref={tools}>
          <div className="filter-bar">
            <div className="category-options" role="group" aria-label="Product categories">
              {groups.map(({ name, count }) => (
                <button
                  key={name}
                  onClick={() => {
                    startOfResults()
                    setCategory(name)
                  }}
                  aria-pressed={category === name}
                  aria-label={name}
                >
                  {name}
                  <sup aria-hidden="true">{count}</sup>
                </button>
              ))}
            </div>
            <div className="search-tools">
              <label className="search-field">
                <Search size={18} aria-hidden="true" />
                <input
                  aria-label="Search products"
                  type="search"
                  placeholder="Search products"
                  value={search}
                  onChange={(e) => {
                    startOfResults()
                    setSearch(e.target.value)
                  }}
                />
              </label>
              <label className="grain-select">
                <select
                  aria-label="Filter by grain"
                  value={grain}
                  onChange={(e) => {
                    startOfResults()
                    setGrain(e.target.value as Grain | '')
                  }}
                >
                  <option value="">All grains</option>
                  {grainNames.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
            </div>
          </div>
          <div className="range-results" data-filtered={filtered}>
            <span aria-live="polite">
              {matches.length} {matches.length === 1 ? 'product' : 'products'}
            </span>
            {filtered && (
              <button
                onClick={() => {
                  startOfResults()
                  reset()
                }}
              >
                Clear filters <X size={15} />
              </button>
            )}
          </div>
        </div>
        <div className="product-grid" ref={grid}>
          {matches.map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </div>
        {!matches.length && (
          <div className="no-match">
            <p>No packs match this combination.</p>
            <button className="button-outline" onClick={() => reset()}>
              Reset filters
            </button>
          </div>
        )}
      </section>
      <GrainStory onBrowse={reset} />
    </>
  )
}
