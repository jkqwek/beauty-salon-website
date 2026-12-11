
import { t } from "@/lib/text"
import { MapPin, Clock } from "lucide-react"

export function LocationSection() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[#211f22] text-[#f3f0eb]"
      style={{
        backgroundImage:
          "linear-gradient(to bottom, #211f22 0%, #211f22 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_50%,rgba(198,166,107,0.06),transparent_55%)]" />

      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-6 sm:py-16 md:px-10 md:py-28 xl:px-12">
        <div className="mb-8 px-4 sm:mb-12 sm:px-0">
          <span className="mb-4 flex items-center gap-2.5 text-[9px] font-medium uppercase tracking-[0.22em] text-[#c6a66b] sm:mb-5 sm:gap-3 sm:text-[10px] sm:tracking-[0.28em]">
            <span className="h-px w-7 bg-[#c6a66b] sm:w-9" />
            {t("Ждём вас в Allure")}
          </span>

          <h2 className="font-serif text-3xl leading-[1.08] tracking-tight text-[#f3f0eb] sm:text-4xl md:text-5xl lg:text-6xl">
            {t("Как нас")}
            <br />
            <span className="italic text-[#d99aae]">
              {t("найти.")}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-stretch lg:gap-14">
          <div className="flex min-w-0 flex-col justify-center px-4 sm:px-0">
            <p className="mb-7 max-w-md text-[13px] leading-6 text-[#aaa0a5] sm:mb-10 sm:text-sm sm:leading-7 md:text-base">
              {t(
                "Будем рады видеть вас в пространстве Allure. Выберите удобное время и приезжайте — обо всём остальном мы позаботимся.",
              )}
            </p>

            <div className="space-y-6 sm:space-y-8">
              <div className="flex gap-3 sm:gap-5">
                <div className="grid size-9 shrink-0 place-items-center rounded-full border border-[#c6a66b]/35 text-[#c6a66b] sm:size-11">
                  <MapPin className="size-4 sm:size-5" />
                </div>

                <div className="min-w-0">
                  <span className="mb-2 block text-[9px] uppercase tracking-[0.18em] text-[#c6a66b] sm:text-[10px] sm:tracking-[0.2em]">
                    {t("Адрес")}
                  </span>

                  <p className="max-w-xs break-words font-serif text-lg leading-relaxed text-[#f3f0eb] sm:text-xl">
                    {t(
                      "б-р Строителей, 28/1, Кемерово, Кемеровская обл., 650003",
                    )}
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-[#c6a66b]/35 to-transparent" />

              <div className="flex gap-3 sm:gap-5">
                <div className="grid size-9 shrink-0 place-items-center rounded-full border border-[#c6a66b]/35 text-[#c6a66b] sm:size-11">
                  <Clock className="size-4 sm:size-5" />
                </div>

                <div className="min-w-0">
                  <span className="mb-2 block text-[9px] uppercase tracking-[0.18em] text-[#c6a66b] sm:text-[10px] sm:tracking-[0.2em]">
                    {t("Время работы")}
                  </span>

                  <p className="font-serif text-lg text-[#f3f0eb] sm:text-xl">
                    {t("Ежедневно с 9:00 до 20:30")}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-9 sm:mt-12">
              <span className="mb-3 block h-px w-12 bg-[#c6a66b]" />

              <p className="font-serif text-xl italic text-[#d9c9b9] sm:text-2xl">
                {t("До встречи в Allure")}
              </p>
            </div>
          </div>

          <div className="relative mx-4 min-h-[260px] overflow-hidden rounded-xl border border-[#c6a66b]/15 bg-[#171619] sm:mx-0 sm:min-h-[350px] sm:rounded-2xl md:min-h-[450px]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d72598.9211688277!2d86.01549029726563!3d55.3454996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x42d808b3676e79d7%3A0xea0c4f53ac1bf873!2sSecret!5e0!3m2!1sru!2sru!4v1791720110758!5m2!1sru!2sru"
              className="absolute inset-0 block size-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              title={t("Карта проезда к салону Allure")}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
