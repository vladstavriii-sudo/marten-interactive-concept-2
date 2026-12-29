import {PlanStem} from './PlanStem'
import {GardenBrush} from './GardenBrush'
import React,{useState} from 'react'
import './closing.css'

const assets='./closing/'
const plans={
 guest:['Access to the plant database','Find suitable plants for your garden','No account required'],
 account:['Access to the plant database','Find suitable plants for your garden','Sign in to your account'],
 paid:['1 garden','Planting tool','Flowering calendar','Planting plan PDF','50 AI designs','12 months of access','No subscription','€7.50 off orders over €150']
}
type Links={plants:()=>void;demo:()=>void;gardens:()=>void}
function Plan({paid=false,action}:{paid?:boolean;action:()=>void}){
 const [account,setAccount]=useState(false)
 const name=paid?'paid':'guest'
 const features=plans[paid?'paid':account?'account':'guest']
 return <article className={'plan '+name} aria-label={paid?'My Garden':'Free plan'}>
  {!paid&&<img className="account-paper" alt="" src={assets+'imgAccountTab.png'}/>}
  {paid&&<img className="folder-base" alt="" src={assets+'imgIvoryFolderBacking.svg'}/>}
  <img className="folder-paper" alt="" src={assets+(paid?'imgOrangeFolder':'imgIvoryFolder')+'.png'}/>
  <div className="folder-tabs">{paid?<span>My Garden</span>:['Guest','Account'].map((label,i)=>
   <button key={label} aria-pressed={account===!!i} onClick={()=>setAccount(!!i)}>{label}</button>)}</div>
  <div className="plan-price">{paid?'€7.50':'€0'}</div>
  <p className="plan-term">{paid?'One-time Payment.':'Free to Explore.'}
   <PlanStem paid={paid}/>
  </p>
  <div className="plan-ticket">
   <img className="ticket-bg" src={assets+name+'.png'} alt=""/>
   <img className="ticket-edge" src={assets+name+'Outer.svg'} alt=""/>
   <img className="ticket-edge inner" src={assets+name+'Inner.svg'} alt=""/>
   <div className="perforation" style={{backgroundImage:'url('+assets+name+'Dot.svg)'}}/>
   <img className="ticket-mark" src={assets+name+'Seal.svg'} alt="Tuindirigent"/>
   <ul aria-live="polite">{features.map(feature=><li key={feature}><img alt="" src={assets+(paid?'tickDark':'tickLight')+'.svg'}/>{feature}</li>)}</ul>
  </div>
  <button className="plan-link" onClick={action}>{paid?'Choose My Garden':'Explore Plants'}<img src={assets+(paid?'imgArrowRight':'whiteArrow')+'.svg'} alt=""/></button>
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

 return <>
 <div id="pricing"><section className="closing pricing">
  <div className="closing-inner">
   <h2>Plans That Grow With You.</h2>
   <div className="audience" role="group" aria-label="Plan audience">
    {['Personal','Professional'].map((label,i)=><button key={label} aria-pressed={pro===!!i} onClick={()=>setPro(!!i)}>{label}</button>)}
   </div>
   {pro?<div className="pro-preview">
    <h3>Planning gardens for clients?</h3>
    <p>Preview planting plans, flowering calendars and garden designs in the Planting Tool.</p>
    <button className="plan-link" onClick={demo}>Explore the Planting Tool <img src={assets+'whiteArrow.svg'} alt=""/></button>
   </div>:<div className="plan-pair"><Plan action={plants}/><Plan paid action={demo}/></div>}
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
     <button className="plan-link" onClick={gardens}>Explore More Gardens <img src={assets+'arrow.svg'} alt=""/></button>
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
