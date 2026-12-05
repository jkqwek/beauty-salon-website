import { LanguageProvider, t, useLang } from "./lib/i18n"
import {
  RouterProvider,
  createBrowserRouter,
  Outlet,
  NavLink,
  useNavigation,
  useLocation,
} from "react-router"
import { Calendar, Menu, X, LogOut, Globe, Search } from "lucide-react"
import { useEffect, useState } from "react"
import { HomePage } from "./pages/HomePage"
import { MastersPage } from "./pages/MastersPage"
import { ServicesPage } from "./pages/ServicesPage"
import { ServiceCategoryPage } from "./pages/ServiceCategoryPage"
import { ProfilePage } from "./pages/ProfilePage"
import { ComparePage } from "./pages/ComparePage"
import { AboutPage } from "./pages/AboutPage"
import { BookingWizard, type BookingPrefill } from "./components/BookingWizard"
import { AuthModal } from "./components/AuthModal"
import { RouteError } from "./components/RouteError"
import { AuthProvider, useAuth } from "./auth/AuthContext"
import { PanelLayout, panelRoutes } from "./pages/PanelPage"
import { ReviewsPage } from "./pages/ReviewsPage"
import { BackToTopButton } from "./components/BackToTopButton"
import { Avatar } from "./components/Avatar"
import { VacanciesPage } from "./pages/VacanciesPage"
import { PartnersPage } from "./pages/PartnersPage"
import { GiftPage } from "./pages/GiftPage"
import { PrivacyPage } from "./pages/PrivacyPage"
import { CompareBar } from "./components/CompareBar"
import { ConfirmDialog } from "./components/ConfirmDialog"
import { SiteSearch } from "./components/SiteSearch"
import { Toaster, toast } from "./components/Toast"
import { formatDayMonth, formatTime, hoursUntil, relativeDay } from "./lib/format"
import { BugReportModal } from "./components/BugReportModal"
import { ScrollToHash } from "./components/ScrollToHash"
import { useRouteMeta } from "./lib/pageMeta"

