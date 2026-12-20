import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Pause, Play, X } from 'lucide-react'
import { business } from '@/lib/business'
import { kitchenChapters as chapters } from '@/lib/films'
import { useScrollChapters } from './use-scroll-chapters'

type Chapter = (typeof chapters)[number]

function KitchenSeal() {
  return (
    <svg className="kitchen-seal" viewBox="0 0 132 132" fill="none" aria-hidden="true">
      <defs>
        <path id="seal-top" d="M 18,67 A 48,48 0 0,1 114,67" />
        <path id="seal-base" d="M 13,66 A 53,53 0 0,0 119,66" />
      </defs>
      <circle
        cx="66"
        cy="66"
        r="63"
        fill="var(--brick)"
        stroke="var(--brick)"
        strokeWidth="3"
        strokeDasharray="2 3"
      />
      <g stroke="currentColor">
        <circle cx="66" cy="66" r="59.5" strokeWidth=".8" />
        <circle cx="66" cy="66" r="39" strokeWidth=".8" />
        <g strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M38 65c5 30 48 30 56 0M39 65q26 10 54 0M46 67q15-11 38-4l8 2M46 74q14 9 39 1M54 85l-2 5q14 3 28 0l-2-5" />
          <path d="M49 66q9-9 19 2m-12 0q12-10 23 0M56 55c5-7-8-7-3-15m14 14c7-8-8-10-1-20m12 21c5-7-7-7-1-15" />
        </g>
      </g>
      <g fill="currentColor">
        <text textAnchor="middle">
          <textPath href="#seal-top" startOffset="50%">
            VADAKKURAAN FOODS
          </textPath>
        </text>
        <text textAnchor="middle">
          <textPath href="#seal-base" startOffset="50%">
            KITCHEN FILMS
          </textPath>
        </text>
        <path d="m18 65 1.9 4.1L24 71l-4.1 1.9L18 77l-1.9-4.1L12 71l4.1-1.9zM114 65l1.9 4.1L120 71l-4.1 1.9L114 77l-1.9-4.1L108 71l4.1-1.9z" />
      </g>
    </svg>
  )
}

function KitchenTheatre({ chapter, dismiss }: { chapter: Chapter; dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const theatre = dialog.current!
    const player = theatre.querySelector('video')!
    theatre.showModal()
    // Playback of an original is always requested explicitly by the visitor.
    void player.play().catch(() => {})
    let resume = false
    function onVisibility() {
      if (document.hidden) {
        resume = !player.paused
        player.pause()
      } else if (resume) {
        void player.play().catch(() => {})
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      player.pause()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      className="kitchen-theatre"
      aria-label={chapter.title}
      onClose={dismiss}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div>
        <div className="kitchen-theatre-title">
          <h3>{chapter.title}</h3>
          <button aria-label="Close kitchen film" onClick={() => dialog.current?.close()}>
            <X size={22} />
          </button>
        </div>
        <video
          src={chapter.original.src}
          poster={chapter.original.poster?.src}
          controls
          playsInline
          aria-label={chapter.title}
          onError={() => setFailed(true)}
        />
        {failed && (
          <p role="status">
            The film couldn’t load.{' '}
            <a href={chapter.original.url} target="_blank" rel="noreferrer">
              Watch on Instagram
            </a>
          </p>
        )}
      </div>
    </dialog>
  )
}

function KitchenDeck({ active, choose }: { active: number; choose: (n: number) => void }) {
  const preview = useRef<HTMLVideoElement>(null)
  const [fullFilm, setFullFilm] = useState<Chapter | null>(null)
  const [playing, setPlaying] = useState(false)
  const paused = useRef(false)
  const [failed, setFailed] = useState(false)
  const current = chapters[active]

  useEffect(() => {
    const video = preview.current!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    setFailed(false)
    setPlaying(false)
    const sync = () => {
      if (!visible || document.hidden || fullFilm || paused.current || reduced.matches) video.pause()
      else void video.play().catch(() => {})
    }
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].intersectionRatio >= 0.01
        sync()
      },
      { threshold: 0.01 },
    )
    observer.observe(video)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
      video.pause()
    }
  }, [active, fullFilm])

  const toggle = () => {
    const video = preview.current!
    if (video.paused) {
      paused.current = false
      void video.play().catch(() => {})
    } else {
      paused.current = true
      video.pause()
    }
  }
  return (
    <div className="kitchen-deck">
      <div className="kitchen-stack">
        {chapters.map((chapter, i) => {
          const offset = (i - active + chapters.length) % chapters.length
          const slot =
            offset === 0
              ? 'front'
              : offset === 1
                ? 'next'
                : offset === chapters.length - 1
                  ? 'previous'
                  : 'back'
          return (
            <div key={chapter.id} className="kitchen-print" data-slot={slot}>
              <img src={chapter.poster} width={576} height={720} loading="lazy" alt="" />
              {slot === 'front' ? (
                <video
                  ref={preview}
                  muted
                  playsInline
                  loop
                  preload="none"
                  src={chapter.preview}
                  poster={chapter.poster}
                  aria-label={chapter.title + ' preview'}
                  onPlaying={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onError={() => setFailed(true)}
                />
              ) : (
                slot !== 'back' && (
                  <button aria-label={'Preview ' + chapter.title} onClick={() => choose(i)} tabIndex={-1} />
                )
              )}
            </div>
          )
        })}
        <KitchenSeal />
        <div className="kitchen-controls">
          <button
            className="kitchen-watch"
            onClick={() => setFullFilm(current)}
            aria-haspopup="dialog"
            aria-label={'Watch full film, ' + current.title}
          >
            <Play size={14} fill="currentColor" /> Watch full film
          </button>
          {!failed && (
            <button
              className="kitchen-toggle"
              onClick={toggle}
              aria-label={(playing ? 'Pause' : 'Play') + ' kitchen preview'}
            >
              {playing ? <Pause fill="currentColor" size={16} /> : <Play fill="currentColor" size={16} />}
            </button>
          )}
        </div>
      </div>
      {fullFilm && <KitchenTheatre chapter={fullFilm} dismiss={() => setFullFilm(null)} />}
    </div>
  )
}

export function KitchenStory() {
  const { active, choose, root, frame } = useScrollChapters(chapters.length)
  return (
    <section
      id="kitchen-story"
      className="kitchen-story"
      aria-labelledby="kitchen-heading"
      ref={root}
      style={{ '--chapters': chapters.length } as CSSProperties}
    >
      <div className="kitchen-window" ref={frame}>
        <div className="kitchen-layout page-width">
          <div className="kitchen-heading">
            <p className="eyebrow">Thanjavur, Tamil Nadu</p>
            <h2 id="kitchen-heading" className="display">
              Inside our <em>kitchen.</em>
            </h2>
          </div>
          <KitchenDeck active={active} choose={choose} />
          <div className="kitchen-index" role="group" aria-label="Choose a kitchen film">
            {chapters.map((chapter, i) => (
              <button key={chapter.id} onClick={() => choose(i)} aria-pressed={i === active}>
                <span className="kitchen-number">{String(i + 1).padStart(2, '0')}</span>
                <span>{chapter.title}</span>
                <span className="kitchen-duration">{chapter.duration}</span>
                <span className="kitchen-marker" aria-hidden="true">
                  {active === i ? <i /> : <Play size={13} />}
                </span>
              </button>
            ))}
          </div>
          <Link to="/kitchen" className="button-dark kitchen-library">
            View all {business.videos.length} films <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  )
}
