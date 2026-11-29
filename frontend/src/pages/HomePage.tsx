import { t } from "@/lib/i18n"
import { useEffect, useState } from "react"
import { NavLink, useOutletContext } from "react-router"
import heroPhoto from "@/imports/back.png"
import {
  ArrowRight,
  Droplets,
  Scissors,
  Sparkles,
  UserCircle2,
  type LucideIcon,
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

// --- Типы (подправьте под реальные поля сериализаторов) ---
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

// --- Вспомогательные функции ---

// DRF может вернуть либо массив, либо { count, next, previous, results: [...] }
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

// Подбор иконки по названию/категории услуги
function iconForService(service: Service): LucideIcon {
  const key = `${service.name ?? ""} ${service.category ?? ""}`.toLowerCase()
  if (key.includes("волос") || key.includes("стриж") || key.includes("окраш"))
    return Scissors
  if (key.includes("ногт") || key.includes("маник") || key.includes("педик"))
    return Sparkles
  if (key.includes("массаж")) return UserCircle2
  if (key.includes("кож") || key.includes("чистк") || key.includes("пилин"))
    return Droplets
  return Sparkles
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

/** Специализации мастера: «Барбер, массажист» -> ["Барбер", "Массажист"] — фильтр находит его по каждой */
function specialties(m: Master): string[] {
  return (m.role || m.position || m.specialization || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1))
}

// Замените картинки на настоящие фото работ из @/imports/works/..., когда они будут
const WORKS: Work[] = [
  { image: heroPhoto, title: "Окрашивание в холодный блонд", master: "Елена Ростова" },
  { image: heroPhoto, title: "Уход за лицом", master: "София Лин" },
  { image: heroPhoto, title: "Маникюр с дизайном", master: "Злата Кравцова" },
  { image: heroPhoto, title: "Расслабляющий массаж", master: "Богдан Тарасов" },
]

const API_BASE = "/api"

export function HomePage() {
  const { openBooking } = useOutletContext<{ openBooking: () => void }>()

  const [services, setServices] = useState<Service[]>([])
  const [masters, setMasters] = useState<Master[]>([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [loadingMasters, setLoadingMasters] = useState(true)
  const [specialty, setSpecialty] = useState<string | null>(null) // ключ в нижнем регистре, null — все
  const [activeServiceIndex, setActiveServiceIndex] = useState(0)

  useEffect(() => {
    if (services.length < 2) return
    const timer = window.setInterval(() => {
      setActiveServiceIndex((current) => (current + 1) % services.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [services.length])

  // кнопки фильтра: уникальные специализации без учёта регистра, в порядке появления
  const specialtyOptions = new Map<string, string>()
  for (const m of masters)
    for (const s of specialties(m))
      if (!specialtyOptions.has(s.toLowerCase())) specialtyOptions.set(s.toLowerCase(), s)
  const shownMasters = specialty
    ? masters.filter((m) => specialties(m).some((s) => s.toLowerCase() === specialty))
    : masters
  const chipCls = (active: boolean) =>
    `px-5 py-2 rounded-full text-sm font-medium border transition-colors ${
      active
        ? "bg-gold text-white border-gold shadow-sm"
        : "bg-white text-muted-foreground border-rose-200 hover:border-gold/50 hover:text-gold"
    }`

  useEffect(() => {
    let alive = true

    fetch(`${API_BASE}/services/`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        if (alive) setServices(unwrapList<Service>(data))
      })
      .catch((err) => console.error("Не удалось загрузить услуги:", err))
      .finally(() => {
        if (alive) setLoadingServices(false)
      })

    fetch(`${API_BASE}/employees/`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        if (alive) setMasters(unwrapList<Master>(data))
      })
      .catch((err) => console.error("Не удалось загрузить мастеров:", err))
      .finally(() => {
        if (alive) setLoadingMasters(false)
      })

    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="allure-home flex flex-col flex-1">
      <ClosureBanner />

      {/* Luxury editorial hero */}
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
              {t("Искусство")}<br />
              <span className="italic text-[#d99aae]">{t("быть собой.")}</span>
            </h1>
            <p className="max-w-xl text-[#f3f0eb]/85 text-base md:text-lg leading-relaxed mb-10">
              {t("Пространство красоты, где внимание к деталям, мастерство и забота превращают каждый визит в особенный ритуал.")}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={openBooking}
                className="inline-flex items-center justify-center rounded-full bg-[#f3f0eb] text-[#171719] px-8 py-3.5 text-sm font-semibold hover:bg-[#d99aae] transition-colors duration-300"
              >
                {t("Записаться")}
              </button>
              <NavLink
                to="/services"
                className="inline-flex items-center gap-2 rounded-full border border-[#c6a66b]/70 text-[#f3f0eb] px-7 py-3.5 text-sm hover:bg-[#c6a66b]/15 transition-colors"
              >
                {t("Наши услуги")} <ArrowRight className="size-4 text-[#c6a66b]" />
              </NavLink>
            </div>
          </div>
          <div className="hidden md:block absolute right-[9%] bottom-16 max-w-[230px] border-l border-[#c6a66b]/70 pl-5 text-[#f3f0eb]/85">
            <p className="font-serif text-xl mb-2">{t("Красота в деталях")}</p>
            <p className="text-xs leading-relaxed text-[#f3f0eb]/65">
              {t("Персональный подход и эстетика, которая начинается с заботы о себе.")}
            </p>
          </div>
        </div>
      </section>

      <PromotionsSection onBook={openBooking} />

      {/* Services Preview */}
      <section className="allure-services-section section-y bg-pearl relative">
        <div className="allure-services-inner max-w-none w-full mx-auto px-10 md:px-12 xl:px-16 relative z-10">
          <Reveal>
            <div className="flex flex-col md:flex-row items-end justify-between mb-12 md:mb-16 gap-6">
              <div>
                <h2 className="section-title mb-4">{t("Наши услуги")}</h2>
                <p className="section-lead">
                  {t("Тщательно подобранные процедуры, которые подчеркнут вашу естественную красоту и подарят полное расслабление.")}
                </p>
              </div>
              <NavLink
                to="/services"
                className="text-gold-dark font-medium flex items-center gap-2 hover:gap-3 transition-all hover:text-gold-hover"
              >
                {t("Все услуги")} <ArrowRight className="size-4" />
              </NavLink>
            </div>
          </Reveal>

          {loadingServices ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center text-center p-8 rounded-3xl bg-white border border-rose-100 animate-pulse"
                >
                  <div className="size-16 rounded-full bg-rose-50 mb-6" />
                  <div className="h-5 w-24 bg-rose-50 rounded mb-2" />
                  <div className="h-3 w-32 bg-rose-50 rounded" />
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t("Услуги скоро появятся.")}
            </p>
          ) : (
            <div className="allure-services-showcase grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-12 items-stretch">
              <div className="flex flex-col gap-3">
                {services.map((service, i) => {
                  const Icon = iconForService(service)
                  const active = activeServiceIndex === i
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onMouseEnter={() => setActiveServiceIndex(i)}
                      onFocus={() => setActiveServiceIndex(i)}
                      onClick={() => setActiveServiceIndex(i)}
                      aria-pressed={active}
                      className={`allure-service-choice group w-full flex items-center gap-4 text-left rounded-2xl px-5 py-5 border transition-all duration-300 ${active ? "is-active" : ""}`}
                    >
                      <span className="size-12 shrink-0 rounded-full flex items-center justify-center transition-colors">
                        <Icon className="size-6 stroke-[1.5]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-serif text-lg md:text-xl">{t(service.name)}</span>
                        {service.description && <span className="block text-sm mt-1 service-description">{service.description}</span>}
                      </span>
                      <ArrowRight className="size-4 shrink-0 service-arrow" />
                    </button>
                  )
                })}
              </div>
              <div className="allure-services-image relative min-h-[320px] lg:min-h-[520px] overflow-hidden rounded-[1.5rem] border">
                <ImageWithFallback
                  key={services[activeServiceIndex]?.id ?? "service-preview"}
                  src={services[activeServiceIndex]?.image || heroPhoto}
                  alt={services[activeServiceIndex]?.name || t("Наши услуги")}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100d0d]/85 via-[#100d0d]/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                  <p className="text-xs tracking-[0.24em] uppercase text-[#e5c995] mb-2">{t("Allure Beauty Salon")}</p>
                  <h3 className="font-serif text-2xl md:text-3xl text-white">{t(services[activeServiceIndex]?.name || "Наши услуги")}</h3>
                  {services[activeServiceIndex]?.description && <p className="text-sm text-white/80 mt-2 max-w-xl">{services[activeServiceIndex].description}</p>}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Meet the Masters */}
      <section className="section-y bg-rose-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12 md:mb-16">
              <h2 className="section-title mb-4">{t("Наши мастера")}</h2>
              <p className="section-lead mx-auto">
                {t("Команда титулованных профессионалов, готова воплотить вашу идею.")}
              </p>
            </div>
          </Reveal>

          {masters.length >= 2 && specialtyOptions.size >= 2 && (
            <div
              className="flex flex-wrap justify-center gap-2 -mt-8 mb-12"
              role="group"
              aria-label={t("Специализация мастера")}
            >
              <button onClick={() => setSpecialty(null)} aria-pressed={specialty === null} className={chipCls(specialty === null)}>
                {t("Все")}
              </button>
              {[...specialtyOptions].map(([key, label]) => (
                <button key={key} onClick={() => setSpecialty(key)} aria-pressed={specialty === key} className={chipCls(specialty === key)}>
                  {t(label)}
                </button>
              ))}
            </div>
          )}

          {/* карусель оборачиваем целиком: карточки лежат в горизонтальной прокрутке */}
          <Reveal delay={100}>
            {loadingMasters ? (
              <div className="flex overflow-x-auto pb-10 -mx-6 px-6 gap-8 snap-x hide-scrollbar">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="snap-center shrink-0 w-[280px] flex flex-col items-center animate-pulse"
                  >
                    <div className="size-48 rounded-full bg-rose-100 mb-6" />
                    <div className="h-6 w-40 bg-rose-100 rounded mb-2" />
                    <div className="h-4 w-32 bg-rose-100 rounded" />
                  </div>
                ))}
              </div>
            ) : masters.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                {t("Информация о мастерах скоро появится.")}
              </p>
            ) : (
              <div className="flex overflow-x-auto pb-10 -mx-6 px-6 gap-8 snap-x hide-scrollbar">
                {shownMasters.map((master) => {
                  const photo = masterPhoto(master)
                  return (
                    <div
                      key={master.id}
                      className="snap-center shrink-0 w-[280px] flex flex-col items-center group cursor-pointer"
                    >
                      <div className="size-48 rounded-full p-3 border-2 border-transparent group-hover:border-gold transition-colors duration-500 mb-6">
                        <div className="size-full rounded-full overflow-hidden bg-rose-100 relative">
                          {photo ? (
                            <ImageWithFallback
                              src={photo}
                              alt={masterName(master)}
                              className="size-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 pointer-coarse:grayscale-0 pointer-coarse:opacity-100 transition-all duration-500"
                            />
                          ) : (
                            <div className="size-full flex items-center justify-center text-rose-300">
                              <UserCircle2 className="size-20 stroke-[1]" />
                            </div>
                          )}
                        </div>
                      </div>
                      <h3 className="text-2xl font-serif text-foreground mb-1 group-hover:text-gold-dark transition-colors">
                        {masterName(master)}
                      </h3>
                      {masterRole(master) && (
                        <p className="text-sm font-medium text-gold-dark">
                          {masterRole(master)}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Reveal>

          <div className="text-center mt-4">
            <NavLink
              to="/masters"
              className="inline-block px-8 py-3 rounded-full border-2 border-gold text-gold-dark font-medium hover:bg-gold hover:text-white transition-colors"
            >
              {t("Вся команда")}
            </NavLink>
          </div>
        </div>
      </section>

      {/* Работы мастеров */}
      <section className="section-y bg-pearl">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12 md:mb-16">
              <h2 className="section-title mb-4">{t("Работы наших мастеров")}</h2>
              <p className="section-lead mx-auto">
                {t("Несколько историй, которыми мы гордимся.")}
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <WorksSlider works={WORKS} />
          </Reveal>
        </div>
      </section>

      <ReviewsPreview />

      {/* FAQ */}
      <Reveal>
        <FaqSection />
      </Reveal>

      {/* Как добраться */}
      <Reveal>
        <LocationSection />
      </Reveal>
    </div>
  )
}