function Layout() {
  useRouteMeta()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)
  const { user, logout, refreshUser } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)
  const [resumeBooking, setResumeBooking] = useState(false)
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [bugReportOpen, setBugReportOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const next = user?.next_booking
  const soon =
    next && hoursUntil(next.date, next.start_time) <= 24
      ? t("Запись {day} в {time}", {
          day: relativeDay(next.date),
          time: formatTime(next.start_time),
        })
      : null

  const dot = (
    <span
      className="absolute top-0 right-0 size-3 rounded-full bg-gold ring-2 ring-pearl"
      aria-hidden="true"
    />
  )

  const openBooking = () => setBookingOpen(true)

  const rebook = (prefill: BookingPrefill) => {
    setBookingPrefill(prefill)
    openBooking()
  }

  const closeBooking = () => {
    setBookingOpen(false)
    setBookingPrefill(null)
    if (user) refreshUser()
  }

  return (
    <div className="allure-site min-h-screen flex flex-col relative overflow-x-clip bg-pearl text-foreground selection:bg-gold/20 selection:text-gold">
      <LoadingIndicator />
      <ScrollToHash />

      {/* Header */}
      <header className="allure-header sticky top-0 z-50 w-full backdrop-blur-xl border-b">
        <div className="allure-header-inner max-w-7xl mx-auto px-6 h-20 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <NavLink
            to="/"
            className="allure-brand flex items-center gap-3 justify-self-start"
          >
            <img
              src="/logo.png"
              alt="Allure"
              className="h-11 w-11 object-contain"
            />
            <span className="text-2xl font-serif">Allure</span>
          </NavLink>

          <nav className="allure-nav hidden lg:flex items-center justify-center gap-8">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap transition-colors hover:text-gold ${
                  isActive ? "text-gold" : "text-muted-foreground"
                }`
              }
            >
              {t("Главная")}
            </NavLink>

            <NavLink
              to="/services"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap transition-colors hover:text-gold ${
                  isActive ? "text-gold" : "text-muted-foreground"
                }`
              }
            >
              {t("Услуги")}
            </NavLink>

            <NavLink
              to="/masters"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap transition-colors hover:text-gold ${
                  isActive ? "text-gold" : "text-muted-foreground"
                }`
              }
            >
              {t("Мастера")}
            </NavLink>

            <NavLink
              to="/reviews"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap transition-colors hover:text-gold ${
                  isActive ? "text-gold" : "text-muted-foreground"
                }`
              }
            >
              {t("Отзывы")}
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap transition-colors hover:text-gold ${
                  isActive ? "text-gold" : "text-muted-foreground"
                }`
              }
            >
              {t("О нас")}
            </NavLink>

            {user?.is_staff && (
              <NavLink
                to="/panel"
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap transition-colors hover:text-gold ${
                    isActive ? "text-gold" : "text-muted-foreground"
                  }`
                }
              >
                {t("Панель")}
              </NavLink>
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-3 xl:gap-4 justify-self-end">
            <button
              onClick={() => setSearchOpen(true)}
              title={t("Поиск по услугам и мастерам")}
              aria-label={t("Поиск")}
              className="flex size-10 items-center justify-center rounded-full border border-[#c6a66b]/20 text-[#aaa3a0] transition-all duration-300 hover:border-[#c6a66b]/50 hover:bg-[#c6a66b]/[0.07] hover:text-[#c6a66b]"
            >
              <Search className="size-5" />
            </button>

            <LangSwitch />

            {user ? (
              <>
                <NavLink
                  to="/profile"
                  title={soon ?? t("Личный кабинет")}
                  aria-label={
                    soon
                      ? `${t("Личный кабинет")}. ${soon}`
                      : t("Личный кабинет")
                  }
                  className="relative rounded-full hover:ring-2 hover:ring-gold/40 transition-shadow"
                >
                  <Avatar
                    src={user.avatar}
                    name={
                      [user.first_name, user.last_name].filter(Boolean).join(" ") ||
                      user.username
                    }
                    className="size-9 text-xs"
                  />
                  {soon && dot}
                </NavLink>

                <button
                  onClick={() => setLogoutOpen(true)}
                  title={t("Выйти")}
                  className="p-2 text-muted-foreground hover:text-gold transition-colors"
                >
                  <LogOut className="size-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="text-sm font-medium text-muted-foreground hover:text-gold transition-colors whitespace-nowrap"
              >
                {t("Войти")}
              </button>
            )}

            <button
              onClick={openBooking}
              className="bg-gold hover:bg-gold-hover text-white px-6 py-2.5 rounded-full text-sm font-medium transition-all shadow-sm hover:shadow-md whitespace-nowrap"
            >
              {t("Записаться")}
            </button>
          </div>

          <button
            className="lg:hidden p-2 text-muted-foreground justify-self-end col-start-3"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={t("Меню")}
          >
            {mobileMenuOpen ? (
              <X className="size-6" />
            ) : (
              <Menu className="size-6" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="allure-mobile-menu lg:hidden absolute top-20 left-0 w-full border-b p-6 flex flex-col gap-4 shadow-lg backdrop-blur-xl">
            <button
              onClick={() => {
                setSearchOpen(true)
                setMobileMenuOpen(false)
              }}
              className="flex items-center gap-3 rounded-xl border border-[#c6a66b]/20 bg-[#211f22] px-4 py-3 text-left text-base font-medium text-[#f3f0eb] transition-all duration-300 hover:border-[#c6a66b]/50 hover:bg-[#c6a66b]/[0.07]"
            >
              <Search className="size-5" /> {t("Поиск")}
            </button>

            <NavLink
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium text-foreground"
            >
              {t("Главная")}
            </NavLink>

            <NavLink
              to="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium text-foreground"
            >
              {t("Услуги")}
            </NavLink>

            <NavLink
              to="/masters"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium text-foreground"
            >
              {t("Мастера")}
            </NavLink>

            <NavLink
              to="/reviews"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium text-foreground"
            >
              {t("Отзывы")}
            </NavLink>

            <NavLink
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium text-foreground"
            >
              {t("О нас")}
            </NavLink>

            <NavLink
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-medium text-foreground flex items-center gap-2"
            >
              {t("Профиль")}
              {soon && (
                <span className="flex items-center gap-1.5 text-sm font-normal text-gold-dark">
                  <span
                    className="size-2.5 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                  {soon}
                </span>
              )}
            </NavLink>

            {user?.is_staff && (
              <NavLink
                to="/panel"
                onClick={() => setMobileMenuOpen(false)}
                className="text-lg font-medium text-foreground"
              >
                {t("Панель")}
              </NavLink>
            )}

            <LangSwitch className="text-lg text-foreground" />

            {user ? (
              <button
                onClick={() => {
                  setLogoutOpen(true)
                  setMobileMenuOpen(false)
                }}
                className="text-lg font-medium text-foreground text-left"
              >
                {t("Выйти")}
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthOpen(true)
                  setMobileMenuOpen(false)
                }}
                className="text-lg font-medium text-foreground text-left"
              >
                {t("Войти")}
              </button>
            )}

            <button
              onClick={() => {
                openBooking()
                setMobileMenuOpen(false)
              }}
              className="bg-gold text-white px-6 py-3 rounded-full text-center font-medium mt-4"
            >
              {t("Записаться")}
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        <div key={location.pathname} className="page-transition">
          <Outlet
            context={{
              openBooking,
              rebook,
              openAuth: () => setAuthOpen(true),
            }}
          />
        </div>
      </main>


      {/* Footer */}
      <footer className="allure-footer relative overflow-hidden border-t border-[#c6a66b]/20 bg-[#171619] px-6 pt-10 pb-5 text-[#f3f0eb]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(198,166,107,0.06),transparent_45%)]" />

        <div className="relative mx-auto max-w-5xl">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.9fr] lg:gap-8">

            {/* Бренд */}
            <div className="max-w-xs">
              <NavLink to="/" className="inline-flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="Allure"
                  className="h-12 w-12 object-contain"
                />
                <span className="font-serif text-2xl tracking-wide text-[#f3f0eb]">
                  Allure
                </span>
              </NavLink>

              <p className="mt-3 text-xs leading-6 text-[#aaa0a5]">
                {t("Пространство красоты, заботы о себе и гармонии.")}
              </p>

              <p className="mt-4 text-[9px] uppercase tracking-[0.25em] text-[#c6a66b]">
                Beauty Salon
              </p>
            </div>

            {/* Услуги */}
            <div>
              <h3 className="mb-4 font-serif text-base text-[#e4c98f]">
                {t("Услуги")}
              </h3>

              <div className="flex flex-col items-start gap-3 text-xs text-[#aaa0a5]">
                <NavLink to="/services" className="hover:text-[#e4c98f] transition-colors">
                  {t("Все услуги")}
                </NavLink>
                <NavLink to="/services/hair" className="hover:text-[#e4c98f] transition-colors">
                  {t("Волосы")}
                </NavLink>
                <NavLink to="/services/nails" className="hover:text-[#e4c98f] transition-colors">
                  {t("Ногти")}
                </NavLink>
                <NavLink to="/services/skin-care" className="hover:text-[#e4c98f] transition-colors">
                  {t("Кожа и уход")}
                </NavLink>
                <NavLink to="/services/massage" className="hover:text-[#e4c98f] transition-colors">
                  {t("Массаж")}
                </NavLink>
              </div>
            </div>

            {/* Полезное */}
            <div>
              <h3 className="mb-4 font-serif text-base text-[#e4c98f]">
                {t("Полезное")}
              </h3>

              <div className="flex flex-col items-start gap-3 text-xs text-[#aaa0a5]">
                <NavLink to="/about" className="hover:text-[#e4c98f] transition-colors">
                  {t("О нас")}
                </NavLink>
                <NavLink to="/masters" className="hover:text-[#e4c98f] transition-colors">
                  {t("Наши мастера")}
                </NavLink>
                <NavLink to="/reviews" className="hover:text-[#e4c98f] transition-colors">
                  {t("Отзывы")}
                </NavLink>
                <NavLink to="/gift" className="hover:text-[#e4c98f] transition-colors">
                  {t("Сертификаты")}
                </NavLink>
                <NavLink to="/partners" className="hover:text-[#e4c98f] transition-colors">
                  {t("Партнёрам")}
                </NavLink>
                <NavLink to="/vacancies" className="hover:text-[#e4c98f] transition-colors">
                  {t("Вакансии")}
                </NavLink>
              </div>
            </div>

            {/* Социальные сети */}
            <div>
              <h3 className="mb-4 font-serif text-base text-[#e4c98f]">
                {t("Мы в соцсетях")}
              </h3>

              <div className="flex flex-col items-start gap-3 text-xs text-[#aaa0a5]">
                <a
                  href="ВСТАВЬ_ССЫЛКУ_НА_VK"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#e4c98f] transition-colors"
                >
                  ВКонтакте ↗
                </a>
                <a
                  href="ВСТАВЬ_ССЫЛКУ_НА_TELEGRAM"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#e4c98f] transition-colors"
                >
                  Telegram ↗
                </a>
              </div>

              <button
                onClick={() => setBugReportOpen(true)}
                className="mt-6 text-left text-[11px] text-[#aaa0a5] hover:text-[#d99aae] transition-colors"
              >
                {t("Сообщить об ошибке")}
              </button>
            </div>
          </div>

          {/* Нижняя часть */}
          <div className="mt-9 flex flex-col gap-3 border-t border-[#c6a66b]/15 pt-5 text-[11px] text-[#8f858b] sm:flex-row sm:items-center sm:justify-between">
            <p>
              {t("© 2026 Allure Beauty Salon. Все права защищены.")}
            </p>

            <NavLink
              to="/privacy"
              className="hover:text-[#e4c98f] transition-colors"
            >
              {t("Политика конфиденциальности")}
            </NavLink>
          </div>
        </div>
      </footer>


      {/* Sticky Book Now Button */}
      <button
        onClick={openBooking}
        className="fixed bottom-6 right-6 lg:hidden z-50 bg-gold text-white p-4 rounded-full shadow-lg hover:bg-gold-hover transition-transform hover:scale-105 active:scale-95"
      >
        <Calendar className="size-6" />
      </button>

      <BackToTopButton />

      {/* Booking Modal */}
      {bookingOpen &&
        (user?.is_blocked ? (
          <BlockedNotice onClose={closeBooking} />
        ) : (
          <BookingWizard
            prefill={bookingPrefill}
            onClose={closeBooking}
            onLogin={() => {
              setBookingOpen(false)
              setResumeBooking(true)
              setAuthOpen(true)
            }}
            onBooked={(b, { guest }) => {
              closeBooking()
              const text = t(
                guest
                  ? "Вы записаны: {service}, {day} в {time}. Салон свяжется с вами по телефону."
                  : "Вы записаны: {service}, {day} в {time}. Запись ждёт подтверждения салона.",
                {
                  service: t(b.service_name),
                  day: formatDayMonth(b.date),
                  time: formatTime(b.start_time),
                },
              )
              toast(
                text,
                guest
                  ? undefined
                  : { to: "/profile?tab=bookings", label: t("Мои записи") },
              )
            }}
          />
        ))}

      {logoutOpen && (
        <ConfirmDialog
          title={t("Выйти из аккаунта?")}
          confirmLabel={t("Выйти")}
          onClose={() => setLogoutOpen(false)}
          onConfirm={() => {
            setLogoutOpen(false)
            logout()
          }}
        >
          {t("Чтобы записаться или посмотреть свои записи, нужно будет войти снова.")}
        </ConfirmDialog>
      )}

      {searchOpen && <SiteSearch onClose={() => setSearchOpen(false)} />}
      <CompareBar />
      <Toaster />

      {authOpen && (
        <AuthModal
          onClose={() => {
            setAuthOpen(false)
            setResumeBooking(false)
          }}
          onSuccess={() => {
            setAuthOpen(false)
            if (resumeBooking) {
              setResumeBooking(false)
              setBookingOpen(true)
            }
          }}
        />
      )}

      {bugReportOpen && <BugReportModal onClose={() => setBugReportOpen(false)} />}
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    ErrorBoundary: RouteError,
    children: [
      { index: true, Component: HomePage },
      { path: "services", Component: ServicesPage },
      { path: "services/:categorySlug", Component: ServiceCategoryPage },
      { path: "masters", Component: MastersPage },
      { path: "reviews", Component: ReviewsPage },
      { path: "profile", Component: ProfilePage },
      { path: "compare", Component: ComparePage },
      { path: "about", Component: AboutPage },
      { path: "panel", Component: PanelLayout, children: panelRoutes },
      { path: "vacancies", Component: VacanciesPage },
      { path: "partners", Component: PartnersPage },
      { path: "gift", Component: GiftPage },
      { path: "privacy", Component: PrivacyPage },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </AuthProvider>
  )
}

