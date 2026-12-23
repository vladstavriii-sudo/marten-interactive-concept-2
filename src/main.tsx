import {createCardSwing} from './cardSwing';
import {Curiosity,updateCollection,collectionStop,collectionHeight} from './Curiosity';
/// <reference types="vite/client" />
import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import './style.css';
import './planting-v3.css';
import GardenReveal from './GardenReveal';
import PlantingPreview, {gardenScenes,sceneAt,chapters} from './PlantingPreview';
import {PlantingArea,GardenNotes} from './PhotoLayer';
import HeroBlur from './HeroBlur';
let smoothScroll:Lenis|null=null;

const image = (filename:string) => './assets/' + filename;
const routes = [
 {name:'Design using your photos',desc:'Let AI add suitable plants to your photo · 6 steps',steps:['Start','Photo area','Options','Filters','Size','Your planting']},
 {name:'Custom planting plan',desc:'AI works out the best planting layout for your dimensions · 6 steps',steps:['Start','Dimensions','Options','Filters','Layout','Your planting']},
 {name:'Plant inspiration & advice',desc:'Get plant suggestions that match your preferences · 3 steps',steps:['Preferences','Conditions','Your plants']},
 {name:'Find suitable plants yourself',desc:'Browse the selection by traits, color, and growing conditions',steps:['Browse','Filter','Choose plants']}
];
const jump = (id:string) => {
 const behavior:'instant'|'smooth'=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
 const go=(top:number)=>smoothScroll?smoothScroll.scrollTo(top):window.scrollTo({top,behavior});
 if(id==='home'){go(0);return;}
 if(id==='gardens'){
  const story=document.getElementById('insights');
  if(story){go(story.getBoundingClientRect().top+window.scrollY+window.innerHeight*2.72);return;}
 }
 const target=document.getElementById(id==="about"&&!matchMedia("(prefers-reduced-motion: reduce)").matches?"plants":id);
 if(target){
  const offset=target.id==='plants'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.max(0,target.offsetHeight-window.innerHeight)*(id==='about'?1:collectionStop):0;
  go(target.getBoundingClientRect().top+window.scrollY+offset);
 }
};

function Logo({leaf=false}:{leaf?:boolean}) {return <button className="logo" aria-label="Tuindirigent home" onClick={()=>jump('home')}><img src={image(leaf?'leaf-logo.png':'logo.png')} alt="Tuindirigent"/>{leaf&&<img className="discovery-mark" src={image('logo.png')} alt=""/>}</button>}
const heroLoop=image('tuindirigent-homepage-loop-1080p');
function HeroMedia(){
 const ref=useRef<HTMLVideoElement>(null)
 useEffect(()=>{
  const video=ref.current!
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting)void video.play().catch(()=>{})
   else video.pause()
  })
  observer.observe(video)
  return ()=>observer.disconnect()
 },[])
 return <video ref={ref} className="scene-image hero-video" autoPlay muted playsInline loop preload="auto"
   aria-label="Golden grasses and purple garden flowers" poster={heroLoop+'.jpg'}>
   <source src={heroLoop+'.webm'} type="video/webm"/>
   <source src={heroLoop+'.mp4'} type="video/mp4"/>
 </video>
}
function DemoStamp(){return <span className="demo-stamp" aria-hidden="true">
 <svg viewBox="0 0 100 100" className="demo-ring"><defs><path id="demo-circle" d="M50 50 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0"/></defs><text>{['5%','38.33%','71.66%'].map(offset=><textPath key={offset} href="#demo-circle" startOffset={offset}>demo</textPath>)}</text></svg>
 <svg className="demo-arrow" viewBox="0 0 40 40"><path d="M8 12 L32 28 M19 28 H32 V15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
 </span>}
