import {memo,type CSSProperties} from 'react'
import {discovery,garden,guest,questions,type Mark,type Sprig as Shoot,type Vine} from './vines'
import type {Head} from './flora'
import './vines.css'

const n=(v:number)=>Math.round(v*100)/100
const once=(make:()=>Vine)=>{let vine:Vine|undefined;return()=>vine??=make()}
const plants={discovery:once(discovery),questions:once(questions),guest:once(guest),garden:once(garden)}

const Marks=({marks,draw=false}:{marks:Mark[];draw?:boolean})=><>{marks.map((m,k)=><path key={k} className={'v-'+m.tone} d={m.d} pathLength={draw&&m.tone==='line'?1:undefined} style={m.step?{'--step':n(m.step)} as CSSProperties:undefined} strokeWidth={m.w}/>)}</>
export const Shoots=memo(function Shoots({sprigs}:{sprigs:Shoot[]}){
 return <>{sprigs.map((s,i)=><g key={i} className={s.sway?'breeze':undefined} style={s.sway?{transformOrigin:`${n(s.x)}px ${n(s.y)}px`,'--sway':s.sway+'deg','--beat':7+i%5*.9+'s'} as CSSProperties:undefined}>
  {s.pieces.map((p,j)=><g key={j} className={p.mode} style={{transformOrigin:`${n(p.x)}px ${n(p.y)}px`,'--at':n(p.at)+'s','--for':p.for+'s','--turn':(p.turn??0)+'deg'} as CSSProperties}><Marks marks={p.marks} draw={p.mode==='draw'}/></g>)}
 </g>)}</>
})
// A bud that opens into its flower and folds back again.
export const FlowerHead=memo(function FlowerHead({head,open,at}:{head:Head;open:boolean;at:number}){
 return <g transform={`translate(${n(head.x)} ${n(head.y)}) rotate(${n(head.deg)})`}>
  <g className="grow head-grow" style={{transformOrigin:'0 0','--turn':'0deg','--at':at+'s','--for':'.8s'} as CSSProperties}>
   <g className={'head head-'+head.kind} data-open={open||undefined}><g transform={`scale(1 ${head.squash})`}>
    {head.petals.map((p,i)=><g key={i} className={'petal row-'+p.row} style={{'--turn':n(p.turn)+'deg','--late':n(Math.min(.25,p.row*.06+i%4*.02))} as CSSProperties}><Marks marks={p.marks}/></g>)}
    <g className="heart"><Marks marks={head.core}/></g>
    <g className="sepals"><Marks marks={head.sepals}/></g>
   </g></g>
  </g>
 </g>
})
// open: the flowers that have bloomed, as a list of numbers.
export const VineArt=memo(function VineArt({plant,className='',stretch=false,open=''}:{plant:keyof typeof plants;className?:string;stretch?:boolean;open?:string}){
 const {w,h,sprigs,heads}=plants[plant]()
 const bloomed=open.split(',')
 return <svg className={`vine vine-${plant} ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={stretch?'none':undefined} aria-hidden="true">
  <Shoots sprigs={sprigs}/>
  {heads?.map((head,i)=><FlowerHead key={i} head={head} open={bloomed.includes(String(i))} at={head.at}/>)}
 </svg>
})
export function Sprig({questions=false,open}:{questions?:boolean;open?:string}){
 return <span aria-hidden="true" className={questions?'branch faq-branch':'branch sprig'}><VineArt plant={questions?'questions':'discovery'} stretch open={open}/></span>
}
