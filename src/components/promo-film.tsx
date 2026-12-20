import { mediaUrl } from '@/lib/storefront-assets'
import { useEffect, useRef, useState } from 'react'
import { Maximize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'

const source = mediaUrl('/videos/our-film.mp4')
const poster = mediaUrl('/videos/our-film.webp')
const label = 'From our grains to your table'
// An edge touching the viewport without any visible pixels should not start playback.
const visibilityThreshold = 0.001
const clock = (seconds: number) => '0:' + String(Math.floor(seconds)).padStart(2, '0')

// Autoplay may be blocked by the browser. The play button stays available in that case.
function play(video: HTMLVideoElement) {
  video.play().catch(() => {})
}

type PromoFilmProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PromoFilm({ open, onOpenChange }: PromoFilmProps) {
  const preview = useRef<HTMLVideoElement>(null)
  const theatre = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLVideoElement>(null)
  const fromPreview = useRef(false)
  const userPaused = useRef(false)
  const [revealed, setRevealed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(10)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const video = preview.current!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const sync = () => {
      if (!visible || document.hidden || open || reduced.matches) {
        video.pause()
      } else if (!userPaused.current) {
        video.muted = true
        play(video)
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        if (entry.intersectionRatio >= 0.08) setRevealed(true)
        const next = entry.isIntersecting && entry.intersectionRatio >= visibilityThreshold
        if (visible === next) return
        visible = next
        sync()
      },
      { threshold: [visibilityThreshold, 0.08] },
    )
    observer.observe(video)
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const video = player.current!
    const inline = preview.current!
    theatre.current!.showModal()
    video.currentTime = fromPreview.current ? inline.currentTime : 0
    video.muted = !fromPreview.current || inline.muted
    play(video)

    let resume = false
    const sync = () => {
      if (document.hidden) {
        resume = !video.paused
        video.pause()
      } else if (resume) {
        play(video)
      }
    }
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [open])

  function closeFilm() {
    const video = player.current!
    video.pause()
    if (fromPreview.current && video.readyState > 0) {
      const inline = preview.current!
      inline.currentTime = video.currentTime
      inline.muted = video.muted
    }
    fromPreview.current = false
    onOpenChange(false)
  }

  function togglePlayback() {
    const video = preview.current!
    userPaused.current = !video.paused
    if (video.paused) play(video)
    else video.pause()
  }

  const action = playing ? 'Pause' : 'Play'
  return (
    <section className="promo" id="film" aria-labelledby="film-title" data-revealed={revealed}>
      <div className="promo-frame">
        <video
          ref={preview}
          aria-label="Steaming bowls of rice and millet noodles and semiya, served with vegetables"
          width="1280"
          height="720"
          poster={poster}
          src={source}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onError={() => setFailed(true)}
        />
      </div>
      <div className="promo-caption page-width">
        <div>
          <p className="eyebrow">Our film</p>
          <h2 className="display" id="film-title">
            From our grains <em>to your table.</em>
          </h2>
        </div>
        {failed ? (
          <a href={source} className="text-link">
            Open the film
          </a>
        ) : (
          <div className="promo-controls">
            <div className="promo-timing" aria-hidden="true">
              <span>{clock(time)}</span>
              <span className="promo-track">
                <span
                  style={{
                    transform: 'scaleX(' + time / duration + ')',
                    transitionDuration: time < 0.3 ? '0s' : undefined,
                  }}
                />
              </span>
              <span>{clock(duration)}</span>
            </div>
            <button className="promo-play" onClick={togglePlayback} aria-label={action + ' film'}>
              {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </button>
            <button
              aria-label={muted ? 'Unmute film' : 'Mute film'}
              onClick={() => {
                preview.current!.muted = !muted
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button
              aria-label="Watch film full screen"
              aria-haspopup="dialog"
              onClick={() => {
                fromPreview.current = true
                onOpenChange(true)
              }}
            >
              <Maximize2 />
            </button>
          </div>
        )}
      </div>
      <dialog className="promo-theatre" ref={theatre} aria-label={label} onClose={closeFilm}>
        <button onClick={() => theatre.current?.close()} aria-label="Close film">
          <X />
        </button>
        <video
          ref={player}
          src={source}
          poster={poster}
          aria-label={label}
          controls
          muted
          loop
          playsInline
          preload="none"
        />
      </dialog>
    </section>
  )
}
