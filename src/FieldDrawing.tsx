import React,{memo,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {layers,pins,sheet,type Layer} from './drawings'
import type {Part} from './ink'

const box=`0 0 ${sheet.w} ${sheet.h}`
const ease=(t:number)=>t<.5?4*t*t*t:1-(-2*t+2)**3/2
const spring=(t:number)=>{const u=t-1;return 1+2.1*u*u*u+1.1*u*u}

export const Drawing=memo(function Drawing({parts}:{parts:Part[]}){
 return <>{parts.map((p,i)=>{
  const t=p.text
  const body=t?<text key={i} className={'tone-'+(t.tone??'ink')} x={t.x} y={t.y} fontStyle={t.italic?'italic':undefined} style={{fontSize:t.size,textAnchor:t.anchor??'middle'}} transform={t.rotate?`rotate(${t.rotate} ${t.x} ${t.y})`:undefined}>{t.value}</text>
   :<g key={i} clipPath={p.clip?`url(#${p.clip})`:undefined}>{p.strokes.map((s,j)=><path key={j} d={s.d} className={'tone-'+s.tone+(s.open?' open':'')} style={s.tone==='wash'?undefined:{strokeWidth:s.w}} fillOpacity={s.tone==='wash'?s.w:undefined}/>)}</g>
  return body
 })}</>
})

// One playhead per layer. Leaving a state runs it backwards from wherever it is,
// so quick or reversed scrolling never starts from a wrong frame.
export function useTimeline(layer:Pick<Layer,'parts'>,active:boolean,pace=1){
 const ref=useRef<SVGSVGElement>(null),state=useRef({head:0,raf:0})
 useLayoutEffect(()=>{
  const svg=ref.current!,s=state.current,{parts}=layer
  const nodes=Array.from(svg.querySelector('.parts')!.children) as SVGGElement[]
  const end=Math.max(...parts.map(p=>p.to)),still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const paint=(from:number,to:number)=>{
   const lo=Math.min(from,to),hi=Math.max(from,to)
   for(let i=0;i<parts.length;i++){
    const p=parts[i]
    if(p.to<lo||p.from>hi)continue
    const t=Math.min(1,Math.max(0,(to-p.from)/(p.to-p.from))),n=nodes[i]
    n.style.visibility=t<=0?'hidden':'visible'
    if(p.mode==='draw'){
     n.style.strokeDasharray=t>=1?'none':`${p.len} ${p.len}`
     n.style.strokeDashoffset=t>=1?'0':String(p.len!*(1-ease(t)))
     n.style.fillOpacity=t>=1?'':String(Math.max(0,t*2-1))
    }else if(p.mode==='grow'){
     const k=t>=1?1:Math.max(.02,spring(t))
     if(t>=1)n.removeAttribute('transform')
     else n.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${(p.turn??0)*(1-ease(t))}) scale(${k}) translate(${-p.x!} ${-p.y!})`)
     n.style.opacity=t>=1?'':String(Math.min(1,t*3))
    }else n.style.opacity=t>=1?'':String(t)
   }
  }
  const target=active?end:0
  const stop=()=>{svg.style.display=target||s.head?'block':'none';svg.style.willChange='auto'}
  cancelAnimationFrame(s.raf)
  if(still||s.head===target){paint(0,end);paint(end,target);s.head=target;stop();return}
  if(s.head===0){paint(end,0)}
  svg.style.display='block';svg.style.willChange='transform'
  // Draw at normal pace; clear in under half a second.
  const speed=active?pace:-Math.max(3,s.head/.42)
  let last=0
  const tick=(now:number)=>{
   const dt=last?Math.min(.12,(now-last)/1000):.016;last=now
   const next=active?Math.min(end,s.head+dt*speed):Math.max(0,s.head+dt*speed)
   paint(s.head,next);s.head=next
   if(next===target)stop();else s.raf=requestAnimationFrame(tick)
  }
  s.raf=requestAnimationFrame(tick)
  return()=>cancelAnimationFrame(s.raf)
 },[active,layer,pace])
 return ref
}
function Sheet({layer,active}:{layer:Layer;active:boolean}){
 const ref=useTimeline(layer,active)
 return <svg ref={ref} data-layer={layer.id} viewBox={box} aria-hidden="true" style={{display:'none'}}>
 {layer.id==='story'&&<defs><clipPath id="print"><rect x="-77" y="-75" width="154" height="131" transform="translate(104 216) rotate(-4)"/></clipPath></defs>}
 <g className="parts"><Drawing parts={layer.parts}/></g></svg>
}

export default function FieldDrawing({index}:{index:number}){
 const all=useMemo(layers,[])
 const points=index<0?[]:pins(index)
 const [open,setOpen]=useState({index,pin:-1})
 const active=open.index===index?open.pin:-1
 const show=(pin:number)=>setOpen({index,pin})
 const note=points[active]
 return <div className="field-drawing" onPointerLeave={()=>show(-1)} onKeyDown={e=>{if(e.key==='Escape')show(-1)}}>
 {all.map(l=><Sheet key={l.id} layer={l} active={l.states.includes(index)}/>)}
 {points.map((p,i)=><button key={index+'-'+i} className="specimen-pin" style={{left:p.x/sheet.w*100+'%',top:p.y/sheet.h*100+'%',animationDelay:1.9+i*.12+'s'}} aria-label={p.title+' — '+p.detail} aria-expanded={active===i} onPointerEnter={e=>{if(e.pointerType==='mouse')show(i)}} onPointerLeave={e=>{if(e.pointerType==='mouse')show(-1)}} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))show(i)}} onBlur={()=>show(-1)} onClick={e=>show(e.detail&&active===i&&!matchMedia('(hover:hover)').matches?-1:i)}><span aria-hidden="true">+</span></button>)}
 {note&&<div key={index+'-'+active} role="tooltip" className="specimen-note" style={{top:Math.min(62,Math.max(5,note.y/sheet.h*100-9))+'%',...(note.x>sheet.w*.55?{right:(1-note.x/sheet.w)*100+5+'%'}:{left:note.x/sheet.w*100+5+'%'})}}><strong>{note.title}</strong>{note.detail}</div>}
 </div>
}
