import { t } from "@/lib/i18n"
import { useEffect, useState } from "react"
import { X, CheckCircle2 } from "lucide-react"
import {
  authApi,
  bookingApi,
  catalogApi,
  giftApi,
  type Employee,
  type GuestBookingResult,
  type Service,
} from "@/api/api"
import { errorText, toApiError, type ApiError } from "@/api/client"
import { useApi } from "@/api/useApi"
import { useAuth } from "@/auth/AuthContext"
import {
  formatDate,
  formatDuration,
  formatPrice,
  maskPhone,
} from "@/lib/format"
import { validators } from "@/lib/validators"
import { masterPhoto } from "@/lib/photos"
import { Avatar } from "./Avatar"
import { BookingCalendar, SlotPicker } from "./BookingCalendar"
import { ErrorMessage } from "./ErrorMessage"
import { PriceTag } from "./PriceTag"

export interface BookingPrefill {
  serviceId: number
  employeeId?: number
}

export type BookedSummary = Pick<
  GuestBookingResult,
  "service_name" | "date" | "start_time"
>

interface BookingWizardProps {
  onClose: () => void
  onBooked: (booking: BookedSummary, info: { guest: boolean }) => void
  onLogin?: () => void
  prefill?: BookingPrefill | null
}

const digits = (phone: string | null | undefined) =>
  (phone ?? "").replace(/\D/g, "")

