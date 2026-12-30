import {placeNote} from './notePlacement'
import React,{useLayoutEffect,useRef,useState} from 'react'
import {Drawing,useTimeline} from './FieldDrawing'
import {gardenScenes} from './PlantingPreview'
import {areaParts,clips,factSign,facts,measureParts,picture,tags,type ArtName} from './photoDrawings'

const area={parts:areaParts},measure={parts:measureParts}

function Overlay({kind,active}:{kind:'area'|'measure';active:boolean}){
 const ref=useTimeline(kind==='area'?area:measure,active)
 useLayoutEffect(()=>{
  const svg=ref.current!,scene=svg.parentElement!
  // Same crop as object-fit: cover on the photo.
  const fit=()=>{
   const w=scene.clientWidth,h=scene.clientHeight
   if(!w||!h)return
   const scale=Math.max(w/480,h/318.6)
   const x=(480-w/scale)*(innerWidth<=800?.56:.5)
   svg.setAttribute('viewBox',[x,(318.6-h/scale)/2,w/scale,h/scale].join(' '))
  }
  fit()
  const observer=new ResizeObserver(fit)
  observer.observe(scene)
  return ()=>observer.disconnect()
 },[ref])
 return <svg ref={ref} className="planting-area scene-image garden-image garden-layer planting-area-scene" viewBox="0 0 480 318.6" preserveAspectRatio="none" aria-hidden="true" style={{display:'none'}}>
 <defs>{clips.filter(c=>(c.id==='plot')===(kind==='measure')).map(c=><clipPath key={c.id} id={c.id} clipPath={c.clip&&`url(#${c.clip})`}><path d={c.d}/></clipPath>)}</defs>
 <g className="parts"><Drawing parts={kind==='area'?areaParts:measureParts}/></g>
 {kind==='measure'&&<g className={'photo-tags'+(active?' active':'')}>{tags.map(t=><text key={t.text} className={t.big?'big':''} style={{transitionDelay:active?t.at+'s':'0s'}} transform={`translate(${t.x} ${t.y}) rotate(${t.rotate??0})`} dy=".34em">{t.text}</text>)}</g>}
 </svg>
}
export function PlantingArea({index}:{index:number}){
 return <><Overlay kind="area" active={index===1}/><Overlay kind="measure" active={index===6}/></>
}

function Picture({name,open}:{name:ArtName;open:boolean}){
 const ref=useTimeline(picture(name),open,1.7)
 return <svg ref={ref} viewBox="0 0 120 140" aria-hidden="true"><g className="parts"><Drawing parts={picture(name).parts}/></g></svg>
}
function Note({title,detail,name,open}:{title:string;detail:string;name:ArtName;open:boolean}){
 // The picture is built the first time a note opens.
 const [used,setUsed]=useState(false)
 useLayoutEffect(()=>{if(open)setUsed(true)},[open])
 return <span className="pin-note" role="tooltip">
 <span className="note-art">{used&&<Picture name={name} open={open}/>}</span>
 <span className="note-text"><strong>{title}</strong><span>{detail}</span>
 {facts[name]&&<span className="note-facts">{facts[name]!.map(([kind,value])=><span key={value}><svg viewBox="0 0 20 20" aria-hidden="true">{kind==='size'?<path className="tone-accent" strokeWidth="1.4" d="M2 10H18M2 5V15M18 5V15"/>:<Drawing parts={[factSign(kind)]}/>}</svg>{value}</span>)}</span>}
 </span></span>
}

