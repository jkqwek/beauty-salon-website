import { t } from "@/lib/text"
import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"

export function BackToTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 400)
    }

    window.addEventListener("scroll", onScroll, { passive: true })

    onScroll()

    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="
        fixed bottom-24 right-5 md:bottom-7 md:right-7 z-50
        flex items-center justify-center
        size-12 md:size-13
        rounded-full
        border border-[#c6a66b]/60
        bg-[#211f22]
        text-[#c6a66b]
        transition-all duration-300 ease-out
        hover:bg-[#c6a66b]
        hover:text-[#171619]
        hover:border-[#c6a66b]
        hover:-translate-y-1
        active:translate-y-0
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#c6a66b]
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[#171619]
      "
      aria-label={t("Наверх")}
      title={t("Наверх")}
    >
      <ArrowUp className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
    </button>
  )
}