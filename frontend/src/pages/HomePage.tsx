import { t } from "@/lib/text"
import { useEffect, useMemo, useState } from "react"
import { NavLink, useOutletContext } from "react-router"
import heroPhoto from "@/imports/back.png"

import {
  ArrowRight,
  ArrowUpRight,
  UserCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import { ImageWithFallback } from "../components/ImageWithFallback"
import { LocationSection } from "../components/LocationSection"
import { FaqSection } from "../components/FaqSection"
import { Reveal } from "../components/Reveal"
import { WorksSlider, type Work } from "../components/WorksSlider"

import {
  ClosureBanner,
  PromotionsSection,
  ReviewsPreview,
} from "../components/HomeBlocks"

import hairImage from "@/imports/Rostova.png"
import nailsImage from "@/imports/kravchova.png"
import skinImage from "@/imports/lin.png"
import massageImage from "@/imports/tarasov.png"
import interiorImage from "@/imports/image.png"

type Service = {
  id: number
  name: string
  description?: string | null
  category?: string | null
  image?: string | null
}

type Master = {
  id: number
  name?: string | null
  full_name?: string | null
  role?: string | null
  position?: string | null
  specialization?: string | null
  photo?: string | null
  image?: string | null
}

type CategoryVisual = {
  id: number
  category: string
  image: string | null
}

type PortfolioItem = {
  id: number
  title: string
  master?: string | null
  image: string | null
  is_active?: boolean
}

type CategoryInfo = {
  name: string
  slug: string
  description: string
  image: string
}

function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[]

  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { results?: unknown }).results)
  ) {
    return (payload as { results: T[] }).results
  }

  return []
}

const CATEGORY_PRESETS: Array<CategoryInfo & { keys: string[] }> = [
  {
    name: "Волосы",
    slug: "hair",
    description:
      "Стрижки, укладки и окрашивания для образа, в котором вы чувствуете себя собой.",
    image: hairImage,
    keys: ["волос", "парикмах", "стриж", "окраш", "уклад"],
  },
  {
    name: "Ногти",
    slug: "nails",
    description:
      "Маникюр и педикюр, аккуратный уход и эстетика до кончиков пальцев.",
    image: nailsImage,
    keys: ["ногт", "маник", "педик"],
  },
  {
    name: "Кожа и уход",
    slug: "skin-care",
    description:
      "Уходовые процедуры для свежести, комфорта и естественного сияния кожи.",
    image: skinImage,
    keys: ["кож", "лиц", "космет", "чистк", "пилинг", "бров", "ресниц"],
  },
  {
    name: "Массаж",
    slug: "massage",
    description:
      "Расслабляющие и уходовые процедуры, чтобы переключиться и восстановить силы.",
    image: massageImage,
    keys: ["массаж", "спа", "spa", "тело"],
  },
]

function normalizeCategory(value: string) {
  return value.trim().toLowerCase().replace(/ё/g, "е")
}

function getCategoryInfo(category: string): CategoryInfo {
  const normalized = normalizeCategory(category)

  const preset = CATEGORY_PRESETS.find(
    (item) =>
      item.keys.some((key) => normalized.includes(key)) ||
      normalizeCategory(item.name) === normalized,
  )

  if (preset) return preset

  const slug = normalized
    .replace(/[^a-zа-я0-9]+/gi, "-")
    .replace(/^-|-$/g, "")

  return {
    name: category.trim(),
    slug: slug || "other",
    description: `Профессиональные процедуры категории «${category}» в Allure Beauty Salon.`,
    image: interiorImage,
  }
}

function masterName(m: Master): string {
  return t(m.name || m.full_name || "Без имени")
}

function masterRole(m: Master): string {
  return t(m.role || m.position || m.specialization || "")
}

function masterPhoto(m: Master): string | undefined {
  return m.photo || m.image || undefined
}

function specialties(m: Master): string[] {
  return (m.role || m.position || m.specialization || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1))
}

const API_BASE = "/api"
const MASTERS_PER_PAGE = 4

