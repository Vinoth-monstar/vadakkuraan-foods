import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Leaf, Menu, Phone, X } from 'lucide-react'
import { business } from '@/lib/business'

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return <Link to="/" aria-label={`${business.name} home`} className={`brand inline-flex items-center gap-2.5 ${inverse ? 'text-white' : 'text-forest'}`}>
    <span className={`grid size-10 shrink-0 place-items-center rounded-full border ${inverse ? 'border-white/35' : 'border-forest/30'}`}><Leaf size={23} strokeWidth={1.6} aria-hidden="true" /></span>
    <span className="flex flex-col"><span className="text-[21px] leading-none font-extrabold tracking-[-1px]">{business.brand}</span><span className="mt-1 text-[9px] font-bold tracking-[5px] uppercase">Foods</span></span>
  </Link>
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => { setReady(true) }, [])
  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <div className="bg-forest px-5 py-2.5 text-center text-[10px] font-semibold tracking-[1.7px] text-white uppercase sm:text-[11px]">Traditional grains. Everyday favourites. <span className="mx-2 text-lime">✳</span> Made with a little love.</div>
    <header className="relative z-30 border-b border-forest/10 bg-paper">
      <div className="page-width flex h-[88px] items-center justify-between gap-5">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-9 text-[13px] font-semibold lg:flex">
          <Link to="/" hash="our-food" className="nav-link">Our food</Link>
          <Link to="/" hash="our-story" className="nav-link">Our story</Link>
          <Link to="/kitchen" className="nav-link" activeProps={{ className: 'nav-link underline underline-offset-4' }}>Kitchen films</Link>
          <Link to="/" hash="order" className="nav-link">How to order</Link>
        </nav>
        <a className="button-dark hidden sm:inline-flex" href={business.action} target="_blank" rel="noopener noreferrer">Let’s talk food <ArrowUpRight size={16} aria-hidden="true" /></a>
        <button type="button" disabled={!ready} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} className="grid size-11 shrink-0 place-items-center rounded-full border border-forest/20 bg-transparent text-forest lg:hidden">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && <nav id="mobile-nav" aria-label="Mobile navigation" className="absolute inset-x-0 top-full grid gap-1 border-b border-forest/20 bg-paper p-5 shadow-lg lg:hidden">
        <Link to="/" hash="our-food" onClick={() => setOpen(false)} className="rounded-lg p-3 font-semibold">Our food</Link>
        <Link to="/" hash="our-story" onClick={() => setOpen(false)} className="rounded-lg p-3 font-semibold">Our story</Link>
        <Link to="/kitchen" onClick={() => setOpen(false)} className="rounded-lg p-3 font-semibold">Kitchen films</Link>
        <Link to="/" hash="order" onClick={() => setOpen(false)} className="rounded-lg p-3 font-semibold">How to order</Link>
        <a href={business.action} target="_blank" rel="noopener noreferrer" className="button-dark mt-2">Visit Instagram <ArrowUpRight size={16} /></a>
      </nav>}
    </header>
  </>
}

export function OrderSection() {
  return <section id="order" className="bg-lime py-16 sm:py-24">
    <div className="page-width grid items-end gap-10 md:grid-cols-[1.2fr_1fr] md:gap-20">
      <div><p className="eyebrow">A good meal starts with a hello</p><h2 className="display mt-5 text-[clamp(42px,5.3vw,74px)]">Something good<br />for your kitchen.</h2></div>
      <div className="max-w-md"><p className="text-base leading-7 text-forest/80">Tell us what you’d like to try. Get in touch for current varieties, prices and courier details. We’ll take it from there.</p><div className="mt-7 flex flex-wrap gap-3"><a href={business.action} target="_blank" rel="noopener noreferrer" className="button-dark">Message on Instagram <ArrowUpRight size={17} /></a>{business.phone && <a href={business.phoneHref} className="button-outline"><Phone size={16} /> Call to order</a>}</div>{business.phone && <p className="mt-5 text-sm">Prefer a conversation? <a className="font-bold underline decoration-forest/35 underline-offset-4" href={business.phoneHref}>{business.phoneLabel}</a></p>}</div>
    </div>
  </section>
}

export function SiteFooter() {
  return <footer className="bg-forest py-12 text-white">
    <div className="page-width">
      <div className="flex flex-wrap items-start justify-between gap-9"><div><Brand inverse /><p className="mt-5 text-sm text-white/65">Traditional goodness. A place at your table.</p></div><div className="flex flex-wrap gap-x-12 gap-y-6 text-sm"><div className="grid gap-3"><Link to="/" hash="our-food" className="text-white/85 hover:text-lime">Our food</Link><Link to="/" hash="our-story" className="text-white/85 hover:text-lime">Our story</Link><Link to="/kitchen" className="text-white/85 hover:text-lime">Kitchen films</Link></div><div className="grid gap-3"><a href={business.action} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white/85 hover:text-lime">Instagram <ArrowUpRight size={14} /></a>{business.phone && <a href={business.phoneHref} className="text-white/85 hover:text-lime">{business.phoneLabel}</a>}</div></div></div>
      <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-white/15 pt-6 text-[11px] text-white/55"><span>© {business.name}. Made for everyday goodness.</span><span>Photography & films: <a className="underline underline-offset-3 hover:text-white" href={business.action} target="_blank" rel="noopener noreferrer">@{business.name}</a></span></div>
    </div>
  </footer>
}
