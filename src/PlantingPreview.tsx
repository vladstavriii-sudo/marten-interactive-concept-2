import FieldDrawing from './FieldDrawing';
import type {ArtName} from './photoDrawings';

export const chapters=[
 {title:['Designed','by experts.'],description:['Explore professional planting','designs for your garden.']},
 {title:['See your garden','transformed.'],description:['Compare three designer borders','and an AI-generated design.']},
 {title:['Tailored to','your space.'],description:['Create a planting plan based on','your exact garden dimensions.']},
 {title:['Plant inspiration','& advice.'],description:['Get plant suggestions that','match your preferences.']}
];
// Coordinates refer to the original garden image at 480 x 319, before cropping.
type Pin=[number,number,string,string,ArtName];
const lawn:Pin=[139,213,'Lawn','Keep the centre open for a clear path through the garden.','lawn'];
const empty:Pin[]=[[165,169,'House border','The narrow bed runs alongside the terrace.','bedHouse'],[365,215,'Planting area','The curved bed follows the edge of the slide.','bedSlide'],lawn];
const lavender:Pin[]=[[177,160,'Lavender','A low purple border follows the terrace.','lavender'],[337,182,'Purple alliums','Tall flower heads rise above the softer planting.','allium'],[389,220,'White daisies','Small white flowers brighten the front of the bed.','daisy']];
export const gardenScenes:{chapter:number;photo:string;name:string;points:Pin[];at:number}[]=[
 {at:0,chapter:0,photo:'garden-aligned-0.jpg',name:'Planting Tool',points:lavender},
 {at:2.86,chapter:1,photo:'garden-aligned-1.jpg',name:'Select the planting area',points:empty},
 {at:3.3,chapter:1,photo:'design-1.jpg',name:'Designer 1',points:[[166,155,'Pink bistort','Pink flower spikes soften the terrace edge.','bistort'],[347,154,'Yellow phlomis','Upright yellow blooms add height to the border.','phlomis'],[361,211,'Blue sea holly','Blue flower heads contrast with the yellow blooms.','seaHolly']]},
 {at:3.66,chapter:1,photo:'design-2.jpg',name:'Designer 2',points:[[173,149,'White gaura','Airy white flowers frame the terrace.','gaura'],[323,199,'Pink alliums','Round blooms repeat across the border.','pompon'],[375,179,'White gaura','Light stems stand above the lower foliage.','gaura']]},
 {at:4.02,chapter:1,photo:'design-3.jpg',name:'Designer 3',points:lavender},
 {at:4.38,chapter:1,photo:'design-ai.jpg',name:'AI-generated design',points:[[178,159,'Mixed border','Low planting traces the curve of the lawn.','mixed'],[365,202,'Ornamental grasses','Fine foliage catches the light beside the slide.','grass']]},
 {at:4.74,chapter:2,photo:'garden-aligned-1.jpg',name:'Made-to-measure plan',points:[[207,173,'Open soil','Use the available width to plan spacing.','soil']]},
 {at:5.24,chapter:3,photo:'garden-aligned-3.jpg',name:'Plant inspiration & advice',points:[[180,156,'Existing border','Use the colours here to guide new planting.','mixed'],[363,207,'Open border','Choose companion plants for the unplanted bed.','bedSlide']]}
];
// Scroll distance of the whole story, in screens. The section in style.css is one screen taller.
export const storyEnd=5.7;
export const sceneAt=(p:number)=>gardenScenes.reduce((n,s,i)=>p>=s.at?i:n,0);

export default function PlantingPreview({selected,active=true}:{selected:number;active?:boolean}){
 return <div className="ink-sheet">
 <h3 key={selected}>{gardenScenes[selected].name}</h3>
 <FieldDrawing index={active?selected:-1}/>
 </div>
}
