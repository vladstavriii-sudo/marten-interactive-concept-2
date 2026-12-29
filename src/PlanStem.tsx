/// <reference types="vite/client" />
import bud from './imgBudPaths.svg?raw'
import daisy from './imgDaisyPaths.svg?raw'

function botanical(source:string,starts:number[]){
 const svg=new DOMParser().parseFromString(source,'image/svg+xml')
 return {
  viewBox:svg.documentElement.getAttribute('viewBox')!,
  paths:Array.from(svg.querySelectorAll('path'),(path,i)=>({
   d:path.getAttribute('d')!,
   delay:starts[i]??(910+(i-5)*42),
   duration:i===0?810:i===4?260:i>4?290:420
  }))
 }
}
// Branches start when the pen reaches their junction on the stem.
const stems=[botanical(bud,[0,276,518,709,784]),botanical(daisy,[0,226,392,423,794])]
export function PlanStem({paid}:{paid:boolean}){
 const {viewBox,paths}=stems[Number(paid)]
 return <svg className="plan-stem" viewBox={viewBox} aria-hidden="true" fill="none"
  stroke={paid?'#f5f0e5':'#35432f'} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
  {paths.map(({d,delay,duration},i)=><path key={i} pathLength="1" d={d}
   style={{'--delay':delay+'ms','--duration':duration+'ms'} as React.CSSProperties}/>)}
 </svg>
}
