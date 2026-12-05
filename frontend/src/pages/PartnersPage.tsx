// pages/PartnersPage.tsx
import { Heart, Megaphone, Package, Truck, ArrowUpRight } from "lucide-react"

const PARTNERS_EMAIL = "partners@allure-salon.example"

const COOPERATION = [
  {
    icon: Package,
    title: "Косметические бренды",
    text: "Презентуем вашу продукцию клиентам и используем её в процедурах, если она подходит нашим стандартам качества.",
  },
  {
    icon: Truck,
    title: "Поставщики",
    text: "Работаем с надёжными поставщиками профессиональной косметики, инструментов и расходных материалов.",
  },
  {
    icon: Megaphone,
    title: "Блогеры и медиа",
    text: "Приглашаем к совместным проектам, обзорам процедур и мероприятиям салона.",
  },
  {
    icon: Heart,
    title: "Социальные проекты",
    text: "Поддерживаем благотворительные акции и местные инициативы вместе с партнёрами.",
  },
]

// Вымышленные названия — замени на настоящих партнёров перед публикацией
const PARTNERS = [
  { name: "Lumière Cosmetics", category: "Косметика" },
  { name: "Silk & Co", category: "Уход за волосами" },
  { name: "Nail Studio Pro", category: "Материалы для маникюра" },
  { name: "Aroma Garden", category: "Массажные масла" },
  { name: "Glow Magazine", category: "Медиапартнёр" },
  { name: "Beauty Supply", category: "Оборудование" },
]

export function PartnersPage() {
  return (
    <div className="allure-site flex-1 bg-[#100d0d] pb-24 text-[#f3f0eb]">
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-[#c6a66b]/20 bg-[#171619] px-6 py-20 text-center md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(198,166,107,0.12),transparent_65%)]" />

        <div className="relative mx-auto max-w-3xl">
          <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-[#d99aae]">
            Allure Beauty Salon
          </p>

          <h1 className="mb-5 font-serif text-4xl font-normal leading-tight text-[#f3f0eb] md:text-5xl">
            Вместе к <span className="italic text-[#c6a66b]">новому</span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-7 text-[#b8b0a8] md:text-base">
            Allure открыт к сотрудничеству. Расскажите, как мы можем быть полезны
            друг другу, и мы вместе придумаем формат партнёрства.
          </p>

          <div className="mx-auto mt-8 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#c6a66b]/60" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#c6a66b]">
              Открыты к сотрудничеству
            </p>
            <span className="h-px w-8 bg-[#c6a66b]/60" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pt-14 md:px-8 md:pt-20">
        {/* Форматы сотрудничества */}
        <section>
          <div className="mb-9 text-center">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#d99aae]">
              Возможности
            </p>

            <h2 className="font-serif text-3xl font-normal text-[#f3f0eb] md:text-4xl">
              Как мы можем сотрудничать
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#817a74]">
              Мы ценим взаимовыгодные отношения и всегда готовы рассмотреть
              интересные идеи и новые предложения.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {COOPERATION.map((item, index) => (
              <article
                key={item.title}
                className="group relative overflow-hidden rounded-2xl border border-[#c6a66b]/15 bg-[#171619] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c6a66b]/40 md:p-8"
              >
                <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-[#c6a66b]/[0.04] blur-2xl transition-colors duration-300 group-hover:bg-[#c6a66b]/[0.09]" />

                <div className="relative">
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex size-12 items-center justify-center rounded-full border border-[#c6a66b]/30 bg-[#c6a66b]/[0.07] text-[#c6a66b] transition-colors duration-300 group-hover:border-[#d99aae]/40 group-hover:text-[#d99aae]">
                      <item.icon className="size-5 stroke-[1.5]" />
                    </div>

                    <span className="font-serif text-sm tracking-wider text-[#c6a66b]/50">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mb-3 font-serif text-xl font-normal text-[#f3f0eb] md:text-2xl">
                    {item.title}
                  </h3>

                  <p className="text-sm leading-7 text-[#a9a19a]">
                    {item.text}
                  </p>

                  <div className="mt-7 h-px w-12 bg-[#c6a66b]/40 transition-all duration-300 group-hover:w-20 group-hover:bg-[#d99aae]/60" />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Партнёры */}
        <section className="mt-20 md:mt-24">
          <div className="mb-10 text-center">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#d99aae]">
              Сотрудничество
            </p>

            <h2 className="font-serif text-3xl font-normal text-[#f3f0eb] md:text-4xl">
              Наши партнёры
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#817a74]">
              Компании и проекты, с которыми мы разделяем стремление к качеству
              и развитию.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5">
            {PARTNERS.map((partner) => (
              <article
                key={partner.name}
                className="group relative flex min-h-[175px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#c6a66b]/15 bg-[#171619] px-5 py-9 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#c6a66b]/40 hover:bg-[#1c1a1d]"
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(198,166,107,0.035),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                <p className="relative mb-5 text-[9px] font-medium uppercase tracking-[0.35em] text-[#c6a66b]/65 transition-colors duration-300 group-hover:text-[#d99aae]">
                  Partner
                </p>

                <h3 className="relative font-serif text-xl font-normal leading-snug tracking-wide text-[#f3f0eb] transition-colors duration-300 group-hover:text-[#d9bd8c]">
                  {partner.name}
                </h3>

                <div className="relative my-4 h-px w-9 bg-[#c6a66b]/45 transition-all duration-300 group-hover:w-14 group-hover:bg-[#d99aae]/60" />

                <p className="relative text-xs tracking-wide text-[#91877f]">
                  {partner.category}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Контакт */}
        <section className="relative mt-20 overflow-hidden rounded-2xl border border-[#c6a66b]/25 bg-[#171619] px-6 py-12 text-center md:mt-24 md:px-12 md:py-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(198,166,107,0.09),transparent_70%)]" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full border border-[#c6a66b]/35 bg-[#c6a66b]/[0.07] text-[#c6a66b]">
              <Heart className="size-6 stroke-[1.4]" />
            </div>

            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#d99aae]">
              Давайте знакомиться
            </p>

            <h2 className="font-serif text-3xl font-normal text-[#f3f0eb] md:text-4xl">
              Хотите стать партнёром?
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#a9a19a]">
              Напишите нам коротко о себе и о том, какое сотрудничество вас
              интересует. Мы ответим в течение нескольких рабочих дней.
            </p>

            <a
              href={`mailto:${PARTNERS_EMAIL}?subject=${encodeURIComponent(
                "Предложение о сотрудничестве",
              )}`}
              className="group mt-8 inline-flex items-center justify-center gap-3 rounded-full border border-[#c6a66b] bg-[#c6a66b] px-8 py-3.5 text-sm font-medium text-[#171619] transition-all duration-300 hover:border-[#d99aae] hover:bg-[#d99aae]"
            >
              Написать нам
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </section>
      </main>
    </div>
  )
}