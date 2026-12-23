import {useId, useState} from 'react'

const repeat = (n:number) => Array.from({length:n},(_,i)=>i)
const orange = '#d4641a'
const paper = '#faf7ec'
const names = ['Lavender','Allium','Daisy','Catmint','Salvia','Bistort','Phlomis','Sea holly','Gaura','Grass']
const notes = ['Narrow leaves · flower spikes','Round heads · tall stems','White petals · golden centres','Soft foliage · arching stems','Upright violet spikes','Slender pink spikes','Tiered yellow flowers','Spiny blue bracts','Airy branching stems','Fine blades · feathery plumes']

// Each specimen has its origin at the soil line, with the flower near y=-100.
function Specimen({kind:k}:{kind:number}){
 const grass=k===9, globe=k===1
 return <g strokeWidth="1.55">
 {repeat(grass?21:globe?7:5).map(i=>{
  const side=i%2?1:-1, h=grass?32+i*2.8:globe?22+i*4:15+i*10
  const x=side*(grass?9+31*Math.sin(i*4):globe?27:15+i*2)
  const y=grass||globe?0:-i*8
  const width=grass?2:k===0?4:9
  return <path key={i} fill={paper} d={`M0 ${y} Q${x*.46} ${-h-width} ${x} ${-h} Q${x*.56} ${-h+width} 0 ${y}Z`}/>
 })}
 <path d="M0 0 Q-6 -42 0 -99"/>
 {globe?<g transform="translate(0 -95)">
 {repeat(36).map(i=><g key={i} transform={`rotate(${i*137.5}) translate(0 ${-20*Math.sqrt(i/36)})`}><path d="M0 0v4"/><circle r="2.9" fill={paper}/></g>)}
 </g>:k===2||k===7?<g transform="translate(0 -93)">
 {repeat(k===2?15:9).map(i=><path key={i} transform={`rotate(${i*(k===2?24:40)})`} fill={paper} d={k===2?'M0 -4C-12 -29 10 -29 0 -4Z':'M-4 0L0 -24L5 0Z'}/>)}
 <circle r={k===2?6:9} fill="currentColor"/>
 </g>:k===8?<>{[-1,1,-1,1].map((sign,i)=><g key={i} transform={`translate(-2 ${-41-i*13}) rotate(${sign*32})`}><path d="M0 0v-24"/>{repeat(4).map(j=><ellipse key={j} transform={`rotate(${j*90})`} cy="-5" rx="4" ry="6" y="0" fill={paper} style={{translate:'0px -24px'}}/>)}</g>)}</>:grass?<>{[-18,4,21].map(a=><g key={a} transform={`rotate(${a})`}><path d="M0 0Q-12 -90 5 -115"/>{repeat(10).map(i=><path key={i} d={`M${-4+i*.8} ${-74-i*4}l${i%2?8:-5} -12`}/>)}</g>)}</>:<>
 {repeat(k===6?3:10).map(i=><g key={i} transform={`translate(${-2+i*.27} ${-62-i*(k===6?18:4.7)}) scale(${k===6?1.65:k===5?.68:1-i*.03})`}>
 {[-1,1].map(d=><path key={d} fill={k===4||k===5?'currentColor':paper} transform={`scale(${d} 1)`} d={k===3?'M0 0Q12 0 13 -10Q4 -11 0 0Z':'M0 0Q10 -1 6 -9Q0 -9 0 0Z'}/>)}
 </g>)}</>}
 </g>
}

