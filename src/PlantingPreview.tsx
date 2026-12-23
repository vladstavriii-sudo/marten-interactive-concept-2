import FieldDrawing from './FieldDrawing';
import type {ArtName} from './photoDrawings';

export const chapters=[
 {title:['Designed','by experts.'],description:['Explore professional planting','designs for your garden.']},
 {title:['See your garden','transformed.'],description:['Compare three designer borders','and an AI-generated design.']},
 {title:['Tailored to','your space.'],description:['Create a planting plan based on','your exact garden dimensions.']},
 {title:['Find your','perfect plants.'],description:['Get planting advice or search','by colour, height and light.']}
];
// Coordinates refer to the original garden image at 480 x 319, before cropping.
type Pin=[number,number,string,string,ArtName];
const tree:Pin=[272,124,'Garden tree','The tree marks the far end of the lawn.','tree'];
const lawn:Pin=[139,213,'Lawn','Keep the centre open for a clear path through the garden.','lawn'];
const empty:Pin[]=[[165,169,'House border','The narrow bed runs alongside the terrace.','bedHouse'],[365,215,'Planting area','The curved bed follows the edge of the slide.','bedSlide'],lawn];
const lavender:Pin[]=[[177,160,'Lavender','A low purple border follows the terrace.','lavender'],[337,182,'Purple alliums','Tall flower heads rise above the softer planting.','allium'],[389,220,'White daisies','Small white flowers brighten the front of the bed.','daisy']];
export const gardenScenes:{chapter:number;photo:string;name:string;points:Pin[];at:number}[]=[
 {at:0,chapter:0,photo:'garden-aligned-0.jpg',name:'Planting Tool',points:lavender},
 {at:2.98,chapter:1,photo:'garden-aligned-1.jpg',name:'Select the planting area',points:empty},
 {at:3.58,chapter:1,photo:'design-1.jpg',name:'Designer 1',points:[[166,155,'Pink bistort','Pink flower spikes soften the terrace edge.','bistort'],[347,154,'Yellow phlomis','Upright yellow blooms add height to the border.','phlomis'],[361,211,'Blue sea holly','Blue flower heads contrast with the yellow blooms.','seaHolly']]},
 {at:4.16,chapter:1,photo:'design-2.jpg',name:'Designer 2',points:[[173,149,'White gaura','Airy white flowers frame the terrace.','gaura'],[323,199,'Pink alliums','Round blooms repeat across the border.','pompon'],[375,179,'White gaura','Light stems stand above the lower foliage.','gaura']]},
 {at:4.74,chapter:1,photo:'design-3.jpg',name:'Designer 3',points:lavender},
 {at:5.32,chapter:1,photo:'design-ai.jpg',name:'AI-generated design',points:[[178,159,'Mixed border','Low planting traces the curve of the lawn.','mixed'],tree,[365,202,'Ornamental grasses','Fine foliage catches the light beside the slide.','grass']]},
 {at:6,chapter:2,photo:'garden-aligned-2.jpg',name:'Made-to-measure plan',points:[[161,173,'Terrace edge','Start measuring where the paving meets the soil.','terrace'],[279,150,'Rear boundary','The hedge defines the back of the garden.','boundary'],[331,202,'Open soil','Use the available width to plan spacing.','soil']]},
 {at:6.94,chapter:3,photo:'garden-aligned-3.jpg',name:'Plant inspiration & advice',points:[[180,156,'Existing border','Use the colours here to guide new planting.','mixed'],tree,[363,207,'Open border','Choose companion plants for the unplanted bed.','bedSlide']]},
 {at:7.66,chapter:3,photo:'garden-aligned-1.jpg',name:'Find suitable plants',points:empty}
];
export const sceneAt=(p:number)=>gardenScenes.reduce((n,s,i)=>p>=s.at?i:n,0);

export default function PlantingPreview({selected,active=true}:{selected:number;active?:boolean}){
 return <div className="ink-sheet">
 <h3 key={selected}>{gardenScenes[selected].name}</h3>
 <FieldDrawing index={active?selected:-1}/>
 </div>
}
