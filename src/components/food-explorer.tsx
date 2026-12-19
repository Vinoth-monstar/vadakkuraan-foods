import { ArrowUpRight, Plus, Sprout } from 'lucide-react'
import { business, semiyaStory, semiyaVarieties, sourceUrl } from '@/lib/business'

export function FoodExplorer() {
  return <section id="our-food" className="page-width py-18 sm:py-24">
    <div className="grid gap-6 md:grid-cols-2 md:items-end">
      <div><p className="eyebrow">Good food, every day</p><h2 className="display mt-4 text-[clamp(40px,5vw,64px)]">Meet your new<br />pantry favourites.</h2></div>
      <p className="max-w-sm text-[15px] leading-7 text-forest/75 md:justify-self-end">Millets and traditional rice, made into the foods you love. From a savoury bowl to a sweet little bite.</p>
    </div>
    <div className="food-disclosures mt-10 border-t border-forest/25">
      <details open className="group border-b border-forest/25">
        <summary className="grid min-w-0 cursor-pointer grid-cols-[28px_minmax(0,1fr)_28px] items-center gap-3 py-7 sm:grid-cols-[40px_minmax(0,1fr)_minmax(0,1.2fr)_28px] sm:gap-5">
          <span className="text-xs text-forest/65">01</span><h3 className="display text-4xl sm:text-5xl">Noodles</h3><span className="hidden max-w-lg text-sm leading-7 text-forest/75 sm:block">Traditional grains. A familiar favourite.</span><Plus className="disclosure-plus transition-transform group-open:rotate-45" size={22} aria-hidden="true" />
        </summary>
        <div className="grid gap-6 pb-8 pl-10 sm:grid-cols-[1fr_1.2fr] sm:gap-12 sm:pl-16 sm:pr-12">
          <p className="text-sm leading-7 text-forest/80">Make room for millet noodles, moringa noodles and traditional rice noodles. Add your favourite vegetables and bring a little variety to your bowl.</p>
          <div><p className="text-sm leading-7 text-forest/80">Explore our traditional rice noodles, including <span lang="ta" className="font-semibold">{business.content.find((entry) => entry.kind === 'post' && entry.text.startsWith('இரத்தசாலி நூடுல்ஸ்'))?.text.split('#')[0].trim()}</span>.</p><FoodContact food="noodles" /></div>
        </div>
      </details>
      <details className="group border-b border-forest/25">
        <summary className="grid min-w-0 cursor-pointer grid-cols-[28px_minmax(0,1fr)_28px] items-center gap-3 py-7 sm:grid-cols-[40px_minmax(0,1fr)_minmax(0,1.2fr)_28px] sm:gap-5">
          <span className="text-xs text-forest/65">02</span><h3 className="display text-4xl sm:text-5xl">Semiya</h3><span className="hidden max-w-lg text-sm leading-7 text-forest/75 sm:block">A different grain. A whole new bowl.</span><Plus className="disclosure-plus transition-transform group-open:rotate-45" size={22} aria-hidden="true" />
        </summary>
        <div className="pb-8 pl-10 sm:pl-16 sm:pr-12">
          <p className="max-w-xl text-sm leading-7 text-forest/80">Traditional rice and millet vermicelli for a comforting breakfast or a simple evening meal. Get to know the grains in our semiya range.</p>
          <ul lang="ta" className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">{semiyaVarieties.map((name) => <li key={name} className="flex items-start gap-3 text-sm leading-7"><Sprout size={17} className="mt-1 shrink-0 text-moss" aria-hidden="true" /><span>{name}</span></li>)}</ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4"><FoodContact food="semiya" />{semiyaStory && <a href={sourceUrl(semiyaStory.sourceId)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-forest/75 underline underline-offset-4">Explore the grains on Instagram <ArrowUpRight size={13} /></a>}</div>
        </div>
      </details>
      <details className="group border-b border-forest/25">
        <summary className="grid min-w-0 cursor-pointer grid-cols-[28px_minmax(0,1fr)_28px] items-center gap-3 py-7 sm:grid-cols-[40px_minmax(0,1fr)_minmax(0,1.2fr)_28px] sm:gap-5">
          <span className="text-xs text-forest/65">03</span><h3 className="display text-4xl sm:text-5xl">Laddu</h3><span className="hidden max-w-lg text-sm leading-7 text-forest/75 sm:block">A sweet little taste of tradition.</span><Plus className="disclosure-plus transition-transform group-open:rotate-45" size={22} aria-hidden="true" />
        </summary>
        <div className="grid gap-6 pb-8 pl-10 sm:grid-cols-[1fr_1.2fr] sm:gap-12 sm:pl-16 sm:pr-12"><p className="text-sm leading-7 text-forest/80">Discover thinai laddu and <span lang="ta">பூங்கார் லட்டு</span> (poongar laddu). Traditional grains have a sweeter side, too.</p><div><p className="text-sm leading-7 text-forest/80">A little something for your snack-time ritual. Ask us which varieties are available for your next order.</p><FoodContact food="laddu" /></div></div>
      </details>
    </div>
    <p className="mt-5 text-xs leading-6 text-forest/75">Choose a favourite, then talk to us about current varieties, ingredients, pack sizes and prices.</p>
  </section>
}

function FoodContact({ food }: { food: string }) {
  return <a href={business.action} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-bold underline decoration-forest/30 underline-offset-5">Ask about {food} <ArrowUpRight size={15} aria-hidden="true" /></a>
}
