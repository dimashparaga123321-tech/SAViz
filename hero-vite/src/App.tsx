import { flushSync } from 'react-dom'
import { Singularity } from './Singularity'
import { Starfield } from './Backgrounds'
import { Gesture, Pricing } from './Details'
import { ArrowLeft, ArrowRight, ArrowUpRight, Phone, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const navigation = {
  story: 'История',
  cases: 'Кейсы',
  pricing: 'Стоимость',
}
const pages = { ...navigation, contact: 'Связаться' }
function readPage() {
  const params = new URLSearchParams(location.search)
  const query = params.get('page')
  if (query === 'contact' && params.get('scene') === 'white') return 'white'
  return query && Object.hasOwn(pages, query) ? query as keyof typeof pages : 'home'
}
type Page = ReturnType<typeof readPage>
const route = (id: string) => '?page=' + id
const exitUrl = '?page=contact&scene=white'
const projects = [
  ['north', 'Север'],
  ['grain', 'Зерно'],
  ['form', 'Форма'],
  ['frame', 'Кадр'],
  ['place', 'Место'],
].map(([id, name]) => ({
  name, image: './portfolio/assets/case-' + id + '.jpg',
  url: './portfolio/demo/index.html?project=' + id,
}))

function Cases() {
  const [index, setIndex] = useState(0)
  const start = useRef<number | null>(null)
  const count = projects.length
  const current = projects[index]
  function move(step: number) {
    setIndex(i => (i + step + count) % count)
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return <section className="gallery" aria-label="Карусель проектов">
    <h1 className="sr-only">Кейсы</h1>
    <div className="track"
      onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0].clientX : null }}
      onTouchCancel={() => { start.current = null }}
      onTouchEnd={e => {
        if (start.current === null) return
        const dx = e.changedTouches[0].clientX - start.current
        if (Math.abs(dx) > 36) move(dx < 0 ? 1 : -1)
        start.current = null
      }}>
      {projects.map((project, i) => {
        const half = Math.floor(count / 2)
        const offset = (i - index + count + half) % count - half
        return <div key={project.url} className="slide" data-offset={offset} aria-hidden={Math.abs(offset) > 1}>
          <img src={project.image} alt="" draggable={false} />
          {offset === 0
            ? <a href={project.url} target="_blank" rel="noopener" aria-label={'Открыть сайт «' + project.name + '»'} />
            : <button tabIndex={-1} aria-label={'Показать «' + project.name + '»'} onClick={() => move(offset)} />}
        </div>
      })}
    </div>
    <div className="caption">
      <div aria-live="polite">
        <small>Демо · {String(index + 1).padStart(2,'0')} / {String(count).padStart(2,'0')}</small>
        <h2>{current.name}</h2>
      </div>
      <div className="controls">
        <button aria-label="Предыдущий проект" onClick={() => move(-1)}><ArrowLeft /></button>
        <button aria-label="Следующий проект" onClick={() => move(1)}><ArrowRight /></button>
      </div>
      <a className="pill" href={current.url} target="_blank" rel="noopener">Перейти на сайт <ArrowUpRight /></a>
    </div>
  </section>
}

function Content({page}: {page: Page}) {
  switch (page) {
    case 'cases': return <Cases />
    case 'story': return <article>
      <h1>Я Дмитрий Шпарага.</h1>
      <p>В 12 лет мне стало интересно, как из нескольких строк кода получается целая страница. Я начал с простых макетов, а потом научился собирать из них работающие сайты.</p>
      <p>Больше всего люблю начало проекта. Мы обсуждаем, что вы делаете и зачем к вам приходят люди. Из этого разговора постепенно складывается первый экран.</p>
      <a className="pill" href={route('cases')}>Посмотреть кейсы <ArrowRight /></a>
    </article>
    case 'pricing': return <Pricing contact={exitUrl} />
    case 'white':
    case 'contact': return <article>
      <small>Связаться</small>
      <h1>Обсудим сайт?</h1>
      <p>Напишите в Telegram или позвоните. Для начала хватит пары слов о вашем проекте.</p>
      <a className="channel" href="https://t.me/shpdmitriy"><Send /> @shpdmitriy <ArrowUpRight /></a>
      <a className="channel" href="tel:+79111595339"><Phone /> +7 911 159-53-39 <ArrowUpRight /></a>
    </article>
    default: return <article className="intro">
      <a className="rate" href={route('pricing')}>Разработка от 10 000 ₽ <ArrowRight /></a>
      <h1>Сделаю сайт, который поможет клиентам выбрать вас.</h1>
      <p>Покажу ваши услуги и работы, чтобы клиентам было проще понять, чем вы можете помочь, и связаться с вами.</p>
      <a className="pill" href={route('contact')}>Связаться <ArrowRight /></a>
    </article>
  }
}

function Logo() {
  return <img src="./saviz-current-logo.png" alt="" width="44" height="44" />
}

