import { useState, type FormEvent } from "react"
import { useOutletContext, useSearchParams } from "react-router"
import { useAuth } from "@/auth/AuthContext"
import {
  authApi,
  bookingApi,
  catalogApi,
  giftApi,
  type Booking,
  type ProfileData,
  type User as UserType,
} from "@/api/api"
import { useApi } from "@/api/useApi"
import { fieldMessages, toApiError, type ApiError } from "@/api/client"
import {
  formatDate,
  formatDayMonth,
  formatPrice,
  formatTime,
  hoursUntil,
  maskPhone,
  plural,
  relativeDay,
} from "@/lib/format"
import { t } from "@/lib/i18n"
import { collectErrors, validators } from "@/lib/validators"
import { Avatar } from "../components/Avatar"
import { AvatarCropper } from "../components/AvatarCropper"
import type { BookingPrefill } from "../components/BookingWizard"
import { ConfirmDialog } from "../components/ConfirmDialog"
import { ErrorMessage } from "../components/ErrorMessage"
import { StatusBadge, isActiveStatus } from "../components/StatusBadge"
import { RescheduleModal, ReviewModal } from "../components/ClientModals"
import { toast } from "../components/Toast"
import {
  Bell,
  Calendar,
  Camera,
  Clock,
  Download,
  Gift,
  RotateCcw,
  User,
  type LucideIcon,
  Copy,
  Check,
  Ticket,
  ChevronRight,
  Sparkles,
  RefreshCw,
} from "lucide-react"

const REVIEW_BADGE: Record<
  NonNullable<Booking["review_status"]>,
  { label: string; cls: string }
> = {
  new: {
    label: "Отзыв на модерации",
    cls: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  },
  published: {
    label: "Отзыв опубликован",
    cls: "border-green-500/30 bg-green-500/10 text-green-300",
  },
  rejected: {
    label: "Отзыв не опубликован",
    cls: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  },
}

type Tab = "bookings" | "history" | "bonus" | "certificates" | "profile"

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "bookings", label: "Мои записи", icon: Calendar },
  { id: "history", label: "История визитов", icon: Clock },
  { id: "bonus", label: "Бонусы", icon: Gift },
  { id: "certificates", label: "Сертификаты", icon: Ticket },
  { id: "profile", label: "Мой профиль", icon: User },
]

const POINTS: [string, string, string] = ["балл", "балла", "баллов"]

