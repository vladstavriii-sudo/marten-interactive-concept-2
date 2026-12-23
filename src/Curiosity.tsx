import type {createCardSwing} from './cardSwing';
import React from 'react';
import {Sprig} from './Sprig';

const lines=[
 'At Tuindirigent, we @gold believe',
 'everyone deserves a garden that',
 'thrives. We bring together botanical',
 'knowledge, @daisy professional design',
 'and intelligent technology to make',
 'creating beautiful, personal outdoor',
 'spaces easier for @blue everyone.'
];

export function Curiosity({find}:{find:()=>void}){
 const book=React.useRef<HTMLDialogElement>(null)
 const explore=()=>book.current?.showModal()
 return <section className="curiosity" id="about">
  <div className="curiosity-face">
   <img className="peg" src="./assets/peg-small.png" alt=""/>
   <h3>Let Your<br/>Curiosity Grow.</h3>
   <p>Discover new favourites and learn what makes each plant unique.</p>
   <div className="curiosity-buttons">
    <button onClick={find}>Find A Plant <span>⟶</span></button>
    <button onClick={explore}>Open Encyclopedia <span>⟶</span></button>
   </div>
  </div>
  <div className="discovery" role="region" aria-labelledby="discovery-title">
   <div className="discovery-inner">
    <div className="discovery-heading">
     <h2 id="discovery-title">Let Your<br/>Curiosity Grow<span className="sprig-root">.<Sprig/></span></h2>
     <p>Explore our plant knowledge and find the perfect plants for your garden.</p>
    </div>
    <div className="discovery-grid">
     <article>
      <img src="./assets/find-plant.png" alt="Plant search with filters and flower photos" decoding="async"/>
      <h3>Find a Plant</h3>
      <p>Search, filter and find the<br/>right plants for your garden.</p>
      <button onClick={find}>Find A Plant <span aria-hidden="true">⟶</span></button>
     </article>
     <article>
      <img src="./assets/encyclopedia.png" alt="Open botanical guide to the meadow buttercup" decoding="async"/>
      <h3>Encyclopedia</h3>
      <p>Dive into plant knowledge, characteristics and inspiring combinations.</p>
      <button onClick={explore}>Open Encyclopedia <span aria-hidden="true">⟶</span></button>
     </article>
    </div>
   </div>
  </div>
  <dialog className="book-preview" ref={book} aria-label="Plant Encyclopedia" data-lenis-prevent onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   <button aria-label="Close encyclopedia" onClick={()=>book.current?.close()}>×</button>
   <img src="./assets/encyclopedia.png" alt="Plant Encyclopedia — Ranunculus acris, meadow buttercup"/>
  </dialog>
  <p className="about-copy">{lines.map(line=><span className="about-line" key={line}>{line.split(' ').map((word,i)=>
   <React.Fragment key={i}>{word.startsWith('@')
    ?<span className="bloom" aria-hidden="true"><img src={'./assets/'+word.slice(1)+'.png'} alt=""/></span>
    :<span className="read-word">{word}</span>}{' '}</React.Fragment>)}</span>)}</p>
 </section>
}

