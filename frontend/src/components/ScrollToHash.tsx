import { useEffect } from "react"
import { useLocation } from "react-router"

export function ScrollToHash() {
  const { hash, pathname, search } = useLocation()

  useEffect(() => {
    let cancelled = false
    let attempts = 0
    let timer: ReturnType<typeof setTimeout> | undefined

    if (!hash) {
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    const id = decodeURIComponent(hash.slice(1))
    const findAndScroll = () => {
      if (cancelled) return
      const element = document.getElementById(id)
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
      // Some target sections are rendered after API data arrives.
      if (attempts++ < 20) timer = setTimeout(findAndScroll, 100)
    }

    timer = setTimeout(findAndScroll, 0)
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [hash, pathname, search])

  return null
}
