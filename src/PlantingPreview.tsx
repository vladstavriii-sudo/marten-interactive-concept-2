import FieldDrawing from './FieldDrawing';
import React,{useState,useLayoutEffect,useRef} from 'react';

export const chapters=[
 {title:['Designed','by experts.'],description:['Explore professional planting','designs for your garden.']},
 {title:['See your garden','transformed.'],description:['Compare three designer borders','and an AI-generated design.']},
 {title:['Tailored to','your space.'],description:['Create a planting plan based on','your exact garden dimensions.']},
 {title:['Find your','perfect plants.'],description:['Get planting advice or search','by colour, height and light.']}
];
// Coordinates refer to the original garden image at 480 x 319, before cropping.
type Pin=[number,number,string,string];
const tree:Pin=[272,124,'Garden tree','The tree marks the far end of the lawn.'];
const lawn:Pin=[139,213,'Lawn','Keep the centre open for a clear path through the garden.'];
const empty:Pin[]=[[165,169,'House border','The narrow bed runs alongside the terrace.'],[365,215,'Planting area','The curved bed follows the edge of the slide.'],lawn];
const lavender:Pin[]=[[177,160,'Lavender','A low purple border follows the terrace.'],[337,182,'Purple alliums','Tall flower heads rise above the softer planting.'],[389,220,'White daisies','Small white flowers brighten the front of the bed.']];
export const gardenScenes:{chapter:number;photo:string;name:string;points:Pin[];at:number}[]=[
 {at:0,chapter:0,photo:'garden-aligned-0.jpg',name:'Planting Tool',points:lavender},
 {at:2.98,chapter:1,photo:'garden-aligned-1.jpg',name:'Select the planting area',points:empty},
 {at:3.58,chapter:1,photo:'design-1.jpg',name:'Designer 1',points:[[166,155,'Pink bistort','Pink flower spikes soften the terrace edge.'],[347,154,'Yellow phlomis','Upright yellow blooms add height to the border.'],[361,211,'Blue sea holly','Blue flower heads contrast with the yellow blooms.']]},
 {at:4.16,chapter:1,photo:'design-2.jpg',name:'Designer 2',points:[[173,149,'White gaura','Airy white flowers frame the terrace.'],[323,199,'Pink alliums','Round blooms repeat across the border.'],[375,179,'White gaura','Light stems stand above the lower foliage.']]},
 {at:4.74,chapter:1,photo:'design-3.jpg',name:'Designer 3',points:lavender},
 {at:5.32,chapter:1,photo:'design-ai.jpg',name:'AI-generated design',points:[[178,159,'Mixed border','Low planting traces the curve of the lawn.'],tree,[365,202,'Ornamental grasses','Fine foliage catches the light beside the slide.']]},
 {at:6,chapter:2,photo:'garden-aligned-2.jpg',name:'Made-to-measure plan',points:[[161,173,'Terrace edge','Start measuring where the paving meets the soil.'],[253,151,'Rear boundary','The hedge defines the back of the garden.'],[331,202,'Open soil','Use the available width to plan spacing.']]},
 {at:6.94,chapter:3,photo:'garden-aligned-3.jpg',name:'Plant inspiration & advice',points:[[180,156,'Existing border','Use the colours here to guide new planting.'],tree,[363,207,'Open border','Choose companion plants for the unplanted bed.']]},
 {at:7.66,chapter:3,photo:'garden-aligned-1.jpg',name:'Find suitable plants',points:empty}
];
export const sceneAt=(p:number)=>gardenScenes.reduce((n,s,i)=>p>=s.at?i:n,0);

