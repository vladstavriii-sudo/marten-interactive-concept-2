import {PlanStem} from './PlanStem'
import {GardenBrush} from './GardenBrush'
import {InkArrow,InkCross,InkTick} from './PenIcons'
import React,{useState} from 'react'
import './closing.css'

const assets='./closing/'
const freeTools=['Find suitable plants yourself','Plant inspiration & advice','Made-to-measure planting plan','Visual design from your photo']
const complete=['Unlimited gardens','Planting tool','Flowering calendar','Cancel at any time','Unlimited designs*','Company logo on your PDF','Planting plan PDF with all plant information']
const gardenTools=['1 garden','Planting tool','Flowering calendar','Planting plan PDF','50 AI designs','12 months of access','No subscription','€7.50 off orders over €150']
type Links={plants:()=>void;demo:()=>void;gardens:()=>void}
function TicketTag({popular=false}:{popular?:boolean}){
 return <span className={'ticket-tag '+(popular?'popular':'saving')}>
  <svg aria-hidden="true" viewBox="0 0 100 32" preserveAspectRatio="none">
   <path className="tag-stock" d="M0 0H91Q100 0 100 8V32H9Q0 32 0 24Z"/>
   <path d="M21 3V29" stroke="currentColor" strokeWidth=".7" strokeDasharray="1.5 1.5"/>
   <circle cx="13" cy="16" r="2.7" fill="#a47845" stroke="currentColor" strokeWidth=".6"/>
  </svg>
  {popular?'Most Popular':'Save 8%'}
 </span>
}
// The free folder: a plain back sheet holds both tabs in place, and the outlined
// front sheet moves its single tab under the chosen word. Both tabs are 194 wide.
const tabWidth=194,lean=20
function sheetPath(p:number){
 const right=tabWidth*(1+p),left=Math.max(1,tabWidth*p),slope=Math.min(lean,left-1)
 const foot=left-slope,top=left+slope
 return `M1 43H${foot}C${foot+slope*1.35} 43 ${top-slope*1.35} 1 ${top} 1H${right-lean}C${right+lean*.35} 1 ${right-lean*.35} 43 ${right+lean} 43H694Q715 43 715 65V609H22Q1 609 1 588Z`
}
function FolderFront({account,tabs}:{account:boolean;tabs:boolean}){
 const sheet=React.useRef<SVGSVGElement>(null),at=React.useRef(0)
 React.useLayoutEffect(()=>{
  const paths=sheet.current!.querySelectorAll('[data-sheet]'),from=at.current,to=Number(account)
  const paint=(p:number)=>{
   at.current=p
   const d=sheetPath(p)
   paths.forEach(path=>path.setAttribute('d',d))
  }
  if(from===to||matchMedia('(prefers-reduced-motion: reduce)').matches){paint(to);return}
  let frame=0,start=0
  const tick=(now:number)=>{
   start||=now
   const t=Math.min(1,(now-start)/560),e=t<.5?4*t*t*t:1-(-2*t+2)**3/2
   paint(from+(to-from)*e)
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[account])
 return <svg ref={sheet} className="folder-front" data-tabs={tabs||undefined} aria-hidden="true" viewBox="0 0 716 610" preserveAspectRatio="none">
  <clipPath id="folder-sheet"><path data-sheet=""/></clipPath>
  <path className="folder-back" d={`M1 60V1H${tabWidth*2-lean}C${tabWidth*2+lean*.35} 1 ${tabWidth*2-lean*.35} 43 ${tabWidth*2+lean} 43V60Z`}/>
  <g className="folder-sheet">
   <path className="folder-fill" data-sheet=""/>
   <image href={assets+'imgIvoryFolder.png'} x="-15" y="-62" width="760" height="700" preserveAspectRatio="none" clipPath="url(#folder-sheet)"/>
   <path className="folder-line" data-sheet=""/>
  </g>
 </svg>
}
const order=(i:number)=>({'--i':i} as React.CSSProperties)
function Plan({paid=false,pro,action}:{paid?:boolean;pro:boolean;action:()=>void}){
 const [account,setAccount]=useState(false)
 const free=!paid&&!pro
 const name=paid?'paid':'guest'
 const title=pro?(paid?'Complete 1 Year':'Complete'):paid?'My Garden':'Free plan'
 const term=pro?(paid?'Per year':'Per month'):paid?'One-time Payment':'Free forever'
 const price=pro?(paid?'€220':'€20'):paid?'€7.50':'€0'
 const label=pro?'Get Complete Plan':paid?'Choose My Garden':'Go to plants'
 const signup=pro||(free&&account)
 const link=<><span className="link-label"><span aria-hidden={free&&account}>{label}</span>{free&&<span aria-hidden={!account}>Create free account</span>}</span><InkArrow/></>
 return <article className={'plan '+name+(pro?' professional':paid?'':' free')} aria-label={title}>
  {paid&&<img className="folder-base" alt="" src={assets+'imgIvoryFolderBacking.svg'}/>}
  {paid?<img className="folder-paper" alt="" src={assets+'imgOrangeFolder.png'}/>
   :<FolderFront account={free&&account} tabs={free}/>}
  <div className="folder-tabs">{!free?<span>{title}</span>:['Guest','Account'].map((label,i)=>
   <button key={label} aria-pressed={account===!!i} onClick={()=>setAccount(!!i)}>{label}</button>)}</div>
  <div className="plan-price">{price}{pro&&paid&&<>
   <svg className="tag-thread" viewBox="0 0 100 40" aria-hidden="true">
    <path d="M15 9C8 17 20 25 29 14C36 4 17 2 15 9C17 24 50 43 90 23M19 10Q49 35 90 23"/>
   </svg>
   <TicketTag/>
  </>}</div>
  {pro?<div className="pro-terms">
   <p>{term}</p>
   <p className="pro-copy">Use all available tools to create<br/>planting plans for your clients.</p>
  </div>:<p className="plan-term">{term}<span className="stem-root">.<PlanStem paid={paid}/></span></p>}
  {pro&&paid&&<div className="tag-hook">
   <TicketTag popular/>
   <svg className="edge-clip" viewBox="0 0 20 52" aria-hidden="true">
    <path d="M15 23V8C15 -1 3 -1 3 8V41C3 52 18 52 18 41V15C18 8 8 8 8 15V37"/>
   </svg>
  </div>}

  <div className="plan-ticket">
   <img className="ticket-bg" src={assets+name+'.png'} alt=""/>
   <img className="ticket-edge" src={assets+name+'Outer.svg'} alt=""/>
   <img className="ticket-edge inner" src={assets+name+'Inner.svg'} alt=""/>
   <div className="perforation" style={{backgroundImage:'url('+assets+name+'Dot.svg)'}}/>
   <img className="ticket-mark" src={assets+name+'Seal.svg'} alt="Tuindirigent"/>
   {!free?<ul className="ticket-lists">
    {(pro?complete:gardenTools).map((feature,i)=><li key={feature} style={order(i)}><InkTick/>{feature}</li>)}
    {pro&&<li className="policy" style={order(7)}>* Fair use applies</li>}
   </ul>:<>
    <ul className="ticket-lists" aria-hidden={account}>
     {freeTools.map((feature,i)=><li key={feature} style={order(i)} className={i?'excluded':''}>{i?<InkCross label="Not included"/>:<InkTick/>}{feature}</li>)}
    </ul>
    <ul className="ticket-lists" aria-hidden={!account}>
     {freeTools.slice(0,2).map((feature,i)=><li key={feature} style={order(i)}><InkTick/>{feature}</li>)}
     <li className="design-options" style={order(2)}>
      <div><InkTick/>10 designs of your choice</div>
      <ul>{freeTools.slice(2).map(option=><li key={option}>{option}</li>)}</ul>
     </li>
    </ul>
   </>}
  </div>
  {signup?<a className="plan-link ink-button" href="https://www.tuindirigent.nl/signup">{link}</a>
   :<button className="plan-link ink-button" onClick={action}>{link}</button>}
 </article>
}
// Sample copy and portraits from the concept, pending customer approval.
const reviews=[
 ['lotte','Lotte de Vries','Studio Linde · Utrecht','My client wanted colour in October. We checked the flowering calendar together and swapped two plants.','14 October 2026'],
 ['bram','Bram Visser','Visser Tuinen · Haarlem','I took a photo of the bare border. By the end of the visit, we’d agreed on a planting plan.','28 September 2026'],
 ['naomi','Naomi Jansen','Buitenstad · Rotterdam','Even the shady corner by the shed has colour now.','6 September 2026'],
 ['willem','Willem Smit','De Hofstede · Leiden','I print the plan for the crew. They can see exactly what goes where, right down to the last fern.','19 August 2026'],
 ['sanne','Sanne Bakker','Amersfoort','I wanted something low beside the path. Seeing the mature heights helped me choose.','7 August 2026'],
 ['daan','Daan Bos','Zwolle','We kept the old apple tree and planned the whole bed around its shade.','23 July 2026'],
 ['iris','Iris Mulder','Delft','The calendar showed a gap in June. A few hardy geraniums filled it beautifully.','11 July 2026'],
 ['joost','Joost van Dijk','Breda','I took the plant list to the nursery. For once I came home with the right quantities.','26 June 2026'],
]
function Quote({index}:{index:number}){
 const [id,name,studio,quote,date]=reviews[index]
 return <article className={'customer '+id}>
  <header>{['sanne','daan','iris','joost'].includes(id)?<span className="portrait" aria-hidden="true"/>:<img src={assets+id+'.png'} alt=""/>}<div>{name}<small>{studio}</small></div></header>
  <div><blockquote>“{quote}”</blockquote><small>{date}</small></div>
 </article>
}
export function Closing({plants,demo,gardens}:Links){
 React.useEffect(()=>{
  if(location.hash!=='#pricing')return
  const frame=requestAnimationFrame(()=>document.getElementById('pricing')?.scrollIntoView({behavior:'instant'}))
  return ()=>cancelAnimationFrame(frame)
 },[])
 const [pro,setPro]=useState(false)
 // The folders set down their old contents before showing the new ones.
 const [shown,setShown]=useState(false),[swapping,setSwapping]=useState(false)
 React.useEffect(()=>{
  if(pro===shown){
   // Let the new contents mount in their hidden state, then release them.
   let frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>setSwapping(false))})
   return ()=>cancelAnimationFrame(frame)
  }
  setSwapping(true)
  const timer=setTimeout(()=>setShown(pro),matchMedia('(prefers-reduced-motion: reduce)').matches?0:200)
  return ()=>clearTimeout(timer)
 },[pro,shown])

 return <>
 <div id="pricing"><section className="closing pricing">
  <div className="closing-inner">
   <h2>Plans That Grow With You.</h2>
   <div className="audience" data-pro={pro} role="group" aria-label="Plan audience">
    {['Personal','Professional'].map((label,i)=><button key={label} aria-pressed={pro===!!i} onClick={()=>setPro(!!i)}>{label}</button>)}
   </div>
   <div className="plan-pair" data-swap={swapping||undefined}><Plan pro={shown} action={plants}/><Plan pro={shown} paid action={demo}/></div>
  </div>
 </section></div>
 <div className="garden-stories" id="garden-stories">
  <div className="showcase-track"><section className="closing showcase">
   <div className="closing-inner">
    <div className="comparison">
     <GardenBrush/>
     <div className="garden-invite">
      <h2>From Bare<br/>Soil to Bloom.</h2>
      <p>Discover how a thoughtful planting plan can transform an empty space into a garden full of life.</p>
     </div>
     <button className="plan-link ink-button" onClick={gardens}>Explore More Gardens <InkArrow/></button>
    </div>
   </div>
  </section></div>
  <div className="review-track"><section className="closing testimonials" aria-label="Sample gardener reviews">
   <div className="closing-inner">
    <h2 aria-label="What People Are Saying?">
     {['What People','Are Saying?'].map(line=><span key={line} aria-hidden="true">
      {Array.from(line,(letter,i)=><b key={i}>{letter===' '?'\u00a0':letter}</b>)}
     </span>)}
    </h2>
    {reviews.map(([key],i)=><Quote key={key} index={i}/>)}

   </div>
  </section></div>
 </div>
 </>
}