export function ProfilePage() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((item) => item.id === params.get("tab"))?.id ?? "bookings"
  const setTab = (id: Tab) => setParams({ tab: id })

  const { user, refreshUser } = useAuth()
  const { openAuth, rebook } = useOutletContext<{
    openAuth: () => void
    rebook: (p: BookingPrefill) => void
  }>()

  const bookings = useApi(bookingApi.my, [user?.id])
  const services = useApi(catalogApi.services)
  const policy = useApi(bookingApi.cancellationPolicy)

  const [cancelError, setCancelError] = useState<ApiError | null>(null)
  const [rescheduling, setRescheduling] = useState<Booking | null>(null)
  const [reviewing, setReviewing] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState<Booking | null>(null)
  const [receiptBusy, setReceiptBusy] = useState<number | null>(null)
  const [receiptError, setReceiptError] = useState<ApiError | null>(null)

  if (!user) {
    return (
      <div className="allure-client-theme relative flex flex-1 flex-col items-center justify-center gap-5 overflow-hidden bg-[#171619] px-6 py-24 text-center text-[#f3f0eb]">
        <div className="pointer-events-none absolute -right-32 -top-32 size-80 rounded-full bg-[#d99aae]/[0.035] blur-3xl" />

        <div className="relative mb-2 flex size-16 items-center justify-center rounded-full border border-[#c6a66b]/35 bg-[#c6a66b]/[0.04] text-[#d4af75]">
          <User className="size-7" />
        </div>

        <div className="relative">
          <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#c6a66b]">
            Allure Beauty Salon
          </p>
          <h1 className="font-serif text-3xl">Личный кабинет</h1>
        </div>

        <p className="relative max-w-sm text-sm leading-relaxed text-[#aaa3a0]">
          Войдите, чтобы увидеть свои записи и сертификаты.
        </p>

        <button
          onClick={openAuth}
          className="relative mt-2 rounded-full bg-[#c6a66b] px-8 py-3 text-sm font-medium text-[#171619] transition-colors hover:bg-[#d4af75]"
        >
          Войти
        </button>
      </div>
    )
  }

  const isUpcoming = (b: Booking) =>
    isActiveStatus(b.status) && hoursUntil(b.date, b.start_time) > 0

  const upcoming = (bookings.data ?? []).filter(isUpcoming).reverse()
  const history = (bookings.data ?? []).filter((b) => !isUpcoming(b))
  const completed = history.filter((b) => b.status === "completed")
  const spent = completed.reduce((sum, b) => sum + Number(b.price ?? 0), 0)

  const serviceIds = new Set((services.data ?? []).map((s) => s.id))
  const nearest = upcoming[0]
  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username

  const changed = () => {
    bookings.reload()
    refreshUser()
  }

  const cancel = async (b: Booking) => {
    setCancelError(null)

    try {
      await bookingApi.cancel(b.id)

      toast(
        t("Запись отменена: {service}, {day} в {time}", {
          service: t(b.service_name),
          day: formatDayMonth(b.date),
          time: formatTime(b.start_time),
        }),
      )

      changed()
    } catch (e) {
      setCancelError(toApiError(e))
    } finally {
      setCancelling(null)
    }
  }

  const downloadReceipt = async (b: Booking) => {
    setReceiptBusy(b.id)
    setReceiptError(null)

    try {
      await bookingApi.downloadReceipt(b.id)
    } catch (e) {
      setReceiptError(toApiError(e))
    } finally {
      setReceiptBusy(null)
    }
  }

  return (
    <div className="allure-client-theme relative flex-1 overflow-hidden bg-[#171619] pb-24 text-[#f3f0eb]">
      {/* Едва заметные фоновые акценты */}
      <div className="pointer-events-none absolute left-[-180px] top-[480px] size-[400px] rounded-full bg-[#d99aae]/[0.018] blur-[110px]" />
      <div className="pointer-events-none absolute right-[-200px] top-[1100px] size-[420px] rounded-full bg-[#c6a66b]/[0.025] blur-[120px]" />

      {/* Шапка профиля */}
      <div className="relative border-b border-[#c6a66b]/15 bg-[#1d1b1e]">
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-[#d99aae]/[0.025] to-transparent" />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-5 px-6 py-9 text-center sm:flex-row sm:gap-6 sm:py-10 sm:text-left">
          <div className="shrink-0">
            <div className="rounded-full border border-[#c6a66b]/45 p-1">
              <Avatar
                src={user.avatar}
                name={displayName}
                className="size-20 border border-[#171619] text-2xl font-serif sm:size-24"
              />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
              Личный кабинет
            </p>

            <h1 className="font-serif text-3xl text-[#f3f0eb] sm:text-4xl">
              {displayName}
            </h1>

            <p className="mt-2 break-all text-sm text-[#aaa3a0]">
              {user.email}
            </p>
          </div>

          <button
            onClick={() => setTab("bonus")}
            className="group inline-flex shrink-0 items-center gap-3 border-t border-[#c6a66b]/25 pt-3 text-left transition-colors hover:border-[#d99aae]/45 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0"
          >
            <span className="flex size-10 items-center justify-center rounded-full border border-[#d99aae]/25 bg-[#d99aae]/[0.045] transition-colors group-hover:border-[#d99aae]/45 group-hover:bg-[#d99aae]/[0.08]">
              <Gift className="size-5 text-[#d99aae]" />
            </span>

            <span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-[#8f8886]">
                Ваш баланс
              </span>
              <span className="mt-1 block font-serif text-lg text-[#d4af75]">
                {plural(user.bonus_balance, POINTS)}
              </span>
            </span>

            <ChevronRight className="size-4 text-[#8f8886] transition-transform group-hover:translate-x-1 group-hover:text-[#d99aae]" />
          </button>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-5xl px-4 pt-7 sm:px-6 sm:pt-9">
        {nearest && (
          <NextBookingCard
            booking={nearest}
            onMore={tab === "bookings" ? null : () => setTab("bookings")}
          />
        )}

        <div className="flex min-w-0 flex-col gap-8 md:flex-row md:gap-12">
          {/* Навигация */}
          <aside className="w-full shrink-0 md:w-56">
            <p className="mb-3 hidden text-[10px] uppercase tracking-[0.22em] text-[#777170] md:block">
              Разделы кабинета
            </p>

            <nav
              aria-label="Разделы личного кабинета"
              className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3 md:grid-cols-1"
            >
              {TABS.map(({ id, label, icon: Icon }) => {
                const active = tab === id

                return (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex min-w-0 items-center gap-2.5 border-b py-3 text-left text-xs transition-all duration-300 sm:text-sm md:gap-3 md:py-4 ${
                      active
                        ? "border-[#c6a66b] text-[#d4af75]"
                        : "border-[#c6a66b]/10 text-[#aaa3a0] hover:border-[#d99aae]/35 hover:text-[#f3f0eb]"
                    }`}
                  >
                    {active && (
                      <span className="absolute bottom-[-1px] left-0 h-px w-7 bg-[#c6a66b]" />
                    )}

                    <Icon
                      className={`size-4 shrink-0 transition-colors ${
                        active
                          ? "text-[#d4af75]"
                          : "text-[#777170] group-hover:text-[#d99aae]"
                      }`}
                    />

                    <span className="min-w-0">{label}</span>

                    {active && (
                      <ChevronRight className="ml-auto hidden size-3.5 shrink-0 text-[#d4af75] md:block" />
                    )}
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* Содержимое вкладок */}
          <main className="min-w-0 w-full flex-1">
            {tab === "bookings" && (
              <div>
                <SectionHeading
                  eyebrow="Ваше расписание"
                  title="Мои записи"
                  description="Предстоящие визиты и управление бронированием"
                />

                {policy.data && (
                  <p className="mb-6 -mt-2 text-sm leading-relaxed text-[#aaa3a0]">
                    {policy.data.deadline_hours
                      ? `Отменить или перенести запись можно не позднее чем за ${policy.data.deadline_hours} ч до визита.`
                      : "Отменить или перенести запись можно в любой момент до начала визита."}
                  </p>
                )}

                {cancelError && (
                  <div className="mb-5">
                    <ErrorMessage error={cancelError} />
                  </div>
                )}

                {bookings.loading && (
                  <LoadingMessage text="Загружаем ваши записи…" />
                )}

                {bookings.error && (
                  <ErrorMessage
                    error={bookings.error}
                    onRetry={bookings.reload}
                  />
                )}

                {!bookings.loading &&
                  !bookings.error &&
                  upcoming.length === 0 && (
                    <EmptyState
                      icon={Calendar}
                      title="Предстоящих записей нет"
                      description="Когда вы запишетесь на процедуру, она появится здесь."
                    />
                  )}

                <div className="space-y-5">
                  {upcoming.map((b) => (
                    <div
                      key={b.id}
                      className="group border-b border-[#c6a66b]/15 pb-5 transition-colors duration-300 hover:border-[#d99aae]/25 last:border-0"
                    >
                      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#d4af75]">
                            <Calendar className="size-3.5 text-[#d99aae]" />
                            {formatDate(b.date)} · {formatTime(b.start_time)}
                            <StatusBadge status={b.status} />
                          </div>

                          <h3 className="font-serif text-xl text-[#f3f0eb] transition-colors group-hover:text-[#ead5b0]">
                            {b.service_name}
                          </h3>

                          <p className="mt-2 flex items-center gap-2 text-sm text-[#aaa3a0]">
                            <User className="size-4 text-[#d99aae]/75" />
                            {b.employee_name}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setRescheduling(b)}
                            className="rounded-full border border-[#c6a66b]/45 px-5 py-2.5 text-sm text-[#d4af75] transition-colors hover:bg-[#c6a66b]/10"
                          >
                            Перенести
                          </button>

                          <button
                            onClick={() => setCancelling(b)}
                            className="rounded-full border border-rose-400/25 px-5 py-2.5 text-sm text-rose-300 transition-colors hover:bg-rose-400/[0.08]"
                          >
                            Отменить
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "history" && (
              <div>
                <SectionHeading
                  eyebrow="Ваша история"
                  title="История визитов"
                  description="Все завершённые и отменённые записи"
                />

                {receiptError && (
                  <div className="mb-5">
                    <ErrorMessage error={receiptError} />
                  </div>
                )}

                {bookings.loading && (
                  <LoadingMessage text="Загружаем историю визитов…" />
                )}

                {bookings.error && (
                  <ErrorMessage
                    error={bookings.error}
                    onRetry={bookings.reload}
                  />
                )}

                {bookings.data && history.length === 0 && (
                  <EmptyState
                    icon={Clock}
                    title="История пока пуста"
                    description="Здесь будут отображаться ваши прошлые визиты."
                  />
                )}

                {history.length > 0 && (
                  <div className="mb-7 grid grid-cols-1 gap-5 border-b border-[#c6a66b]/15 pb-6 sm:grid-cols-3">
                    <SummaryTile
                      label="Завершённых визитов"
                      value={String(completed.length)}
                    />
                    <SummaryTile
                      label="Потрачено всего"
                      value={formatPrice(String(spent))}
                    />
                    <SummaryTile
                      label="Средний чек"
                      value={
                        completed.length
                          ? formatPrice(
                              String(Math.round(spent / completed.length)),
                            )
                          : "—"
                      }
                    />
                  </div>
                )}

                <div className="space-y-5">
                  {history.map((visit) => {
                    const cancelled = visit.status === "cancelled"
                    const canRebook =
                      (cancelled || visit.status === "completed") &&
                      serviceIds.has(visit.service)

                    return (
                      <div
                        key={visit.id}
                        className="group flex flex-col justify-between gap-4 border-b border-[#c6a66b]/15 pb-5 transition-colors duration-300 hover:border-[#d99aae]/25 last:border-0 sm:flex-row sm:items-center"
                      >
                        <div className={cancelled ? "opacity-55" : ""}>
                          <h3 className="font-serif text-lg text-[#f3f0eb] transition-colors group-hover:text-[#ead5b0]">
                            {visit.service_name}
                          </h3>

                          <p className="mb-3 mt-1 text-sm text-[#aaa3a0]">
                            {formatDate(visit.date)} · {visit.employee_name}
                          </p>

                          <StatusBadge status={visit.status} />
                        </div>

                        <div className="flex flex-col items-start gap-3 sm:items-end">
                          {visit.status === "completed" && visit.price && (
                            <p className="font-serif text-xl text-[#d4af75]">
                              {formatPrice(visit.price)}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-2 sm:justify-end">
                            {canRebook && (
                              <button
                                onClick={() =>
                                  rebook({
                                    serviceId: visit.service,
                                    employeeId: visit.employee,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#c6a66b] px-4 py-2 text-sm font-medium text-[#171619] transition-colors hover:bg-[#d4af75]"
                              >
                                <RotateCcw className="size-4" />
                                Записаться снова
                              </button>
                            )}

                            {visit.status === "completed" && (
                              <button
                                onClick={() => downloadReceipt(visit)}
                                disabled={receiptBusy === visit.id}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#c6a66b]/30 px-4 py-2 text-sm text-[#d4af75] transition-colors hover:border-[#d99aae]/40 hover:bg-[#d99aae]/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Download className="size-4" />
                                {receiptBusy === visit.id
                                  ? "Формируем…"
                                  : "Чек (PDF)"}
                              </button>
                            )}

                            {visit.review_status ? (
                              <span
                                className={`rounded-full border px-3 py-2 text-xs font-medium ${
                                  REVIEW_BADGE[visit.review_status].cls
                                }`}
                              >
                                {REVIEW_BADGE[visit.review_status].label}
                              </span>
                            ) : (
                              visit.status === "completed" && (
                                <button
                                  onClick={() => setReviewing(visit)}
                                  className="rounded-full border border-[#d99aae]/35 px-4 py-2 text-sm text-[#d99aae] transition-colors hover:bg-[#d99aae]/[0.07]"
                                >
                                  Оставить отзыв
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {tab === "bonus" && (
              <BonusTab balance={user.bonus_balance} />
            )}

            {tab === "certificates" && (
              <CertificatesTab userId={user.id} />
            )}

            {tab === "profile" && (
              <div>
                <SectionHeading
                  eyebrow="Личные данные"
                  title="Мой профиль"
                  description="Управляйте контактной информацией и фотографией"
                />

                <ProfileForm user={user} />
              </div>
            )}
          </main>
        </div>
      </div>

      {rescheduling && (
        <RescheduleModal
          booking={rescheduling}
          onClose={() => setRescheduling(null)}
          onDone={(updated) => {
            setRescheduling(null)

            toast(
              t(
                "Запись перенесена на {day} в {time}. Она снова ждёт подтверждения салона.",
                {
                  day: formatDayMonth(updated.date),
                  time: formatTime(updated.start_time),
                },
              ),
            )

            changed()
          }}
        />
      )}

      {reviewing && (
        <ReviewModal
          booking={reviewing}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null)
            toast(t("Спасибо за отзыв! Он появится на сайте после проверки."))
            bookings.reload()
          }}
        />
      )}

      {cancelling && (
        <ConfirmDialog
          title={t("Отменить запись?")}
          confirmLabel={t("Отменить запись")}
          cancelLabel={t("Не отменять")}
          danger
          onConfirm={() => cancel(cancelling)}
          onClose={() => setCancelling(null)}
        >
          <p className="font-medium text-foreground">
            {t(cancelling.service_name)}
          </p>
          <p>
            {formatDate(cancelling.date)}, {formatTime(cancelling.start_time)} ·{" "}
            {t("мастер")} {t(cancelling.employee_name)}
          </p>
          {!!policy.data?.deadline_hours && (
            <p className="mt-3 text-sm">
              {t(
                "Отменить запись можно не позднее чем за {hours} ч до визита.",
                { hours: policy.data.deadline_hours },
              )}
            </p>
          )}
        </ConfirmDialog>
      )}
    </div>
  )
}

/* Заголовок раздела */
function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="mb-7">
      <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
        {eyebrow}
      </p>

      <h2 className="font-serif text-3xl text-[#f3f0eb] sm:text-4xl">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-[#aaa3a0]">
        {description}
      </p>

      <div className="mt-5 h-px w-full bg-gradient-to-r from-[#c6a66b]/45 via-[#d99aae]/20 to-transparent" />
    </div>
  )
}

/* Состояние загрузки */
function LoadingMessage({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 py-8 text-sm text-[#aaa3a0]">
      <span className="size-4 animate-spin rounded-full border-2 border-[#c6a66b]/25 border-t-[#d99aae]" />
      {text}
    </div>
  )
}

/* Пустое состояние */
function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#c6a66b]/20 bg-gradient-to-br from-[#242126] via-[#211f22] to-[#1d1b1e] px-5 py-14 text-center">
      <div className="pointer-events-none absolute -right-12 -top-16 size-40 rounded-full bg-[#d99aae]/[0.035] blur-3xl" />

      <div className="relative mb-5 flex size-12 items-center justify-center rounded-full border border-[#c6a66b]/30 bg-[#c6a66b]/[0.05] text-[#d4af75]">
        <Icon className="size-5" />
      </div>

      <h3 className="relative mb-2 font-serif text-xl text-[#f3f0eb]">
        {title}
      </h3>

      <p className="relative max-w-sm text-sm leading-relaxed text-[#aaa3a0]">
        {description}
      </p>
    </div>
  )
}

/* Напоминание о ближайшей записи */
function NextBookingCard({
  booking: b,
  onMore,
}: {
  booking: Booking
  onMore: (() => void) | null
}) {
  const urgent = hoursUntil(b.date, b.start_time) <= 24

  return (
    <div
      role="status"
      className={`relative mb-8 overflow-hidden rounded-2xl border bg-gradient-to-r from-[#252126] via-[#211f22] to-[#211d21] px-4 py-4 sm:px-5 ${
        urgent
          ? "border-[#d99aae]/35"
          : "border-[#c6a66b]/25"
      }`}
    >
      <div className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-[#d99aae]/[0.035] to-transparent" />

      <div className="relative flex flex-wrap items-center gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#c6a66b]/35 bg-[#c6a66b]/[0.05] text-[#d4af75]">
          <Bell className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="mb-1 flex flex-wrap items-center gap-2 text-sm font-medium text-[#f3f0eb]">
            Ближайшая запись: {relativeDay(b.date)} в{" "}
            {formatTime(b.start_time)}
            <StatusBadge status={b.status} />
          </p>

          <p className="text-xs text-[#aaa3a0] sm:text-sm">
            {b.service_name} · мастер {b.employee_name}
          </p>
        </div>

        {onMore && (
          <button
            onClick={onMore}
            className="relative text-sm text-[#d4af75] transition-colors hover:text-[#d99aae]"
          >
            Подробнее →
          </button>
        )}
      </div>
    </div>
  )
}

/* Плитка статистики */
function SummaryTile({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="min-w-0">
      <p className="mb-2 text-xs text-[#8f8886]">{label}</p>
      <p className="font-serif text-xl text-[#d4af75] sm:text-2xl">
        {value}
      </p>
    </div>
  )
}

/* Бонусный счёт */
function BonusTab({ balance }: { balance: number }) {
  const bonus = useApi(authApi.bonus, [balance])

  return (
    <div>
      <SectionHeading
        eyebrow="Программа лояльности"
        title="Бонусы"
        description="Ваш баланс и история начислений"
      />

      <div className="relative mb-9 overflow-hidden rounded-2xl border border-[#c6a66b]/25 bg-gradient-to-br from-[#29251f] via-[#242025] to-[#1d1b1e] px-5 py-7 sm:px-7 sm:py-9">
        <div className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full border border-[#c6a66b]/[0.09]" />
        <div className="pointer-events-none absolute -right-8 -top-16 size-48 rounded-full border border-[#d99aae]/[0.09]" />
        <div className="pointer-events-none absolute right-10 top-8 size-24 rounded-full bg-[#d99aae]/[0.035] blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full border border-[#d99aae]/35 bg-[#d99aae]/[0.045] text-[#d99aae]">
            <Gift className="size-6" />
          </div>

          <div className="min-w-0">
            <p className="mb-2 text-[10px] uppercase tracking-[0.24em] text-[#c6a66b]">
              Ваш баланс
            </p>

            <p className="font-serif text-3xl text-[#d4af75] sm:text-4xl">
              {plural(balance, POINTS)}
            </p>

            {bonus.data && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#aaa3a0]">
                {bonus.data.percent}% от стоимости каждого визита возвращается
                баллами. 1 балл = 1 ₽. Потратить баллы можно при оплате в
                салоне — скажите об этом администратору.
              </p>
            )}
          </div>
        </div>
      </div>

      <h3 className="mb-5 font-serif text-xl text-[#f3f0eb]">
        История операций
      </h3>

      {bonus.loading && !bonus.data && (
        <LoadingMessage text="Загружаем историю операций…" />
      )}

      {bonus.error && (
        <ErrorMessage error={bonus.error} onRetry={bonus.reload} />
      )}

      {bonus.data?.operations.length === 0 && (
        <EmptyState
          icon={Gift}
          title="Операций пока нет"
          description="Баллы начислятся после первого визита."
        />
      )}

      {!!bonus.data?.operations.length && (
        <ul>
          {bonus.data.operations.map((op, index) => (
            <li
              key={op.id}
              className={`flex items-center justify-between gap-4 py-4 ${
                index !== 0 ? "border-t border-[#c6a66b]/15" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="break-words text-sm text-[#f3f0eb]">
                  {op.comment}
                </p>
                <p className="mt-1 text-xs text-[#8f8886]">
                  {formatDate(
                    (op.visit_date ?? op.created_at).slice(0, 10),
                  )}
                </p>
              </div>

              <span
                className={`shrink-0 font-medium ${
                  op.amount > 0 ? "text-[#d4af75]" : "text-rose-300"
                }`}
              >
                {op.amount > 0 ? "+" : "−"}
                {Math.abs(op.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* Купленные сертификаты */
function CertificatesTab({ userId }: { userId: number | string }) {
  const certificates = useApi(giftApi.my, [userId])
  const [copied, setCopied] = useState<number | null>(null)

  const statusLabels: Record<
    string,
    { label: string; className: string; dot: string }
  > = {
    pending: {
      label: "Ожидает оплаты",
      className: "border-[#d4af75]/30 bg-[#c6a66b]/[0.08] text-[#e2c58f]",
      dot: "bg-[#d4af75]",
    },
    active: {
      label: "Действует",
      className: "border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-300",
      dot: "bg-emerald-300",
    },
    used: {
      label: "Использован",
      className: "border-[#aaa3a0]/25 bg-white/[0.03] text-[#aaa3a0]",
      dot: "bg-[#aaa3a0]",
    },
    expired: {
      label: "Срок действия истёк",
      className: "border-rose-400/25 bg-rose-400/[0.07] text-rose-300",
      dot: "bg-rose-300",
    },
  }

  const copyCode = async (id: number, code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(id)
      toast(t("Код сертификата скопирован"))

      window.setTimeout(() => {
        setCopied((current) => (current === id ? null : current))
      }, 2000)
    } catch {
      toast(t("Не удалось скопировать код"))
    }
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Подарки и впечатления"
        title="Мои сертификаты"
        description="Ваши подарочные сертификаты — маленькие знаки внимания и заботы"
      />

      {certificates.loading && (
        <LoadingMessage text="Загружаем ваши сертификаты…" />
      )}

      {certificates.error && (
        <ErrorMessage
          error={certificates.error}
          onRetry={certificates.reload}
        />
      )}

      {!certificates.loading &&
        !certificates.error &&
        (certificates.data ?? []).length === 0 && (
          <EmptyState
            icon={Ticket}
            title="Сертификатов пока нет"
            description="После покупки подарочные сертификаты появятся в этом разделе."
          />
        )}

      {!!certificates.data?.length && (
        <>
          {/* Заголовок списка */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[#aaa3a0]">
                Ваши сертификаты
              </p>

              <p className="mt-1 font-serif text-xl text-[#f3f0eb]">
                Всего:{" "}
                <span className="text-[#d4af75]">
                  {certificates.data.length}
                </span>
              </p>
            </div>

            <button
              onClick={certificates.reload}
              className="inline-flex items-center gap-2 rounded-full border border-[#c6a66b]/25 px-4 py-2.5 text-xs text-[#d4af75] transition-colors hover:border-[#d99aae]/40 hover:bg-[#d99aae]/[0.04]"
            >
              <RefreshCw className="size-3.5" />
              Обновить
            </button>
          </div>

          {/* Список сертификатов */}
          <div className="grid grid-cols-1 gap-6">
            {certificates.data.map((certificate) => {
              const status = statusLabels[certificate.status] ?? {
                label: certificate.status,
                className:
                  "border-[#aaa3a0]/25 bg-white/[0.03] text-[#aaa3a0]",
                dot: "bg-[#aaa3a0]",
              }

              return (
                <article
                  key={certificate.id}
                  className="group relative mx-auto w-full max-w-[760px] overflow-hidden rounded-2xl border border-[#c6a66b]/30 bg-[#211f22] transition-colors duration-300 hover:border-[#c6a66b]/55"
                >
                  {/* Верхняя декоративная линия */}
                  <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#d4af75] to-transparent" />

                  <div className="grid sm:grid-cols-[1fr_230px]">
                    {/* Основная часть сертификата */}
                    <div className="relative min-w-0 p-6 sm:p-8">
                      {/* Название */}
                      <div className="mb-7 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.32em] text-[#c6a66b]">
                            Allure Beauty Salon
                          </p>

                          <h3 className="font-serif text-2xl leading-tight text-[#f3f0eb] sm:text-3xl">
                            Подарочный сертификат
                          </h3>

                          <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[#8f8886]">
                            A little gift of beauty
                          </p>
                        </div>

                        <div className="flex size-11 shrink-0 items-center justify-center border border-[#c6a66b]/30 text-[#d4af75] transition-colors duration-300 group-hover:border-[#d99aae]/45 group-hover:text-[#d99aae]">
                          <Gift className="size-5" />
                        </div>
                      </div>

                      {/* Номинал */}
                      <div className="mb-6 border-y border-[#c6a66b]/20 py-5">
                        <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.24em] text-[#aaa3a0]">
                          Номинал сертификата
                        </p>

                        <p className="font-serif text-4xl leading-none text-[#d4af75] sm:text-5xl">
                          {formatPrice(String(certificate.amount))}
                        </p>
                      </div>

                      {/* Получатель и срок действия */}
                      <div className="grid grid-cols-2 gap-5">
                        <div className="min-w-0">
                          <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.2em] text-[#8f8886]">
                            Получатель
                          </p>

                          <p className="break-words text-sm text-[#f3f0eb]">
                            {certificate.recipient_name || "Не указан"}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.2em] text-[#8f8886]">
                            Действителен до
                          </p>

                          <p className="break-words text-sm text-[#f3f0eb]">
                            {certificate.valid_until
                              ? formatDate(certificate.valid_until)
                              : "Без ограничения"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Боковая информационная часть */}
                    <div className="relative flex min-w-0 flex-col justify-between border-t border-[#c6a66b]/20 bg-[#1b191c] p-6 sm:border-l sm:border-t-0 sm:p-7">
                      <div>
                        {/* Остаток */}
                        <div>
                          <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.22em] text-[#8f8886]">
                            Доступный остаток
                          </p>

                          <p className="font-serif text-2xl text-[#f3f0eb]">
                            {formatPrice(String(certificate.balance))}
                          </p>
                        </div>

                        <div className="my-5 h-px bg-[#c6a66b]/20" />

                        {/* Статус */}
                        <span
                          className={`inline-flex max-w-full items-center gap-2 border px-3 py-1.5 text-[10px] font-medium ${status.className}`}
                        >
                          <span
                            className={`size-1.5 shrink-0 rounded-full ${status.dot}`}
                          />
                          {status.label}
                        </span>
                      </div>

                      {/* Персональный код */}
                      <div className="mt-8">
                        <div className="mb-2 h-px bg-[#c6a66b]/20" />

                        <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#aaa3a0]">
                          Персональный код
                        </p>

                        <div className="flex min-w-0 items-center justify-between gap-2">
                          <span className="min-w-0 break-all font-mono text-xs tracking-[0.1em] text-[#d4af75]">
                            {certificate.code}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              copyCode(certificate.id, certificate.code)
                            }
                            aria-label="Скопировать код сертификата"
                            title={
                              copied === certificate.id
                                ? "Скопировано"
                                : "Скопировать код"
                            }
                            className={`flex size-9 shrink-0 items-center justify-center border transition-colors duration-200 ${
                              copied === certificate.id
                                ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                                : "border-[#c6a66b]/25 text-[#d4af75] hover:border-[#d99aae]/45 hover:bg-[#d99aae]/[0.05] hover:text-[#d99aae]"
                            }`}
                          >
                            {copied === certificate.id ? (
                              <Check className="size-4" />
                            ) : (
                              <Copy className="size-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Нижняя подпись */}
                  <div className="flex items-center justify-between gap-3 border-t border-[#c6a66b]/15 px-6 py-3.5 sm:px-8">
                    <span className="text-[8px] uppercase tracking-[0.2em] text-[#8f8886]">
                      Allure Beauty Salon
                    </span>

                    <span className="text-[8px] uppercase tracking-[0.2em] text-[#c6a66b]/75">
                      Beauty • Care • Love
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

/* Редактирование профиля */
function ProfileForm({ user }: { user: UserType }) {
  const { updateUser } = useAuth()

  const fromUser = (u: UserType): ProfileData => ({
    first_name: u.first_name,
    last_name: u.last_name,
    email: u.email,
    phone: maskPhone(u.phone ?? ""),
  })

  const [values, setValues] = useState<ProfileData>(() => fromUser(user))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [photoOpen, setPhotoOpen] = useState(false)

  const name =
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.username

  const set =
    (field: keyof ProfileData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues({
        ...values,
        [field]:
          field === "phone" ? maskPhone(e.target.value) : e.target.value,
      })

      if (errors[field]) {
        setErrors({ ...errors, [field]: "" })
      }
    }

  const submit = async (e: FormEvent) => {
    e.preventDefault()

    const found = collectErrors({
      email: validators.email(values.email),
      phone: validators.phone(values.phone),
    })

    if (Object.keys(found).length) {
      return setErrors(found)
    }

    setSaving(true)
    setFormError(null)

    try {
      const updated = await authApi.updateMe({
        ...values,
        email: values.email.trim(),
      })

      updateUser(updated)
      setValues(fromUser(updated))
      toast(t("Профиль сохранён"))
    } catch (err) {
      const apiError = toApiError(err)
      const fields = fieldMessages(apiError)

      setErrors(fields)

      if (!Object.keys(fields).some((f) => f in values)) {
        setFormError(apiError.message)
      }
    } finally {
      setSaving(false)
    }
  }

  const field = (
    key: keyof ProfileData,
    label: string,
    type: string,
    autoComplete: string,
    placeholder?: string,
  ) => (
    <div className="space-y-2">
      <label
        htmlFor={`profile-${key}`}
        className="text-sm text-[#d8d1cc]"
      >
        {label}
      </label>

      <input
        id={`profile-${key}`}
        type={type}
        value={values[key]}
        onChange={set(key)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(errors[key])}
        className={`w-full border-b bg-transparent px-0 py-3 text-sm text-[#f3f0eb] outline-none transition-colors placeholder:text-[#777170] ${
          errors[key]
            ? "border-rose-400 focus:border-rose-400"
            : "border-[#c6a66b]/25 focus:border-[#d99aae]"
        }`}
      />

      {errors[key] && (
        <p className="text-sm text-rose-300">{errors[key]}</p>
      )}
    </div>
  )

  return (
    <div>
      {/* Фото профиля */}
      <div className="mb-8 flex flex-col items-center gap-4 border-b border-[#c6a66b]/15 pb-7 text-center sm:flex-row sm:items-center sm:text-left">
        <button
          type="button"
          onClick={() => setPhotoOpen(true)}
          aria-label="Изменить фото профиля"
          className="group relative shrink-0 rounded-full"
        >
          <div className="rounded-full border border-[#c6a66b]/45 p-1">
            <Avatar
              src={user.avatar}
              name={name}
              className="size-24 text-3xl font-serif"
            />
          </div>

          <span className="absolute inset-1 flex items-center justify-center rounded-full bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="size-6 text-[#d99aae]" />
          </span>
        </button>

        <div>
          <h3 className="mb-1 font-serif text-xl text-[#f3f0eb]">
            Фото профиля
          </h3>

          <p className="mb-3 text-sm text-[#aaa3a0]">
            JPG или PNG, до 10 МБ.
          </p>

          <button
            type="button"
            onClick={() => setPhotoOpen(true)}
            className="text-sm text-[#d4af75] transition-colors hover:text-[#d99aae]"
          >
            {user.avatar ? "Изменить или удалить фото" : "Загрузить фото"}
          </button>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="space-y-7">
        {formError && <ErrorMessage error={formError} />}

        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
          {field("first_name", "Имя", "text", "given-name")}
          {field("last_name", "Фамилия", "text", "family-name")}
          {field("email", "Email", "email", "email")}
          {field("phone", "Телефон", "tel", "tel", "+7 (900) 123-45-67")}
        </div>

        <div className="border-t border-[#c6a66b]/15 pt-6">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#c6a66b] px-7 py-3 text-sm font-medium text-[#171619] transition-colors hover:bg-[#d4af75] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Сохранение…" : "Сохранить изменения"}
          </button>
        </div>
      </form>

      {photoOpen && (
        <AvatarCropper
          title="Фото профиля"
          hasPhoto={Boolean(user.avatar)}
          onSave={async (blob) =>
            updateUser(await authApi.uploadAvatar(blob))
          }
          onDelete={async () =>
            updateUser(await authApi.deleteAvatar())
          }
          onClose={() => setPhotoOpen(false)}
        />
      )}
    </div>
  )
}