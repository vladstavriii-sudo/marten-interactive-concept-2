import React from 'react'
import {signature,signatureWidth} from './signaturePath'
import './pen-icons.css'

// Small pen-drawn icons that share the line of the botanical drawings.
export function InkArrow(){
 return <svg className="ink-arrow" viewBox="0 0 38 18" aria-hidden="true">
  <path className="ink-leaf" d="M9.5 8.6C9.4 3.6 12.8 -.2 19.6 -1.2C19.6 4.6 15.8 8.6 9.5 8.6Z"/>
  <path className="ink-line" pathLength="1" d="M1.2 10.2C6.5 8.4 11.4 9.9 17 9.8C23.4 9.7 28.6 8.6 36 9.3"/>
  <path className="ink-line ink-tip" pathLength="1" d="M28.4 3.4C30 6 32.6 8.2 36.4 9.3C32.8 10.3 30.4 12.2 28.9 15.2"/>
 </svg>
}
export function InkDemoArrow(){
 return <svg className="demo-arrow ink-demo" viewBox="0 0 40 40" aria-hidden="true">
  <path className="ink-line" pathLength="1" d="M7.6 9.4C11.8 10.2 13 14.6 17.4 17.6C22 20.8 26 23.6 31.4 29.4"/>
  <path className="ink-line ink-tip" pathLength="1" d="M18.4 29.2C23 28.6 27.4 28.8 32 30C31.4 25.4 31.7 20.8 32.8 16.4"/>
 </svg>
}
export function InkChevron(){return <svg className="nav-chevron" viewBox="0 0 10 7" aria-hidden="true"><path d="M.9 1.5C2.5 2.5 3.8 3.9 5 5.7C6 3.9 7.4 2.4 9.2 1.1"/></svg>}
export function InkTick(){return <svg className="ink-tick" viewBox="0 0 20 24" aria-hidden="true"><path d="M2.2 12.8C4.2 13.7 5.7 15.3 6.9 18C9 12.9 12.6 8.7 18 5.6"/></svg>}
export function InkCross({label}:{label?:string}){return <svg className="ink-tick" viewBox="0 0 20 24" role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true}><path d="M4.4 6.8C8 10.2 11.4 13.8 15.4 17.6M15.8 6.4C11.8 9.8 8.2 13.8 4.6 18.2"/></svg>}
export function InkPlus(){return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.6 10.4C6.8 9.6 12.6 10.4 18.4 9.7"/><path className="ink-upright" d="M10.3 1.6C9.6 7 10.5 12.4 9.8 18.4"/></svg>}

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
