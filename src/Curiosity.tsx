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
   <img className="peg" src="./assets/peg.png" alt=""/>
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
export function updateCollection(section:HTMLElement,rail:HTMLElement,reduce:boolean){
 const rect=section.getBoundingClientRect(), mobile=innerWidth<=800;
 const stage=rail.parentElement!.parentElement!;
 const h=stage.clientHeight,w=stage.clientWidth;
 const t=reduce?1.45:clamp(-rect.top/Math.max(1,rect.height-h))*5.8;
 const progress=clamp(t/1.45);
 const slide=ease((t-1.65)/1.05);
 const expand=ease((t-3.04)/1.04);
 const read=reduce?1:clamp((t-4.07)/1.62);
 const set=(name:string,value:string|number)=>section.style.setProperty('--'+name,String(value));
 section.classList.toggle('show-title',rect.top<innerHeight*.66);
 section.classList.toggle('show-note',progress>.74);
 set('uncovered',(1-ease((progress+.04)/.46))*100+'%');
 set('expand',expand);
 set('face',1-ease((expand-.015)/.29));
 set('copy',reduce?1:ease((expand-.74)/.26));
 set('headings',1-ease((t-2.77)/.46));
 const points=[120,126,132,133,130,125,121,118,117,118,122,127,133,140,147,153,157,160,162,162,161,159,156,152,148,144,140,136,132,128,125,124];
 const ropeY=(x:number)=>{
  const u=clamp(((x-.04)/1.46*820-20)/780)*(points.length-1),i=Math.floor(u);
  return 27.4+(points[i]+((points[i+1]??points[i])-points[i])*(u-i)-117)*.16+2.45*clamp((.5-x)/.337);
 };
 // On small screens move along a longer rail, ending on the fourth card.
 const track=mobile?2.12:1-.268*slide;
 const shift=mobile?1.174*track-.50:0;
 set('track-size',track*100+'%');
 set('rail-offset',-shift*slide*w+'px');
 const width=mobile?Math.min(.61*w,.30*h):Math.min(w*(.218-.058*slide),h*.294,330);
 set('card-size',width+'px');
 rail.querySelectorAll<HTMLElement>('.plant-card').forEach((card,i)=>{
  const end=[.163,.5,.837][i],q=ease((progress-.17-i*.13)/(.55-i*.07));
  const x=end+(1.16-end)*(1-q);
  card.style.setProperty('--x',x*100+'%');
  card.style.setProperty('--y',ropeY(x)+'%');
  card.style.setProperty('--angle',([0,6,1.5][i]-Math.sin(q*Math.PI)*6)+'deg');
  const center=x*track-shift*slide;
  card.inert=!reduce&&(center>1.08||center<-.08||expand>.05);
 });
 const x=(1.174*track-shift*slide)*w;
 const y=ropeY(1.174)*h/100+width*.2;
 set('origin-x',(x-width/2)*(1-expand)+'px');
 set('origin-y',y*(1-expand)+'px');
 set('panel-w',width+(w-width)*expand+'px');
 set('panel-h',width*1.43+(h-width*1.43)*expand+'px');
 set('tilt',(-6-Math.sin(slide*Math.PI)*4)*(1-expand)+'deg');
 const face=section.querySelector<HTMLElement>('.curiosity-face')!;
 face.inert=!reduce&&(expand>.05||x>w+width*.3);
 const words=section.querySelectorAll<HTMLElement>('.read-word,.bloom');
 words.forEach((word,i)=>{
  const position=read*(words.length+1)-i;
  if(word.classList.contains('bloom'))word.style.setProperty('--grow',String(.62+.38*ease((position+1)/3)));
  else word.style.setProperty('--lit',String(clamp(position/2)));
 });
}
