import { ArrowUpRight, Phone, Send, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

const handVideo = `${import.meta.env.BASE_URL}hand-motion.mp4?v=repeat`
const handStill = `${import.meta.env.BASE_URL}hand-still.jpg`

const navigation = [
  { panel: 'story', label: 'История' },
  { panel: 'cases', label: 'Кейсы' },
  { panel: 'pricing', label: 'Стоимость' },
  { panel: 'contact', label: 'Связаться' },
] as const

type Panel = typeof navigation[number]['panel']

function Logo() {
  return (
    <svg width="18" height="18" viewBox="0 0 256 256" fill="none" aria-hidden="true">
      <path
        fill="rgb(84, 84, 84)"
        d="M 160 88 L 194 34 L 216 0 L 256 0 L 256 40 L 221.5 93.5 L 200 128 L 256 128 L 256 256 L 96 256 L 96 168 L 64.246 220 L 40 256 L 0 256 L 0 216 L 34 162 L 56 128 L 0 128 L 0 0 L 160 0 Z"
      />
    </svg>
  )
}

function Arrow() {
  return (
    <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none">
      →
    </span>
  )
}

type SectionLinkProps = { to: Panel; className: string; children: ReactNode }

export default function App({ scrollPreview = false }: { scrollPreview?: boolean }) {
  const [panel, setPanel] = useState<Panel>('story')
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const backgroundVideo = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = backgroundVideo.current
    if (!video) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function applyMotionPreference() {
      video!.autoplay = !motion.matches
      if (motion.matches) video!.pause()
      else void video!.play().catch(() => {})
    }

    applyMotionPreference()
    motion.addEventListener('change', applyMotionPreference)
    return () => motion.removeEventListener('change', applyMotionPreference)
  }, [])

  function openPanel(next: Panel) {
    const element = dialog.current
    if (!element) return

    if (element.open) {
      setPanel(next)
      closeButton.current?.focus()
    } else {
      flushSync(() => setPanel(next))
      element.showModal()
    }
  }

  const panelTitle = navigation.find(item => item.panel === panel)?.label

  function sectionLink({ to, className, children }: SectionLinkProps) {
    if (scrollPreview) return <a href={`#${to}`} className={className}>{children}</a>
    return <button type="button" aria-haspopup="dialog" aria-controls="hero-panel" onClick={() => openPanel(to)} className={className}>{children}</button>
  }

  function sectionContent(section: Panel) {
    switch (section) {
      case 'story':
        return <div className="space-y-3 text-sm leading-relaxed text-gray-700">
          <p>Меня зовут Дмитрий Шпарага. В 12 лет мне стало интересно, как из нескольких строк кода получается страница. Я начал с простых макетов и постепенно научился собирать их в работающие сайты.</p>
          <p>Сейчас мне нравится брать идею, которую пока трудно объяснить, и превращать её в сайт, где всё понятно с первого экрана.</p>
        </div>
      case 'cases':
        return <p className="text-sm leading-relaxed text-gray-700">
          Готовлю первые кейсы к публикации. В них покажу, с какой задачей ко мне обратились и как я собрал сайт под неё.
        </p>
      case 'pricing':
        return <div className="rounded-2xl bg-white/80 p-5 ring-1 ring-black/5">
          <p className="text-[13px] font-medium text-gray-600">Минимальная стоимость</p>
          <p className="mt-1 text-[2rem] leading-tight font-semibold tracking-tight">от 5 000 ₽</p>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">Итоговая цена зависит от сложности, объёма работы и функций сайта. Оценю стоимость после того, как обсудим задачу.</p>
          {sectionLink({to: 'contact', className: 'mt-4 cursor-pointer rounded-sm text-sm font-medium text-blue-600 underline underline-offset-4 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500', children: 'Обсудить стоимость'})}
        </div>
      case 'contact':
        return <dl className="contact-list space-y-2 text-sm">
          <div className="contact-row">
            <dt><Send size={16} aria-hidden="true" /> Telegram</dt>
            <dd><a href="https://t.me/shpdmitriy">@shpdmitriy <ArrowUpRight size={14} aria-hidden="true" /></a></dd>
          </div>
          <div className="contact-row">
            <dt><Phone size={16} aria-hidden="true" /> Телефон</dt>
            <dd><a href="tel:+79111595339">+7 911 159-53-39 <ArrowUpRight size={14} aria-hidden="true" /></a></dd>
          </div>
        </dl>
    }
  }

  return (
    <main className={scrollPreview ? 'scroll-preview bg-[#f0f0ee]' : 'bg-[#f0f0ee]'}>
      <div className="relative overflow-hidden">
      <video
        ref={backgroundVideo}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
        src={handVideo}
        preload="auto"
        loop
        onEnded={event => {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
          const video = event.currentTarget
          video.currentTime = 0
          void video.play().catch(() => {})
        }}
        muted
        playsInline
        aria-hidden="true"
      />
      <img
        className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover motion-reduce:block"
        src={handStill}
        alt=""
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#f0f0ee_0%,#f0f0eef5_29%,#f0f0eeb8_42%,transparent_62%)] sm:bg-[radial-gradient(ellipse_at_0%_100%,#f0f0ee_0%,#f0f0eede_25%,transparent_66%)]"
      />

      <div className={`relative z-10 flex flex-col ${scrollPreview ? 'scroll-preview-hero' : 'min-h-screen'}`}>
        <nav aria-label="Основное меню" className="flex items-center justify-center gap-2 px-3 pt-4 min-[380px]:px-4 sm:gap-3 sm:px-8 sm:pt-6">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-11 sm:w-11"
            style={{ backgroundColor: '#EDEDED' }}
            title="Дмитрий Шпарага"
          >
            <Logo />
          </div>
          <div
            className="flex items-center gap-2 rounded-xl px-2.5 py-2.5 min-[380px]:gap-4 min-[380px]:px-4 sm:gap-10 sm:px-8 sm:py-3"
            style={{ backgroundColor: '#EDEDED' }}
          >
            {navigation.map(({ panel, label }) => <span key={panel} className="contents">
              {sectionLink({to: panel, className: 'hero-trigger cursor-pointer rounded-sm text-[12px] font-medium whitespace-nowrap text-gray-700 transition-colors duration-200 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 sm:text-[14px]', children: label})}
            </span>)}
          </div>
        </nav>

        <div className="flex flex-1 items-end px-6 pb-10 sm:px-12 sm:pb-16 md:px-20 lg:px-28 lg:pb-20">
          <div className="max-w-xs">
            {sectionLink({to: 'pricing', className: 'group mb-3 inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-[11.5px] font-medium text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500', children: <>Разработка от 5 000 ₽ <Arrow /></>})}
            <h1 className="mb-3 text-[1.5rem] leading-[1.15] font-medium tracking-tight text-gray-900 sm:text-[1.75rem]">
              Сделаю сайт, который поможет клиентам выбрать вас.
            </h1>
            <p className="mb-3 text-[13px] font-normal text-gray-600">
              Покажу ваши услуги и работы, чтобы клиентам было проще понять, чем вы можете помочь, и связаться с вами.
            </p>
            {sectionLink({to: 'contact', className: 'hero-trigger group inline-flex cursor-pointer items-center gap-2 rounded-full border border-blue-400 px-5 py-2.5 text-[13px] font-medium text-blue-600 transition-all duration-200 hover:border-blue-500 hover:bg-blue-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500', children: <>Связаться <Arrow /></>})}
          </div>
        </div>

      </div>
      </div>

      {scrollPreview ? (
        <div className="scroll-sections">
          {navigation.map(({ panel, label }) => (
            <section key={panel} id={panel} aria-labelledby={`${panel}-heading`} className="scroll-section">
              <h2 id={`${panel}-heading`} className="text-3xl font-semibold tracking-tight sm:text-4xl">{label}</h2>
              <div>{sectionContent(panel)}</div>
            </section>
          ))}
        </div>
      ) : <dialog
        id="hero-panel"
        ref={dialog}
        aria-labelledby="panel-title"
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
        className="hero-dialog m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-[28px] border border-white/80 bg-[#f8f8f7] p-0 text-gray-900 shadow-[0_24px_90px_-28px_#14172570,inset_0_1px_0_#fff]"
      >
        <div className="p-6 sm:p-8">
          <header className="mb-4 flex items-center justify-between gap-4">
            <h2 id="panel-title" className="text-2xl font-semibold tracking-tight">{panelTitle}</h2>
            <button
              type="button"
              ref={closeButton}
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-gray-300 text-gray-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-500"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </header>

          <div className="panel-content" key={panel}>{sectionContent(panel)}</div>
        </div>
      </dialog>}
    </main>
  )
}
