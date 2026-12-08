import { locale, t } from "@/lib/text"
import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { bookingApi } from "@/api/api"
import { useApi } from "@/api/useApi"
import { formatDayMonth, shiftDate, toIsoDate } from "@/lib/format"
import { ErrorMessage } from "./ErrorMessage"

const MAX_DAYS_AHEAD = 90
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]

interface Props {
  serviceId?: number
  employeeId?: number | null
  bookingId?: number
  value: string | null
  onChange: (iso: string) => void
}

/** Объединяет подряд идущие праздники с одинаковым названием */
function holidayList(holidays: Record<string, string>) {
  const ranges: { from: string; to: string; label: string }[] = []

  for (const [day, label] of Object.entries(holidays).sort()) {
    const last = ranges[ranges.length - 1]

    if (last && last.label === label && shiftDate(last.to, 1) === day) {
      last.to = day
    } else {
      ranges.push({ from: day, to: day, label })
    }
  }

  return ranges.map((r) => ({
    ...r,
    when:
      r.from === r.to
        ? formatDayMonth(r.from)
        : `${formatDayMonth(r.from)} – ${formatDayMonth(r.to)}`,
  }))
}

/** Календарь записи */
export function BookingCalendar({
  serviceId,
  employeeId,
  bookingId,
  value,
  onChange,
}: Props) {
  const today = toIsoDate(new Date())
  const lastDay = shiftDate(today, MAX_DAYS_AHEAD)

  const [month, setMonth] = useState(() => (value ?? today).slice(0, 7))

  const days = useApi(
    () => bookingApi.availableDays({ serviceId, employeeId, bookingId, month }),
    [serviceId, employeeId, bookingId, month],
  )

  const [y, m] = month.split("-").map(Number)
  const daysInMonth = new Date(y, m, 0).getDate()
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7

  const shiftMonth = (n: number) =>
    setMonth(toIsoDate(new Date(y, m - 1 + n, 1)).slice(0, 7))

  const available = new Set(days.data?.available)
  const holidays = days.data?.holidays ?? {}
  const holidayRanges = holidayList(holidays)

  return (
    <div className="rounded-2xl border border-white/10 bg-[#211f22] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <span className="font-serif text-lg capitalize text-[#f3f0eb]">
          {new Date(y, m - 1, 1).toLocaleDateString(locale(), {
            month: "long",
            year: "numeric",
          })}
        </span>

        <div className="flex items-center gap-1">
          <button
            disabled={month <= today.slice(0, 7)}
            onClick={() => shiftMonth(-1)}
            aria-label={t("Предыдущий месяц")}
            className="flex size-9 items-center justify-center rounded-lg text-[#aaa3a0] transition-colors hover:bg-white/5 hover:text-[#d4af75] disabled:opacity-30"
          >
            <ChevronLeft className="size-5" />
          </button>

          <button
            disabled={`${month}-31` >= lastDay}
            onClick={() => shiftMonth(1)}
            aria-label={t("Следующий месяц")}
            className="flex size-9 items-center justify-center rounded-lg text-[#aaa3a0] transition-colors hover:bg-white/5 hover:text-[#d4af75] disabled:opacity-30"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div
        className={`grid grid-cols-7 gap-1.5 text-center transition-opacity ${
          days.loading ? "opacity-50" : ""
        }`}
      >
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="py-2 text-[11px] font-medium uppercase tracking-wide text-[#8f8989]"
          >
            {t(day)}
          </span>
        ))}

        {Array.from({ length: offset }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const iso = `${month}-${String(i + 1).padStart(2, "0")}`
          const holiday = holidays[iso]
          const free = available.has(iso)
          const selected = iso === value

          const hint =
            holiday ??
            (iso >= today && iso <= lastDay && !free && days.data
              ? t("Нет свободного времени")
              : undefined)

          return (
            <button
              key={iso}
              disabled={!free || days.loading}
              onClick={() => onChange(iso)}
              title={hint}
              aria-label={`${formatDayMonth(iso)}${hint ? `: ${hint}` : ""}`}
              aria-pressed={selected}
              className={`
                relative mx-auto flex aspect-square w-full max-w-10
                items-center justify-center rounded-lg text-sm
                font-medium transition-colors duration-200
                ${
                  selected
                    ? "bg-[#c6a66b] text-[#171619]"
                    : free
                      ? "bg-white/[0.04] text-[#f3f0eb] hover:bg-[#c6a66b]/15 hover:text-[#d4af75]"
                      : holiday
                        ? "cursor-not-allowed text-[#d99aae]/50"
                        : "cursor-not-allowed text-[#777173]"
                }
                disabled:cursor-not-allowed
              `}
            >
              {i + 1}

              {holiday && (
                <span
                  className={`absolute bottom-1 size-1 rounded-full ${
                    selected ? "bg-[#171619]" : "bg-[#d99aae]"
                  }`}
                  aria-hidden
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Ошибки загрузки */}
      {days.error && (
        <div className="mt-4">
          <ErrorMessage error={days.error} onRetry={days.reload} />
        </div>
      )}

      {days.data && holidayRanges.length > 0 && (
        <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
          {holidayRanges.map((holiday) => (
            <li
              key={holiday.from}
              className="flex items-center gap-2 text-xs text-[#aaa3a0]"
            >
              <span
                className="size-1.5 shrink-0 rounded-full bg-[#d99aae]"
                aria-hidden
              />
              {holiday.when} — {holiday.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Выбор свободного времени */
export function SlotPicker({
  slots,
  value,
  onChange,
}: {
  slots: string[]
  value: string | null
  onChange: (t: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {slots.map((time) => {
        const selected = time === value

        return (
          <button
            key={time}
            onClick={() => onChange(time)}
            aria-pressed={selected}
            className={`
              min-w-[76px] rounded-lg border px-4 py-2.5
              text-sm font-medium transition-colors duration-200
              ${
                selected
                  ? "border-[#c6a66b] bg-[#c6a66b] text-[#171619]"
                  : "border-white/10 bg-white/[0.04] text-[#f3f0eb] hover:border-[#c6a66b]/50 hover:bg-[#c6a66b]/10 hover:text-[#d4af75]"
              }
            `}
          >
            {time}
          </button>
        )
      })}
    </div>
  )
}