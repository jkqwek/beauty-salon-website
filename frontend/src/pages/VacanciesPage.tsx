// pages/VacanciesPage.tsx
import { Briefcase, Check, Mail, ArrowUpRight } from "lucide-react"

const HR_EMAIL = "hr@allure-salon.example"

const VACANCIES = [
  {
    title: "Стилист-колорист",
    schedule: "Сменный график, 2/2",
    requirements: [
      "Опыт работы от 2 лет",
      "Владение современными техниками окрашивания",
      "Портфолио работ",
    ],
    conditions: [
      "Современное оборудование и профессиональная косметика",
      "Поток клиентов от салона",
      "Обучение и повышение квалификации",
    ],
  },
  {
    title: "Мастер маникюра и педикюра",
    schedule: "Сменный график, 2/2",
    requirements: [
      "Опыт работы от 1 года",
      "Умение работать с гель-лаком и дизайном",
      "Соблюдение санитарных норм",
    ],
    conditions: [
      "Оборудованное рабочее место",
      "Онлайн-запись клиентов через сайт",
      "Дружный коллектив",
    ],
  },
  {
    title: "Администратор",
    schedule: "Полный день",
    requirements: [
      "Грамотная речь и коммуникабельность",
      "Уверенное пользование ПК",
      "Ответственность и аккуратность",
    ],
    conditions: [
      "Стабильная занятость",
      "Работа в приятной атмосфере",
      "Возможность карьерного роста",
    ],
  },
  {
    title: "Массажист",
    schedule: "Гибкий график",
    requirements: [
      "Профильное образование или сертификат",
      "Опыт работы от 1 года",
      "Знание классических техник массажа",
    ],
    conditions: [
      "Отдельный оборудованный кабинет",
      "Постоянные клиенты",
      "Возможность вести собственное направление",
    ],
  },
]

export function VacanciesPage() {
  return (
    <main className="allure-site flex-1 bg-[#100d0d] text-[#f3f0eb]">

      {/* Hero */}
      <header className="relative overflow-hidden border-b border-[#c6a66b]/20 bg-[#171619] px-6 py-20 text-center md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(198,166,107,0.12),transparent_65%)]" />

        <div className="relative mx-auto max-w-3xl">
          <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-[#c6a66b]">
            Allure Beauty Salon
          </p>

          <h1 className="mb-5 font-serif text-4xl font-normal leading-tight text-[#f3f0eb] md:text-5xl">
            Работа, которая{" "}
            <span className="italic text-[#d99aae]">вдохновляет.</span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-7 text-[#b8b0a8] md:text-base">
            Мы создаём пространство красоты и ищем людей, которые разделяют
            нашу любовь к своему делу. Возможно, именно вас не хватает команде Allure.
          </p>

          <div className="mx-auto mt-8 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#c6a66b]/60" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#c6a66b]">
              Присоединяйтесь к нашей команде
            </p>
            <span className="h-px w-8 bg-[#c6a66b]/60" />
          </div>
        </div>
      </header>

      {/* VACANCIES */}
      <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <div className="mb-12 flex flex-col gap-3 md:mb-14">
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
            Станьте частью команды
          </span>

          <h2 className="font-serif text-3xl text-[#f3f0eb] md:text-4xl">
            Актуальные вакансии
          </h2>

          <p className="max-w-xl text-sm leading-6 text-[#938b88]">
            Выберите подходящее направление и узнайте больше об условиях работы.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {VACANCIES.map((vacancy, index) => (
            <article
              key={vacancy.title}
              className="group relative overflow-hidden rounded-2xl border border-[#c6a66b]/15 bg-[#171619] p-6 !shadow-none transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#c6a66b]/40 hover:!shadow-none md:p-8"
              style={{
                animation: `vacancyAppear 0.6s ease-out ${index * 0.12}s both`,
              }}
            >
              {/* Декоративный элемент */}
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#c6a66b]/[0.035] blur-3xl transition-all duration-500 group-hover:bg-[#c6a66b]/[0.09] group-hover:scale-125" />

              <div className="relative">
                {/* Заголовок */}
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="font-serif text-2xl text-[#f3f0eb] transition-colors duration-300 group-hover:text-[#d99aae] md:text-3xl">
                      {vacancy.title}
                    </h3>

                    <div className="mt-3 flex items-center gap-2 text-sm text-[#aaa3a0]">
                      <Briefcase className="size-4 text-[#c6a66b]" />
                      {vacancy.schedule}
                    </div>
                  </div>

                  <a
                    href={`mailto:${HR_EMAIL}?subject=${encodeURIComponent(
                      `Отклик на вакансию: ${vacancy.title}`,
                    )}`}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-[#c6a66b]/40 px-6 py-3 text-xs font-medium text-[#c6a66b] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b] hover:text-[#171619] md:self-center"
                  >
                    <Mail className="size-4" />
                    Откликнуться
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </a>
                </div>

                <div className="my-7 h-px bg-[#c6a66b]/10 transition-colors duration-300 group-hover:bg-[#c6a66b]/20" />

                {/* Информация */}
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
                  <div>
                    <h4 className="mb-5 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c6a66b]">
                      Требования
                    </h4>

                    <ul className="flex flex-col gap-3">
                      {vacancy.requirements.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm leading-6 text-[#c5bfbb]"
                        >
                          <Check className="mt-1 size-4 shrink-0 text-[#d99aae]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="mb-5 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c6a66b]">
                      Условия работы
                    </h4>

                    <ul className="flex flex-col gap-3">
                      {vacancy.conditions.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm leading-6 text-[#c5bfbb]"
                        >
                          <Check className="mt-1 size-4 shrink-0 text-[#c6a66b]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="relative overflow-hidden border-t border-[#c6a66b]/15 bg-[#171619]">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#c6a66b]/[0.04] blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-6 py-20 text-center md:py-24">
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
            Открыты новым возможностям
          </span>

          <h2 className="mt-5 font-serif text-3xl text-[#f3f0eb] md:text-5xl">
            Не нашли подходящую
            <br />
            <span className="italic text-[#d99aae]">вакансию?</span>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-[#aaa3a0]">
            Даже если сейчас нет подходящей позиции, мы будем рады
            познакомиться с вами. Расскажите о своём опыте и отправьте резюме.
          </p>

          <a
            href={`mailto:${HR_EMAIL}?subject=${encodeURIComponent("Резюме — команда Allure")}`}
            className="mt-9 inline-flex items-center gap-3 rounded-full border border-[#c6a66b]/50 px-8 py-4 text-xs font-medium uppercase tracking-wider text-[#c6a66b] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b] hover:text-[#171619]"
          >
            <Mail className="size-4" />
            Отправить резюме
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </a>

          <p className="mt-7 text-xs text-[#817976]">
            Или напишите нам напрямую:{" "}
            <a
              href={`mailto:${HR_EMAIL}`}
              className="text-[#c6a66b] transition-colors hover:text-[#d99aae]"
            >
              {HR_EMAIL}
            </a>
          </p>
        </div>
      </section>

      {/* Анимация появления карточек */}
      <style>{`
        @keyframes vacancyAppear {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          article[style*="vacancyAppear"] {
            animation: none !important;
          }
        }
      `}</style>
    </main>
  )
}