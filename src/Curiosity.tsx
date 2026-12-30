import type {createCardSwing} from './cardSwing';
import React from 'react';
import {Sprig} from './Sprig';
import {InkArrow,InkCross,Signature} from './PenIcons';

const lines=[
 'At Tuindirigent, we @dahlia believe',
 'everyone deserves a garden that',
 'thrives. We bring together botanical',
 'knowledge, @viola professional design',
 'and intelligent technology to make',
 'creating beautiful, personal outdoor',
 'spaces easier for @star everyone.'
];

// The pages turn only while the card can be seen. The white of the film disappears through multiply.
function BookLoop(){
 const film=React.useRef<HTMLVideoElement>(null)
 React.useEffect(()=>{
  const video=film.current!,spread=video.closest<HTMLElement>('.discovery')!
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  let seen=false
  const update=()=>{
   if(seen&&!spread.inert&&!reduce.matches&&!document.hidden)video.play().catch(()=>{})
   else video.pause()
  }
  const view=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;update()})
  const state=new MutationObserver(update)
  view.observe(video);state.observe(spread,{attributes:true,attributeFilter:['inert']})
  reduce.addEventListener('change',update);document.addEventListener('visibilitychange',update)
  return()=>{view.disconnect();state.disconnect();reduce.removeEventListener('change',update);document.removeEventListener('visibilitychange',update)}
 },[])
 return <span className="book-loop"><video ref={film} src="./assets/botanical-book.mp4" poster="./assets/botanical-book-poster.webp" muted loop playsInline preload="none" aria-label="Botanical book with turning pages"/></span>
}

export function Curiosity({find}:{find:()=>void}){
 const book=React.useRef<HTMLDialogElement>(null)
 const explore=()=>book.current?.showModal()
 return <section className="curiosity" id="about">
  <div className="curiosity-face">
   <img className="peg" src="./assets/peg-small.png" alt=""/>
   <h3>Let Your<br/>Curiosity Grow.</h3>
   <p>Discover new favourites and learn what makes each plant unique.</p>
   <div className="curiosity-buttons">
    <button className="ink-button" onClick={find}>Find A Plant <InkArrow/></button>
    <button className="ink-button" onClick={explore}>Open Encyclopedia <InkArrow/></button>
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
      <img src="./assets/find-plant-tablet.webp" alt="Planting tool on a tablet: plant search with filters and flower photos" decoding="async"/>
      <h3>Find a Plant</h3>
      <p>Search, filter and find the<br/>right plants for your garden.</p>
      <button className="ink-button" onClick={find}>Find A Plant <InkArrow/></button>
     </article>
     <article>
      <BookLoop/>
      <h3>Encyclopedia</h3>
      <p>Dive into plant knowledge, characteristics and inspiring combinations.</p>
      <button className="ink-button" onClick={explore}>Open Encyclopedia <InkArrow/></button>
     </article>
    </div>
   </div>
  </div>
  <dialog className="book-preview" ref={book} aria-label="Plant Encyclopedia" data-lenis-prevent onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   <button aria-label="Close encyclopedia" onClick={()=>book.current?.close()}><InkCross/></button>
   <img src="./assets/botanical-book.webp" alt="Plant Encyclopedia open at tulips, grape hyacinths, fritillaries and columbines"/>
  </dialog>
  <p className="about-copy">{lines.map(line=><span className="about-line" key={line}>{line.split(' ').map((word,i)=>
   <React.Fragment key={i}>{word.startsWith('@')
    ?<span className="bloom" aria-hidden="true"><img src={'./assets/bloom-'+word.slice(1)+'.png'} alt=""/></span>
    :<span className="read-word">{word}</span>}{' '}</React.Fragment>)}</span>)}<Signature/></p>
 </section>
}

