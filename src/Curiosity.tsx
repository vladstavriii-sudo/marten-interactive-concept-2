import type {createCardSwing} from './cardSwing';
import React from 'react';

const lines=[
 'At Tuindirigent, we @gold believe',
 'everyone deserves a garden that',
 'thrives. We bring together botanical',
 'knowledge, @daisy professional design',
 'and intelligent technology to make',
 'creating beautiful, personal outdoor',
 'spaces easier for @blue everyone.'
];

export function Curiosity({find,explore}:{find:()=>void,explore:()=>void}){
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
  <p className="about-copy">{lines.map(line=><span className="about-line" key={line}>{line.split(' ').map((word,i)=>
   <React.Fragment key={i}>{word.startsWith('@')
    ?<span className="bloom" aria-hidden="true"><img src={'./assets/'+word.slice(1)+'.png'} alt=""/></span>
    :<span className="read-word">{word}</span>}{' '}</React.Fragment>)}</span>)}</p>
 </section>
}

const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
// The entrance is clock-driven. Only the hold, panel and reading use scroll distance.
const hold=.32, duration=hold+1.12+1.75+.09
export const collectionStop=hold*.5/duration
export const collectionHeight=(1+duration)*100+'svh'
export function updateCollection(section:HTMLElement,rail:HTMLElement,reduce:boolean,swing:ReturnType<typeof createCardSwing>,
 progress:{started?:number;animating?:boolean;lastRead:number;lastTravel:number;lastExpand:number;lastWidth?:number;lastHeight?:number},changed:boolean){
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
 const read=reduce?1:clamp((t-hold-1.12)/1.75)*ease(allowed)
 progress.animating=!reduce&&progress.started!==undefined&&(u<1||allowed<request)
 const set=(name:string,value:string|number)=>section.style.setProperty('--'+name,String(value));

 const paper=reduce?1:ease((entry-.46)/.54);
 set('paper-alpha',paper);
 set('paper-reach',paper*160-60+'%');
 section.classList.toggle('show-title',reduce||entry>.34);
 set('uncovered',reduce?'0%':(1-ease((entry-.45+Math.min(elapsed/780,1)*.4)/.59))*100+'%');
 set('expand',expand);
 set('face',1-ease((expand-.015)/.29));
 set('copy',reduce?1:ease((expand-.74)/.26));
 set('headings',1-ease(expand/.39));
 const moving=rotate(travel,expand)||progress.animating
 if(travel!==progress.lastTravel||expand!==progress.lastExpand||progress.lastWidth!==w||progress.lastHeight!==h){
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
 const inset=mobile?w*.04:32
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
  if(word.classList.contains('bloom'))word.style.setProperty('--grow',String(.62+.38*ease((position+1)/3)));
  else word.style.setProperty('--lit',String(clamp(position/2)));
 });
 return moving;
}
