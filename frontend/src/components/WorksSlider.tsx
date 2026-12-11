
import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { ImageWithFallback } from "./ImageWithFallback"

export interface Work {
  image?: string
  title: string
  master: string
}

export function WorksSlider({ works }: { works: Work[] }) {
  const trackRef = useRef<HTMLDivElement>(null)

  const dragRef = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
  })

  const [active, setActive] = useState(0)
  const [pages, setPages] = useState(1)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const slideWidth = useCallback(() => {
    const track = trackRef.current
    const first = track?.firstElementChild as HTMLElement | null

    if (!track || !first) return 0

    const styles = window.getComputedStyle(track)
    const gap = parseFloat(styles.columnGap || styles.gap) || 0

    return first.getBoundingClientRect().width + gap
  }, [])

  const update = useCallback(() => {
    const track = trackRef.current
    const width = slideWidth()

    if (!track || !width) return

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    const lastIndex = Math.ceil(maxScroll / width)
    const currentIndex = Math.min(
      Math.round(track.scrollLeft / width),
      lastIndex,
    )

    setPages(lastIndex + 1)
    setActive(currentIndex)
    setAtStart(track.scrollLeft <= 1)
    setAtEnd(track.scrollLeft >= maxScroll - 1)
  }, [slideWidth])

  useEffect(() => {
    const track = trackRef.current

    if (!track) return

    update()

    const observer = new ResizeObserver(update)
    observer.observe(track)

    return () => observer.disconnect()
  }, [update, works.length])

  const goTo = (index: number) => {
    const track = trackRef.current
    const width = slideWidth()

    if (!track || !width) return

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    const targetIndex = Math.max(0, Math.min(pages - 1, index))
    const targetPosition = Math.min(targetIndex * width, maxScroll)

    track.scrollTo({
      left: targetPosition,
      behavior: "smooth",
    })
  }

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current

    if (!track || e.button !== 0) return

    dragRef.current = {
      isDragging: true,
      startX: e.pageX,
      scrollLeft: track.scrollLeft,
    }

    setIsDragging(true)
  }

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current

    if (!track || !dragRef.current.isDragging) return

    e.preventDefault()

    const distance = e.pageX - dragRef.current.startX
    track.scrollLeft = dragRef.current.scrollLeft - distance
  }

  const stopDragging = () => {
    if (!dragRef.current.isDragging) return

    dragRef.current.isDragging = false
    setIsDragging(false)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault()
      goTo(active + 1)
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault()
      goTo(active - 1)
    }
  }

  const arrowClass =
    "grid size-9 shrink-0 place-items-center rounded-full border border-[#c6a66b]/45 text-[#e4c98f] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b] hover:text-[#171619] disabled:pointer-events-none disabled:opacity-25 sm:size-10 md:size-11"

  if (!works.length) return null

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Работы наших мастеров"
      className="relative min-w-0"
    >
      <div
        ref={trackRef}
        onScroll={update}
        onKeyDown={onKeyDown}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        tabIndex={0}
        className={`flex gap-3 overflow-x-auto snap-x snap-mandatory hide-scrollbar focus-visible:outline-2 focus-visible:outline-[#c6a66b] sm:gap-5 lg:gap-6 ${
          isDragging
            ? "cursor-grabbing snap-none scroll-auto select-none"
            : "cursor-grab scroll-smooth"
        }`}
      >
        {works.map((work, i) => (
          <div
            key={`${work.title}-${i}`}
            className="group relative aspect-[4/5] w-[72%] shrink-0 snap-start overflow-hidden rounded-xl bg-[#302c30] min-[420px]:w-[62%] sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-4.5rem)/4)]"
          >
            <ImageWithFallback
              src={work.image}
              alt={`${work.title}, работа мастера ${work.master}`}
              className="pointer-events-none size-full select-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between sm:mt-7 md:mt-9">
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="font-serif text-lg tabular-nums text-[#e4c98f] sm:text-xl md:text-2xl">
            {String(active + 1).padStart(2, "0")}
          </span>

          <span className="h-px w-5 bg-[#c6a66b]/40 sm:w-7" />

          <span className="text-[11px] tabular-nums tracking-wider text-[#8f8588] sm:text-xs">
            {String(pages).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            disabled={atStart}
            aria-label="Предыдущие работы"
            className={arrowClass}
          >
            <ChevronLeft className="size-4 sm:size-5" />
          </button>

          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={atEnd}
            aria-label="Следующие работы"
            className={arrowClass}
          >
            <ChevronRight className="size-4 sm:size-5" />
          </button>
        </div>
      </div>

      <div className="mt-3 h-px w-full bg-[#c6a66b]/15 sm:mt-4">
        <div
          className="h-px bg-[#c6a66b] transition-all duration-500"
          style={{
            width: `${pages > 0 ? ((active + 1) / pages) * 100 : 0}%`,
          }}
        />
      </div>
    </div>
  )
}