const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
// The catalogue arrives automatically. Scroll brings in the fourth peg, then opens it.
const hold=.25, slide=.88, openAt=hold+slide+.22, toolsStart=openAt+1.12, toolsEnd=toolsStart+.72
const aboutStart=toolsEnd+.85, duration=aboutStart+1.75+.09
export const collectionStop=hold*.5/duration
export const collectionHeight=(1+duration)*100+'svh'
export function updateCollection(section:HTMLElement,rail:HTMLElement,reduce:boolean,swing:ReturnType<typeof createCardSwing>,
 progress:{peak?:number;started?:number;animating?:boolean;lastRead:number;lastTravel:number;lastExpand:number;lastAbout?:number;lastWidth?:number;lastHeight?:number},changed:boolean,header?:HTMLElement|null){
 const mobile=innerWidth<=800
 const position=(i:number,travel:number)=>{
  const arrive=Math.min(1,travel), shift=Math.max(0,travel-1)
  const gap=mobile?.67:1/3
  const rest=mobile?.5-2*gap:1/6
  const lastGap=mobile?.9:gap
  return 1.2+(rest-1.2)*arrive+i*gap+(i===3?lastGap-gap:0)-shift*lastGap
 }
 // The visible rope starts a little inside the transparent image edge.
 const tip=.078
 const release=(x:number)=>clamp((tip-x)/(mobile?.27:.16))
 const rotate=(travel:number,expand:number)=>{
  const {pins,moving}=swing(i=>position(i,travel),performance.now(),reduce)
  for(let i=0;i<3;i++)(rail.children[i+1] as HTMLElement).style.rotate=(pins[i].angle+10*ease(release(position(i,travel)))+[-.6,1.3,-.45][i]*Math.min(1,travel)).toFixed(3)+'deg'
  section.style.setProperty('--tilt',((pins[3].angle-1.2*Math.min(1,travel))*(1-ease(expand/.18))).toFixed(3)+'deg')
  return moving
 }
 if(!changed&&!progress.animating)return rotate(progress.lastTravel,progress.lastExpand)
 const rect=section.getBoundingClientRect()
 const stage=rail.parentElement!.parentElement!
 const h=stage.clientHeight,w=stage.clientWidth
 if(!w||!h)return false
 const entry=1-rect.top/h
 const t=clamp(-rect.top/Math.max(1,rect.height-h))*duration
 const now=performance.now()
 // Unwind the entrance from the furthest visible point, even when the
 // visitor turns around before the section sticks to the viewport.
 if(entry<.28){progress.started=undefined;progress.peak=0}
 progress.peak=Math.max(progress.peak??0,clamp(entry))
 const retreat=reduce?0:Math.max(0,progress.peak-entry)
 if(entry>=.68&&progress.started===undefined){
  // Restoring a page already inside About must not replay the rail.
  progress.started=t>=toolsStart||(progress.lastTravel<0&&t>hold)?now-7000:now
 }
 const elapsed=progress.started===undefined?0:now-progress.started
 const run=mobile?3600:2250
 const u=clamp(elapsed/run)
 const shift=ease((t-hold)/slide)
 // Bound the motion when a fast wheel gesture crosses multiple stages.
 const ready=ease((elapsed-run-180)/720)
 const arrival=Math.min(u,1-clamp(retreat/.39))
 const travel=reduce?1:ease(arrival)+Math.min(shift,ready)
 const request=clamp((t-openAt)/1.12)
 const allowed=clamp((elapsed-run-1100)/620)
 const expand=reduce?0:ease(Math.min(request,allowed))
 const about=reduce?0:ease((t-toolsEnd)/(aboutStart-toolsEnd))*ease(allowed)
 const read=reduce?1:clamp((t-aboutStart)/1.75)*ease(allowed)
 progress.animating=!reduce&&progress.started!==undefined&&(u<1||ready<shift||allowed<request)
 const set=(name:string,value:string|number)=>section.style.setProperty('--'+name,String(value));

 const paper=reduce?1:ease((entry-.46)/.54);
 set('paper-alpha',paper);
 set('paper-reach',paper*160-60+'%');
 // Reset the timed text and pencil stroke only once they are transparent.
 section.classList.toggle('show-title',reduce||entry>.47||(entry>.28&&section.classList.contains('show-title')))
 set('title-presence',reduce?1:ease((entry-.32)/.29))
 set('note-presence',1-ease(retreat/.17))
 set('rail-presence',1-ease((retreat-.14)/.24))
 const reveal=reduce?1:ease((entry-.56)/.74+elapsed/960)*(1-ease((retreat-.16)/.23))
 set('uncovered',(1-reveal)*100+'%')
 set('rope-opacity',ease(reveal*3))
 set('expand',expand);
 set('face',1-ease((expand-.015)/.29));
 const tools=reduce?1:ease((expand-(mobile?.72:.3))/(mobile?.28:.36))*(1-ease(about/.65))
 set('tools',tools)
 set('about',about)
 // The signature is written over the whole reading, and finishes with the last word.
 set('signed',reduce?1:clamp((read-.03)/.95))
 set('copy',reduce?1:ease((about-.42)/.58))
 const discovery=section.querySelector<HTMLElement>('.discovery')!
 // Keep the illustration in bloom during the fade into About.
 discovery.classList.toggle('sprig-active',reduce||expand>(mobile?.72:.42))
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
  return 27.4+(points[i]+((points[i+1]??points[i])-points[i])*(u-i)-117)*.16+1.1*ease((.5-x)/.337);
 };
 const width=mobile?Math.min(.64*w,.31*h):Math.min(w*.238,h*.335,392)
 set('card-size',width+'px');
 section.classList.toggle('show-note',reduce||position(0,travel)-width/(2*w)<1||(entry>.28&&section.classList.contains('show-note')));
 rail.querySelectorAll<HTMLElement>('.plant-card').forEach((card,i)=>{
  const x=position(i,travel);
  if(!reduce){
   // Peel away from the tip, then accelerate down. Rewind on reverse scroll.
   const fall=release(x)
   const left=fall?tip+(x-tip)*.55:x
   const top=ropeY(Math.max(tip,x))*h/100+h*.42*fall*fall
   card.style.translate='calc('+left*w+'px - 50%) '+top+'px'
   card.style.opacity=String(1-ease(fall))
   card.style.scale=String(1-.12*ease(fall))
   const peg=card.querySelector<HTMLElement>('.peg')!
   peg.style.opacity=String(1-ease((tip+.024-x)/.043))
  }

  card.inert=!reduce&&(x>1.08||x<tip||expand>.05);
 });
 const x=position(3,travel)*w,y=ropeY(position(3,travel))*h/100+width*.2;
 const inset=(mobile?w*.04:32)*(1-about)
 set('origin-x',((x-width/2)*(1-expand)+inset*expand)+'px');
 set('origin-y',(y*(1-expand)+inset*expand)+'px');
 set('panel-w',width+(w-2*inset-width)*expand+'px');
 set('panel-h',width*1.43+(h-2*inset-width*1.43)*expand+'px');
 // Lay the spread out once at its final size and grow it with the cloth.
 if(!mobile){
  const panel=width+(w-2*inset-width)*expand
  set('spread-w',Math.max(w-64,panel)+'px')
  set('spread-h',Math.max(h-64,h-2*inset)+'px')
  set('spread-scale',Math.min(1,panel/(w-64)))
 }

 const face=section.querySelector<HTMLElement>('.curiosity-face')!;
 face.inert=!reduce&&(expand>.05||x>w+width*.3);
 }
 if(progress.lastRead===read)return moving
 progress.lastRead=read
 const words=section.querySelectorAll<HTMLElement>('.read-word,.bloom');
 words.forEach((word,i)=>{
  const position=read*(words.length+1)-i;
  if(word.classList.contains('bloom'))word.style.setProperty('--grow',String(.62+.38*ease((position+1)/3)));
  else word.style.setProperty('--lit',String(clamp(position/2)));
 });
 return moving;
}
