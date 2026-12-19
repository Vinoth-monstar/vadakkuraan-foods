import { ArrowUpRight, Plus } from 'lucide-react'
import { business } from '@/lib/business'

export function OrderingGuide() {
  return <section className="page-width py-18 sm:py-24" aria-labelledby="ordering-heading">
    <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
      <div>
        <p className="eyebrow">From our kitchen to yours</p>
        <h2 id="ordering-heading" className="display mt-4 text-[clamp(38px,5vw,60px)]">A good choice.<br />A simple hello.</h2>
        <p className="mt-6 max-w-sm text-sm leading-7 text-forest/75">We like to keep it personal. Get in touch, tell us what you have in mind and let’s find something for your table.</p>
        <ol className="mt-8 grid gap-5">
          <li className="flex gap-4"><span className="grid size-8 shrink-0 place-items-center rounded-full border border-forest/25 text-xs font-bold">1</span><div><h3 className="text-sm font-bold">Find your favourite</h3><p className="mt-1 text-[13px] leading-6 text-forest/75">Noodles, semiya or a sweet little laddu.</p></div></li>
          <li className="flex gap-4"><span className="grid size-8 shrink-0 place-items-center rounded-full border border-forest/25 text-xs font-bold">2</span><div><h3 className="text-sm font-bold">Have a conversation</h3><p className="mt-1 text-[13px] leading-6 text-forest/75">Message on Instagram or call to ask about varieties, ingredients and pack sizes.</p></div></li>
          <li className="flex gap-4"><span className="grid size-8 shrink-0 place-items-center rounded-full border border-forest/25 text-xs font-bold">3</span><div><h3 className="text-sm font-bold">Confirm the details together</h3><p className="mt-1 text-[13px] leading-6 text-forest/75">Check the price, availability and courier arrangements with us before placing your order.</p></div></li>
        </ol>
      </div>
      <div className="faq min-w-0 lg:pt-2">
        <p className="eyebrow mb-5">A few things worth knowing</p>
        <details className="border-t border-forest/25 py-6"><summary className="flex items-center justify-between gap-5 text-base font-bold">How do I place an order?<Plus size={19} className="faq-plus shrink-0 transition-transform" aria-hidden="true" /></summary><p className="mt-4 pr-6 text-sm leading-7 text-forest/75">Contact us on <a href={business.action} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">Instagram</a>{business.phone && <> or call <a href={business.phoneHref} className="font-semibold underline underline-offset-4">{business.phoneLabel}</a></>}. Tell us what you’d like and we’ll discuss the details with you.</p></details>
        <details className="border-t border-forest/25 py-6"><summary className="flex items-center justify-between gap-5 text-base font-bold">Can my order be sent by courier?<Plus size={19} className="faq-plus shrink-0 transition-transform" aria-hidden="true" /></summary><p className="mt-4 pr-6 text-sm leading-7 text-forest/75">Courier is available. Please share your destination with us directly so we can confirm arrangements, charges and timing for your order.</p></details>
        <details className="border-t border-forest/25 py-6"><summary className="flex items-center justify-between gap-5 text-base font-bold">What are the prices and pack sizes?<Plus size={19} className="faq-plus shrink-0 transition-transform" aria-hidden="true" /></summary><p className="mt-4 pr-6 text-sm leading-7 text-forest/75">Ask us for current prices, available varieties and pack sizes. We’ll help you choose before you place your order.</p></details>
        <details className="border-y border-forest/25 py-6"><summary className="flex items-center justify-between gap-5 text-base font-bold">What if I have a dietary requirement?<Plus size={19} className="faq-plus shrink-0 transition-transform" aria-hidden="true" /></summary><p className="mt-4 pr-6 text-sm leading-7 text-forest/75">Our noodles and semiya are made without maida. For allergies or other dietary needs, ask us about the ingredients and preparation of the specific product before ordering.</p></details>
        <a href={business.action} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-10 items-center gap-2 text-xs font-bold underline decoration-forest/30 underline-offset-4">Something else on your mind? Let’s talk <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </div>
  </section>
}
