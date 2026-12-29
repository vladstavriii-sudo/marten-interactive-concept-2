import React from 'react'

import {spacing,maskWidth,dotColor,dotRadius} from './generationDots'

// Stamp arrival times into a stationary grid so adjacent strokes merge
// without restarting the pulse in cells that have already opened.
function brushGrid(w:number,h:number){
 const pitch=Math.max(w/maskWidth*spacing,h/130)
 const cols=Math.ceil(w/pitch)+1,rows=Math.ceil(h/pitch)+1
 const start=new Float64Array(cols*rows)
 const end=new Float64Array(cols*rows)
 const noise=Float32Array.from(start,()=>Math.random())
 const radius=h*.29/pitch
 function stamp(x:number,y:number,now:number){
  const u=x/pitch,v=y/pitch
  for(let j=Math.max(0,Math.ceil(v-radius));j<=Math.min(rows-1,v+radius);j++){
   for(let i=Math.max(0,Math.ceil(u-radius));i<=Math.min(cols-1,u+radius);i++){
    const k=j*cols+i
    const d=Math.sqrt((i-u)**2+(j-v)**2)/radius
    const edge=d+.14*noise[k]+.035*Math.sin(i*.47+j*.21)
    if(edge>1)continue
    const at=now+35+edge*145+noise[k]*65
    if(end[k]<=now)start[k]=at
    else start[k]=Math.min(start[k],at)
    end[k]=Math.max(end[k],now+1450-edge*850)
   }
  }
 }
 function render(ctx:CanvasRenderingContext2D,now:number){
  const lights=new Path2D()
  let active=false
  ctx.beginPath()
  for(let k=0;k<end.length;k++){
   if(end[k]<=now)continue
   active=true
   const age=now-start[k],remaining=end[k]-now
   const x=k%cols*pitch,y=Math.floor(k/cols)*pitch
   const r=dotRadius(Math.min(age,remaining-35),pitch)
   if(r>0){lights.moveTo(x+r,y);lights.arc(x,y,r,0,Math.PI*2)}
   const open=Math.min(age,remaining)/205
   if(open<=0)continue
   if(open>=1)ctx.rect(x-pitch/2-.5,y-pitch/2-.5,pitch+1,pitch+1)
   else{
    const size=pitch*.76*open
    ctx.moveTo(x+size,y)
    ctx.arc(x,y,size,0,Math.PI*2)
   }
  }
  ctx.fillStyle='#000'
  ctx.fill()
  return active?lights:null
 }
 return {stamp,render}
}