const boundary='M184 238 Q211 206 245 195 L263 178 L243 175 Q206 181 179 211 Z M293 163 Q339 166 393 199 L425 230 L392 282 L247 289 L212 277 Q262 214 301 183 Z M132 182 L193 147 L237 147 L202 163 L216 169 Z';
// Trace soil in photo coordinates. The slide separates the two foreground beds.
const beds = [
 'M139 182 L190 150 C209 149 225 150 226 153 C213 157 191 160 214 168 C222 177 166 183 139 182Z',
 'M182 256 C174 218 198 219 226 204 Q246 193 269 182 Q234 204 224 222 Q211 241 182 256Z',
 'M202 297 C252 275 252 232 320 185 Q369 177 415 219 Q440 270 396 302 Q298 333 202 297Z'
]
const plot = 'M199 150 L291 150 L401 244 L90 244 Z'
export function PlantingArea({measure=false}:{measure?:boolean}){
 const ref=useRef<SVGSVGElement>(null)
 useLayoutEffect(()=>{
  const svg=ref.current!
  const fit=()=>{
   const w=svg.clientWidth,h=svg.clientHeight
   if(!w||!h)return
   const scale=Math.max(w/480,h/318.6)
   const x=(480-w/scale)*(innerWidth<=800?.56:.5)
   svg.setAttribute('viewBox',[x,(318.6-h/scale)/2,w/scale,h/scale].join(' '))
  }
  fit()
  const observer=new ResizeObserver(fit)
  observer.observe(svg)
  return ()=>observer.disconnect()
 },[])
 return <svg ref={ref} className="planting-area scene-image garden-image garden-layer planting-area-scene" viewBox="0 0 480 318.6" preserveAspectRatio="none" aria-hidden="true">
 {(measure?[plot]:beds).map((d,i)=><path key={d} className="area-fill" style={{animationDelay:(.22+i*.065)+'s'}} d={d} fill="#ed791f" fillOpacity=".32" stroke="#ff9b49" strokeOpacity=".92" strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>)}
 {measure&&<g className="dimensions">
 <text x="245" y="159">2.5 m</text>
 <text transform="translate(151 201) rotate(-41)">8.0 m</text>
 </g>}
 </svg>
}

export function GardenNotes({index}:{index:number}){
 const ref=useRef<HTMLDivElement>(null);
 const [open,setOpen]=useState(-1);
 useLayoutEffect(()=>{
  const el=ref.current!;
  const place=()=>{
   const w=el.clientWidth,h=el.clientHeight,mobile=innerWidth<=800;
   const zoom=mobile?1.1:1.26,scale=Math.max(w/480,h/318.6);
   const x0=(w-480*scale)*(mobile?.56:.5)*zoom+w*(mobile?.5:.2)*(1-zoom);
   const y0=(h-318.6*scale)*.5*zoom+h*(mobile?.75:1)*(1-zoom);
   const tablet=el.parentElement!.querySelector<HTMLElement>('.tablet-screen')!;
   const tw=tablet.offsetWidth,th=tablet.offsetHeight;
   gardenScenes[index].points.forEach(([x,y],i)=>{
    const pin=el.children[i] as HTMLElement;
    const left=x0+x*scale*zoom,top=y0+y*scale*zoom;
    pin.style.left=left+'px';pin.style.top=top+'px';
    pin.hidden=left<18||left>w-18||top<24||top>h*.82||(Math.abs(left-w/2)<tw*.56&&top>h-th*1.38);
    pin.style.setProperty('--tip-shift',String(Math.max(120-left,Math.min(0,w-120-left)))+'px');
    pin.classList.toggle('below',top<120);
   });
  };
  place();const obs=new ResizeObserver(place);obs.observe(el);window.addEventListener('resize',place);
  return()=>{obs.disconnect();window.removeEventListener('resize',place)};
 },[index]);
 return <div className="garden-notes garden-controls" ref={ref} onPointerLeave={e=>{if(e.pointerType==='mouse')setOpen(-1)}}>
 {gardenScenes[index].points.map(([, ,title,detail],i)=><button key={i} className="garden-pin" aria-label={title} aria-expanded={open===i}
 onPointerEnter={e=>{if(e.pointerType==='mouse')setOpen(i)}} onPointerLeave={e=>{if(e.pointerType==='mouse')setOpen(-1)}} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))setOpen(i)}} onBlur={()=>setOpen(-1)} onClick={e=>setOpen(e.detail&&open===i&&!matchMedia('(hover:hover)').matches?-1:i)} onKeyDown={e=>{if(e.key==='Escape')setOpen(-1)}}>
 <span aria-hidden="true" className="pin-plus">+</span><span className="pin-note" role="tooltip"><strong>{title}</strong>{detail}</span></button>)}
 </div>
}

export default function PlantingPreview({selected}:{selected:number}){
 const s=gardenScenes[selected];
 return <div className="ink-sheet" key={selected}>
 <h3>{s.name}</h3>
 <FieldDrawing index={selected} boundary={boundary}/>
 <p>{selected===0?'From garden photo to planting plan':selected===1?'Trace the borders around the lawn':selected===2?'Pink bistort · Sea holly · Phlomis':selected===3?'Pink alliums · Gaura · Catmint':selected===4?'Lavender · Purple alliums · Daisies':selected===5?'Ornamental grasses · Natural planting':selected===6?'Border area · 20 m²':selected===7?'Suggestions for this garden':'Full sun · Purple · Under 60 cm'}</p>
 </div>
}
