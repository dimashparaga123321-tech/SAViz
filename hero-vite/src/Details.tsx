import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'

// A single video decoder supplies both sides of the contact scene.
export function Gesture() {
  const stage = useRef<HTMLDivElement>(null)


  useEffect(()=>{
    const root = stage.current!
    const video = root.querySelector('video')!
    const views = Array.from(root.querySelectorAll('canvas')).map(c=>c.getContext('2d')!)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function paint() {
      if (video.readyState >= 2) {
        for(const ctx of views) ctx.drawImage(video,0,0,960,540)
        root.classList.add('ready')
      }
      if (!video.paused && !video.ended) frame=requestAnimationFrame(paint)
    }
    function begin() {
      cancelAnimationFrame(frame)
      if (reduced.matches) video.pause()
      else void video.play().catch(()=>root.classList.add('ready'))
    }
    video.addEventListener('playing',paint)
    reduced.addEventListener('change',begin)
    begin()
    return ()=>{
      cancelAnimationFrame(frame)
      video.pause()
      video.removeEventListener('playing',paint)
      reduced.removeEventListener('change',begin)
    }
  },[])
  return <div className="gesture" ref={stage} aria-hidden="true">
    <video muted playsInline preload="auto" src="./reach.mp4" />
    {['left','right'].map(side=>
      <div className={side} key={side}>
        <canvas width="960" height="540" />
      </div>)}
  </div>
}

export function Pricing({ contact }: { contact: string }) {
  return <article>
    <h1>от 10 000 ₽</h1>
    <p>Простой сайт обычно стоит 10–15 тысяч рублей. Итоговая цена зависит от числа страниц, объёма материалов и сложности функций.</p>
    <p>Первый платёж — 50% стоимости. Вы вносите его, когда сайт почти готов, а дизайн и структура согласованы. Затем я регистрирую домен, подключаю хостинг и вношу последние правки.</p>
    <a className="pill" href={contact}>Обсудить проект <ArrowRight /></a>
  </article>
}