export function HomePage() {
  const { openBooking } = useOutletContext<{
    openBooking: () => void
  }>()

  const [services, setServices] = useState<Service[]>([])
  const [masters, setMasters] = useState<Master[]>([])
  const [categoryVisuals, setCategoryVisuals] = useState<CategoryVisual[]>([])
  const [works, setWorks] = useState<Work[]>([])

  const [loadingServices, setLoadingServices] = useState(true)
  const [loadingMasters, setLoadingMasters] = useState(true)
  const [loadingWorks, setLoadingWorks] = useState(true)

  const [specialty, setSpecialty] = useState<string | null>(null)
  const [masterPage, setMasterPage] = useState(0)

  const categories = useMemo(() => {
    const categoryMap = new Map<
      string,
      {
        info: CategoryInfo
        services: Service[]
      }
    >()

    services.forEach((service) => {
      const rawCategory = service.category?.trim()

      if (!rawCategory) return

      const info = getCategoryInfo(rawCategory)
      const existing = categoryMap.get(info.slug)

      if (existing) {
        existing.services.push(service)
      } else {
        categoryMap.set(info.slug, {
          info,
          services: [service],
        })
      }
    })

    return Array.from(categoryMap.values()).map(
      ({ info, services: categoryServices }) => {
        const originalCategory =
          categoryServices[0]?.category || info.name

        const uploadedCategoryImage = categoryVisuals.find(
          (visual) =>
            normalizeCategory(visual.category) ===
            normalizeCategory(originalCategory),
        )?.image

        return {
          ...info,
          count: categoryServices.length,
          image:
            uploadedCategoryImage ||
            categoryServices.find((service) => service.image)?.image ||
            info.image,
        }
      },
    )
  }, [services, categoryVisuals])

  const specialtyOptions = new Map<string, string>()

  for (const m of masters) {
    for (const s of specialties(m)) {
      if (!specialtyOptions.has(s.toLowerCase())) {
        specialtyOptions.set(s.toLowerCase(), s)
      }
    }
  }

  const shownMasters = specialty
    ? masters.filter((m) =>
        specialties(m).some((s) => s.toLowerCase() === specialty),
      )
    : masters

  const totalMasterPages = Math.ceil(
    shownMasters.length / MASTERS_PER_PAGE,
  )

  const visibleMasters = shownMasters.slice(
    masterPage * MASTERS_PER_PAGE,
    (masterPage + 1) * MASTERS_PER_PAGE,
  )

  useEffect(() => {
    let alive = true

    fetch(`${API_BASE}/services/`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        if (alive) setServices(unwrapList<Service>(data))
      })
      .catch((err) =>
        console.error("Не удалось загрузить услуги:", err),
      )
      .finally(() => {
        if (alive) setLoadingServices(false)
      })

    fetch(`${API_BASE}/employees/`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        if (alive) setMasters(unwrapList<Master>(data))
      })
      .catch((err) =>
        console.error("Не удалось загрузить мастеров:", err),
      )
      .finally(() => {
        if (alive) setLoadingMasters(false)
      })

    fetch(`${API_BASE}/category-visuals/`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        if (alive) {
          setCategoryVisuals(unwrapList<CategoryVisual>(data))
        }
      })
      .catch((err) =>
        console.error(
          "Не удалось загрузить фотографии категорий:",
          err,
        ),
      )

    // Портфолио
    fetch(`${API_BASE}/portfolio/`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Ошибка API: ${response.status}`)
        }

        return response.json()
      })
      .then((data: unknown) => {
        if (!alive) return

        const items = unwrapList<PortfolioItem>(data)

        console.log("Работы портфолио:", items)

        const loadedWorks: Work[] = items
          .filter(
            (item) =>
              item.is_active !== false &&
              typeof item.image === "string" &&
              item.image.trim() !== "",
          )
          .map((item) => ({
            image: item.image!,
            title: item.title || "Работа мастера",
            master: item.master || "Команда Allure",
          }))

        setWorks(loadedWorks)
      })
      .catch((error) => {
        console.error("Не удалось загрузить портфолио:", error)

        if (alive) setWorks([])
      })
      .finally(() => {
        if (alive) setLoadingWorks(false)
      })

    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="allure-home flex flex-1 flex-col">
      <ClosureBanner />

      {/* Первый экран — не изменять */}
      <section className="allure-hero relative min-h-[min(850px,calc(100vh-5rem))] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={heroPhoto}
            alt={t("Атмосфера и эстетика Allure Beauty Salon")}
            className="h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#100d0d]/95 via-[#100d0d]/65 to-[#100d0d]/10" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#100d0d]/65 via-transparent to-[#100d0d]/15" />
        </div>

        <div className="allure-hero-frame absolute inset-4 md:inset-7 rounded-[1.75rem] border border-[#c6a66b]/35 pointer-events-none" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-8 md:px-16 lg:px-20 py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-3 text-[#e5c995] text-xs md:text-sm tracking-[0.28em] uppercase mb-8">
              <span className="w-10 h-px bg-[#c6a66b]" />
              {t("Allure Beauty Salon")}
            </span>

            <h1 className="font-serif text-white text-[clamp(3.6rem,8vw,7.5rem)] leading-[0.98] tracking-[-0.045em] mb-8">
              {t("Искусство")}
              <br />
              <span className="italic text-[#d99aae]">
                {t("быть собой.")}
              </span>
            </h1>

            <p className="max-w-xl text-[#f3f0eb]/85 text-base md:text-lg leading-relaxed mb-10">
              {t(
                "Пространство красоты, где внимание к деталям, мастерство и забота превращают каждый визит в особенный ритуал.",
              )}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={openBooking}
                className="allure-booking-cta inline-flex items-center justify-center rounded-full bg-[#f3f0eb] text-[#171719] px-8 py-3.5 text-sm font-semibold hover:bg-[#d99aae] transition-colors duration-300"
              >
                {t("Записаться")}
              </button>

              <NavLink
                to="/services"
                className="inline-flex items-center gap-2 rounded-full border border-[#c6a66b]/70 text-[#f3f0eb] px-7 py-3.5 text-sm hover:bg-[#c6a66b]/15 transition-colors"
              >
                {t("Наши услуги")}
                <ArrowRight className="size-4 text-[#c6a66b]" />
              </NavLink>
            </div>
          </div>

          <div className="hidden md:block absolute right-[9%] bottom-16 max-w-[230px] border-l border-[#c6a66b]/70 pl-5 text-[#f3f0eb]/85">
            <p className="font-serif text-xl mb-2">
              {t("Красота в деталях")}
            </p>

            <p className="text-xs leading-relaxed text-[#f3f0eb]/65">
              {t(
                "Персональный подход и эстетика, которая начинается с заботы о себе.",
              )}
            </p>
          </div>
        </div>
      </section>

      <PromotionsSection onBook={openBooking} />

      {/* Категории услуг */}
      <section
        className="allure-services-section relative isolate overflow-hidden bg-[#171619] text-[#f3f0eb]"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, #171619 0%, #171619 55%, #19181b 68%, #1d1b1f 82%, #211f22 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_0%,rgba(198,166,107,0.05),transparent_55%)]" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-12 pb-20 md:px-10 md:pt-16 md:pb-24 xl:px-12">
          <Reveal>
            <div className="mb-12 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
              <div>
                <span className="mb-5 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
                  <span className="h-px w-9 bg-[#c6a66b]" />
                  {t("Пространство красоты")}
                </span>

                <h2 className="font-serif text-4xl leading-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
                  {t("Искусство")}
                  <br />
                  <span className="italic text-[#d99aae]">
                    {t("ухода.")}
                  </span>
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-7 text-[#aaa0a5] md:text-base">
                  {t(
                    "Тщательно подобранные процедуры, которые подчеркнут вашу естественную красоту и подарят полное расслабление.",
                  )}
                </p>
              </div>

              <NavLink
                to="/services"
                className="inline-flex items-center gap-3 self-start text-sm font-medium text-[#e4c98f] transition-all duration-300 hover:gap-5 md:self-auto"
              >
                {t("Все услуги")}
                <ArrowRight className="size-4" />
              </NavLink>
            </div>
          </Reveal>

          {loadingServices && (
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[190px] w-full animate-pulse rounded-[1.2rem] bg-[#242326] sm:h-[200px] lg:h-[210px]"
                />
              ))}
            </div>
          )}

          {!loadingServices && categories.length === 0 && (
            <p className="py-12 text-center text-[#aaa0a5]">
              {t("Услуги скоро появятся.")}
            </p>
          )}

          {!loadingServices && categories.length > 0 && (
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <Reveal
                  key={category.slug}
                  delay={index * 70}
                  className="h-full min-w-0"
                >
                  <NavLink
                    to={`/services/${category.slug}`}
                    className="allure-category-card group relative isolate block h-[190px] w-full overflow-hidden rounded-[1.2rem] border border-[#c6a66b]/25 bg-[#211f22] sm:h-[205px] lg:h-[220px]"
                  >
                    <ImageWithFallback
                      src={category.image}
                      alt={category.name}
                      className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#100d0d] via-[#100d0d]/30 to-transparent transition-colors duration-500 group-hover:from-[#100d0d]/95 group-hover:via-[#100d0d]/65" />

                    <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#d9bb82]">
                          {t("Категория услуг")}
                        </span>

                        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[#d4b77d]/55 text-[#e4c98f] transition-all duration-300 group-hover:border-[#d4b77d] group-hover:bg-[#c6a66b] group-hover:text-[#171719]">
                          <ArrowUpRight className="size-4" />
                        </span>
                      </div>

                      <h3 className="font-serif text-xl leading-tight text-[#f3f0eb] md:text-2xl">
                        {t(category.name)}
                      </h3>

                      <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:mt-2 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:mt-2 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100">
                        <div className="overflow-hidden">
                          <p className="text-xs leading-5 text-[#e5dfe0]">
                            {t(category.description)}
                          </p>

                          <span className="mt-3 inline-flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-[#e4c98f]">
                            {t("Подробнее")}
                            <ArrowUpRight className="size-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="pointer-events-none absolute inset-2.5 rounded-[0.9rem] border border-white/0 transition-colors duration-500 group-hover:border-[#d4b77d]/40" />
                  </NavLink>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Наши мастера */}
      <section
        className="relative isolate overflow-hidden bg-[#211f22] text-[#f3f0eb]"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, #211f22 0%, #211f22 65%, #1d1b1f 80%, #181619 92%, #100d0d 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_50%,rgba(198,166,107,0.07),transparent_50%)]" />

        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28 xl:px-12">
          <Reveal>
            <div className="mb-12 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
              <div>
                <span className="mb-5 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
                  <span className="h-px w-9 bg-[#c6a66b]" />
                  {t("Команда Allure")}
                </span>

                <h2 className="font-serif text-4xl leading-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
                  {t("Люди,")}
                  <br />
                  <span className="italic text-[#d99aae]">
                    {t("создающие красоту.")}
                  </span>
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-7 text-[#aaa0a5] md:text-base">
                  {t(
                    "Команда профессионалов, для которых внимание к деталям и индивидуальный подход — основа каждой работы.",
                  )}
                </p>
              </div>

              <div className="flex items-center gap-4 self-start md:self-auto">
                <NavLink
                  to="/masters"
                  className="inline-flex items-center gap-3 text-sm font-medium text-[#e4c98f] transition-all duration-300 hover:gap-5"
                >
                  {t("Вся команда")}
                  <ArrowRight className="size-4" />
                </NavLink>

                {!loadingMasters && shownMasters.length > MASTERS_PER_PAGE && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setMasterPage((page) => Math.max(0, page - 1))
                      }
                      disabled={masterPage === 0}
                      aria-label={t("Предыдущие мастера")}
                      className="grid size-10 place-items-center rounded-full border border-[#c6a66b]/45 text-[#e4c98f] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b] hover:text-[#171619] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#c6a66b]/45 disabled:hover:bg-transparent disabled:hover:text-[#e4c98f]"
                    >
                      <ChevronLeft className="size-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setMasterPage((page) =>
                          Math.min(totalMasterPages - 1, page + 1),
                        )
                      }
                      disabled={masterPage >= totalMasterPages - 1}
                      aria-label={t("Следующие мастера")}
                      className="grid size-10 place-items-center rounded-full border border-[#c6a66b]/45 text-[#e4c98f] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b] hover:text-[#171619] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#c6a66b]/45 disabled:hover:bg-transparent disabled:hover:text-[#e4c98f]"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          {masters.length >= 2 && specialtyOptions.size >= 2 && (
            <div
              className="mb-10 flex flex-wrap gap-2"
              role="group"
              aria-label={t("Специализация мастера")}
            >
              <button
                onClick={() => {
                  setSpecialty(null)
                  setMasterPage(0)
                }}
                aria-pressed={specialty === null}
                className={`rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 ${
                  specialty === null
                    ? "bg-[#c6a66b] text-[#171619]"
                    : "border border-[#c6a66b]/25 text-[#c9c0c4] hover:border-[#c6a66b]/70 hover:text-[#e4c98f]"
                }`}
              >
                {t("Все")}
              </button>

              {[...specialtyOptions].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => {
                    setSpecialty(key)
                    setMasterPage(0)
                  }}
                  aria-pressed={specialty === key}
                  className={`rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 ${
                    specialty === key
                      ? "bg-[#c6a66b] text-[#171619]"
                      : "border border-[#c6a66b]/25 text-[#c9c0c4] hover:border-[#c6a66b]/70 hover:text-[#e4c98f]"
                  }`}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          )}

          <Reveal delay={100}>
            {loadingMasters ? (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:gap-7 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] rounded-[1.15rem] bg-[#302c30]" />
                    <div className="mt-5 h-5 w-36 bg-[#302c30]" />
                    <div className="mt-3 h-3 w-24 bg-[#302c30]" />
                  </div>
                ))}
              </div>
            ) : masters.length === 0 ? (
              <p className="py-12 text-center text-[#aaa0a5]">
                {t("Информация о мастерах скоро появится.")}
              </p>
            ) : shownMasters.length === 0 ? (
              <p className="py-12 text-center text-[#aaa0a5]">
                {t("Мастеров этой специализации пока нет.")}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:gap-7 lg:grid-cols-4">
                {visibleMasters.map((master) => {
                  const photo = masterPhoto(master)

                  return (
                    <div key={master.id} className="group min-w-0">
                      <div className="relative aspect-[3/4] overflow-hidden rounded-[1.15rem] bg-[#302c30]">
                        {photo ? (
                          <ImageWithFallback
                            src={photo}
                            alt={masterName(master)}
                            className="size-full object-cover grayscale-[35%] transition-all duration-700 group-hover:scale-[1.04] group-hover:grayscale-0 pointer-coarse:grayscale-0"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-[#c6a66b]/50">
                            <UserCircle2 className="size-24 stroke-[0.8]" />
                          </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#100d0d]/65 to-transparent opacity-80" />
                      </div>

                      <div className="pt-5">
                        <span className="mb-3 block h-px w-8 bg-[#c6a66b] transition-all duration-500 group-hover:w-14" />

                        <h3 className="font-serif text-xl leading-tight text-[#f3f0eb] transition-colors duration-300 group-hover:text-[#e4c98f]">
                          {masterName(master)}
                        </h3>

                        {masterRole(master) && (
                          <p className="mt-2 text-xs tracking-wide text-[#aaa0a5]">
                            {masterRole(master)}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Работы мастеров */}
      <section
        className="relative isolate overflow-hidden bg-[#100d0d] text-[#f3f0eb]"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, #100d0d 0%, #100d0d 65%, #131114 80%, #171619 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(198,166,107,0.045),transparent_60%)]" />

        <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28 xl:px-12">
          <Reveal>
            <div className="mb-12 md:mb-14">
              <span className="mb-5 flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
                <span className="h-px w-9 bg-[#c6a66b]" />
                {t("Портфолио Allure")}
                <span className="h-px w-9 bg-[#c6a66b]" />
              </span>

              <h2 className="text-center font-serif text-4xl leading-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
                {t("Эстетика")}
                <br />
                <span className="italic text-[#d99aae]">
                  {t("в деталях.")}
                </span>
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-7 text-[#aaa0a5] md:text-base">
                {t("Несколько историй, которыми мы гордимся.")}
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            {loadingWorks ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-[4/5] animate-pulse rounded-2xl bg-[#242326]"
                  />
                ))}
              </div>
            ) : works.length > 0 ? (
              <WorksSlider works={works} />
            ) : (
              <p className="py-10 text-center text-[#aaa0a5]">
                {t("Работы мастеров скоро появятся.")}
              </p>
            )}
          </Reveal>
        </div>
      </section>

      <ReviewsPreview />

      {/* FAQ */}
      <Reveal>
        <div className="relative">
          <FaqSection />

          <div className="allure-hero-frame absolute inset-4 md:inset-7 rounded-[1.75rem] border border-[#c6a66b]/35 pointer-events-none" />
        </div>
      </Reveal>

      {/* Как добраться */}
      <Reveal>
        <div className="relative">
          <LocationSection />

          <div className="allure-hero-frame absolute inset-4 md:inset-7 rounded-[1.75rem] border border-[#c6a66b]/35 pointer-events-none" />
        </div>
      </Reveal>
    </div>
  )
}
