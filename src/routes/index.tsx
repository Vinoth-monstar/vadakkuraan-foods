import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUpRight, Heart, Leaf, Wheat } from 'lucide-react'
import { business, dateLabel, sourceUrl } from '@/lib/business'
import { OrderSection } from '@/components/site-shell'
import { FoodExplorer } from '@/components/food-explorer'
import { KitchenPreview } from '@/components/kitchen-films'
import { OrderingGuide } from '@/components/ordering-guide'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const hero = business.hero
  const heroPost = business.content.find((entry) => entry.sourceId === hero?.sourceId)
  return <main id="main">
    <section className="hero-section bg-paper">
      <div className="page-width grid gap-10 pt-12 pb-12 lg:grid-cols-[1.08fr_1fr] lg:items-center lg:gap-14 lg:pt-16 lg:pb-16">
        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-2.5"><span className="h-px w-7 bg-forest" /> Small grains. Big love.</p>
          <h1 className="display mt-6 text-[clamp(64px,7.7vw,112px)]">Old grains.<br /><span className="text-leaf">New<br className="hidden lg:block" /> favourites.</span></h1>
          <p className="mt-6 max-w-[375px] text-[15px] leading-7 text-forest/75 sm:text-base">Homemade noodles and semiya that bring traditional grains to your everyday table. Familiar comfort, with a little more goodness.</p>
          <div className="mt-8 flex flex-wrap items-center gap-5"><Link to="/" hash="our-food" className="button-dark">Find your favourite <ArrowDown size={16} /></Link><a href={business.action} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[13px] font-bold underline decoration-forest/25 underline-offset-5">Order with us <ArrowUpRight size={15} /></a></div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-forest/15 pt-5 text-[11px] font-semibold"><span className="flex items-center gap-2"><Leaf size={15} /> No maida</span><span className="flex items-center gap-2"><Heart size={15} /> Homemade</span><span className="flex items-center gap-2"><Wheat size={15} /> Traditional grains</span></div>
        </div>
        {hero && <figure className="min-w-0 lg:pl-3"><div className="hero-image-frame relative rounded-[24px] bg-forest p-2.5 sm:rounded-[32px] sm:p-3"><img src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} fetchPriority="high" className="aspect-square w-full rounded-[17px] object-contain sm:rounded-[23px]" /><span className="absolute -top-5 right-5 grid size-[68px] rotate-12 place-items-center rounded-full border-[5px] border-paper bg-lime text-forest sm:size-[82px]" aria-hidden="true"><Wheat className="size-8 sm:size-10" strokeWidth={1.3} /></span></div><figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-forest/65"><span>A moment from Vadakkuraan Foods.</span><a href={sourceUrl(hero.sourceId)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3">Instagram · {dateLabel(heroPost?.publishedAt || '')} ↗</a></figcaption></figure>}
      </div>
    </section>
    <div className="border-y border-forest bg-lime py-5"><div className="page-width flex flex-wrap items-center justify-between gap-x-5 gap-y-3 text-[12px] font-bold tracking-[2px] uppercase sm:text-sm"><span>Noodles with a difference</span><span aria-hidden="true" className="text-leaf">✳</span><span>Semiya with a story</span><span aria-hidden="true" className="hidden sm:block text-leaf">✳</span><span>A taste of tradition</span></div></div>
    <FoodExplorer />
    <section id="our-story" className="bg-forest py-18 text-white sm:py-24"><div className="page-width grid gap-10 md:grid-cols-[0.65fr_1.35fr]"><div><p className="eyebrow text-lime">The Vadakkuraan way</p><Wheat size={95} strokeWidth={0.8} className="mt-8 text-lime" aria-hidden="true" /></div><div><h2 className="display text-[clamp(38px,5vw,66px)]">Rooted in tradition.<br /><span className="text-lime">Made for your everyday.</span></h2><p className="mt-7 max-w-xl text-[15px] leading-8 text-white/75">Good food is part of caring for a family. At Vadakkuraan Foods, our homemade noodles and semiya bring millets and traditional rice into familiar favourites. No maida. Just a different way to fill your bowl.</p><p className="mt-6 text-base text-lime" lang="ta">சுவையும் பாரம்பரியமும், உங்கள் குடும்பத்திற்காக.</p></div></div></section>
    <KitchenPreview />
    <OrderingGuide />
    <OrderSection />
  </main>
}