export function GardenNotes({index}:{index:number}){
 const ref=useRef<HTMLDivElement>(null)
 const [open,setOpen]=useState(-1)
 useLayoutEffect(()=>{
  const el=ref.current!
  const nav=document.querySelector<HTMLElement>('.global-header .navigation')
  const place=()=>{
   const w=el.clientWidth,h=el.clientHeight,mobile=innerWidth<=800
   const zoom=mobile?1.1:1.26,scale=Math.max(w/480,h/318.6)
   const x0=(w-480*scale)*(mobile?.56:.5)*zoom+w*(mobile?.5:.2)*(1-zoom)
   const y0=(h-318.6*scale)*.5*zoom+h*(mobile?.75:1)*(1-zoom)
   const tablet=el.parentElement!.querySelector<HTMLElement>('.tablet-screen')!
   const tw=tablet.offsetWidth,th=tablet.offsetHeight
   const scene=el.getBoundingClientRect(),menu=nav?.getBoundingClientRect()
   gardenScenes[index].points.forEach(([x,y],i)=>{
    const pin=el.children[i] as HTMLElement
    const left=x0+x*scale*zoom
    let top=y0+y*scale*zoom
    if(menu&&scene.left+left>menu.left-24&&scene.left+left<menu.right+24&&
       scene.top+top>menu.top-24&&scene.top+top<menu.bottom+24){
     top=menu.bottom-scene.top+26
    }
    pin.style.left=left+'px';pin.style.top=top+'px'
    pin.hidden=left<18||left>w-18||top<24||top>h*.82||(Math.abs(left-w/2)<tw*.56&&top>h-th*1.38)
   })
  }
  place();const obs=new ResizeObserver(place);obs.observe(el);if(nav)obs.observe(nav);window.addEventListener('resize',place)
  return()=>{obs.disconnect();window.removeEventListener('resize',place)}
 },[index])
 useLayoutEffect(()=>{
  if(open<0)return
  const el=ref.current!,pin=el.children[open] as HTMLElement
  const note=pin.querySelector<HTMLElement>('.pin-note')!
  const tablet=el.parentElement!.querySelector<HTMLElement>('.tablet-screen')!
  const header=Array.from(document.querySelectorAll<HTMLElement>('.global-header .navigation,.global-header .logo'))
  const fit=()=>{
   const scene=el.getBoundingClientRect()
   const local=(node:HTMLElement)=>{
    const r=node.getBoundingClientRect()
    return {left:r.left-scene.left,top:r.top-scene.top,right:r.right-scene.left,bottom:r.bottom-scene.top}
   }
   const x=parseFloat(pin.style.left),y=parseFloat(pin.style.top)
   const result=placeNote(x,y,scene.width,scene.height,note.offsetWidth,note.offsetHeight,
    innerWidth<=800?Math.min(16,innerWidth*.04):32,header.map(local),local(tablet))
   pin.style.setProperty('--note-x',result.left-x+'px')
   pin.style.setProperty('--note-y',result.top-y+'px')
   pin.style.setProperty('--line-angle',result.angle+'rad')
   pin.style.setProperty('--line-length',result.length+'px')
  }
  fit()
  const observer=new ResizeObserver(fit)
  for(const node of [el,note,tablet,...header])observer.observe(node)
  window.addEventListener('resize',fit)
  return ()=>{observer.disconnect();window.removeEventListener('resize',fit)}
 },[index,open])
 return <div className="garden-notes garden-controls" ref={ref} onPointerLeave={e=>{if(e.pointerType==='mouse')setOpen(-1)}}>
 {gardenScenes[index].points.map(([, ,title,detail,name],i)=><button key={i} className="garden-pin" style={{'--n':i} as React.CSSProperties} aria-label={title+' — '+detail} aria-expanded={open===i}
 onPointerEnter={e=>{if(e.pointerType==='mouse')setOpen(i)}} onPointerLeave={e=>{if(e.pointerType==='mouse')setOpen(-1)}} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))setOpen(i)}} onBlur={()=>setOpen(-1)} onClick={e=>setOpen(e.detail&&open===i&&!matchMedia('(hover:hover)').matches?-1:i)} onKeyDown={e=>{if(e.key==='Escape')setOpen(-1)}}>
 <svg className="pin-mark" viewBox="-24 -24 48 48" aria-hidden="true">
 <circle className="pin-pulse" r="12"/>
 <g className="pin-orbit"><circle r="17" pathLength="1"/><path d="M0 -21V-14M21 0H14M0 21V14M-21 0H-14"/></g>
 <circle className="pin-core" r="9.5"/><path className="pin-cross" d="M-4 0H4M0 -4V4"/></svg>
 <span className="pin-line" aria-hidden="true"/>
 <Note title={title} detail={detail} name={name} open={open===i}/></button>)}
 </div>
}