export function BookingWizard({
  onClose,
  onBooked,
  onLogin,
  prefill,
}: BookingWizardProps) {
  const [step, setStep] = useState(1)
  const [service, setService] = useState<Service | null>(null)
  const [master, setMaster] = useState<Employee | "any" | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)

  const [slotMap, setSlotMap] = useState<Record<string, number>>({})
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState<ApiError | null>(null)
  const [slotsAttempt, setSlotsAttempt] = useState(0)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<ApiError | null>(null)

  const { user, updateUser } = useAuth()
  const isGuest = !user

  const [guestName, setGuestName] = useState("")
  const [phone, setPhone] = useState(() => maskPhone(user?.phone ?? ""))

  const phoneError = phone
    ? validators.phone(phone)
    : t("Укажите телефон, чтобы салон мог с вами связаться")

  const canSubmit = !phoneError && (!isGuest || guestName.trim().length >= 2)

  const [giftCode, setGiftCode] = useState("")
  const [giftInfo, setGiftInfo] = useState<string | null>(null)
  const [giftError, setGiftError] = useState<string | null>(null)
  const [giftChecking, setGiftChecking] = useState(false)

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow
    const previousHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = "hidden"
    document.documentElement.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousHtmlOverflow
    }
  }, [])

  const checkGift = async () => {
    setGiftChecking(true)
    setGiftInfo(null)
    setGiftError(null)

    try {
      const gift = await giftApi.check(giftCode.trim())
      setGiftInfo(
        t("Остаток на сертификате: {sum}. Спишется при записи.", {
          sum: formatPrice(gift.balance),
        }),
      )
    } catch (e) {
      setGiftError(errorText(toApiError(e)))
    } finally {
      setGiftChecking(false)
    }
  }

  const services = useApi(catalogApi.services)

  const employees = useApi(
    () =>
      service
        ? catalogApi.employees(service.id)
        : Promise.resolve([] as Employee[]),
    [service?.id],
  )

  const quote = useApi(
    () =>
      service && date
        ? bookingApi.price(service.id, date)
        : Promise.resolve(null),
    [service?.id, date],
  )

  useEffect(() => {
    if (!prefill || !services.data) return

    const svc = services.data.find((s) => s.id === prefill.serviceId)
    if (!svc) return

    setService(svc)

    let cancelled = false

    catalogApi
      .employees(svc.id)
      .then((list) => {
        if (cancelled) return

        const same = list.find((e) => e.id === prefill.employeeId)

        if (same) setMaster(same)

        setStep(same ? 3 : 2)
      })
      .catch(() => !cancelled && setStep(2))

    return () => {
      cancelled = true
    }
  }, [services.data])

  useEffect(() => {
    if (step !== 3 || !service || !master || !date) return

    const candidates =
      master === "any" ? (employees.data ?? []) : [master]

    let cancelled = false

    setSlotsLoading(true)
    setSlotsError(null)
    setTime(null)

    Promise.all(
      candidates.map((e) =>
        bookingApi
          .slots({
            employeeId: e.id,
            serviceId: service.id,
            date,
          })
          .then((r) => ({ id: e.id, slots: r.slots })),
      ),
    )
      .then((results) => {
        if (cancelled) return

        const map: Record<string, number> = {}

        for (const { id, slots } of results) {
          for (const s of slots) {
            if (!(s in map)) map[s] = id
          }
        }

        setSlotMap(map)
      })
      .catch((e) => !cancelled && setSlotsError(toApiError(e)))
      .finally(() => !cancelled && setSlotsLoading(false))

    return () => {
      cancelled = true
    }
  }, [step, service, master, date, slotsAttempt])

  const times = Object.keys(slotMap).sort()
  const employeeId = time ? slotMap[time] : undefined
  const chosenEmployee = employees.data?.find(
    (e) => e.id === employeeId,
  )

  const chooseService = (s: Service) => {
    setService(s)
    setMaster(null)
    setDate(null)
    setTime(null)
  }

  const submit = async () => {
    if (!service || !date || !time || !employeeId || !canSubmit) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      const payload = {
        employee: employeeId,
        service: service.id,
        date,
        start_time: time,
      }

      const gift_code = giftCode.trim()

      if (isGuest) {
        const booked = await bookingApi.createGuest({
          ...payload,
          guest_name: guestName.trim(),
          guest_phone: phone,
        })

        onBooked(booked, { guest: true })
      } else {
        if (digits(phone) !== digits(user?.phone)) {
          updateUser(await authApi.updateMe({ phone }))
        }

        const booked = await bookingApi.create(
          gift_code ? { ...payload, gift_code } : payload,
        )

        onBooked(booked, { guest: false })
      }
    } catch (e) {
      const err = toApiError(e)
      setSubmitError(err)

      if (err.fieldErrors.start_time || err.fieldErrors.date) {
        setStep(3)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="allure-modal-theme fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto overscroll-contain bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="allure-modal-panel relative my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[1.75rem] border border-[#c6a66b]/20 bg-[#211f22] text-[#f3f0eb] shadow-2xl sm:max-h-[calc(100dvh-3rem)]">

        {/* Тонкая золотая линия */}
        <div className="h-px w-full shrink-0 bg-gradient-to-r from-transparent via-[#c6a66b]/70 to-transparent" />

        {/* Шапка модального окна */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 p-6">
          <div className="flex flex-col">
            <p className="mb-1 text-[9px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
              ALLURE BEAUTY SALON
            </p>

            <h2 className="font-serif text-2xl font-normal text-[#f3f0eb]">
              {t("Запись")}
            </h2>

            {/* Индикатор шагов */}
            <div className="mt-4 flex items-center gap-2">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className={`flex size-6 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                      step === s
                        ? "bg-[#c6a66b] text-[#171619]"
                        : step > s
                          ? "bg-[#c6a66b]/15 text-[#c6a66b]"
                          : "bg-white/5 text-[#777174]"
                    }`}
                  >
                    {step > s ? (
                      <CheckCircle2 className="size-3.5" />
                    ) : (
                      s
                    )}
                  </div>

                  {s < 4 && (
                    <div
                      className={`h-px w-8 rounded-full ${
                        step > s ? "bg-[#c6a66b]/60" : "bg-white/10"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label={t("Закрыть")}
            className="rounded-full p-2 text-[#aaa3a0] transition-colors hover:bg-white/5 hover:text-[#f3f0eb]"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Содержимое */}
        <div className="hide-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-6 md:p-8">
          {submitError && (
            <div className="mb-6">
              <ErrorMessage error={submitError} />
            </div>
          )}

          {/* ШАГ 1 — УСЛУГИ */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="mb-6">
                <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#c6a66b]">
                  ШАГ 01
                </p>
                <h3 className="font-serif text-2xl font-normal text-[#f3f0eb]">
                  {t("Выберите услугу")}
                </h3>
              </div>

              {services.loading && (
                <p className="text-sm text-[#aaa3a0]">
                  {t("Загрузка…")}
                </p>
              )}

              {services.error && (
                <ErrorMessage
                  error={services.error}
                  onRetry={services.reload}
                />
              )}

              {services.data?.map((svc) => (
                <button
                  type="button"
                  key={svc.id}
                  onClick={() => chooseService(svc)}
                  className={`w-full rounded-xl border p-5 text-left transition-colors duration-200 ${
                    service?.id === svc.id
                      ? "border-[#c6a66b]/60 bg-[#c6a66b]/[0.07]"
                      : "border-white/10 bg-[#171619] hover:border-[#c6a66b]/35"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-medium text-[#f3f0eb]">
                        {t(svc.name)}
                      </h4>

                      <p className="mt-2 flex flex-wrap items-baseline gap-x-1 text-sm text-[#aaa3a0]">
                        {formatDuration(svc.duration_minutes)} •{" "}
                        <PriceTag
                          base={svc.price}
                          price={svc.price_today}
                          discount={svc.discount_percent}
                        />
                      </p>
                    </div>

                    <div
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        service?.id === svc.id
                          ? "border-[#c6a66b] bg-[#c6a66b] text-[#171619]"
                          : "border-white/25 text-transparent"
                      }`}
                    >
                      {service?.id === svc.id && (
                        <CheckCircle2 className="size-3.5" />
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* ШАГ 2 — МАСТЕРА */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="mb-6">
                <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#c6a66b]">
                  ШАГ 02
                </p>
                <h3 className="font-serif text-2xl font-normal text-[#f3f0eb]">
                  {t("Выберите мастера")}
                </h3>
              </div>

              {employees.loading && (
                <p className="text-sm text-[#aaa3a0]">
                  {t("Загрузка…")}
                </p>
              )}

              {employees.error && (
                <ErrorMessage
                  error={employees.error}
                  onRetry={employees.reload}
                />
              )}

              {employees.data?.length === 0 && (
                <p className="text-sm leading-6 text-[#aaa3a0]">
                  {t("Для этой услуги пока нет мастеров. Выберите другую услугу.")}
                </p>
              )}

              {!!employees.data?.length && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[...employees.data, "any" as const].map((m) => {
                    const isAny = m === "any"

                    const selected = isAny
                      ? master === "any"
                      : master !== "any" && master?.id === m.id

                    return (
                      <button
                        type="button"
                        key={isAny ? "any" : m.id}
                        onClick={() => setMaster(m)}
                        className={`flex flex-col items-center rounded-xl border p-4 text-center transition-colors duration-200 ${
                          selected
                            ? "border-[#c6a66b]/60 bg-[#c6a66b]/[0.07]"
                            : "border-white/10 bg-[#171619] hover:border-[#c6a66b]/35"
                        }`}
                      >
                        <div
                          className={`mb-3 size-16 overflow-hidden rounded-full border transition-colors ${
                            selected
                              ? "border-[#c6a66b]"
                              : "border-white/10"
                          }`}
                        >
                          {isAny ? (
                            <div className="flex size-full items-center justify-center bg-[#29262a] font-serif text-sm text-[#c6a66b]">
                              {t("Любой")}
                            </div>
                          ) : (
                            <Avatar
                              src={masterPhoto(m)}
                              name={m.full_name}
                              className="size-full text-base"
                            />
                          )}
                        </div>

                        <span className="text-sm font-medium text-[#f3f0eb]">
                          {isAny ? t("Любой") : t(m.full_name)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ШАГ 3 — ДАТА И ВРЕМЯ */}
          {step === 3 && (
            <div className="space-y-8">
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#c6a66b]">
                  ШАГ 03
                </p>
                <h3 className="font-serif text-2xl font-normal text-[#f3f0eb]">
                  {t("Выберите дату и время")}
                </h3>
              </div>

              {service && master && (
                <BookingCalendar
                  serviceId={service.id}
                  employeeId={master === "any" ? null : master.id}
                  value={date}
                  onChange={(iso) => {
                    setDate(iso)
                    setSubmitError(null)
                  }}
                />
              )}

              <div>
                <h4 className="mb-4 text-sm font-medium text-[#f3f0eb]">
                  {t("Свободное время")}
                </h4>

                {!date && (
                  <p className="text-sm leading-6 text-[#aaa3a0]">
                    {t("Выберите дату, чтобы увидеть свободное время.")}
                  </p>
                )}

                {date && slotsLoading && (
                  <p className="text-sm text-[#aaa3a0]">
                    {t("Загрузка…")}
                  </p>
                )}

                {date && slotsError && (
                  <ErrorMessage
                    error={slotsError}
                    onRetry={() => setSlotsAttempt((n) => n + 1)}
                  />
                )}

                {date && !slotsLoading && !slotsError && times.length === 0 && (
                  <p className="text-sm leading-6 text-[#aaa3a0]">
                    {t("На эту дату свободного времени нет — выберите другой день.")}
                  </p>
                )}

                {date && !slotsLoading && (
                  <SlotPicker
                    slots={times}
                    value={time}
                    onChange={(slot) => {
                      setTime(slot)
                      setSubmitError(null)
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {/* ШАГ 4 — ПОДТВЕРЖДЕНИЕ */}
          {step === 4 && (
            <div className="flex flex-col items-center justify-center space-y-6 py-6 text-center">
              <div className="flex size-16 items-center justify-center rounded-full border border-[#c6a66b]/35 bg-[#c6a66b]/10 text-[#c6a66b]">
                <CheckCircle2 className="size-8" />
              </div>

              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#c6a66b]">
                  ПОСЛЕДНИЙ ШАГ
                </p>
                <h3 className="font-serif text-3xl font-normal text-[#f3f0eb]">
                  {t("Подтвердите запись")}
                </h3>
              </div>

              <div className="mt-2 w-full space-y-4 rounded-xl border border-white/10 bg-[#171619] p-5 text-left">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="text-sm text-[#aaa3a0]">
                    {t("Услуга")}
                  </span>
                  <span className="text-right text-sm font-medium text-[#f3f0eb]">
                    {service && t(service.name)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="text-sm text-[#aaa3a0]">
                    {t("Мастер")}
                  </span>
                  <span className="text-right text-sm font-medium text-[#f3f0eb]">
                    {chosenEmployee && t(chosenEmployee.full_name)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="text-sm text-[#aaa3a0]">
                    {t("Дата и время")}
                  </span>
                  <span className="text-right text-sm font-medium text-[#f3f0eb]">
                    {date && formatDate(date)}, {time}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="text-sm text-[#aaa3a0]">
                    {t("Цена")}
                  </span>
                  <span className="text-right text-sm font-medium text-[#f3f0eb]">
                    {quote.data ? (
                      <>
                        <PriceTag
                          base={quote.data.base_price}
                          price={quote.data.price}
                          discount={quote.data.discount_percent}
                        />

                        {quote.data.promotion && (
                          <span className="mt-1 block text-xs font-normal text-[#aaa3a0]">
                            {t("Акция")} «{quote.data.promotion}»
                          </span>
                        )}
                      </>
                    ) : (
                      "…"
                    )}
                  </span>
                </div>

                {isGuest && (
                  <div className="space-y-2">
                    <label
                      htmlFor="booking-name"
                      className="text-sm text-[#aaa3a0]"
                    >
                      {t("Ваше имя")}
                    </label>

                    <input
                      id="booking-name"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      maxLength={100}
                      autoComplete="name"
                      className="w-full rounded-lg border border-white/10 bg-[#211f22] px-4 py-3 text-sm text-[#f3f0eb] outline-none transition-colors placeholder:text-[#777174] focus:border-[#c6a66b]"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label
                    htmlFor="booking-phone"
                    className="text-sm text-[#aaa3a0]"
                  >
                    {t("Телефон для связи")}
                  </label>

                  <input
                    id="booking-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(maskPhone(e.target.value))}
                    placeholder="+7 (900) 123-45-67"
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby="booking-phone-hint"
                    className="w-full rounded-lg border border-white/10 bg-[#211f22] px-4 py-3 text-sm text-[#f3f0eb] outline-none transition-colors placeholder:text-[#777174] focus:border-[#c6a66b]"
                  />

                  <p
                    id="booking-phone-hint"
                    className={`text-xs leading-5 ${
                      phoneError ? "text-red-400" : "text-[#777174]"
                    }`}
                  >
                    {phoneError ??
                      (isGuest
                        ? t("По этому номеру салон подтвердит запись")
                        : t("Сохраним в профиле — по нему салон подтвердит запись"))}
                  </p>
                </div>

                {!isGuest && (
                  <div className="space-y-2">
                    <label
                      htmlFor="booking-gift"
                      className="text-sm text-[#aaa3a0]"
                    >
                      {t("Подарочный сертификат")}
                    </label>

                    <div className="flex gap-2">
                      <input
                        id="booking-gift"
                        value={giftCode}
                        onChange={(e) => {
                          setGiftCode(e.target.value.toUpperCase())
                          setGiftInfo(null)
                          setGiftError(null)
                        }}
                        placeholder="GIFT-XXXX-XXXX"
                        maxLength={20}
                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#211f22] px-4 py-3 text-sm text-[#f3f0eb] outline-none transition-colors placeholder:text-[#777174] focus:border-[#c6a66b]"
                      />

                      <button
                        type="button"
                        onClick={checkGift}
                        disabled={!giftCode.trim() || giftChecking}
                        className="rounded-lg border border-[#c6a66b]/40 px-4 py-3 text-sm text-[#c6a66b] transition-colors hover:bg-[#c6a66b]/10 disabled:opacity-40"
                      >
                        {t("Применить")}
                      </button>
                    </div>

                    {giftInfo && (
                      <p className="text-xs leading-5 text-[#aaa3a0]">
                        {giftInfo}
                      </p>
                    )}

                    {giftError && (
                      <p className="text-xs text-red-400">{giftError}</p>
                    )}
                  </div>
                )}
              </div>

              {isGuest && (
                <div className="w-full space-y-3 text-left">
                  <p className="text-sm leading-6 text-[#aaa3a0]">
                    {t("Запись без регистрации. Чтобы изменить или отменить её, позвоните в салон.")}

                    {onLogin && (
                      <>
                        {" "}
                        {t("Уже есть аккаунт?")}{" "}
                        <button
                          type="button"
                          onClick={onLogin}
                          className="font-medium text-[#c6a66b] transition-colors hover:text-[#d4af75]"
                        >
                          {t("Войти")}
                        </button>
                      </>
                    )}
                  </p>

                  <p className="text-xs leading-5 text-[#777174]">
                    {t("Нажимая «Подтвердить запись», вы соглашаетесь на обработку персональных данных для оформления записи.")}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Нижняя панель */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#1d1b1e] p-5 sm:p-6">
          <button
            onClick={() => {
              setSubmitError(null)
              step > 1 ? setStep(step - 1) : onClose()
            }}
            className="px-3 py-2 text-sm font-medium text-[#aaa3a0] transition-colors hover:text-[#f3f0eb]"
          >
            {step > 1 ? t("Назад") : t("Отмена")}
          </button>

          {step < 4 ? (
            <button
              onClick={() => {
                setSubmitError(null)
                setStep(step + 1)
              }}
              disabled={
                (step === 1 && !service) ||
                (step === 2 && !master) ||
                (step === 3 && !time)
              }
              className="rounded-full bg-[#c6a66b] px-8 py-3 text-sm font-medium text-[#171619] transition-colors duration-300 hover:bg-[#d4af75] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t("Продолжить")}
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={submitting || !canSubmit}
              className="flex items-center gap-2 rounded-full bg-[#c6a66b] px-6 py-3 text-sm font-medium text-[#171619] transition-colors duration-300 hover:bg-[#d4af75] disabled:cursor-not-allowed disabled:opacity-40 sm:px-8"
            >
              <CheckCircle2 className="size-4" />
              {submitting
                ? t("Отправка…")
                : t("Подтвердить запись")}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}