const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
// The entrance is clock-driven. Only the hold, panel and reading use scroll distance.
const hold=.32, toolsStart=hold+1.12, toolsEnd=toolsStart+.72
const aboutStart=toolsEnd+.85, duration=aboutStart+1.75+.09
export const collectionStop=hold*.5/duration
export const collectionHeight=(1+duration)*100+'svh'
export function updateCollection(section:HTMLElement,rail:HTMLElement,reduce:boolean,swing:ReturnType<typeof createCardSwing>,
 progress:{started?:number;animating?:boolean;lastRead:number;lastTravel:number;lastExpand:number;lastAbout?:number;lastWidth?:number;lastHeight?:number},changed:boolean,header?:HTMLElement|null){
 const rotate=(travel:number,expand:number)=>{
  const {pins,moving}=swing(travel,performance.now(),reduce)
  for(let i=0;i<3;i++)(rail.children[i+1] as HTMLElement).style.rotate=pins[i].angle.toFixed(3)+'deg'
  section.style.setProperty('--tilt',(pins[3].angle*(1-ease(expand/.18))).toFixed(3)+'deg')
  return moving
 }
 if(!changed&&!progress.animating)return rotate(progress.lastTravel,progress.lastExpand)
 const rect=section.getBoundingClientRect(), mobile=innerWidth<=800
 const stage=rail.parentElement!.parentElement!
 const h=stage.clientHeight,w=stage.clientWidth
 if(!w||!h)return false
 const entry=1-rect.top/h
 const t=clamp(-rect.top/Math.max(1,rect.height-h))*duration
 const now=performance.now()
 if(entry<.28)progress.started=undefined
 if(entry>=.68&&progress.started===undefined){
  // Restoring a page already inside About must not replay the rail.
  progress.started=progress.lastTravel<0&&t>hold?now-6000:now
 }
 const elapsed=progress.started===undefined?0:now-progress.started
 const run=mobile?3800:1950
 const u=clamp(elapsed/run)
 // Linear middle, with a short acceleration and a longer coast into place.
 const travel=reduce?1:(u<.12?u*u/.24:u<.74?u-.06:.81-(1-u)**2/.52)/.81
 const afterArrival=elapsed-run
 const request=clamp((t-hold)/1.12)
 const allowed=clamp((afterArrival-320)/620)
 const expand=reduce?0:ease(Math.min(request,allowed))
 const about=reduce?0:ease((t-toolsEnd)/(aboutStart-toolsEnd))*ease(allowed)
 const read=reduce?1:clamp((t-aboutStart)/1.75)*ease(allowed)
 progress.animating=!reduce&&progress.started!==undefined&&(u<1||allowed<request)
 const set=(name:string,value:string|number)=>section.style.setProperty('--'+name,String(value));

 const paper=reduce?1:ease((entry-.46)/.54);
 set('paper-alpha',paper);
 set('paper-reach',paper*160-60+'%');
 section.classList.toggle('show-title',reduce||entry>.34);
 set('uncovered',reduce?'0%':(1-ease((entry-.45+Math.min(elapsed/780,1)*.4)/.59))*100+'%');
 set('expand',expand);
 set('face',1-ease((expand-.015)/.29));
 const tools=reduce?1:ease((expand-.72)/.28)*(1-ease(about/.65))
 set('tools',tools)
 set('about',about)
 set('copy',reduce?1:ease((about-.42)/.58))
 const discovery=section.querySelector<HTMLElement>('.discovery')!
 // Keep the illustration in bloom during the fade into About.
 discovery.classList.toggle('sprig-active',reduce||expand>.79)
 if(discovery.inert!==(tools<.88))discovery.inert=tools<.88
 header?.style.setProperty('--tools-frame',String(expand*(1-about)))
 set('headings',1-ease(expand/.39));
 const moving=rotate(travel,expand)||progress.animating
 if(about!==progress.lastAbout||travel!==progress.lastTravel||expand!==progress.lastExpand||progress.lastWidth!==w||progress.lastHeight!==h){
 progress.lastAbout=about
 progress.lastWidth=w;progress.lastHeight=h
 progress.lastTravel=travel;progress.lastExpand=expand
 const points=[120,126,132,133,130,125,121,118,117,118,122,127,133,140,147,153,157,160,162,162,161,159,156,152,148,144,140,136,132,128,125,124];
 const ropeY=(x:number)=>{
  const u=clamp(((x-.04)/1.46*820-20)/780)*(points.length-1),i=Math.floor(u);
  return 27.4+(points[i]+((points[i+1]??points[i])-points[i])*(u-i)-117)*.16+2.45*clamp((.5-x)/.337);
 };
 const spacing=mobile?.67:.23;
 const finish=mobile?.50:.845;
 const start=1.18;
 const position=(i:number)=>start+i*spacing+(finish-3*spacing-start)*travel;
 const width=mobile?Math.min(.61*w,.30*h):Math.min(w*(.218-.058*ease((travel-.60)/.40)),h*.294,330);
 set('card-size',width+'px');
 section.classList.toggle('show-note',reduce||position(0)-width/(2*w)<1);
 rail.querySelectorAll<HTMLElement>('.plant-card').forEach((card,i)=>{
  const x=position(i);
  if(!reduce){
   const base=mobile?width:Math.min(w*.218,h*.294,330)
   card.style.setProperty('--w',base+'px')
   card.style.translate='calc('+x*w+'px - 50%) '+ropeY(x)*h/100+'px'
   card.style.scale=String(width/base)
  }

  card.inert=!reduce&&(x>1.08||x<-.08||expand>.05);
 });
 const x=position(3)*w,y=ropeY(position(3))*h/100+width*.2;
 const inset=(mobile?w*.04:32)*(1-about)
 set('origin-x',((x-width/2)*(1-expand)+inset*expand)+'px');
 set('origin-y',(y*(1-expand)+inset*expand)+'px');
 set('panel-w',width+(w-2*inset-width)*expand+'px');
 set('panel-h',width*1.43+(h-2*inset-width*1.43)*expand+'px');

 const face=section.querySelector<HTMLElement>('.curiosity-face')!;
 face.inert=!reduce&&(expand>.05||x>w+width*.3);
 }
 if(progress.lastRead===read)return moving
 progress.lastRead=read
 const words=section.querySelectorAll<HTMLElement>('.read-word,.bloom');
 words.forEach((word,i)=>{
  const position=read*(words.length+1)-i;
  if(word.classList.contains('sprig-active'))word.style.setProperty('--grow',String(.62+.38*ease((position+1)/3)));
  else word.style.setProperty('--lit',String(clamp(position/2)));
 });
 return moving;
}