const loop="M60 26 C76 10 84 6 94 6 A20 20 0 1 1 94 46 C83 46 75 40 60 26 C45 12 37 6 26 6 A20 20 0 1 0 26 46 C36 46 44 42 60 26"
function GardenHint(){
 return <span className="garden-hint" aria-hidden="true">
  <svg width="120" height="52" viewBox="0 0 120 52" fill="none">
   <path d={loop} stroke="currentColor" opacity=".48" strokeDasharray="2 4" strokeLinecap="round"/>
   <path className="brush-trail" d={loop} pathLength="100" stroke="#ff9039" strokeWidth="2" strokeLinecap="round" strokeDasharray="24 76"/>
   <path className="brush-pointer" style={{offsetPath:`path("${loop}")`}} d="M0 0 L2.8 18 L7 12.5 L12 18.5 L14.5 16.4 L9.5 10.4 L16.5 9 Z" fill="#fff9e8" stroke="#35432f" strokeLinejoin="round"/>
  </svg>
  <span className="move-tip">Move your cursor to see the original garden</span>
  <span className="swipe-tip">Swipe sideways to see the original garden</span>
 </span>
}
export function GardenBrush(){
 const canvas=React.useRef<HTMLCanvasElement>(null)
 React.useEffect(()=>{
  const panel=canvas.current!.closest('.comparison')!
  let timer=0
  function sync(){
   clearTimeout(timer)
   panel.removeAttribute('data-ready')
   panel.removeAttribute('data-explored')
   if(!panel.hasAttribute('data-settled'))return
   // Allow the hint to fade in and remain legible before accepting input.
   timer=window.setTimeout(()=>panel.setAttribute('data-ready',''),900)
  }
  const observer=new MutationObserver(sync)
  observer.observe(panel,{attributes:true,attributeFilter:['data-settled']})
  sync()
  return ()=>{observer.disconnect();clearTimeout(timer)}
 },[])
 React.useEffect(()=>{
  const layer=canvas.current!
  const panel=layer.closest('.comparison')!
  const ctx=layer.getContext('2d')!
  const img=new Image()
  img.src='./closing/garden44.png'
  let grid:ReturnType<typeof brushGrid>|undefined
  let last:{x:number,y:number,t:number}|undefined
  let frame=0
  function draw(now:number){
   frame=0
   const {width:w,height:h}=layer
   ctx.clearRect(0,0,w,h)
   if(!panel.hasAttribute('data-ready')){grid=undefined;last=undefined;return}
   const lights=grid?.render(ctx,now)
   if(!lights)return
   ctx.globalCompositeOperation='source-in'
   // Match the photo's cover crop at every aspect ratio.
   const scale=Math.max(w/img.width,h/img.height)
   const width=img.width*scale,height=img.height*scale
   ctx.drawImage(img,(w-width)*.55,(h-height)*.5,width,height)
   ctx.globalCompositeOperation='source-over'
   ctx.fillStyle=dotColor
   ctx.fill(lights)
   frame=requestAnimationFrame(draw)
  }
  let touchStart:{x:number,y:number}|undefined
  function begin(e:PointerEvent){
   if(e.pointerType==='touch'){
    last=undefined
    touchStart={x:e.clientX,y:e.clientY}
   }
  }
  function paint(e:PointerEvent){
   if(!panel.hasAttribute('data-ready')||!img.naturalWidth||matchMedia('(prefers-reduced-motion: reduce)').matches)return
   if(e.pointerType==='touch'){
    if(!touchStart)return
    const dx=Math.abs(e.clientX-touchStart.x),dy=Math.abs(e.clientY-touchStart.y)
    if(dx<8||dx<=dy)return
   }else if(!e.movementX&&!e.movementY)return
   if(!panel.hasAttribute('data-explored'))panel.setAttribute('data-explored','')
   const rect=layer.getBoundingClientRect()
   const w=Math.min(1600,Math.round(rect.width*devicePixelRatio))
   const h=Math.round(w*rect.height/rect.width)
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;grid=undefined;last=undefined}
   grid??=brushGrid(w,h)
   const x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height,t=performance.now()
   if(last&&t-last.t<130){
    const steps=Math.min(20,Math.ceil(Math.hypot(x-last.x,y-last.y)/(h*.07)))
    if(!steps)return
    for(let i=1;i<steps;i++)grid.stamp(last.x+(x-last.x)*i/steps,last.y+(y-last.y)*i/steps,t)
   }
   grid.stamp(x,y,t)
   last={x,y,t}
   if(!frame)frame=requestAnimationFrame(draw)
  }
  layer.addEventListener('pointerdown',begin)
  layer.addEventListener('pointermove',paint)
  return ()=>{
   layer.removeEventListener('pointerdown',begin)
   layer.removeEventListener('pointermove',paint)
   cancelAnimationFrame(frame)
   ctx.clearRect(0,0,layer.width,layer.height)
  }
 },[])
 return <div className="comparison-photo">
  <span className="garden-crop">
  <img src="./closing/garden45.png" loading="lazy" alt="Garden in bloom"/>
  <span className="soft-edge" aria-hidden="true"><img src="./closing/garden45.png" loading="lazy" alt=""/></span>
  <canvas ref={canvas} aria-hidden="true"/>
  </span>
  <GardenHint/>
 </div>
}