function Motion({visible}: {visible:boolean}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(()=>{
    const video = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    function sync() {
      if (!visible || reduced.matches || document.hidden) {
        video.pause()
        if (!visible && video.currentTime) video.currentTime = 0
      } else {
        void video.play().catch(()=>{ video.hidden = true })
      }
    }
    sync()
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    return ()=>{
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',sync)
    }
  },[visible])
  return <div className="art" hidden={!visible} aria-hidden="true">
    <video ref={ref} poster="./rise.jpg" loop muted playsInline preload="auto"
      onPlaying={e=>{ e.currentTarget.hidden=false }} onError={e=>{ e.currentTarget.hidden=true }}>
      <source media="(max-aspect-ratio: 3/4)" src="./rise-phone.mp4" />
      <source src="./rise-wide.mp4" />
    </video>
  </div>
}
export default function App() {
  const [page,setPage] = useState<Page>(readPage)
  const active = useRef<Animation[]>([])
  const space = page === 'pricing' || page === 'white'

  useEffect(()=>{
    const title = page === 'home' ? 'Разработка сайтов' : pages[page === 'white' ? 'contact' : page]
    document.title = title + ' — Дмитрий Шпарага'
  },[page])

  useEffect(()=>{
    function restore() {
      active.current.forEach(animation=>animation.cancel())
      active.current=[]
      setPage(readPage())
    }
    window.addEventListener('popstate',restore)
    return ()=>window.removeEventListener('popstate',restore)
  },[])

  async function travel(event: React.MouseEvent<HTMLElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link=event.target instanceof Element ? event.target.closest('a') : null
    const href=link?.getAttribute('href')
    if (!href || link?.target || !(href==='./' || href.startsWith('?page='))) return
    event.preventDefault()
    if (active.current.length) return
    const main=event.currentTarget
    const canvas=main.querySelector('canvas')
    if (page!=='pricing' || href!==exitUrl || !canvas?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (link?.href!==location.href) history.pushState(null,'',href)
      setPage(readPage())
      window.scrollTo(0,0)
      return
    }
    const animations: Animation[]=[]
    active.current=animations
    const x=canvas.offsetWidth*Number(canvas.style.getPropertyValue('--cx')||.73)
    const y=canvas.offsetHeight*Number(canvas.style.getPropertyValue('--cy')||.5)
    function animate(el:Element, frames:Keyframe[], duration:number, easing:string) {
      const animation=el.animate(frames,{duration,easing,fill:'both'})
      animations.push(animation)
      return animation
    }
    try {
      // Rotate the individual rows around the same point as the camera.
      main.querySelectorAll<HTMLElement>('nav,article > *').forEach((el,i)=>{
        const rect=el.getBoundingClientRect()
        const bounds=main.getBoundingClientRect()
        const origin=(x+bounds.left-rect.left)+'px '+(y+bounds.top-rect.top)+'px'
        animate(el,[
          {transformOrigin:origin,transform:'rotate(0) scale(1)',opacity:1},
          {transformOrigin:origin,transform:'rotate(14deg) scale(.58)',opacity:.91,offset:.43},
          {transformOrigin:origin,transform:'rotate(58deg) scale(.24)',opacity:.66,offset:.73},
          {transformOrigin:origin,transform:'rotate(135deg) scale(.015)',opacity:0}
        ],970+i*48,'cubic-bezier(.36,0,.54,1)')
      })
      const center = 'translate('+(main.clientWidth/2-x)+'px,'+(main.clientHeight/2-y)+'px)'
      const zoom = center+' rotate(112deg) scale(13)'
      const camera=animate(canvas,[
        {transform:'none'},
        {transform:'translate(0px,0px) rotate(12deg) scale(1.12)',offset:.46},
        {transform:zoom}
      ],1380,'cubic-bezier(.54,0,.93,.55)')
      await camera.finished
      history.pushState(null,'',exitUrl)
      flushSync(()=>setPage('white'))
      const exit=animate(canvas,[
        {transform:zoom,filter:'invert(0)'},
        {filter:'invert(1)',offset:.34},
        {transform:'translate(0px,0px) rotate(360deg) scale(1)',filter:'invert(1)'}
      ],1350,'cubic-bezier(.15,.55,.22,1)')
      animate(main,[{backgroundColor:'#020202'},{backgroundColor:'#fdfdfd'}],390,'ease')
      main.querySelectorAll('nav,article').forEach(el=>{
        animate(el,[{opacity:0,transform:'translateY(12px)'},{opacity:0,offset:.46},{opacity:1,transform:'none'}],1300,'ease')
      })
      await exit.finished
      main.querySelector('h1')?.setAttribute('tabindex','-1')
      main.querySelector('h1')?.focus({preventScroll:true})
    } catch (error) {
      if (!(error instanceof DOMException && error.name==='AbortError')) location.assign(exitUrl)
    } finally {
      animations.forEach(animation=>animation.cancel())
      if(active.current===animations) active.current=[]
    }
  }

  return <main className={space ? page+' space' : page} onClick={travel}>
    {space && <Singularity outward={page==='white'} />}
    <Motion visible={page==='home'} />
    <nav aria-label="Основное меню">
      <a className="logo" href="./" aria-label="На главную" title="На главную"><Logo /></a>
      <div>{Object.entries(navigation).map(([id,label]) =>
        <a key={id} href={route(id)} aria-current={page === id ? 'page' : undefined}>{label}</a>
      )}</div>
    </nav>
    {page === 'story' && <Starfield />}
    {page === 'contact' && <Gesture />}
    <Content key={page} page={page} />
  </main>
}