function Navigation({expanded=false,explore=false,onDemo}:{expanded?:boolean,explore?:boolean,onDemo:()=>void}) {
 const [open,setOpen]=useState(false);
 return <div className={'navigation'+(open?' menu-open':'')}>
 <nav aria-label="Main navigation"><button onClick={()=>jump('gardens')}>Gardens</button><button onClick={()=>jump('insights')}>Insights</button><button onClick={()=>{setOpen(false);onDemo()}}>Pricing</button><button aria-expanded={open} aria-controls="more-menu" onClick={()=>setOpen(v=>!v)}>More <span>⌄</span></button></nav>
 {open&&<div id="more-menu" className="nav-menu"><button onClick={()=>{setOpen(false);jump('plants')}}>Plant collection</button><button onClick={()=>{setOpen(false);jump('about')}}>About Tuindirigent</button><button onClick={()=>{setOpen(false);onDemo()}}>Planting tool</button></div>}
 <div className={'demo-fold'+(expanded&&!open?' is-expanded':'')} inert={!expanded||open} aria-hidden={!expanded||open}>
 <button className={'demo-link promo-link'+(explore?' explore-link':'')} onClick={onDemo} aria-label={explore?'Explore the Planting Tool':'Meet the Planting Tool'}>
 <span className="promo-copy"><span className="promo-meet" aria-hidden={explore}>Meet the<br/>Planting Tool</span><span className="promo-explore" aria-hidden={!explore}>Planting Tool<small>Ready to design<br/>your own garden?</small></span></span>
 <span className="promo-cta"><DemoStamp/><span className="promo-cta-label" aria-hidden="true">Explore &nbsp; ⟶</span></span>
 </button></div>
 </div>
}
function Header({expanded=false,leaf=false,explore=false,onDemo,headerRef}:{expanded?:boolean;leaf?:boolean;explore?:boolean;onDemo:()=>void;headerRef:React.Ref<HTMLElement>}){return <header ref={headerRef} className="section-header global-header"><Logo leaf={leaf}/><Navigation expanded={expanded} explore={explore} onDemo={onDemo}/></header>}
function Ring({children}:{children:React.ReactNode}) {return <span className="ring-word">{children}<svg viewBox="0 0 300 75" preserveAspectRatio="none" aria-hidden="true"><path d="M294 38 C294 66 221 72 146 70 C63 69 3 57 7 31 C10 6 86 1 155 4 C224 6 286 13 294 28"/></svg></span>}
function ToolInterface({selected,onSelect,onContinue,large=false}:{selected:number,onSelect:(i:number)=>void,onContinue:()=>void,large?:boolean}){
 return <div className={'tool-ui '+(large?'large':'')}>
 <div className="tool-nav"><span className="tool-mark">⌂</span><b>Planting Tool</b><span>Designs</span><span>My Gardens</span><span>Insights</span><span>Pricing</span><span>More</span><span>EN</span><span>Sign up</span><b>Log in</b></div>
 <div className="tool-body"><div className="tool-options"><h3>Planting Tool</h3><p>Pick a route. On the right, you’ll see the steps and what you’ll get.</p>{routes.map((r,i)=><button className={selected===i?'route selected':'route'} onClick={()=>onSelect(i)} key={r.name}><img src={image(['garden.jpg','garden-alt.jpg','flower.jpg','plant.jpg'][i])} alt=""/><span><b>{r.name}</b><small>{r.desc}</small></span><span className="radio-dot"/></button>)}<small className="tool-foot">You can return to this choice anytime. Your progress is saved.</small></div><div className="tool-steps"><b>{routes[selected].name} · {routes[selected].steps.length} steps</b><ol>{routes[selected].steps.map(s=><li key={s}>{s}</li>)}</ol><small>You’ll get a border design, a plant list, and a bloom calendar.</small><button onClick={onContinue}>Choose this route</button></div></div>
 </div>
}
// Concept inventory. Replace sample prices when the shop feed is connected.
const plants=Array.from({length:3},()=>({
 name:'Culver’s Root',price:'€3.60',photo:'plant.jpg',hover:'plant-hover.png',filled:4
}))
function PlantCard({index,count,onChange}:{index:number,count:number,onChange:(delta:number)=>void}){
 const plant=plants[index]
 return <article className={'plant-card plant-'+index} aria-label={plant.name}>
  <img className="peg" src={image('peg-small.png')} alt=""/>
  <div className="card-head"><span>{plant.name}</span><strong>{plant.price}</strong></div>
  <div className="plant-photo">
   <img decoding="async" src={image(plant.photo)} alt="Purple Culver’s root in bloom"/>
   <img decoding="async" className="plant-hover" src={image(plant.hover)} alt=""/>
   <div className="plant-icons">{['Icon.svg','Icon-1.svg','Icon-2.svg'].map((icon,i)=>
    <span key={icon}><img src={image(icon)} alt={['Sun','Partial shade','Cloud'][i]}/></span>)}</div>
  </div>
  <div className="rating" aria-label={plant.filled+' out of 12'}>
   {Array.from({length:12},(_,i)=><i key={i} className={i<plant.filled?'filled':''}/>)}
  </div>
  <div className="card-actions">
   <button onClick={()=>onChange(1)}>{count?'Add another':'Add To Cart'}</button>
   <button className="quantity" disabled={!count} aria-label={count+' in cart, remove one'} onClick={()=>onChange(-1)}>
    <span aria-live="polite">{count||1}</span>
   </button>
  </div>
 </article>
}
function GardenProgress({index}:{index:number}){
 return <div className="garden-progress garden-controls" role="progressbar"
  aria-label="Planting Tool" aria-valuemin={1} aria-valuemax={gardenScenes.length}
  aria-valuenow={index+1} aria-valuetext={`${index+1} of ${gardenScenes.length} — ${gardenScenes[index].name}`}>
  {gardenScenes.map((scene,i)=><span key={scene.at} data-step={i===index?'current':i<index?'past':'next'}/>)}
 </div>
}
function App(){
 const [route,setRoute]=useState(0),[dialog,setDialog]=useState(false),[step,setStep]=useState(false);
 const [counts,setCounts]=useState(()=>plants.map(()=>0));
 const [gardenIndex,setGardenIndex]=useState(-1);
 const gardenIndexRef=useRef(-1);
 const story=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),mini=useRef<HTMLSpanElement>(null),gardenFrame=useRef<HTMLDivElement>(null);


 const [headerReady,setHeaderReady]=useState(false);

 const header=useRef<HTMLElement>(null), shadow=useRef<HTMLDivElement>(null);
 const [headerMode,setHeaderMode]=useState<'hero'|'intro'|'garden'|'collection'>('hero');
 const headerModeRef=useRef(headerMode);
 useEffect(()=>{
  const ready=window.setTimeout(()=>setHeaderReady(true),1050);
  return()=>clearTimeout(ready);
 },[]);
 const photoIndex=Math.max(0,gardenIndex);
 const scene=gardenScenes[photoIndex];
 const hero=useRef<HTMLElement>(null),garden=useRef<HTMLElement>(null),collection=useRef<HTMLElement>(null),rail=useRef<HTMLDivElement>(null),intro=useRef<HTMLElement>(null);
 const openDemo=()=>{setStep(false);setDialog(true)};
 useEffect(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const lenis=reduce?null:new Lenis({autoRaf:true,lerp:.085,smoothWheel:true,anchors:false,prevent:el=>!!el.closest('.modal-backdrop')});
 smoothScroll=lenis;
 const nodes=document.querySelectorAll('.reveal');
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12}); nodes.forEach(n=>observer.observe(n));
 let frame=0; const clamp=(x:number)=>Math.max(0,Math.min(1,x));
 const swing=createCardSwing();
 let lastIntro=-Infinity;
 const progress={lastRead:-1,lastTravel:-1,lastExpand:-1};
 let lastScroll=NaN,lastWidth=0,lastHeight=0;

 const update=()=>{frame=0;const vh=window.innerHeight;
 const changed=lastScroll!==window.scrollY||innerWidth!==lastWidth||vh!==lastHeight;
 lastScroll=window.scrollY;lastWidth=innerWidth;lastHeight=vh;
 if(changed&&story.current&&stage.current&&mini.current&&gardenFrame.current){
 const root=story.current, view=stage.current.getBoundingClientRect();
 const rootRect=root.getBoundingClientRect();
 const p=Math.max(-1,Math.min(8.48,-rootRect.top/view.height));
 const smooth=(v:number)=>{v=clamp(v);return v*v*(3-2*v)};
 // Scrolling activates a timed line-by-line entrance; scene geometry still tracks scroll.
 const heroProgress=clamp(window.scrollY/(hero.current?.offsetHeight||vh));
 if(p<2.58||lastIntro<2.58){
 const firstLine=clamp((p+.45)/.43),firstLine2=clamp((p+.02)/.40);
 const firstExit=smooth((p-.58)/.24);
 const secondLine=clamp((p-.82)/.31),secondLine2=clamp((p-1.13)/.35);
 const t=clamp((p-1.48)/.85);
 // Open along the baseline first, then reveal the height of the garden.
 const widthProgress=smooth(t);
 const heightProgress=smooth(t*t*(1.72-.72*t));
 const copyExit=smooth((t-.04)/.31);
 // Let the texture develop after the first line starts, over the same cream as the hero.
 const paper=reduce?Number(p>=-.43):smooth((p+.38)/.67);
 const gardenIn=smooth((p-2.29)/.04);
 const style=stage.current.style;
 const flowerOpen=reduce?1:smooth((p+.26)/.34);
 const gardenOpen=reduce?1:smooth((p-.94)/.32);
 style.setProperty('--flower-open',String(flowerOpen));
 style.setProperty('--garden-open',String(gardenOpen));
 style.setProperty('--tablet-y',reduce?'0%':(104*(1-smooth((p-2.19)/.38)))+'%');
 const a=mini.current.getBoundingClientRect(),b=gardenFrame.current.getBoundingClientRect();
 // A fast scroll can reach the garden before the line finishes sliding in.
 const line=mini.current.parentElement;
 const motion=line&&p<2.33?getComputedStyle(line).transform:'none';
 const lineY=motion==='none'?0:new DOMMatrixReadOnly(motion).m42;

 style.setProperty('--paper-alpha',String(paper));
 style.setProperty('--paper-reach',(paper*160-60)+'%');
 stage.current.dataset.textPhase=p>=-.43&&p<.82?'first':p>=.82?'second':'none';
 garden.current?.setAttribute('data-ready',String(p>=2.33));
 style.setProperty('--first-line-1',String(reduce?1:firstLine));
 style.setProperty('--first-line-2',String(reduce?1:firstLine2));
 style.setProperty('--second-line-1',String(reduce?1:secondLine));
 style.setProperty('--second-line-2',String(reduce?1:secondLine2));
 style.setProperty('--first-accent',String(smooth((p-.35)/.20)));
 style.setProperty('--second-accent',String(smooth((p-1.43)/.17)));
 style.setProperty('--intro-first',String(1-firstExit));
 style.setProperty('--intro-second',String((p>=.82?1:0)*(1-copyExit)));
 style.setProperty('--intro-visible',String(1-gardenIn));
 stage.current.dataset.opening=String(p>=1.48);
 style.setProperty('--garden-controls',String(smooth((p-2.33)/.21)));
 style.setProperty('--garden-pointer',p>2.33?'auto':'none');
 style.setProperty('--intro-pointer',p<2.33?'auto':'none');
 if(garden.current)garden.current.inert=p<2.33;
 if(intro.current)intro.current.inert=p>=2.33;
 // Reveal the actual garden through the inline slot. Its image never changes size.
 const left=Math.max(0,a.left-b.left),right=Math.max(0,b.right-a.right);
 const top=Math.max(0,a.top-lineY-b.top),bottom=Math.max(0,b.bottom-a.bottom+lineY);
 const X=1-widthProgress,Y=1-heightProgress;
 const radius=a.height*.25*X;
 const frame=gardenFrame.current.style;
 const inset=`${top*Y}px ${right*X}px ${bottom*Y}px ${left*X}px`;
 const corner=`calc(${radius}px + var(--radius) * ${widthProgress})`;
 frame.setProperty('--slot-inset',inset);
 frame.setProperty('--slot-corner',corner);
 frame.setProperty('--slot-stroke',String(1-smooth(t/.34)));
 frame.clipPath=t===1?'none':`inset(${inset} round 0 ${corner} 0 ${corner})`;
 style.setProperty('--part-left',-left*widthProgress+'px');
 style.setProperty('--part-right',right*widthProgress+'px');
 style.setProperty('--part-up',-top*heightProgress+'px');
 // Fixed navigation has its own scroll-linked folding panel, not a scene copy.
 }
 lastIntro=p;
 shadow.current?.style.setProperty('--shadow-entrance',String(reduce?1:smooth((p+.94)/.45)));
 const exitGarden=smooth((vh-rootRect.bottom)/(vh*.52));
 // Both ends of the fixed header share a single inset. Travel with the scene,
 // without changing the size of the logo or navigation itself.
 const heroInset=1-smooth((heroProgress-.08)/.72);
 const gardenInset=smooth((p-1.72)/.61)*(1-exitGarden);
 const headerInset=Math.max(heroInset,gardenInset);
 header.current?.style.setProperty('--header-frame',String(reduce?Number(headerInset>=.5):headerInset));
 const mode=heroProgress<.012?'hero':p>=2.33&&exitGarden<.35?'garden':rootRect.bottom<vh?'collection':'intro';
 if(mode!==headerModeRef.current){headerModeRef.current=mode;setHeaderMode(mode);}
 const idx=p<2.33?-1:sceneAt(p);
 if(idx!==gardenIndexRef.current){gardenIndexRef.current=idx;setGardenIndex(idx);}
 }
 if(collection.current&&rail.current&&updateCollection(collection.current,rail.current,reduce,swing,progress,changed,header.current)) scroll();
 };
 const scroll=()=>{if(!frame)frame=requestAnimationFrame(update)};update();
 window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);
 document.fonts.ready.then(()=>{lastScroll=NaN;scroll()});
 return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);lenis?.destroy();if(smoothScroll===lenis)smoothScroll=null;};
 },[]);
 useEffect(()=>{if(!dialog)return; const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setDialog(false)};document.addEventListener('keydown',onKey);return()=>document.removeEventListener('keydown',onKey)},[dialog]);
 useEffect(()=>{if(dialog)smoothScroll?.stop();else smoothScroll?.start();return()=>{smoothScroll?.start()};},[dialog]);
 return <>
 <div ref={shadow} className="fixed-paper-shadow" aria-hidden="true"/>
 <div className="site-grain" aria-hidden="true"/>
 <Header headerRef={header} expanded={headerReady&&(headerMode==='hero'||headerMode==='garden')} leaf explore={headerMode==='garden'&&photoIndex!==0} onDemo={openDemo}/>
 <main>
 <section id="home" ref={hero} className="hero-wrap">
 <div className="scene hero-scene"><HeroMedia/><HeroBlur/>
 <div className="hero-copy"><h1><span>Your planting</span><br/><Ring>reimagined.</Ring></h1><p>Bring your dream garden to life with an intuitive design tool.</p></div><button className="cta hero-cta" onClick={openDemo}>Start planting <span>⟶</span></button></div>
 </section>
 <section id="insights" className="planting-story" ref={story}>
 <div ref={stage} className="story-viewport">
 <section ref={intro} className="paper-section introduction story-intro">
 <h2 className="intro-title intro-first"><span className="intro-line line-one">Every <em>beautiful</em> garden <span className="flower-window"><img src={image('intro-flower.png')} alt="Orange flower"/></span> begins</span><span className="intro-line line-two">with the right plants in the right place.</span></h2>
 <h2 className="intro-title intro-second"><span className="intro-line line-one">Meet our Planting Tool — a smarter way to</span><span className="intro-line line-two"><span className="before-window">design and bring</span> <span ref={mini} className="garden-mini" role="img" aria-label="Flower garden"/> <span className="after-window"><em>your garden</em> to life.</span></span></h2>
 </section>
 <section id="gardens" ref={garden} className="garden-wrap story-garden"><div ref={gardenFrame} className="scene garden-scene">
 {gardenScenes.map((g,i)=><img key={i} decoding="async" className={'scene-image garden-image garden-layer '+(i===photoIndex?'active':'')} src={image(g.photo)} alt={i===photoIndex?'Garden planting preview':''} aria-hidden={i!==photoIndex}/>)}
 <GardenReveal index={photoIndex}/>
 <GardenProgress index={photoIndex}/>
 <PlantingArea index={gardenIndex}/>
 <div className="progressive-shade garden-tone" aria-hidden="true"/>
 {gardenIndex>=0&&<GardenNotes key={gardenIndex} index={gardenIndex}/>}
 <div className="tablet garden-controls"><img className="tablet-body" src={image('tablet.png')} alt="Tablet on a wooden tree stump"/><div className="tablet-screen">
 <PlantingPreview selected={photoIndex} active={gardenIndex>=0}/>
 </div></div>
 {chapters.map((g,i)=><React.Fragment key={i}><h2 aria-hidden={i!==scene.chapter} className={'garden-title garden-caption garden-controls '+(i===scene.chapter?'active':'')}>{g.title[0]}<br/>{g.title[1]}</h2><p aria-hidden={i!==scene.chapter} className={'garden-description garden-caption garden-controls '+(i===scene.chapter?'active':'')}>{g.description[0]}<br/>{g.description[1]}</p></React.Fragment>)}
 </div></section>
 </div></section>
 <section id="plants" ref={collection} className="collection" style={{"--collection-height":collectionHeight} as React.CSSProperties}>
 <div className="paper-section collection-sticky">
 <h2 className="collection-title"><span className="intro-line line-one">Find the right plants for</span><span className="intro-line line-two">every corner of <Ring>your garden.</Ring></span></h2>
 <div className="cards-window"><div ref={rail} className="cards-rail">
 <div className="rope-reveal"><img className="rope" src={image('rope.png')} alt=""/></div>
 {plants.map((_,i)=><PlantCard key={i} index={i} count={counts[i]} onChange={delta=>setCounts(c=>c.map((n,j)=>j===i?Math.max(0,n+delta):n))}/>)}
 </div></div>
 <p className="collection-description"><span className="intro-line line-one">Explore over 14,000 plants, discover their unique</span><span className="intro-line line-two">characteristics and find the perfect match for your garden.</span></p>
 <Curiosity find={()=>{setRoute(3);openDemo()}}/>
 </div></section>
 {dialog&&<div className="modal-backdrop" onClick={()=>setDialog(false)}><div className="dialog" role="dialog" aria-modal="true" aria-label="Planting tool preview" onClick={e=>e.stopPropagation()}><button autoFocus className="close" aria-label="Close" onClick={()=>setDialog(false)}>×</button>{step?<div className="demo-confirm"><h2>{routes[route].name}</h2><p>This is an interactive concept preview. Your selected route is ready to explore in the full planting tool.</p><button className="cta" onClick={()=>setStep(false)}>Back to routes</button></div>:<ToolInterface large selected={route} onSelect={setRoute} onContinue={()=>setStep(true)}/>}</div></div>}
 </main></>
}
createRoot(document.getElementById('root')!).render(<App/>);
