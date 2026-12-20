import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowUpRight, Camera } from 'lucide-react'
import { business } from '@/lib/business'
import { FilmCard, MediaCredits } from '@/components/kitchen-films'
import { OrderSection } from '@/components/site-shell'

export const Route = createFileRoute('/kitchen')({ component: Kitchen })

function Kitchen() {
  return (
    <main id="main">
      <section className="page-width pt-9 pb-14 sm:pt-12 sm:pb-18">
        <Link to="/" className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-forest/75">
          <ArrowLeft size={15} aria-hidden="true" /> Back to home
        </Link>
        <div className="mt-8 grid items-end gap-7 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="eyebrow">The Vadakkuraan kitchen</p>
            <h1 className="display mt-5 text-[clamp(52px,7vw,90px)]">
              Good food.
              <br />
              <span className="text-moss">Real moments.</span>
            </h1>
          </div>
          <div className="max-w-sm md:justify-self-end">
            <p className="text-[15px] leading-7 text-forest/75">
              A collection of kitchen stories, traditional grains and family favourites. Watch the making,
              then meet your next bowl.
            </p>
            <a
              href={business.action}
              target="_blank"
              rel="noopener noreferrer"
              className="button-outline mt-6"
            >
              <Camera size={16} aria-hidden="true" /> Follow on Instagram{' '}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="collection-heading"
        className="border-t border-forest/15 bg-[#edead9] py-12 sm:py-16"
      >
        <div className="page-width">
          <div className="mb-8 flex flex-wrap justify-between gap-3 border-b border-forest/20 pb-5 text-xs">
            <h2 id="collection-heading" className="font-bold">
              The collection{' '}
              <span className="ml-2 rounded-full bg-forest px-2 py-1 text-[10px] text-white">
                {business.videos.length}
              </span>
            </h2>
            <p className="text-forest/75">Kitchen films & family moments</p>
          </div>
          <div className="grid items-start gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {business.videos.map((film) => (
              <FilmCard key={film.id} film={film} />
            ))}
          </div>
          <p className="mt-10 max-w-2xl text-xs leading-6 text-forest/75">
            Enjoy these moments from our kitchen. Offers and availability mentioned in older posts may have
            changed. Please contact us before ordering. Films that open on Instagram may require an Instagram
            account.
          </p>
          <MediaCredits />
        </div>
      </section>
      <OrderSection />
    </main>
  )
}
