import {FooterGarden} from './FooterGarden'
import {useEffect,useRef,useState} from 'react'
import {Sprig} from './Sprig'
import {InkPlus} from './PenIcons'
import './page-end.css'

const questions=[
 ["How does Tuindirigent work?","Discover how a thoughtful planting plan can transform an empty space into a garden full of life."],
 ["Do I need any gardening experience?","Not at all. Whether you're planting your first flower bed or redesigning an entire garden, Tuindirigent guides you through every step."],
 ["Can I try Tuindirigent for free?","Yes! You can create your first two planting plans for free and discover what Tuindirigent can do for your garden."],
 ["How are plants selected for my garden?","Plant recommendations are based on your garden's conditions, sunlight, personal preferences and the characteristics of each plant."],
 ["What is included in my planting plan?","Your plan includes a planting design, a personalised plant list and a flowering calendar to help you enjoy your garden throughout the seasons."],
 ["Is Tuindirigent suitable for professionals?","Absolutely. Tuindirigent is designed for both garden enthusiasts and landscaping professionals who want to simplify their planting design process."],
 ["Can I change my planting design?","Your garden should feel like yours. You can explore different planting ideas and refine your design to match your vision."]
]

type Actions={jump:(id:string)=>void;demo:()=>void;find:()=>void}
export function PageEnd({jump,demo,find}:Actions){
 const [active,setActive]=useState(0)
 // Every question that has been opened keeps its flower on the stem.
 const [bloomed,setBloomed]=useState([0])
 const [grown,setGrown]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 function toggle(i:number){
  setActive(active===i?-1:i)
  setBloomed(list=>list.includes(i)?list:[...list,i])
 }
 const faq=useRef<HTMLElement>(null)
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){
    entry.target.classList.add('in-view')
    observer.disconnect()
   }
  },{rootMargin:'0px 0px -24% 0px'})
  observer.observe(faq.current!)
  if(location.hash==='#faq')faq.current?.scrollIntoView({behavior:'instant'})
  return ()=>observer.disconnect()
 },[])
 return <div className="page-end">
  <section id="faq" ref={faq} aria-labelledby="questions-title">
   <div className="faq-layout">
    <h2 id="questions-title" onTransitionEnd={e=>{if((e.target as Element).matches('.head-grow'))setGrown(true)}}>Your Answer To<br/>Popular Questions<span>.<Sprig questions open={grown?bloomed.join():''}/></span></h2>
    <div className="questions">
     {questions.map(([label,answer],i)=><div className="question" key={label}>
      <h3><button aria-expanded={active===i} aria-controls={'answer-'+i} onClick={()=>toggle(i)}>{label}<i aria-hidden="true"><InkPlus/></i></button></h3>
      <div id={'answer-'+i} className="answer" aria-hidden={active!==i}><div><p>{answer}</p></div></div>
     </div>)}
    </div>
   </div>
  </section>
  <footer>
   <div className="footer-stage"><div className="footer-main">
    <h2>Let your garden<br/>tell its story.</h2>
    <FooterGarden/>
    <nav aria-label="Footer">
     <div><h3>Explore</h3>
      <button onClick={demo}>Planting tool</button>
      <button onClick={find}>Find a plant</button>
      <button onClick={()=>document.querySelector<HTMLDialogElement>('.book-preview')?.showModal()}>Encyclopedia</button>
     </div>
     <div><h3>Company</h3><button onClick={()=>jump('about')}>About us</button><a href="https://www.tuindirigent.nl/contact-us">Contact</a><button onClick={()=>jump('faq')}>FAQ</button></div>
     <div><h3>Follow Us</h3><a href="https://www.instagram.com/tuindirigent/">Instagram</a><span>Pinterest</span></div>
    </nav>
   </div>
   <div className="footer-base">
    <span>© Tuindirigent 2026</span>
    <span><a href="https://www.tuindirigent.nl/privacy-policy">Privacy policy</a> · <a href="https://www.tuindirigent.nl/voorwaarden">Terms</a></span>
    <button onClick={()=>jump('home')}>Back to top ↑</button>
   </div>
   </div>
  </footer>
 </div>
}