const mixes=[[5,7,6],[8,1,3],[0,1,2],[9,2,9]]
export default function FieldDrawing({index,boundary}:{index:number;boundary:string}){
 const id=useId().replace(/:/g,'')
 const [active,setActive]=useState(-1)
 const mix=mixes[index-2]
 const plants=index===8?[0,3,4]:[0,1,2]
 const herb=(k:number,x:number,y:number,s:number,a=0)=><use href={`#${id}-${k}`} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}/>
 return <div className="field-drawing" onPointerLeave={()=>setActive(-1)} onKeyDown={e=>{if(e.key==='Escape')setActive(-1)}}>
 <svg viewBox="0 0 520 184" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 <defs>
 {Array.from(new Set(mix??plants)).map(k=><g key={k} id={id+'-'+k}><Specimen kind={k}/></g>)}
 <pattern id={id+'-hatch'} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V6" opacity=".5"/></pattern>
 </defs>
 {index===0?<g>
 <g transform="rotate(-5 76 80)"><rect x="12" y="22" width="129" height="112" fill={paper}/><path d="M20 30H133V114H20Z M20 78L55 49L89 78M27 74V99H80V71M43 99V78H59V99M20 104Q60 85 133 108"/>{herb(2,108,102,.51)}</g>
 <path className="draw-line" pathLength="1" stroke={orange} strokeWidth="2.6" d="M151 80h32l-8 -7m8 7-8 7 M337 80h32l-8 -7m8 7-8 7"/>
 <path d="M199 23H321V134H199Z M199 97Q285 119 274 23H321V134H199Z" fill={`url(#${id}-hatch)`} fillRule="evenodd"/>
 {[[221,46],[245,72],[247,40],[219,77],[303,101],[281,117]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%2?11:15}/>)}
 {herb(0,435,134,.9,-19)}{herb(1,447,134,1.1,5)}{herb(2,456,134,.78,26)}
 {['Your photo','Border plan','Plant list'].map((t,i)=><text key={t} x={76+184*i} y="175">{t}</text>)}
 </g>:index===1?<g transform="translate(-5 -123) scale(.99)">
 <path d="M65 300L187 135H330L458 300Z M123 222H86V157L135 116L182 155 M95 151V127H107V140 M301 154L368 155L458 260" strokeDasharray="5 5" opacity=".55"/>
 <path d={boundary} fill={`url(#${id}-hatch)`} stroke={orange} strokeWidth="2.8" pathLength="1" className="draw-line"/>
 {[[132,182],[193,147],[237,147],[179,211],[263,178],[293,163],[393,199],[425,230],[392,282],[247,289],[212,277]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill={orange} stroke={paper} className="bud" style={{animationDelay:i*.045+'s'}}/>)}
 </g>:mix?<g>
 <path d="M10 160H510M62 166H237M318 166H465" opacity=".7"/>
 {repeat(24).map(i=>{
 const j=i%12, back=i<12, k=mix[(Math.floor(j/2)+(back?0:1))%3]
 const scale=(back?1.04:.52)+.22*Math.sin(j*1.71+index)
 return <g key={i} className="bud" style={{animationDelay:j*.019+'s'}}>{herb(k,34+j*40+(back?0:12),159,scale,10*Math.sin(i*7))}</g>
 })}
 </g>:index===6?<g>
 <path d="M77 43H477V168H77Z M77 34V9M477 34V9M77 21H233M321 21H477 M66 43H43M66 168H43M54 43V168 M71 27l12 -12M471 27l12 -12" stroke={orange}/>
 <text x="277" y="28">8.0 m</text><text transform="translate(37 105) rotate(-90)">2.5 m</text>
 {repeat(29).map(i=>{
 const row=Math.floor(i/10), x=97+i%10*40+(row===2?20:0), y=66+row*40
 return <g key={i} transform={`translate(${x} ${y})`}><circle r={i%3?16:19} fill={i%3?'none':`url(#${id}-hatch)`}/>
 {i%3===1?repeat(8).map(j=><ellipse key={j} rx="3" ry="8" cy="-7" transform={`rotate(${j*45})`}/>):<path d="M-4 0h8M0 -4v8"/>}</g>
 })}
 </g>:plants.map((k,i)=><g key={k} transform={`translate(${86+i*174} 0)`}>
 {i<2&&<path d="M87 22V138" opacity=".22" strokeDasharray="3 5"/>}
 {herb(k,0,139,1.1,6)}{k!==1&&herb(k,-4,139,.77,-22)}
 <text y="174">{names[k]}</text></g>)}
 </svg>
 {index>=7&&plants.map((k,i)=><button key={k} className="specimen-pin" style={{left:(i+.5)*100/3+'%'}} aria-label={names[k]+' — '+notes[k]} aria-expanded={active===i} onPointerEnter={e=>{if(e.pointerType==='mouse')setActive(i)}} onPointerLeave={e=>{if(e.pointerType==='mouse')setActive(-1)}} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))setActive(i)}} onBlur={()=>setActive(-1)} onClick={()=>setActive(active===i?-1:i)}>+</button>)}
 {active>=0&&<div className="specimen-note" style={{left:active===2?'2%':'46%'}}><strong>{names[plants[active]]}</strong>{notes[plants[active]]}</div>}
 </div>
}
