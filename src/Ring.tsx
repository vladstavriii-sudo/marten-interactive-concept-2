import React, {useEffect,useRef} from 'react'
import {flatten,random} from './ink'

// A loose oval with a second, lighter pass where the hand lifts away.
const curve=flatten('M280 15 C241 -1 124 1 61 12 C-10 24 -13 56 56 65 C116 76 241 69 282 48 C318 29 273 8 210 8',90)
const lengths=[0]
for(let i=1;i<curve.length;i++){
 const [x,y]=curve[i]
 lengths.push(lengths[i-1]+Math.hypot(x-curve[i-1][0],y-curve[i-1][1]))
}
function pencil(canvas:HTMLCanvasElement,hero:boolean){
 const ctx=canvas.getContext('2d')!
 const rand=random(hero?27:61)
 const length=lengths[lengths.length-1]
 let segment=1, distance=0
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.fillStyle=hero?'#ff852b':'#d8610c'
 return (fraction:number)=>{
  for(;distance<fraction*length;distance+=.19){
   while(lengths[segment]<distance)segment++
   const [x,y]=curve[segment-1], [xx,yy]=curve[segment]
   const span=lengths[segment]-lengths[segment-1]
   const dx=(xx-x)/span,dy=(yy-y)/span
   const t=distance/length
   const pressure=Math.min(1,t*13,(1-t)*7)*(.98+.23*Math.sin(t*21)+.13*Math.cos(t*44))
   const wobble=.24*Math.sin(distance*.17)+.13*Math.sin(distance*.51)+rand(-.15,.15)
   // Scatter individual grains along the local normal. Keep the edges broken.
   for(let j=0;j<12;j++){
    const offset=wobble+(rand(-1,1)+rand(-1,1))*pressure
    const along=distance-lengths[segment-1]+rand(-.28,.28)
    ctx.globalAlpha=rand(.14,.72)*Math.min(1,pressure*2)
    ctx.fillRect((x+dx*along-dy*offset)*4,(y+dy*along+dx*offset)*4,rand(1,2.4),rand(1,2.4))
   }
  }
 }
}
export function Ring({children}:{children:React.ReactNode}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const canvas=ref.current!
  const hero=!!canvas.closest('.hero-copy')
  let frame=0
  const draw=()=>{
   cancelAnimationFrame(frame)
   const paint=pencil(canvas,hero)
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){paint(1);return}
   const start=performance.now()+(hero?580:760)
   const animate=(now:number)=>{
    const t=Math.max(0,Math.min(1,(now-start)/990))
    // Faster across the long sides, slower on the turns.
    const u=t*t*(3-2*t)
    paint(u+.026*Math.sin(4*Math.PI*u))
    if(t<1)frame=requestAnimationFrame(animate)
   }
   frame=requestAnimationFrame(animate)
  }
  const section=canvas.closest('.collection')
  let visible=false
  const sync=()=>{
   const next=!section||section.classList.contains('show-title')
   if(next===visible)return
   visible=next
   if(next)draw()
   else {cancelAnimationFrame(frame);canvas.getContext('2d')?.clearRect(0,0,1200,300)}
  }
  const observer=new MutationObserver(sync)
  if(section)observer.observe(section,{attributes:true,attributeFilter:['class']})
  sync()
  return ()=>{observer.disconnect();cancelAnimationFrame(frame)}
 },[])
 return <span className="ring-word">{children}<canvas ref={ref} width={1200} height={300} aria-hidden="true"/></span>
}
