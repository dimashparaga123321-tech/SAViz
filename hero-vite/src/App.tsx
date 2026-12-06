import { ArrowUpRight, Phone, Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

const videoUrl = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4'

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

export default function App() {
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

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f0f0ee]">
      <video
        ref={backgroundVideo}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        src={videoUrl}
        preload="auto"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#f0f0ee_0%,#f0f0eef5_29%,#f0f0eeb8_42%,transparent_62%)] sm:bg-[radial-gradient(ellipse_at_0%_100%,#f0f0ee_0%,#f0f0eede_25%,transparent_66%)]"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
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
            {navigation.map(({ panel, label }) => (
              <button
                type="button"
                key={panel}
                aria-haspopup="dialog"
                aria-controls="hero-panel"
                onClick={() => openPanel(panel)}
                className="hero-trigger cursor-pointer rounded-sm text-[12px] font-medium whitespace-nowrap text-gray-700 transition-colors duration-200 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 sm:text-[14px]"
              >
                {label}
              </button>
            ))}
          </div>
        </nav>

        <main className="flex flex-1 items-end px-6 pb-10 sm:px-12 sm:pb-16 md:px-20 lg:px-28 lg:pb-20">
          <div className="max-w-xs">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-controls="hero-panel"
              onClick={() => openPanel('pricing')}
              className="group mb-3 inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-[11.5px] font-medium text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
            >
              Разработка от 5 000 ₽ <Arrow />
            </button>
            <h1 className="mb-3 text-[1.5rem] leading-[1.15] font-medium tracking-tight text-gray-900 sm:text-[1.75rem]">
              Сделаю сайт, который поможет клиентам выбрать вас.
            </h1>
            <p className="mb-3 text-[13px] font-normal text-gray-600">
              Покажу ваши услуги и работы, чтобы клиентам было проще понять, чем вы можете помочь, и связаться с вами.
            </p>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-controls="hero-panel"
              onClick={() => openPanel('contact')}
              className="hero-trigger group inline-flex cursor-pointer items-center gap-2 rounded-full border border-blue-400 px-5 py-2.5 text-[13px] font-medium text-blue-600 transition-all duration-200 hover:border-blue-500 hover:bg-blue-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
            >
              Связаться <Arrow />
            </button>
          </div>
        </main>

      </div>

      <dialog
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

          <div className="panel-content" key={panel}>
            {panel === 'story' && (
              <div className="space-y-3 text-sm leading-relaxed text-gray-700">
                <p>Меня зовут Дмитрий Шпарага. В 12 лет мне стало интересно, как из нескольких строк кода получается страница. Я начал с простых макетов и постепенно научился собирать их в работающие сайты.</p>
                <p>Сейчас мне нравится брать идею, которую пока трудно объяснить, и превращать её в сайт, где всё понятно с первого экрана.</p>
              </div>
            )}

            {panel === 'cases' && (
              <p className="text-sm leading-relaxed text-gray-700">
                Готовлю первые кейсы к публикации. В них покажу, с какой задачей ко мне обратились и как я собрал сайт под неё.
              </p>
            )}

            {panel === 'pricing' && (
              <div className="rounded-2xl bg-white/80 p-5 ring-1 ring-black/5">
                <p className="text-[13px] font-medium text-gray-600">Минимальная стоимость</p>
                <p className="mt-1 text-[2rem] leading-tight font-semibold tracking-tight">от 5 000 ₽</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">Итоговая цена зависит от сложности, объёма работы и функций сайта. Оценю стоимость после того, как обсудим задачу.</p>
                <button type="button" className="mt-4 cursor-pointer rounded-sm text-sm font-medium text-blue-600 underline underline-offset-4 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500" onClick={() => openPanel('contact')}>
                  Обсудить стоимость
                </button>
              </div>
            )}

            {panel === 'contact' && (
              <dl className="contact-list space-y-2 text-sm">
                <div className="contact-row">
                  <dt><Send size={16} aria-hidden="true" /> Telegram</dt>
                  <dd><a href="https://t.me/shpdmitriy">@shpdmitriy <ArrowUpRight size={14} aria-hidden="true" /></a></dd>
                </div>
                <div className="contact-row">
                  <dt><Phone size={16} aria-hidden="true" /> Телефон</dt>
                  <dd><a href="tel:+79111595339">+7 911 159-53-39 <ArrowUpRight size={14} aria-hidden="true" /></a></dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      </dialog>
    </div>
  )
}
