import { NavLink, useOutletContext } from "react-router"
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Star,
} from "lucide-react"

import { t } from "@/lib/text"
import { Breadcrumbs } from "../components/Breadcrumbs"
import { LocationSection } from "../components/LocationSection"

const images = {
  hero: "/about/hero.png",
  portrait: "/about/story.png",
  interior: "/about/interior.png",
  detail: "/about/detail.png",
}

export function AboutPage() {
  const { openBooking } = useOutletContext<{
    openBooking: () => void
  }>()

  return (
    <main className="min-h-screen overflow-hidden bg-[#171619] text-[#f3f0eb]">

      {/* HERO */}
      <section className="relative min-h-[720px] overflow-hidden bg-[#211f22] md:min-h-[780px]">
        <div className="absolute inset-0">
          <img
            src={images.hero}
            alt={t("Интерьер салона красоты")}
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171619] via-[#171619]/85 to-[#171619]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171619] via-transparent to-[#171619]/30" />
        </div>

        <div className="relative mx-auto flex min-h-[720px] max-w-7xl flex-col px-6 pb-20 pt-8 md:min-h-[780px] md:px-12">
          <Breadcrumbs
            items={[
              { label: t("Главная"), to: "/" },
              { label: t("О нас") },
            ]}
          />

          <div className="flex flex-1 items-center">
            <div className="max-w-3xl py-20">
              <span className="mb-8 inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.32em] text-[#c6a66b]">
                <span className="h-px w-10 bg-[#c6a66b]" />
                ALLURE BEAUTY SALON
              </span>

              <h1 className="font-serif text-5xl leading-[1.08] tracking-tight text-[#f3f0eb] sm:text-6xl md:text-7xl lg:text-[88px]">
                Красота
                <br />
                начинается
                <br />
                <span className="italic text-[#d99aae]">
                  с ощущения себя.
                </span>
              </h1>

              <p className="mt-8 max-w-lg text-sm leading-8 text-[#d0c8cb] md:text-base">
                {t(
                  "Allure — пространство, в котором профессиональный уход встречается с атмосферой спокойствия, внимания и красоты.",
                )}
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <button
                  onClick={openBooking}
                  className="allure-booking-cta group inline-flex items-center gap-3 rounded-full bg-[#c6a66b] px-8 py-4 text-xs font-semibold uppercase tracking-wider text-[#171619] transition-all duration-300 hover:bg-[#d4b77e]"
                >
                  {t("Записаться")}
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </button>

                <a
                  href="#our-story"
                  className="inline-flex items-center gap-3 text-xs uppercase tracking-wider text-[#e2dadd] transition-colors hover:text-[#e4c98f]"
                >
                  {t("Наша история")}
                  <ArrowDown className="size-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between border-t border-white/15 pt-5">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#aaa0a5]">
              BEAUTY · CARE · EXPERIENCE
            </span>
            <span className="font-serif text-sm italic text-[#c6a66b]">
              Kemerovo
            </span>
          </div>
        </div>
      </section>

      {/* Наша история */}
      <section
        id="our-story"
        className="relative mx-auto max-w-7xl px-6 py-24 md:px-12 md:py-36"
      >
        <div className="grid items-center gap-14 md:grid-cols-[0.9fr_1.1fr] md:gap-24">

          <div className="relative mx-auto w-full max-w-[470px]">
            <div className="absolute -left-5 -top-5 h-full w-full rounded-[2px] border border-[#c6a66b]/25 md:-left-7 md:-top-7" />

            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src={images.portrait}
                alt={t("Атмосфера красоты и ухода")}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            </div>

            <div className="absolute -bottom-8 -right-3 max-w-[210px] border border-[#c6a66b]/25 bg-[#211f22] px-6 py-5 md:-right-12">
              <span className="block font-serif text-3xl italic text-[#d99aae]">
                Allure
              </span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.2em] text-[#aaa0a5]">
                Beauty is a feeling
              </span>
            </div>
          </div>

          <div className="max-w-xl">
            <span className="mb-6 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#c6a66b]">
              <span className="h-px w-8 bg-[#c6a66b]" />
              {t("Наша история")}
            </span>

            <h2 className="font-serif text-4xl leading-tight md:text-5xl lg:text-6xl">
              Больше, чем
              <br />
              <span className="italic text-[#d99aae]">
                просто салон.
              </span>
            </h2>

            <div className="mt-9 space-y-5 text-sm leading-8 text-[#aaa0a5] md:text-base">
              <p>
                {t(
                  "Allure открылся с простой идеей: каждый гость должен чувствовать себя особенным. Мы хотели создать место, куда приходят не только за услугой, но и за временем для себя.",
                )}
              </p>

              <p>
                {t(
                  "Мы объединили команду специалистов, которые любят своё дело, и создали пространство, где профессионализм сочетается с искренней заботой.",
                )}
              </p>

              <p>
                {t(
                  "Стрижки и окрашивание, маникюр, уход за кожей и массаж — каждое направление объединяет наше стремление к качеству и вниманию к индивидуальности.",
                )}
              </p>
            </div>

            <div className="mt-10 flex items-center gap-4">
              <span className="h-px w-12 bg-[#c6a66b]" />
              <span className="font-serif text-lg italic text-[#e4c98f]">
                {t("Ваше время. Ваша красота. Ваш Allure.")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Пространство */}
      <section className="mx-auto max-w-7xl px-6 py-24 md:px-12 md:py-36">
        <div className="grid gap-12 md:grid-cols-[0.75fr_1.25fr] md:items-center md:gap-20">
          <div>
            <span className="mb-6 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#c6a66b]">
              <span className="h-px w-8 bg-[#c6a66b]" />
              {t("Наше пространство")}
            </span>

            <h2 className="font-serif text-4xl leading-tight md:text-5xl">
              Место,
              <br />
              где можно
              <br />
              <span className="italic text-[#d99aae]">
                выдохнуть.
              </span>
            </h2>

            <p className="mt-7 text-sm leading-8 text-[#aaa0a5] md:text-base">
              {t(
                "Мы уделяем внимание не только красоте, но и атмосфере. Здесь можно замедлиться, отвлечься от повседневных забот и посвятить время себе.",
              )}
            </p>

            <div className="mt-9 flex items-center gap-3 text-xs uppercase tracking-wider text-[#e4c98f]">
              <Star className="size-4 fill-[#c6a66b] text-[#c6a66b]" />
              {t("Пространство для вашей красоты")}
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[5/4] overflow-hidden">
              <img
                src={images.interior}
                alt={t("Интерьер и пространство салона")}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            </div>

            <div className="absolute -bottom-8 -left-5 hidden aspect-[3/4] w-1/3 overflow-hidden border-4 border-[#171619] md:block">
              <img
                src={images.detail}
                alt={t("Детали beauty-ухода")}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <span className="absolute -right-2 -top-5 font-serif text-6xl italic text-[#c6a66b]/30 md:-right-8 md:text-8xl">
              A.
            </span>
          </div>
        </div>
      </section>

      {/* Команда */}
      <section className="relative overflow-hidden border-y border-[#c6a66b]/15 bg-[#211f22] px-6 py-24 text-center md:px-12 md:py-32">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(217,154,174,0.09),transparent_55%)]" />

        <div className="relative mx-auto max-w-3xl">
          <span className="mb-6 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#c6a66b]">
            <span className="h-px w-8 bg-[#c6a66b]" />
            {t("Люди, создающие Allure")}
            <span className="h-px w-8 bg-[#c6a66b]" />
          </span>

          <h2 className="font-serif text-4xl leading-tight md:text-6xl">
            За каждой деталью
            <br />
            <span className="italic text-[#d99aae]">
              стоят люди.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-[#aaa0a5] md:text-base">
            {t(
              "Познакомьтесь с нашей командой. Выберите мастера, которому сможете доверить свою красоту и настроение.",
            )}
          </p>

          <NavLink
            to="/masters"
            className="group mt-10 inline-flex items-center gap-4 rounded-full border border-[#c6a66b]/50 px-8 py-4 text-xs font-medium uppercase tracking-wider text-[#e4c98f] transition-all duration-300 hover:bg-[#c6a66b] hover:text-[#171619]"
          >
            {t("Познакомиться с мастерами")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </NavLink>
        </div>
      </section>

      {/* Локация */}
      <LocationSection />

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#171619] px-6 py-24 text-center md:py-32">
        <div className="pointer-events-none absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c6a66b]/[0.045] blur-3xl" />

        <div className="relative mx-auto max-w-2xl">
          <span className="font-serif text-2xl italic text-[#d99aae]">
            Allure Beauty Salon
          </span>

          <h2 className="mt-5 font-serif text-4xl leading-tight md:text-6xl">
            Время посвятить
            <br />
            <span className="italic text-[#e4c98f]">
              его себе.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-[#aaa0a5]">
            {t(
              "Будем рады видеть вас в Allure. Позвольте себе немного заботы и внимания.",
            )}
          </p>

          <button
            onClick={openBooking}
            className="allure-booking-cta group mt-9 inline-flex items-center gap-3 rounded-full bg-[#c6a66b] px-10 py-4 text-xs font-semibold uppercase tracking-wider text-[#171619] transition-all duration-300 hover:bg-[#d4b77e]"
          >
            {t("Записаться")}
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </button>
        </div>
      </section>

    </main>
  )
}
