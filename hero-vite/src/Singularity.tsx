import { useEffect, useRef } from 'react'

const tau = Math.PI * 2

// Bake the fine dust once. The live particles below follow the same logarithmic arms.
function dust(size: number, inner: boolean) {
  const layer = document.createElement('canvas')
  layer.width = layer.height = size
  const g = layer.getContext('2d')!
  const unit = size / (inner ? 2 : 10)
  g.translate(size/2,size/2)
  g.fillStyle = '#fff'
  const count = inner ? 21000 : 145000
  for (let i=0;i<count;i++) {
    const r = inner ? .06 + Math.random()*.94 : .92 + 4*Math.random()**2
    const spread = Math.random()+Math.random()+Math.random()-1.5
    const a = i%3*tau/3 - Math.log(r)*2.65 + spread*(i%4===0 ? 1.7 : .36) + .09*Math.sin(r*8)
    const s = (.003+Math.random()**5*.013)*unit
    g.globalAlpha = inner ? .064*r : (.04+Math.random()*.38)*Math.exp(-1.04*(r-1))
    g.fillRect(r*unit*Math.cos(a),r*unit*Math.sin(a),s,s)
  }
  return layer
}

// Project thin orbits onto an inclined disk. Bend the far side around the shadow.
function diskLayer(front: boolean, mobile:boolean) {
  const layer=document.createElement('canvas')
  layer.width=mobile?1024:2048
  layer.height=mobile?384:768
  const g=layer.getContext('2d')!
  g.translate(layer.width/2,layer.height/2)
  g.scale(layer.width/8.9,layer.width/8.9)
  const light=g.createLinearGradient(-4,0,4,0)
  for(const [x,opacity] of [[0,0],[.17,.12],[.36,.98],[.55,.48],[.75,.25],[1,0]]){
    light.addColorStop(x,'rgba(255,255,255,'+opacity+')')
  }
  g.strokeStyle=light
  for(let i=0;i<(mobile?350:850);i++){
    const u=Math.random()
    const r=1.09+3.25*u*u
    const spread=(Math.random()+Math.random()-1)*(.055+.045*r)
    const phase=Math.random()*tau
    g.beginPath()
    for(let j=0;j<=180;j++){
      const a=j*Math.PI/180
      const x=r*Math.cos(a)
      const curve=Math.sin(a)
      const lens=Math.exp(-x*x/(1.45+.45*u))
      const y=curve*(r*.225+(front ? .095 : .81)*lens)+spread+.008*Math.sin(6*a+phase)
      g.lineTo(x,front?y:-y)
    }
    g.lineWidth=i%13===0 ? .016 : .004
    g.globalAlpha=(mobile?2.4:1)*(.025+.21*Math.random()**3)*Math.exp(-2.2*u)
    g.stroke()
  }
  return layer
}
function makeTextures(mobile:boolean) {
  return {
    near:diskLayer(true,mobile), far:diskLayer(false,mobile),
    outer:dust(mobile?900:1536,false), core:dust(mobile?320:512,true),
  }
}
let cached:ReturnType<typeof makeTextures> | undefined

