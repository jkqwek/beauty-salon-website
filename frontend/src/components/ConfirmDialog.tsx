import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { t } from "@/lib/text"

interface ConfirmDialogProps {
  title: string
  children?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void | Promise<void>
  onClose: () => void
}

/** Подтверждение действия в стиле сайта вместо системного confirm(). Esc — закрыть */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel,
  danger,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose()
    }

    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, busy])

  const confirm = async () => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return createPortal(
    <div className="allure-modal-theme fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/75 px-4 py-8 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="allure-modal-panel relative my-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#c6a66b]/20 bg-[#211f22] px-6 pb-7 pt-8 text-center text-[#f3f0eb] shadow-2xl sm:px-9 sm:pb-9 sm:pt-10"
      >
        <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-[#c6a66b]/70 to-transparent" />

        <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-[#c6a66b]">
          ALLURE BEAUTY SALON
        </p>

        <h2
          id="confirm-title"
          className="font-serif text-3xl font-normal leading-tight text-[#f3f0eb] sm:text-4xl"
        >
          {title}
        </h2>

        <div className="mx-auto my-5 h-px w-12 bg-[#c6a66b]/60" />

        {children && (
          <div className="mx-auto max-w-sm text-sm leading-7 text-[#aaa3a0]">
            {children}
          </div>
        )}

        <div className="flex flex-col-reverse justify-center gap-3 pt-5 sm:flex-row">
          <button
            onClick={onClose}
            autoFocus
            disabled={busy}
            className="rounded-full border border-white/15 px-7 py-3 text-sm font-medium text-[#d0c8c5] transition-colors duration-300 hover:border-[#d99aae]/50 hover:text-[#d99aae] disabled:opacity-50"
          >
            {cancelLabel ?? t("Отмена")}
          </button>

          <button
            onClick={confirm}
            disabled={busy}
            className={`rounded-full border px-7 py-3 text-sm font-medium transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
              danger
                ? "border-rose-400/60 bg-rose-500/90 text-white hover:bg-rose-500"
                : "border-[#c6a66b] bg-[#c6a66b] text-[#171619] hover:border-[#d4af75] hover:bg-[#d4af75]"
            }`}
          >
            {busy ? t("Подождите…") : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}