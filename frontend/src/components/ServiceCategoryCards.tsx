
import { ArrowUpRight } from "lucide-react"
import { NavLink } from "react-router"
import { t } from "@/lib/i18n"
import { ImageWithFallback } from "./ImageWithFallback"

type Props = {
  name: string
  description: string
  image: string
  to: string
  index?: number
}

export function ServiceCategoryCard({
  name,
  description,
  image,
  to,
  index = 0,
}: Props) {
  return (
    <NavLink
      to={to}
      className="allure-category-card group relative isolate block min-h-[330px] overflow-hidden rounded-[1.35rem] border border-[#c6a66b]/25 bg-[#211f22]"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <ImageWithFallback
        src={image}
        alt={name}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#100d0d] via-[#100d0d]/25 to-transparent transition-colors duration-500 group-hover:from-[#100d0d]/95 group-hover:via-[#100d0d]/65" />

      <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-[#d9bb82]">
            {t("Категория услуг")}
          </span>

          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d4b77d]/55 text-[#e4c98f] transition-all duration-300 group-hover:border-[#d4b77d] group-hover:bg-[#c6a66b] group-hover:text-[#171719]">
            <ArrowUpRight className="size-4" />
          </span>
        </div>

        <h3 className="font-serif text-2xl leading-tight text-[#f3f0eb] md:text-[1.8rem]">
          {t(name)}
        </h3>

        <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:mt-3 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:mt-3 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100">
          <div className="overflow-hidden">
            <p className="max-w-md text-sm leading-6 text-[#e5dfe0]">
              {t(description)}
            </p>

            <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#e4c98f]">
              {t("Подробнее")}
              <ArrowUpRight className="size-3.5" />
            </span>
          </div>
        </div>
      </div>

      <span className="pointer-events-none absolute inset-3 rounded-[1rem] border border-white/0 transition-colors duration-500 group-hover:border-[#d4b77d]/40" />
    </NavLink>
  )
}
