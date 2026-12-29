import {spacing,maskWidth,dotColor,dotRadius} from './generationDots'
import {useLayoutEffect,useRef} from 'react'

// Store one reveal time per pixel, instead of rebuilding a path of thousands
// of animated circles every frame. Only the mask uses the smaller grid.
export function buildMask(w:number,h:number){
 const times=new Uint16Array(w*h)
 const cols=Math.ceil(w/spacing)+1
 const delays=Array.from({length:cols*(Math.ceil(h/spacing)+1)},(_,i)=>{
  const x=i%cols*spacing,y=Math.floor(i/cols)*spacing
  return 590*Math.hypot(x/w-.5,y/h-.63)+Math.random()*220+40*Math.sin(x/40+y/60)
 })
 const ramp=Array.from({length:spacing*spacing},(_,i)=>
  205*Math.hypot(Math.min(i%spacing,spacing-i%spacing),Math.min(Math.floor(i/spacing),spacing-Math.floor(i/spacing)))/(spacing*.76))
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  times[y*w+x]=Math.max(0,delays[Math.round(y/spacing)*cols+Math.round(x/spacing)]+ramp[y%spacing*spacing+x%spacing])
 }
 // The light dots lead the opening in the photo by 35 ms.
 const dots=delays.map((delay,i)=>({delay,x:i%cols*spacing,y:Math.floor(i/cols)*spacing}))
 return {times,dots}
}

export default function GardenReveal({index}:{index:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 const soft=useRef<HTMLCanvasElement>(null),deep=useRef<HTMLCanvasElement>(null)
 const current=useRef<number|null>(null)
 const cache=useRef<ReturnType<typeof createBuffers>|null>(null)
 useLayoutEffect(()=>{
  const canvas=ref.current!, light=soft.current!, heavy=deep.current!
  const photo=canvas.closest('.garden-scene')!.querySelectorAll<HTMLImageElement>('img.garden-layer')[index]
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  let raf=0, stopped=false
  const start=()=>{
   if(stopped||!photo.naturalWidth)return
   // Animate at the original resolution, then expose the full-resolution photo.
   const w=1600,h=1062
   const initial=current.current===null||current.current===index||matchMedia('(prefers-reduced-motion: reduce)').matches
   if(canvas.width!==w||canvas.height!==h){
    canvas.width=w;canvas.height=h
    for(const c of [light,heavy]){c.width=Math.round(w/3);c.height=Math.round(h/3)}
   }
   const a=light.getContext('2d')!,b=heavy.getContext('2d')!
   const sync=()=>{
    a.drawImage(canvas,0,0,light.width,light.height)
    b.drawImage(light,0,0)
   }
   current.current=index
   canvas.hidden=light.hidden=heavy.hidden=false
   if(initial){ctx.drawImage(photo,0,0,w,h);sync();canvas.hidden=true;return}
   const buffers=cache.current??=createBuffers(w,h)
   const {previous,mask,maskCtx,pixels,times,dots}=buffers
   previous.getContext('2d')!.drawImage(canvas,0,0,w,h)
   const begin=performance.now()
   let last=-Infinity
   const render=(now:number)=>{
    if(stopped)return
    const elapsed=now-begin
    if(elapsed<1050){
     raf=requestAnimationFrame(render)
     if(now-last<15)return
     last=now
     for(let i=0,j=3;i<times.length;i++,j+=4) pixels.data[j]=(elapsed-times[i])*6
     maskCtx.putImageData(pixels,0,0)
     ctx.drawImage(previous,0,0)
     ctx.globalCompositeOperation='destination-out'
     ctx.drawImage(mask,0,0,w,h)
     ctx.globalCompositeOperation='destination-over'
     ctx.drawImage(photo,0,0,w,h)
     ctx.globalCompositeOperation='source-over'
     // Draw only the active wave at native resolution, before syncing the blur.
     ctx.fillStyle=dotColor
     ctx.beginPath()
     const scale=w/mask.width
     for(const dot of dots){
      const r=dotRadius(elapsed-dot.delay,spacing*scale)
      if(!r)continue
      const x=dot.x*scale,y=dot.y*scale
      ctx.moveTo(x+r,y)
      ctx.arc(x,y,r,0,Math.PI*2)
     }
     ctx.fill()
    }else {
     ctx.drawImage(photo,0,0,w,h)
     canvas.hidden=true
    }
    sync()
   }
   raf=requestAnimationFrame(render)
  }
  if(current.current!==null)canvas.hidden=false
  if(photo.complete&&photo.naturalWidth)start()
  else photo.addEventListener('load',start,{once:true})
  return()=>{stopped=true;cancelAnimationFrame(raf);photo.removeEventListener('load',start)}
 },[index])
 return <>
  <canvas className="scene-image garden-image garden-layer garden-reveal" ref={ref} aria-hidden="true" hidden/>
  <div className="garden-blur garden-blur-soft" aria-hidden="true"><canvas className="scene-image garden-image garden-layer garden-reveal" ref={soft} hidden/></div>
  <div className="garden-blur garden-blur-deep" aria-hidden="true"><canvas className="scene-image garden-image garden-layer garden-reveal" ref={deep} hidden/></div>
 </>
}

function createBuffers(width:number,height:number){
 const previous=document.createElement('canvas'),mask=document.createElement('canvas')
 previous.width=width;previous.height=height
 mask.width=maskWidth;mask.height=Math.round(640*height/width)
 const maskCtx=mask.getContext('2d')!
 return {previous,mask,maskCtx,pixels:maskCtx.createImageData(mask.width,mask.height),...buildMask(mask.width,mask.height)}
}
