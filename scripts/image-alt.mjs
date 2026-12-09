const roles={"Lisa Mayatt":"Clinical Director and Highly Specialist Speech and Language Therapist","Dr Gopal Venkat":"Consultant Neurodevelopmental Paediatrician","Dr Joseph Chukwu":"Consultant Neurodevelopmental Paediatrician","Dr Aimee Hayter":"Clinical Neuropsychologist","Dr Daniela Di Basilio":"Clinical Psychologist and Cognitive Behavioural Therapist","Nordette Small":"Highly Specialist ADHD Nurse","Karen Cooper":"Highly Specialist Speech and Language Therapist and Autism Specialist","Beccy Muggeridge":"Highly Specialist Speech and Language Therapist","Deepika Sharma":"Specialist Occupational Therapist","Jess Wilson":"Occupational Therapist","Sarah Grieve":"Specialist Speech and Language Therapy Assistant and Clinical Administrator"};
const descriptions={"1e4c48_a9c89c4ca40149bda7b52846b60470a5":"Adult assessment consultation illustration for the Farnham clinic","1e4c48_9664c65ab8164b88af06e5d6bd150ab1":"Child and young person assessment illustration for the Farnham clinic","9df129_89da401792f2406193c2bd6d42908174":"Autism and ADHD Assessments Farnham clinic in South Farnham, Surrey","9df129_2c0f16c9196b4758ae81172ece8199a6":"Calm consultation setting for the Farnham assessment service","9df129_5f815130a5a54154a6d84b03f59a7582":"Illustration accompanying information about demand avoidance (PDA)","1e4c48_a7551843cc234d0f9cf207effe2b11f9":"Speech Therapy Farnham logo","1e4c48_6e4874f00b294c42add7876f8644f89b":"Autism Assessments Farnham logo"};
export function optimise(s){
 return s.replace(/<img\b[^>]*>/gi,tag=>{
 const src=tag.match(/\bsrc="([^"]+)"/i)?.[1]||"";
 const alt=tag.match(/\balt="([^"]*)"/i)?.[1];
 let desc=Object.hasOwn(roles,alt)?alt+", "+roles[alt]+" at Autism Assessments Farnham":undefined;
 if(!desc){const id=Object.keys(descriptions).find(k=>src.includes(k));if(id)desc=descriptions[id];}
 if(!desc)return tag;
 const escaped=desc.replaceAll("&","&amp;").replaceAll('"',"&quot;");
 return alt===undefined?tag.replace(/>$/,` alt="${escaped}">`):tag.replace(/\balt="[^"]*"/i,()=>`alt="${escaped}"`);
 });
}
