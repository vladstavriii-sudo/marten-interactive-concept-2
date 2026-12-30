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

// One label. It rests on the photo as an invitation, then rides beside the mouse.
function GardenHint(){
 const label=React.useRef<HTMLSpanElement>(null)
 React.useEffect(()=>{
  const el=label.current!
  const photo=el.parentElement!,panel=el.closest('.comparison')!
  const layer=photo.querySelector('canvas')!
  let mouse:{x:number,y:number}|undefined
  let at:{x:number,y:number}|undefined
  let frame=0,before=0,idle=0
  function target(){
   const w=photo.clientWidth,h=photo.clientHeight
   if(!mouse)return {x:(w-el.offsetWidth)/2,y:h*.62}
   const rect=photo.getBoundingClientRect()
   return {
    x:Math.max(12,Math.min(w-el.offsetWidth-12,mouse.x-rect.left+18)),
    y:Math.max(12,Math.min(h-el.offsetHeight-12,mouse.y-rect.top+20))
   }
  }
  function place(){el.style.transform=`translate(${at!.x}px,${at!.y}px)`}
  function move(now:number){
   const goal=target(),dt=Math.min(50,now-before)
   before=now
   at??=goal
   // Quick beside the mouse, slower on the way back to rest.
   const ease=1-Math.exp(-dt/(mouse?75:210))
   at={x:at.x+(goal.x-at.x)*ease,y:at.y+(goal.y-at.y)*ease}
   place()
   const near=Math.hypot(goal.x-at.x,goal.y-at.y)<.1
   frame=near&&!mouse?0:requestAnimationFrame(move)
  }
  function wake(){if(!frame){before=performance.now();frame=requestAnimationFrame(move)}}
  function follow(e:PointerEvent){
   if(e.pointerType==='touch'||!panel.hasAttribute('data-ready')||(!e.movementX&&!e.movementY))return
   mouse={x:e.clientX,y:e.clientY}
   el.setAttribute('data-following','')
   // Once the mouse stops, the old garden fades and the label goes home.
   clearTimeout(idle)
   idle=window.setTimeout(leave,1500)
   wake()
  }
  function leave(){clearTimeout(idle);mouse=undefined;el.removeAttribute('data-following');wake()}
  // Size changes come from the window and from the label folding its first words.
  const sizes=new ResizeObserver(()=>{if(!mouse&&!frame){at=target();place()}})
  sizes.observe(photo);sizes.observe(el)
  layer.addEventListener('pointermove',follow)
  layer.addEventListener('pointerleave',leave)
  return ()=>{
   sizes.disconnect()
   clearTimeout(idle)
   layer.removeEventListener('pointermove',follow)
   layer.removeEventListener('pointerleave',leave)
   cancelAnimationFrame(frame)
  }
 },[])
 return <span ref={label} className="garden-hint" aria-hidden="true">
  <span className="hint-plate">
   <span className="hint-invite"><span className="move-tip">Hover to see&nbsp;</span><span className="swipe-tip">Swipe to see&nbsp;</span></span>
   <span>before</span>
  </span>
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
   // Allow the label to fade in and be read before accepting input.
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
  function fit(){
   const rect=layer.getBoundingClientRect()
   const w=Math.min(1600,Math.round(rect.width*devicePixelRatio))
   const h=Math.round(w*rect.height/rect.width)
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;grid=undefined;last=undefined}
   grid??=brushGrid(w,h)
   return {rect,w,h}
  }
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
   if(!panel.hasAttribute('data-ready'))return
   if(!img.naturalWidth||matchMedia('(prefers-reduced-motion: reduce)').matches)return
   if(e.pointerType==='touch'){
    if(!touchStart)return
    const dx=Math.abs(e.clientX-touchStart.x),dy=Math.abs(e.clientY-touchStart.y)
    if(dx<8||dx<=dy)return
   }else if(!e.movementX&&!e.movementY)return
   if(e.pointerType==='touch')panel.setAttribute('data-explored','')
   const {rect,w,h}=fit()
   const x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height,t=performance.now()
   if(last&&t-last.t<130){
    const steps=Math.min(20,Math.ceil(Math.hypot(x-last.x,y-last.y)/(h*.07)))
    if(!steps)return
    for(let i=1;i<steps;i++)grid!.stamp(last.x+(x-last.x)*i/steps,last.y+(y-last.y)*i/steps,t)
   }
   grid!.stamp(x,y,t)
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
