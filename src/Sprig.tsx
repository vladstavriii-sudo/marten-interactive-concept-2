import React from 'react'

// Reveal the original silhouette along its stems, from the full stop outwards.
// Each guide is [centreline, brush width, start time, duration] in SVG units and ms.
const guides = [
 ['M254 702 C336 594 315 474 245 407',48,0,660],
 ['M270 439 Q245 397 209 399 Q166 384 122 410',46,490,420],
 ['M266 432 Q209 354 133 293 Q78 239 91 187 Q100 108 189 37',36,555,900],
 ['M216 374 Q177 322 196 242',40,710,400],
 ['M151 308 Q105 270 57 258 L33 250',27,885,350],
 ['M107 284 Q76 272 55 301',26,980,275],
 ['M93 218 Q72 130 0 128',44,1060,380],
 ['M98 157 Q123 104 172 111',25,1150,335],
 ['M116 112 Q132 73 127 48',24,1210,295],
 ['M266 433 Q204 348 260 251 Q319 161 481 121 Q565 99 655 113',39,570,1120],
 ['M247 284 Q309 179 253 106',32,825,425],
 ['M275 232 Q294 151 346 127',32,930,400],
 ['M473 126 Q540 92 581 20',47,1320,395],
 ['M559 110 Q610 123 664 179',42,1480,415],
 ['M625 111 Q682 115 715 67',29,1590,325],
 ['M629 111 Q756 143 790 32',27,1590,445],
 ['M628 111 C739 131 754 181 940 61 L972 47',33,1590,625],
 ['M822 129 Q856 118 885 148',24,1900,280],
 ['M870 102 Q911 70 910 24',26,1960,310],
 ['M880 99 Q920 86 943 111',28,2030,310]
] as const

export function Sprig(){
 const id=React.useId().replace(/:/g,'')
 return <svg className="sprig" viewBox="0 0 968 702" preserveAspectRatio="none" aria-hidden="true">
  <defs>
   <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="968" height="702">
    <g fill="none" stroke="white" strokeLinecap="round">
     {guides.map(([d,width,start,duration])=>
      <path key={d} d={d} pathLength="1" strokeWidth={width}
       style={{animationDelay:start+'ms',animationDuration:duration+'ms'}}/>)}
    </g>
    <g fill="white">
     <circle cx="190" cy="33" r="39" style={{animationDelay:'1360ms'}}/>
     <circle cx="788" cy="34" r="40" style={{animationDelay:'1940ms'}}/>
    </g>
   </mask>
  </defs>
  <image href="./assets/curiosity-sprig.svg" width="968" height="702" mask={`url(#${id})`}/>
 </svg>
}
