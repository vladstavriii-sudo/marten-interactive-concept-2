import React from 'react'
import {signature,signatureWidth} from './signaturePath'
import './pen-icons.css'

// Icons cut from the brand shape (two sharp corners, two rounded).
// The arrow head is its front half: a sharp tip with arms that curl over the rounded corners.
export function InkArrow(){
 return <svg className="ink-arrow" viewBox="0 0 38 18" aria-hidden="true">
  <path className="ink-line" pathLength="1" d="M1 9H36"/>
  <path className="ink-line ink-tip" pathLength="1" d="M26.7 4.3Q29 2 31.3 4.3L36 9L31.3 13.7Q29 16 26.7 13.7"/>
 </svg>
}
export function InkDemoArrow(){
 return <svg className="demo-arrow ink-demo" viewBox="0 0 40 40" aria-hidden="true">
  <path className="ink-line" pathLength="1" d="M7 7L32 32"/>
  <path className="ink-line ink-tip" pathLength="1" d="M27 15Q32 15 32 20V32H20Q15 32 15 27"/>
 </svg>
}
export function InkChevron(){return <svg className="nav-chevron" viewBox="0 0 10 7" aria-hidden="true"><path d="M1 1.2L5 5.2L9 1.2"/></svg>}
export function InkTick(){return <svg className="ink-tick" viewBox="0 0 20 24" aria-hidden="true"><path d="M2.5 12.5L7.5 17.5L17.5 7.5"/></svg>}
export function InkCross({label}:{label?:string}){return <svg className="ink-tick" viewBox="0 0 20 24" role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true}><path d="M4.5 6.5L15.5 17.5M15.5 6.5L4.5 17.5"/></svg>}
export function InkPlus(){return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.6 10H18.4"/><path className="ink-upright" d="M10 1.6V18.4"/></svg>}

// Light a plant needs, shown on the plant cards.
const light={
 Sun:'M6.5 6.5H10.5Q13.5 6.5 13.5 9.5V13.5H9.5Q6.5 13.5 6.5 10.5ZM10 1V3.6M10 16.4V19M1 10H3.6M16.4 10H19M3.6 3.6L5 5M15 15L16.4 16.4M3.6 16.4L5 15M15 5L16.4 3.6',
 'Partial shade':'M5 17.5H16V15Q16 12.3 13.2 12.3Q13 8.3 9.2 8.3Q5.7 8.3 5.2 11.6Q2 11.8 2 14.6Q2 17.5 5 17.5ZM10 4.4H12.8Q15.8 4.4 15.8 7.4V10M12.4 .4V2.4M17.6 8H19.6M16.8 3.4L18.2 2',
 Cloud:'M5.6 15.5H18V12.4Q18 9.2 14.7 9.2Q14.4 4.5 9.9 4.5Q5.8 4.5 5.3 8.5Q2 8.8 2 12.1Q2 15.5 5.6 15.5Z'
}
export function LightIcon({name}:{name:keyof typeof light}){return <svg viewBox="0 0 20 20" role="img" aria-label={name}><path d={light[name]}/></svg>}

// Written stroke by stroke. --signed (0–1) comes from the scroll timeline.
export function Signature(){
 return <span className="signature" role="img" aria-label="— Marten Nijboer">
  <svg viewBox={`0 -76 ${signatureWidth} 118`} aria-hidden="true">
   {signature.map((g,i)=><g key={i} transform={`translate(${g.x} 0)`}>
    <mask id={'nib-'+i} maskUnits="userSpaceOnUse" x="-80" y="-100" width="260" height="170">
     {g.s.map((s,j)=><path key={j} d={s.d} pathLength="1" strokeWidth={s.w} style={{'--from':s.a,'--span':s.b-s.a} as React.CSSProperties}/>)}
    </mask>
    <text mask={`url(#nib-${i})`}>{g.c}</text>
   </g>)}
  </svg>
 </span>
}
