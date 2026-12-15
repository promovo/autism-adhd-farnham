// Local landing pages share a design and clinically consistent service information.
const locations=[
  [
    "surrey",
    "Surrey",
    "surrey",
    "Guildford, Godalming, Haslemere and Woking",
    "Families and adults across Surrey can access our independent Farnham clinic. If you are choosing between autism, ADHD and combined assessments, our clinicians can help identify the appropriate pathway before you travel.",
    "For younger children, discuss sensory preferences, communication needs and any practical arrangements for the visit in advance.",
    "Can I access your clinic from anywhere in Surrey?",
    "Yes. All in-person appointments take place in Farnham, and we welcome people from across Surrey and the UK."
  ],
  [
    "hampshire",
    "North Hampshire",
    "hampshire",
    "Aldershot, Farnborough and Fleet",
    "Our Farnham clinic is close to the North Hampshire border. We welcome people travelling across the county boundary for autism, ADHD and combined assessments.",
    "If you are considering both autism and ADHD, explore the combined pathway before completing your pre-booking form. A detailed written report can be shared with your GP or education provider; their own procedures determine how it is used.",
    "Do you have a clinic in Hampshire?",
    "Our clinic is in Farnham, Surrey, rather than at a separate Hampshire location. We welcome clients from North Hampshire."
  ],
  [
    "guildford",
    "Guildford",
    "surrey",
    "Guildford and the surrounding area",
    "For adults and families in Guildford, our Farnham clinic provides face-to-face assessment appointments. If you are a student or working adult, a comprehensive report may help you discuss reasonable adjustments with your university or employer.",
    "For children, discuss information from home and education settings with the team. This helps the clinicians understand needs across different environments.",
    "Can I use my report when discussing university support in Guildford?",
    "You can share your report with your university or employer. Check their own evidence requirements, as an assessment does not guarantee eligibility for adjustments."
  ],
  [
    "godalming",
    "Godalming",
    "surrey",
    "Godalming and nearby villages",
    "Parents travelling from Godalming can discuss developmental concerns before booking, particularly when a child is approaching nursery or primary school age. The under-five pathway offers a joint face-to-face appointment with specialist clinicians.",
    "For families arranging time away from school or work, ask about the expected appointment arrangements before travelling. Bring relevant developmental or educational information as requested by the clinic.",
    "Can children under five from Godalming be assessed?",
    "Yes. Our specialist autism assessment pathway is available for children aged 2–4. ADHD and combined assessments are available from age five."
  ],
  [
    "haslemere",
    "Haslemere",
    "surrey",
    "Haslemere and the surrounding area",
    "For families travelling from Haslemere, we offer a calm clinic setting in Farnham. Discuss any sensory, communication or mobility needs with the clinic before attending so the team can consider suitable arrangements.",
    "Adults considering an assessment later in life can explore the adult autism, ADHD and combined pathways. Pre-booking information helps clinicians advise on the next step.",
    "Can I request adjustments before travelling from Haslemere?",
    "Please contact the clinic to discuss any communication, sensory or access needs. We will discuss your individual requirements and available arrangements."
  ],
  [
    "woking",
    "Woking",
    "surrey",
    "Woking and surrounding communities",
    "People travelling from Woking can enquire directly about adult or child assessment pathways. Where autism and ADHD are both being considered, our combined assessment pathway may be appropriate.",
    "Before making travel arrangements, complete the relevant pre-booking form so the clinicians can review the information and advise on the appropriate next steps. Check assessment fees and inclusions before booking.",
    "Can I enquire about a combined autism and ADHD assessment from Woking?",
    "Yes. Combined assessments are available for adults and children aged five and over, subject to clinical suitability. All in-person appointments take place in Farnham."
  ],
  [
    "aldershot",
    "Aldershot",
    "hampshire",
    "Aldershot and surrounding communities",
    "Aldershot is close to Farnham across the Surrey–Hampshire border. Our in-person clinic is accessible to families and adults seeking specialist private assessment without needing to travel to a separate Hampshire clinic.",
    "Our in-house consultant neurodevelopmental paediatricians are part of the multidisciplinary team. This is particularly relevant for families with younger children or additional developmental and medical needs.",
    "Where will my appointment take place if I live in Aldershot?",
    "At our Farnham clinic, The Annexe, 3 Leigh Lane, GU9 8HP. Use the directions link to plan your visit."
  ],
  [
    "farnborough",
    "Farnborough",
    "hampshire",
    "Farnborough and surrounding communities",
    "Adults from Farnborough can explore specialist autism and ADHD assessment pathways, including cases where differences have been recognised later in life. A clinical assessment considers developmental history and the individual's presentation.",
    "The comprehensive written report sets out assessment findings and recommendations. If ADHD medication is something you wish to explore, we do not prescribe but can signpost to independent private prescribers where appropriate.",
    "Can I seek an adult ADHD assessment if I live in Farnborough?",
    "Yes. Our adult ADHD pathway includes face-to-face clinical assessment and a comprehensive written report. We do not prescribe ADHD medication."
  ],
  [
    "fleet",
    "Fleet",
    "hampshire",
    "Fleet and the surrounding area",
    "Families travelling from Fleet can consider child autism, ADHD or combined assessments, including ADHD and combined pathways from age five. Our team considers information about development and everyday experiences.",
    "Following assessment, the written report may support discussions with school or other professionals. Optional post-assessment advice is available separately for families wishing to explore further practical support.",
    "Can my child's assessment report be shared with school in Fleet?",
    "Yes. You can share the report with education professionals. The school or relevant authority determines how it is used within its own support processes."
  ]
];
const pathFor=slug=>'/autism-adhd-assessments-'+slug;
const map='https://www.google.com/maps/search/?api=1&amp;query=Autism%20Assessments%20Farnham&amp;query_place_id=ChIJI6on1B0tdEgRGyBduzPQizM';
const link=(slug,label)=>'<a href="'+pathFor(slug)+'" data-link>'+label+'</a>';
const btn=(path,label)=>'<a class="btn" href="'+path+'" data-link>'+label+'</a>';
const fa=(q,a)=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>';
export const locationPages=Object.fromEntries(locations.map(([slug,name,region,coverage,local1,local2,q,answer])=>{
 const county=locations.find(x=>x[0]===region);const isCounty=slug===region;
 const nearby=locations.filter(x=>x[2]===region&&x[0]!==region&&x[0]!==slug);
 const related=[...(isCounty?[]:[county]),...nearby];
 const path=pathFor(slug);const title='Private Autism & ADHD Assessments '+(slug==='surrey'?'in ':'near ')+name+' | Farnham';
 const description='Private face-to-face autism, ADHD and combined assessments for adults and children from '+name+' at our Farnham clinic. Typical wait 1–3 weeks; view pathways and fees.';
 const main='<section class="page-hero location-hero"><div class="breadcrumbs"><a href="/" data-link>Home</a> / '+(isCounty?name:link(region,county[1])+' / '+name)+'</div><div class="eyebrow">Serving '+name+' · Farnham assessment clinic</div><h1>Autism & ADHD Assessments '+(slug==='surrey'?'in ':'near ')+name+'</h1><p>Specialist face-to-face autism, ADHD and combined assessments for adults, children and young people from '+coverage+'. All clinic appointments take place in Farnham.</p><div class="location-actions">'+btn('/free-consultation','Book a free consultation')+btn('/fees','View fees')+'</div></section>'+
 '<section class="section location-section location-pathways"><div class="section-lead"><div class="eyebrow">Autism & ADHD assessment pathways · '+name+'</div><h2>Find the right assessment pathway</h2><p>Our multidisciplinary team provides autism assessments from age two, and ADHD and combined assessments from age five.</p></div><div class="location-cards">'+[
 ['Adult assessments','Autism, ADHD and combined pathways for adults, including later recognition and masking.','/adult-assessments','Explore adult assessments','<img class="editorial-image" src="/images/site/adult-assessment.webp" alt="Illustration of an adult assessment consultation" loading="lazy" decoding="async">'],
 ['Child & young person assessments','Autism, ADHD and combined pathways for children and young people.','/child-young-person-assessments','Explore child assessments','<img class="editorial-image" src="/images/site/child-assessment.webp" alt="Illustration of a child and young person assessment" loading="lazy" decoding="async">'],
 ['Early years autism assessments','Joint face-to-face autism assessment for children aged 2–4 with a paediatrician and speech and language therapist.','/autism-assessment-under-fives','Explore early years','<img class="editorial-image" src="/images/why-choose/personalised-process.webp" alt="Child taking part in an individual activity with clinician guidance" loading="lazy" decoding="async">']
 ].map(([heading,copy,url,label,photo])=>'<article class="location-card">'+photo+'<div class="location-card-copy"><h3>'+heading+'</h3><p>'+copy+'</p>'+btn(url,label)+'</div></article>').join('')+'</div></section>'+
 '<section class="section location-section location-visit"><div class="location-split"><div><div class="eyebrow">Travelling from '+name+'</div><h2>Planning your assessment from '+name+'</h2><p>'+local1+'</p><p>'+local2+'</p><p>Our in-house consultant neurodevelopmental paediatricians and multidisciplinary clinicians provide specialist assessment and clinical expertise. Assessments are conducted in line with NICE guidelines.</p><a class="location-inline" href="/our-team" data-link>Meet our clinical team</a></div><aside class="location-clinic"><img class="editorial-image" src="/images/site/farnham-clinic.webp" alt="Autism and ADHD Assessments Farnham clinic in South Farnham, Surrey" loading="lazy" decoding="async"><div class="eyebrow">Farnham clinic · Welcoming clients from '+name+'</div><h3>One clinic, welcoming clients across the UK</h3><p>The Annexe, 3 Leigh Lane<br>Farnham, Surrey GU9 8HP</p><p>On-site parking is available. Please check your journey before attending.</p><a class="btn" href="'+map+'" target="_blank" rel="noopener noreferrer">Get directions</a><a class="location-inline" href="/contact" data-link>Contact the clinic</a></aside></div></section>'+
 '<section class="section faq location-section location-faq-section" data-topic-grouped="yes"><div class="section-lead"><div class="eyebrow">Autism & ADHD FAQs · '+name+'</div><h2>Frequently asked questions</h2><p>Helpful information for clients travelling from '+name+'.</p></div><div class="faq-topic-group faq-tone-light" role="group" aria-labelledby="local-faq-visit"><h2 id="local-faq-visit">Assessment appointments for clients from '+name+'</h2>'+fa(q,answer)+fa('How long is the waiting time?','Typically 1–3 weeks from enquiry to the in-person clinic assessment, subject to clinician and pathway availability.')+fa('What is included in my assessment?','All assessments include at least one face-to-face session and a comprehensive written report. Autism and combined assessments also include a 30-minute online diagnostic feedback call. <a href="/how-assessments-work" data-link>Read about the assessment process.</a>')+'</div><div class="faq-topic-group faq-tone-cream" role="group" aria-labelledby="local-faq-process"><h2 id="local-faq-process">Assessment process and booking</h2>'+fa('What assessment tools do you use?','Our clinicians choose recognised assessment tools according to the pathway and individual needs. Explore the <a href="/adult-adhd-assessment" data-link>adult ADHD</a> and <a href="/child-adhd-assessment" data-link>child ADHD</a> pages for more detail.')+fa('How do I start an enquiry?','Complete the relevant adult or child pre-booking form. Our clinicians typically review it within 1–2 working days, often sooner.')+'</div><div class="location-actions location-faq-actions">'+btn('/adult-pre-booking','Adult pre-booking')+btn('/child-pre-booking','Child pre-booking')+btn('/faq','More FAQs')+'</div></section>'+
 '<section class="section location-section location-related"><div class="section-lead"><div class="eyebrow">Local areas served · '+county[1]+'</div><h2>Other nearby areas</h2><p>We welcome clients from across the UK. Explore information for nearby communities.</p></div><div class="location-links">'+related.map(x=>link(x[0],x[1])).join('')+link(region==='surrey'?'hampshire':'surrey',region==='surrey'?'North Hampshire':'Surrey')+'</div></section>';
 return [path,{slug,name,region,title,description,main}];
}));
