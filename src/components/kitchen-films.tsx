import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Camera } from 'lucide-react'
import { business, dateLabel } from '@/lib/business'
import { featuredFilms, filmInfo } from '@/lib/films'
import type { KitchenFilm } from '@/lib/films'

export function FilmCard({ film }: { film: KitchenFilm }) {
  const [failed, setFailed] = useState(false)
  const info = filmInfo(film)
  const publishedAt = film.content?.publishedAt || ''
  return <article className="min-w-0">
    <div className="relative overflow-hidden rounded-2xl border border-forest/15 bg-forest">
      {film.src ? <>
        <video
          src={film.src}
          poster={film.poster?.src}
          controls
          playsInline
          preload="metadata"
          aria-label={info.title}
          onError={() => setFailed(true)}
          className="aspect-[640/1136] w-full object-contain"
        ><p>Your browser cannot play this film. <a href={film.url}>Watch the original on Instagram.</a></p></video>
        {failed && <p role="status" className="border-t border-white/20 px-4 py-3 text-sm leading-6 text-white">This film couldn’t load here. <a href={film.url} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">Watch on Instagram instead.</a></p>}
      </> : <a href={film.url} target="_blank" rel="noopener noreferrer" className="group block text-white" aria-label={`Watch ${info.title} on Instagram (opens in a new tab)`}>
        {film.poster && <img src={film.poster.src} alt={film.poster.alt} width={film.poster.width} height={film.poster.height} loading="lazy" className="aspect-[640/1136] w-full object-contain" />}
        <span className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full border border-white/30 bg-forest px-4 py-3 text-xs font-bold text-white transition-colors group-hover:bg-moss"><Camera size={15} aria-hidden="true" /> Watch on Instagram <ArrowUpRight size={15} aria-hidden="true" /></span>
      </a>}
    </div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] font-semibold tracking-wide text-forest/70"><span>{info.category}</span>{publishedAt && <time dateTime={publishedAt}>{dateLabel(publishedAt)}</time>}</div>
    <h3 lang={/^[\p{Script=Tamil}]/u.test(info.title) ? 'ta' : undefined} className="mt-2 text-lg leading-snug font-bold tracking-[-0.5px]">{info.title}</h3>
    <p className="mt-2 text-[13px] leading-6 text-forest/75">{info.description}</p>
    <a href={film.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-[11px] font-bold underline decoration-forest/30 underline-offset-4">{film.src ? 'Original Instagram post' : 'Open original video on Instagram'}<ArrowUpRight size={13} aria-hidden="true" /></a>
  </article>
}

export function KitchenPreview() {
  return <section id="kitchen" className="bg-[#e9eddf] py-18 sm:py-24">
    <div className="page-width">
      <div className="flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow">A peek into our world</p><h2 className="display mt-4 text-[clamp(40px,5vw,64px)]">From grain.<br />To good food.</h2></div><div className="max-w-sm"><p className="text-sm leading-7 text-forest/75">Meet the ingredients, see the making and find a little inspiration for your next bowl.</p><Link to="/kitchen" className="mt-5 inline-flex min-h-10 items-center gap-3 text-xs font-bold underline decoration-forest/30 underline-offset-5">Explore all {business.videos.length} films <ArrowRight size={16} aria-hidden="true" /></Link></div></div>
      <div className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-3">{featuredFilms.map((film) => <FilmCard key={film.id} film={film} />)}</div>
      <p className="mt-8 text-xs leading-6 text-forest/70">Films and photographs by <a href={business.action} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3">@{business.name}</a>. Some films open on Instagram.</p>
    </div>
  </section>
}

export function MediaCredits() {
  return <details className="mt-14 border-y border-forest/20 py-5">
    <summary className="cursor-pointer text-xs font-semibold">Photography & film credits</summary>
    <p className="mt-4 text-xs leading-6 text-forest/70">A collection from Vadakkuraan Foods. Follow each original post for its full caption and conversation.</p>
    <ul className="mt-4 grid gap-3 text-xs leading-6 sm:grid-cols-2 lg:grid-cols-3">{business.videos.map((film) => <li key={film.id}><a href={film.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3">{filmInfo(film).title}</a><span className="block text-forest/70">{film.credit}</span></li>)}</ul>
  </details>
}