export function Singularity({outward}: {outward:boolean}) {
  const direction=useRef(1)
  useEffect(()=>{ direction.current=outward ? -1 : 1 },[outward])
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!
    const ctx=canvas.getContext('2d')!
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const mobile=matchMedia('(max-width: 850px), (pointer: coarse)').matches
    const {near,far,outer,core}=cached ??= makeTextures(mobile)
    const particles=Array.from({length:mobile?1100:2600},()=>({
      phase:Math.random(), angle:Math.random()*tau, speed:.042+Math.random()*.056,
      size:.35+Math.random()**5*1.7, tilt:Math.random(),
    }))
    let frame=0, last=-Infinity, radius=0, elapsed=0
    function texture(layer:HTMLCanvasElement,angle:number,scale:number) {
      ctx.save()
      ctx.rotate(angle)
      ctx.drawImage(layer,-scale,-scale,scale*2,scale*2)
      ctx.restore()
    }
    const vortex=document.createElement('canvas')
    vortex.width=vortex.height=512
    const ink=vortex.getContext('2d')!
    ink.translate(256,256)
    const shade=ink.createRadialGradient(0,0,0,0,0,256)
    shade.addColorStop(0,'#0000')
    shade.addColorStop(.33,'#ffffff14')
    shade.addColorStop(.82,'#ffffff0b')
    shade.addColorStop(1,'#ffffff00')
    ink.strokeStyle=shade
    for(let i=0;i<60;i++){
      ink.beginPath()
      for(let j=1;j<=256;j++){
        const a=-3.6*Math.log(j/256)+i*.012+Math.sin(j*.035+i*.2)*.08
        ink.lineTo(j*Math.cos(a),j*Math.sin(a))
      }
      ink.stroke()
    }
    function draw(now:number) {
      if(!reduced.matches && !document.hidden) frame=requestAnimationFrame(draw)
      if(now-last<30 || (Number.isFinite(last) && canvas.getAnimations().length)) return
      if (Number.isFinite(last)) elapsed+=direction.current*Math.min(now-last,66)
      last=now
      const t=elapsed*.00026
      ctx.clearRect(-24,-24,48,48)
      ctx.save()
      ctx.rotate(-.29)
      ctx.drawImage(far,-4.45,-1.67,8.9,3.34)
      ctx.scale(1,.49)
      ctx.globalCompositeOperation='lighter'
      ctx.globalAlpha=.72
      texture(outer,t*.13,5)
      ctx.globalAlpha=.38
      texture(outer,t*.06+1.1,6.6)
      ctx.restore()

      const halo=ctx.createRadialGradient(0,0,.985,0,0,3.3)
      halo.addColorStop(0,'#fff')
      halo.addColorStop(.018,'#ffffff6b')
      halo.addColorStop(.06,'#ffffff39')
      halo.addColorStop(.13,'#ffffff22')
      halo.addColorStop(.42,'#ffffff08')
      halo.addColorStop(1,'#ffffff00')
      ctx.fillStyle=halo
      ctx.fillRect(-3.3,-3.3,6.6,6.6)
      // Thin filaments turn from graphite to silver as they approach the rim.
      ctx.save()
      ctx.rotate(-.29)
      ctx.globalCompositeOperation='lighter'
      for(let arm=0;arm<3;arm++) {
        for(let i=0;i<42;i+=mobile?3:1) {
          const phase=arm*tau/3 + t*.17 + i*.009
          ctx.beginPath()
          for(let j=0;j<=96;j+=mobile?2:1){
            const r=1+3.7*(j/96)**2
            const a=phase-2.65*Math.log(r)+.04*Math.sin(6*r+i*.23+t)
            ctx.lineTo(r*Math.cos(a),(.64*r+.36)*Math.sin(a))
          }
          ctx.lineWidth=.004+i%5*.0009
          ctx.strokeStyle=halo
          ctx.globalAlpha=mobile ? .31 : .105
          ctx.stroke()
        }
      }
      ctx.restore()
      ctx.beginPath()
      ctx.arc(0,0,1,0,tau)
      const shadow=ctx.createRadialGradient(0,0,.22,0,0,1)
      shadow.addColorStop(0,'#000')
      shadow.addColorStop(.61,'#030303')
      shadow.addColorStop(.85,'#111')
      shadow.addColorStop(.96,'#353535')
      shadow.addColorStop(1,'#909090')
      ctx.fillStyle=shadow
      ctx.fill()
      ctx.save()
      ctx.clip()
      texture(core,t*.44,1)
      ctx.globalAlpha=.65
      texture(vortex,t*.43,1)
      ctx.restore()
      const light=ctx.createLinearGradient(-.6,-.8,.6,.8)
      light.addColorStop(0,'white')
      light.addColorStop(.5,'#aaa')
      light.addColorStop(.78,'#444')
      light.addColorStop(1,'#eee')
      ctx.strokeStyle=light
      ctx.lineWidth=.008
      ctx.stroke()

      ctx.save()
      ctx.rotate(-.29)
      ctx.drawImage(near,-4.45,-1.67,8.9,3.34)
      ctx.save()
      ctx.beginPath()
      ctx.rect(-4,0,8,1.7)
      ctx.clip()
      ctx.scale(1,.282)
      ctx.globalCompositeOperation='lighter'
      ctx.globalAlpha=.56
      texture(outer,t*.31,6.2)
      ctx.restore()
      ctx.fillStyle='#fff'
      for(const p of particles){
        const life=((p.phase+t*p.speed)%1+1)%1
        const r=.12+5.4*(1-life)**1.55
        const a=p.angle-2.65*Math.log(r)+t*.16
        const x=r*Math.cos(a)
        const y=(r-Math.max(0,r-1)*.52*p.tilt)*Math.sin(a)
        const flare=Math.max(0,Math.cos(p.angle*13+t*2.1))**20
        const depth=.5+.5*Math.sin(a)
        const s=p.size*(.64+.65*depth)*(1+flare*.8)/radius
        const fade=Math.min(1,Math.max(0,(r-.33)/.92))
        ctx.globalAlpha=Math.min(1,life*5)*Math.min(1,.13+.74/r+flare*.45)*fade*fade*(3-2*fade)
        ctx.fillRect(x,y,s,s)
        if(p.size>1.7 && flare>.35 && r>1) {
          ctx.globalAlpha*=.45
          ctx.fillRect(x-2*s,y+s*.4,5*s,s*.2)
          ctx.fillRect(x+s*.4,y-2*s,s*.2,5*s)
        }
      }
      ctx.restore()
    }
    function reset(){
      cancelAnimationFrame(frame)
      const w=canvas.clientWidth,h=canvas.clientHeight
      const dpr=Math.min(devicePixelRatio,mobile?1.5:2)
      canvas.width=w*dpr
      canvas.height=h*dpr
      const portrait=w<h
      radius=portrait?Math.min(w*.21,h*.106):Math.min(w*.147,h*.206)
      const scale=radius*dpr
      const cx=portrait ? .5 : .737
      const cy=portrait ? .28 : .5
      canvas.style.setProperty('--cx',String(cx))
      canvas.style.setProperty('--cy',String(cy))
      ctx.setTransform(scale,0,0,scale,w*dpr*cx,h*dpr*cy)
      last=-Infinity
      draw(reduced.matches?0:performance.now())
    }
    const observer=new ResizeObserver(reset)
    observer.observe(canvas)
    reduced.addEventListener('change',reset)
    document.addEventListener('visibilitychange',reset)
    return ()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      reduced.removeEventListener('change',reset)
      document.removeEventListener('visibilitychange',reset)
    }
  },[])
  return <canvas className="singularity" ref={ref} aria-hidden="true"/>
}
