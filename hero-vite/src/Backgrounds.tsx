import { useEffect, useRef } from 'react'

export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const compact = matchMedia('(max-width:850px), (pointer:coarse)').matches
    const points = Array.from({length: compact ? 3100 : 9500}, () => ({
      u: Math.random(), depth: Math.random() - .5,
      scatter: (Math.random()+Math.random()+Math.random()-1.5),
      size: .45 + Math.random() ** 3 * 1.65,
    }))
    let frame = 0
    let last = -Infinity
    let width = 0, height = 0
    function draw(now: number) {
      if (!motion.matches) frame = requestAnimationFrame(draw)
      if (now-last < 32) return
      last = now
      const t = now * .00025
      ctx!.clearRect(0,0,width,height)
      const mobile = width < height
      const count = Math.min(points.length,mobile ? 4800 : 9500)
      for (let i=0;i<count;i++) {
        const {u,depth,scatter,size} = points[i]
        const x = (u + t * (.026 + depth*.012)) % 1
        const phase = x*7.7 + depth*2 + .45*Math.sin(t)
        const y = i%9 === 0 ? depth+.5 :
          .64 - .28*x + .25*Math.sin(phase+t*.32) + .1*Math.cos(phase*2-t*.5)
          + depth*.19 + scatter*(.03+.16*Math.abs(Math.cos(phase)))
        ctx!.fillStyle = i%4 === 0 ? '#e5f6ff' : i%3 === 0 ? '#71dfff' : '#497bff'
        ctx!.globalAlpha = (.55+.35*Math.sin(9*u+t+depth*12))*(i%9===0?.52:1)
        ctx!.fillRect(x*width,y*height,size,size)
      }
    }
    function resize() {
      cancelAnimationFrame(frame)
      const scale = Math.min(devicePixelRatio,compact?1.5:2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width*scale
      canvas.height = height*scale
      ctx!.scale(scale,scale)
      last = -Infinity
      draw(0)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    motion.addEventListener('change',resize)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change',resize)
      cancelAnimationFrame(frame)
    }
  },[])
  return <canvas className="stars" ref={ref} aria-hidden="true" />
}
