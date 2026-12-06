import { LanguageProvider, t } from "./lib/i18n"
import {
  RouterProvider,
  createBrowserRouter,
  Outlet,
  NavLink,
  useNavigation,
  useLocation,
} from "react-router"
import { Calendar, Menu, X, LogOut, Search } from "lucide-react"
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

  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)
  const { user, logout, refreshUser } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)
  const [resumeBooking, setResumeBooking] = useState(false)
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [bugReportOpen, setBugReportOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 30)

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })

    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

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
      <header className="allure-header sticky top-0 z-50 w-full bg-[#171619]/85 backdrop-blur-xl transition-all duration-300">
        <div
          className={`allure-header-inner relative mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 transition-all duration-300 ${
            isScrolled ? "h-[68px]" : "h-[88px]"
          }`}
        >
          {/* Brand */}
          <NavLink
            to="/"
            className="allure-brand group flex items-center gap-3 justify-self-start"
          >
            <img
              src="/logo.png"
              alt="Allure"
              className="h-11 w-11 object-contain transition-transform duration-300 group-hover:scale-105"
            />

            <span className="flex flex-col leading-none">
              <span className="font-serif text-[25px] tracking-[0.13em] text-[#f3f0eb]">
                ALLURE
              </span>
              <span className="mt-1.5 text-[8px] uppercase tracking-[0.34em] text-[#c6a66b]">
                Beauty Salon
              </span>
            </span>
          </NavLink>

          {/* Desktop navigation */}
          <nav className="allure-nav hidden lg:flex h-full items-center justify-center gap-7 xl:gap-9">
            {[
              { to: "/", label: "Главная", end: true },
              { to: "/services", label: "Услуги" },
              { to: "/masters", label: "Мастера" },
              { to: "/reviews", label: "Отзывы" },
              { to: "/about", label: "О нас" },
              ...(user?.is_staff ? [{ to: "/panel", label: "Панель" }] : []),
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex h-full items-center text-[12px] font-medium tracking-[0.055em] whitespace-nowrap transition-colors duration-300 ${
                    isActive
                      ? "text-[#d4af75]"
                      : "text-[#aaa3a0] hover:text-[#f3f0eb]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {t(item.label)}
                    <span
                      className={`absolute bottom-[19px] left-0 h-px bg-[#c6a66b] transition-all duration-300 ${
                        isActive ? "w-full" : "w-0"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center justify-self-end gap-4 xl:gap-5">
            <button
              onClick={() => setSearchOpen(true)}
              title={t("Поиск по услугам и мастерам")}
              aria-label={t("Поиск")}
              className="text-[#aaa3a0] transition-colors duration-300 hover:text-[#d4af75]"
            >
              <Search className="size-[19px]" />
            </button>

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
                  className="relative flex items-center transition-opacity hover:opacity-75"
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
                  aria-label={t("Выйти")}
                  className="text-[#aaa3a0] transition-colors duration-300 hover:text-[#d4af75]"
                >
                  <LogOut className="size-[18px]" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="text-[12px] font-medium tracking-wide text-[#aaa3a0] transition-colors hover:text-[#d4af75] whitespace-nowrap"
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

          {/* Mobile actions */}
          <div className="col-start-3 flex items-center justify-self-end gap-4 lg:hidden">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label={t("Поиск")}
              className="text-[#aaa3a0] transition-colors hover:text-[#d4af75]"
            >
              <Search className="size-5" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={t("Меню")}
              aria-expanded={mobileMenuOpen}
              className="text-[#f3f0eb] transition-colors hover:text-[#d4af75]"
            >
              {mobileMenuOpen ? (
                <X className="size-6" />
              ) : (
                <Menu className="size-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="allure-mobile-menu absolute left-0 top-full z-50 w-full border-t border-[#c6a66b]/15 bg-[#171619] px-7 pb-8 pt-7 shadow-none lg:hidden">
            <div className="mb-7 flex items-center justify-between">
              <span className="font-serif text-lg tracking-[0.12em] text-[#f3f0eb]">
                ALLURE
              </span>
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#c6a66b]">
                Beauty Salon
              </span>
            </div>

            <nav className="flex flex-col">
              {[
                { to: "/", label: "Главная", end: true },
                { to: "/services", label: "Услуги" },
                { to: "/masters", label: "Мастера" },
                { to: "/reviews", label: "Отзывы" },
                { to: "/about", label: "О нас" },
                ...(user?.is_staff ? [{ to: "/panel", label: "Панель" }] : []),
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center justify-between border-b border-[#f3f0eb]/[0.07] py-4 font-serif text-[21px] transition-colors duration-300 ${
                      isActive
                        ? "text-[#d4af75]"
                        : "text-[#f3f0eb] hover:text-[#d4af75]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{t(item.label)}</span>
                      <span
                        className={`text-xs transition-all duration-300 ${
                          isActive
                            ? "translate-x-0 text-[#c6a66b] opacity-100"
                            : "-translate-x-2 text-[#c6a66b] opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                        }`}
                      >
                        ↗
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {user && (
              <div className="mt-6 flex items-center justify-between">
                <NavLink
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3"
                >
                  <Avatar
                    src={user.avatar}
                    name={
                      [user.first_name, user.last_name].filter(Boolean).join(" ") ||
                      user.username
                    }
                    className="size-9 text-xs"
                  />
                  <span className="text-sm text-[#f3f0eb]">
                    {t("Профиль")}
                  </span>
                  {soon && (
                    <span className="text-xs text-[#c6a66b]">{soon}</span>
                  )}
                </NavLink>

                <button
                  onClick={() => {
                    setLogoutOpen(true)
                    setMobileMenuOpen(false)
                  }}
                  className="text-[#aaa3a0] transition-colors hover:text-[#d4af75]"
                  aria-label={t("Выйти")}
                >
                  <LogOut className="size-5" />
                </button>
              </div>
            )}

            {!user && (
              <button
                onClick={() => {
                  setAuthOpen(true)
                  setMobileMenuOpen(false)
                }}
                className="mt-6 text-sm text-[#aaa3a0] transition-colors hover:text-[#d4af75]"
              >
                {t("Войти")}
              </button>
            )}

            <button
              onClick={() => {
                openBooking()
                setMobileMenuOpen(false)
              }}
              className="mt-8 w-full bg-gold px-6 py-3.5 text-sm font-medium text-white rounded-full transition-colors hover:bg-gold-hover"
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
      <footer className="allure-footer relative border-t border-[#c6a66b]/15 bg-[#171619] px-6 pt-14 pb-6 text-[#f3f0eb]">
        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.9fr] lg:gap-16">

            {/* Бренд */}
            <div className="max-w-xs">
              <NavLink
                to="/"
                className="group inline-flex items-center gap-3"
              >
                <img
                  src="/logo.png"
                  alt="Allure"
                  className="h-11 w-11 object-contain transition-transform duration-300 group-hover:scale-105"
                />

                <span className="flex flex-col leading-none">
                  <span className="font-serif text-[27px] tracking-[0.13em] text-[#f3f0eb]">
                    ALLURE
                  </span>
                  <span className="mt-1.5 text-[9px] uppercase tracking-[0.34em] text-[#c6a66b]">
                    Beauty Salon
                  </span>
                </span>
              </NavLink>

              <p className="mt-6 max-w-[280px] text-[14px] leading-7 text-[#aaa3a0]">
                {t("Пространство красоты, заботы о себе и гармонии.")}
              </p>
            </div>

            {/* Услуги */}
            <div>
              <h3 className="mb-6 text-[12px] font-medium uppercase tracking-[0.22em] text-[#c6a66b]">
                {t("Услуги")}
              </h3>

              <div className="flex flex-col items-start gap-4 text-[14px] text-[#aaa3a0]">
                <NavLink to="/services" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Все услуги")}
                </NavLink>
                <NavLink to="/services/hair" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Волосы")}
                </NavLink>
                <NavLink to="/services/nails" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Ногти")}
                </NavLink>
                <NavLink to="/services/skin-care" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Кожа и уход")}
                </NavLink>
                <NavLink to="/services/massage" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Массаж")}
                </NavLink>
              </div>
            </div>

            {/* Полезное */}
            <div>
              <h3 className="mb-6 text-[12px] font-medium uppercase tracking-[0.22em] text-[#c6a66b]">
                {t("Полезное")}
              </h3>

              <div className="flex flex-col items-start gap-4 text-[14px] text-[#aaa3a0]">
                <NavLink to="/about" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("О нас")}
                </NavLink>
                <NavLink to="/masters" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Наши мастера")}
                </NavLink>
                <NavLink to="/reviews" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Отзывы")}
                </NavLink>
                <NavLink to="/gift" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Сертификаты")}
                </NavLink>
                <NavLink to="/partners" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Партнёрам")}
                </NavLink>
                <NavLink to="/vacancies" className="transition-colors duration-300 hover:text-[#e5c995]">
                  {t("Вакансии")}
                </NavLink>
              </div>
            </div>

            {/* Социальные сети */}
            <div>
              <h3 className="mb-6 text-[12px] font-medium uppercase tracking-[0.22em] text-[#c6a66b]">
                {t("Мы в соцсетях")}
              </h3>

              <div className="flex flex-col items-start gap-4 text-[14px] text-[#aaa3a0]">
                <a
                  href="ВСТАВЬ_ССЫЛКУ_НА_VK"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors duration-300 hover:text-[#e5c995]"
                >
                  ВКонтакте ↗
                </a>
                <a
                  href="ВСТАВЬ_ССЫЛКУ_НА_TELEGRAM"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors duration-300 hover:text-[#e5c995]"
                >
                  Telegram ↗
                </a>
              </div>

              <button
                onClick={() => setBugReportOpen(true)}
                className="mt-8 text-left text-[13px] text-[#8f858b] transition-colors duration-300 hover:text-[#d99aae]"
              >
                {t("Сообщить об ошибке")}
              </button>
            </div>
          </div>

          {/* Нижняя часть */}
          <div className="mt-14 flex flex-col gap-4 border-t border-[#f3f0eb]/[0.07] pt-6 text-[12px] tracking-wide text-[#817a7d] sm:flex-row sm:items-center sm:justify-between">
            <p>
              {t("© 2026 Allure Beauty Salon. Все права защищены.")}
            </p>

            <NavLink
              to="/privacy"
              className="transition-colors duration-300 hover:text-[#e5c995]"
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
          title="Выйти из аккаунта?"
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