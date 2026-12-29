import discovery from './botanical/discovery.svg?raw'
import faq from './botanical/faq.svg?raw'

// Keep the exported outlines and individual ink marks intact.
export function Sprig({questions=false}:{questions?:boolean}){
 return <span aria-hidden="true" className={questions?'branch faq-branch':'branch sprig'}
  dangerouslySetInnerHTML={{__html:(questions?faq:discovery).replace('<svg ', '<svg preserveAspectRatio="none" ')}}/>
}
