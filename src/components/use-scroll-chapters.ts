import { useEffect, useRef, useState } from 'react'

// The section's extra height supplies scroll distance. With no extra height
// (short screens and reduced motion), the controls remain independent of scrolling.
export function useScrollChapters(total: number) {
  const [active, setActive] = useState(0)
  const root = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = root.current!
    const stage = frame.current!
    let raf = 0
    let lastPosition: number | undefined
    function update() {
      raf = 0
      const travel = section.offsetHeight - stage.offsetHeight
      if (travel <= 0) {
        if (lastPosition !== undefined) {
          stage.style.removeProperty('--chapter-progress')
          stage.style.removeProperty('--approach')
          lastPosition = undefined
        }
        return
      }
      const top = section.getBoundingClientRect().top
      const progress = Math.min(1, Math.max(0, -top / travel))
      const approach = Math.min(1, Math.max(0, top / stage.offsetHeight))
      if (progress - approach === lastPosition) return
      lastPosition = progress - approach
      stage.style.setProperty('--approach', String(approach))
      stage.style.setProperty('--chapter-progress', String(progress))
      setActive(Math.min(total - 1, Math.floor(progress * total)))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(section)
    resize.observe(stage)
    // Filter changes and jumping to a hash may both reposition the section.
    resize.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    update()
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(raf)
    }
  }, [total])

  function choose(index: number) {
    const section = root.current!
    const travel = section.offsetHeight - frame.current!.offsetHeight
    const next = (index + total) % total
    setActive(next)
    if (travel > 0) {
      // Jump directly into the chosen chapter. Scrolling normally continues from here.
      window.scrollTo({
        top: window.scrollY + section.getBoundingClientRect().top + ((next + 0.2) * travel) / total,
        behavior: 'instant',
      })
    }
  }

  return { active, choose, root, frame }
}
