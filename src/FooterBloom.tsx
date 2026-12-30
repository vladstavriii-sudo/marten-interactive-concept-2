import {useEffect,useRef,useState,type CSSProperties} from 'react'
import stem from './botanical/footer-stem.svg'

// Coordinates follow the original 1362-wide footer artwork.
const buds=[
 [145,138,-49,1,15],[981,124,37,1.095,16],[409,131,45,.90,6],
 [1174,133,28,.9,14],[36,181,-48,.78,8],[237,233,-130,.76,12],
 [512,194,53,.72,7],[850,239,120,.72,10],[1069,235,126,.81,12],[1266,238,127,.82,8]
]
function Blossom({index,point}:{index:number;point:number[]}){
 const [pinned,pin]=useState(false)
 const [x,y,angle,size,count]=point
 const style={left:x/13.62+'%',top:y+'%', '--size':size,'--phase':-(index*6.37+5)%16+'s'} as CSSProperties
 return <button type="button" className="garden-flower" style={style} aria-pressed={pinned}
  onClick={()=>pin(!pinned)} aria-label={'Keep flower '+(index+1)+' open'}>
  <svg aria-hidden="true" viewBox="-25 -25 50 50">
   <g transform={'rotate('+angle+')'} strokeLinejoin="round">
    <g className="green-tip" stroke="#38412c" strokeWidth="1.25" fill="#80915a">
     <path d="M0 1C-10 -5 -8 -21 0 -22C8 -21 10 -5 0 1Z"/>
     <path d="M0 0Q-7 -16 0 -22Q7 -16 0 0M-6 -12Q-2 -8 0 -1Q3 -9 6 -12" fill="none" strokeWidth=".95"/>
    </g>
    <g className="flower-head" stroke="#c75c12">
     {Array.from({length:count},(_,i)=><g key={i} style={{'--turn':(i*360/count-180)+'deg'} as CSSProperties} className="petal">
      <g transform={'scale('+(15/count)+' '+(1+.045*Math.sin(i*3.4))+')'} strokeWidth={Math.min(1.05,count/13)}>
       <path fill={i%2?'#f39a37':'#f18a21'} fillOpacity=".31" d="M0 0C-1 -5 -5 -15 -3 -19 Q0 -23 3 -19 C5 -15 1 -5 0 0Z"/>
       <path fill="none" strokeWidth=".54" d="M0 -3Q-1.6 -11 -1 -16M.2 -4L1 -13"/>
      </g>
     </g>)}
     <circle r="4.3" fill="#ed9626"/>
     {Array.from({length:8},(_,i)=><circle key={i} cx={Math.cos(i*2.4)*Math.sqrt(i)} cy={Math.sin(i*2.4)*Math.sqrt(i)} r=".55" fill="#80410d" stroke="none"/>)}
    </g>
   </g>
  </svg>
 </button>
}
function Leaf({x,y,angle,size}:{x:number;y:number;angle:number;size:number}){
 return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
  <path d="M0 0 Q23 -16 65 0 C45 -1 28 16 0 0Z M0 0 Q27 -4 57 -.6"/>
  <path strokeWidth=".85" d="M14 -1.6l10 -5 M25 -2l9 -4 M23 -1.5l8 6 M33 -1.5l9 4"/>
 </g>
}
export function FooterBloom(){
 const ref=useRef<HTMLDivElement>(null)
 const [height,resize]=useState(260)
 useEffect(()=>{
  const visibility=new IntersectionObserver(([entry])=>entry.target.classList.toggle('bloom-visible',entry.isIntersecting))
  visibility.observe(ref.current!)
  const observer=new ResizeObserver(([entry])=>{
   const {width,height}=entry.contentRect
   if(width)resize(Math.max(260,height*1362/width))
  })
  observer.observe(ref.current!)
  return ()=>{observer.disconnect();visibility.disconnect()}
 },[])
 const d=height-260
 const heads=buds.map(([x,y,...rest])=>[x,y+d,...rest])
 const shoots=[
  [112,209.59,80,92+d*.28,-32,.85,12],
  [325.45,140.47,465,23+d*.14,35,1,15],
  [913,209.31,884,30+d*.12,-36,.96,8],
  [1223,207.19,1284,97+d*.24,46,.9,16]
 ]
 return <div className="footer-bloom" ref={ref} role="group" aria-label="Garden flowers">
  <img src={stem} alt="Tuindirigent" width="1362" height="260"/>
  <svg className="new-stems" aria-hidden="true" viewBox={'0 0 1362 '+height} fill="none" stroke="#38412c" strokeWidth="1.14" strokeLinecap="round">
   <path d={`M258 2 C344 10 319.09 ${92.41+d} 325.454 ${140.474+d}`}/>
   {shoots.map(([x,y,tx,ty],i)=>{
    const dir=tx>x?1:-1
    const midX=x+(tx-x)*[.64,.42,.68,.38][i], midY=ty+(y+d-ty)*[.45,.54,.42,.55][i]
    return <g key={i}>
     <path d={`M${x} ${y+d} C${x+dir*6} ${midY+12} ${midX-dir*25} ${midY+17} ${midX} ${midY} S${tx-dir*29} ${ty+25} ${tx} ${ty}`}/>
     <Leaf x={midX} y={midY} angle={dir>0?-8:-172} size={.74}/>
     <Leaf x={midX} y={midY} angle={dir>0?-85:-95} size={.56}/>
    </g>
   })}
  </svg>
  {[...heads,...shoots.map(p=>p.slice(2))].map(([x,y,...rest],i)=>
   <Blossom key={i} index={i} point={[x,y*100/height,...rest]}/>)}
 </div>
}