function LoadingIndicator() {
  const navigation = useNavigation()
  const [documentLoading, setDocumentLoading] = useState(
    typeof document !== "undefined" && document.readyState !== "complete",
  )

  useEffect(() => {
    if (typeof window === "undefined") return
    const finish = () => setDocumentLoading(false)
    window.addEventListener("load", finish, { once: true })
    return () => window.removeEventListener("load", finish)
  })

  const isLoading = documentLoading || navigation.state !== "idle"

  return (
    <div
      className={`page-loading-track ${isLoading ? "is-loading" : ""}`}
      role="progressbar"
      aria-label={t("Загрузка страницы")}
      aria-valuetext={
        isLoading ? t("Страница загружается") : t("Загрузка завершена")
      }
      aria-hidden={!isLoading}
    >
      <span />
    </div>
  )
}

function LangSwitch({ className = "text-sm" }: { className?: string }) {
  const { lang, setLang } = useLang()

  return (
    <button
      onClick={() => setLang(lang === "ru" ? "en" : "ru")}
      title={t("Сменить язык")}
      aria-label={t("Сменить язык")}
      className={`inline-flex items-center gap-1.5 font-medium hover:text-gold transition-colors ${className} ${
        className.includes("text-foreground") ? "" : "text-muted-foreground"
      }`}
    >
      <Globe className="size-4" /> {lang === "ru" ? "EN" : "RU"}
    </button>
  )
}

function BlockedNotice({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="blocked-title"
        className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl p-8 text-center space-y-4"
      >
        <h2 id="blocked-title" className="text-2xl font-serif text-foreground">
          {t("Запись недоступна")}
        </h2>

        <p className="text-muted-foreground">
          {t("Онлайн-запись недоступна. Свяжитесь с салоном.")}
        </p>

        <button
          onClick={onClose}
          autoFocus
          className="bg-gold hover:bg-gold-hover text-white px-8 py-3 rounded-full font-medium transition-colors"
        >
          {t("Понятно")}
        </button>
      </div>
    </div>
  )
}
