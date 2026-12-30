import React,{useEffect,useRef,useState} from 'react'
import './planting-tool.css'

const image=(file:string)=>'./assets/'+file
// Steps and copy follow the Start screens in Figma, page "Planting tool (English)".
export const toolRoutes=[
 {name:'Choose a design by a designer',text:'See up to 3 designs by garden designers in your own garden photo',photo:'design-1',
  steps:['Start','Choose designs','Upload photo','See in your garden'],
  result:'You see each chosen design in your own garden and buy the one that fits. An impression costs 1 AI credit per design; unlimited with Complete.'},
 {name:'Visual design from your photo',text:'Let AI automatically add suitable planting to your photo',photo:'design-2',
  steps:['Start','Area on photo','Preferences','Plant filter','Dimensions','Your planting'],
  result:'You end up with a border design, a plant list and a bloom calendar. Saving to My garden is optional.'},
 {name:'Made-to-measure planting plan',text:'AI calculates the ideal layout and distribution based on your measurements',photo:'garden-aligned-1',
  steps:['Start','Preferences','Plant filter','Dimensions','Viewpoint','Your planting'],
  result:'You end up with a made-to-measure border design, a plant list and a bloom calendar. Saving to My garden is optional.'},
 {name:'Plant inspiration & advice',text:'Get smart plant suggestions that match your preferences',photo:'plants',
  steps:['Start','Preferences','Suitable plants'],
  result:'You end up with a plant list and a bloom calendar, no design.'},
 {name:'Find suitable plants yourself',text:'Browse the range yourself and search by feature, colour and position',photo:'book',
  steps:['Start','Search'],
  result:'You will go to the plant database. You can always come back to this choice.'}
]
export const findPlants=4
const large=(photo:string)=>photo==='plants'?'plant-detail.webp':photo==='book'?'encyclopedia.png':photo+'@2x.webp'
const small=(photo:string)=>photo==='plants'?'plant-detail.webp':photo==='book'?'encyclopedia.png':photo+'.jpg'

export default function PlantingTool({route,onRoute,onClose,onLeave}:{
 route:number;onRoute:(i:number)=>void;onClose:()=>void;onLeave:(section:string)=>void
}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [more,setMore]=useState(false)
 const [note,setNote]=useState('')
 const current=toolRoutes[route]
 useEffect(()=>{
  const el=dialog.current!
  if(!el.open)el.showModal()
  el.querySelector<HTMLInputElement>('.pt-route input:checked')?.focus({preventScroll:true})
 },[])
 useEffect(()=>{
  if(!note)return
  const timer=window.setTimeout(()=>setNote(''),3200)
  return()=>clearTimeout(timer)
 },[note])
 // The later screens are not built yet; say so instead of leaving dead controls.
 const later=(name:string)=>{setMore(false);setNote(name+' is not part of this preview yet.')}
 return <dialog ref={dialog} className="planting-tool" aria-labelledby="pt-title" data-lenis-prevent
  onCancel={e=>{e.preventDefault();if(more)setMore(false);else onClose()}}>
  <div className="pt-page">
   <header className="pt-header">
    <button className="pt-logo" aria-label="Tuindirigent home" onClick={()=>onLeave('home')}><img src={image('logo-mark.svg')} alt=""/></button>
    <nav className="pt-nav" aria-label="Planting tool navigation">
     <span className="pt-here" aria-current="page">Planting tool</span>
     <button onClick={()=>later('Designs')}>Designs</button>
     <button onClick={()=>later('My garden(s)')}>My garden(s)</button>
     <button onClick={()=>onLeave('insights')}>Insights</button>
     <button onClick={()=>onLeave('pricing')}>Pricing</button>
     <span className="pt-more">
      <button aria-expanded={more} aria-controls="pt-more" onClick={()=>setMore(v=>!v)}>More <svg viewBox="0 0 10 7" aria-hidden="true"><path d="M1 1.2 5 5.6 9 1.2"/></svg></button>
      {more&&<span id="pt-more" className="pt-menu"><button onClick={()=>onLeave('plants')}>Plant collection</button><button onClick={()=>onLeave('about')}>About Tuindirigent</button></span>}
     </span>
     <i aria-hidden="true"/>
     <button aria-label="Language: English" onClick={()=>later('Language choice')}>EN</button>
     <button onClick={()=>later('Account')}>Account</button>
    </nav>
   </header>
   <section className="pt-choice">
    <h1 id="pt-title">Where shall we start?</h1>
    <div className="pt-intro"><p>Pick a route and see the steps you will take.</p><button onClick={()=>later('History')}>History (3)</button></div>
    <div className="pt-routes" role="radiogroup" aria-label="Route">
     {toolRoutes.map((r,i)=><label className="pt-route" key={r.name}>
      <input type="radio" name="planting-route" checked={i===route} onChange={()=>onRoute(i)}/>
      <span className={'pt-thumb pt-thumb-'+r.photo} style={{backgroundImage:`url(${image(small(r.photo))})`}}/>
      <span className="pt-copy"><b>{r.name}</b><small>{r.text}</small></span>
      {i!==findPlants&&<span className="pt-count">{i===0&&<em>New</em>}{r.steps.length} steps</span>}
     </label>)}
    </div>
    <p className="pt-note">You can come back to this choice at any time. Nothing is lost.</p>
   </section>
   <section className="pt-scene" aria-label={current.name}>
    {toolRoutes.map((r,i)=><img key={r.photo} className={'pt-photo'+(r.photo==='book'?' pt-book':'')+(i===route?' is-active':'')} src={image(large(r.photo))} alt="" decoding="async"/>)}
    <div className={'pt-shade'+(route===findPlants?'':' is-active')}/>
    <ol className="pt-scale" key={route}>{current.steps.map((s,i)=><li key={s} aria-current={i===0?'step':undefined}>{s}</li>)}</ol>
    <div className="pt-foot">
     <div aria-live="polite"><h2>{current.name}</h2><p>{current.result}</p></div>
     <button className="pt-go" onClick={()=>later(route===findPlants?'The plant database':'The next step')}>{route===findPlants?'Continue':'Get started'} <span aria-hidden="true">⟶</span></button>
    </div>
   </section>
  </div>
  <p className={'pt-toast'+(note?' is-shown':'')} role="status">{note}</p>
 </dialog>
}
