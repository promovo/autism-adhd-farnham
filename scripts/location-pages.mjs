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
,
["uk","Across the UK","uk","families and adults travelling from across the United Kingdom","If you are travelling a long distance, contact the clinic before booking accommodation or transport. Each assessment includes an in-person appointment at Farnham, so ask the team how appointments are arranged for your pathway and whether additional visits may be needed.","For journeys involving flights, ferries or intercity trains, plan the onward journey to Farnham separately. Discuss accessibility, sensory needs and any breaks that may help before confirming your appointment.","Can I arrange a fully remote assessment from elsewhere in the UK?","No. Our pathways include at least one face-to-face appointment in Farnham. Please discuss your travel arrangements with the clinic before booking.","National travel planning","Use the clinic address to plan the final leg of your journey. If travelling by rail, check the full itinerary to Farnham using National Rail and allow time between connections. Confirm with the clinic before purchasing non-refundable travel."],
["south-east-england","South East England","south-east-england","people across South East England, including Surrey, Hampshire, Berkshire and West Sussex","Farnham sits close to the Surrey–Hampshire border. Families and adults from neighbouring counties can compare specialist assessment pathways and discuss suitability before making a journey.","If you are weighing up providers across the region, compare what is included in each pathway: in-person assessment, written report, professional expertise and feedback arrangements. Travel distance is one consideration alongside clinical suitability.","Which parts of South East England do you serve?","We welcome enquiries from Surrey, Hampshire, Berkshire, West Sussex and further afield. All clinic visits take place at our one Farnham location.","Regional travel planning","Road routes to Farnham connect with the A31 and the surrounding Surrey and Hampshire network. Rail options depend on your starting station; check the route to Farnham rather than a different town with a similar name."],
["berkshire","Berkshire","berkshire","Reading, Bracknell, Wokingham and surrounding Berkshire communities","Berkshire residents considering specialist autism or ADHD assessment can contact our Farnham clinic directly. For children, the team can advise which pre-booking information is relevant before arranging a visit.","For an adult assessment, consider gathering previous school reports or developmental information where available. The clinic can explain the relevant assessment pathway and its practical arrangements.","Can I travel from Berkshire for an assessment?","Yes. Appointments take place in Farnham, Surrey. Contact the clinic to confirm the assessment arrangements before travelling.","Travelling from Berkshire","From the Reading and Bracknell areas, compare routes towards Farnham through the Blackwater Valley or via the motorway network depending on your starting point and traffic. Check rail connections and the final onward journey to the clinic."],
["west-sussex","West Sussex","west-sussex","Chichester, Midhurst, Petworth and other West Sussex communities","West Sussex families can enquire about a specialist early-years autism assessment or an older child's autism, ADHD or combined pathway. The relevant pre-booking form helps the clinical team advise on next steps.","If a child has communication, sensory or developmental needs, discuss these ahead of the visit. Longer journeys may require extra time for breaks and a calm arrival.","Are there separate West Sussex clinic appointments?","No. Our face-to-face appointments are at the Farnham clinic. We welcome enquiries from West Sussex and can discuss your practical travel requirements.","Travelling from West Sussex","Depending on your starting point, check the routes north towards the A3, Hindhead or Haslemere and onward to Farnham. Rural roads and traffic can affect the journey, so check live directions before departure."],
["south-west-london","South West London","south-west-london","South West London, including Richmond, Kingston upon Thames, Wimbledon and nearby areas","Adults and families in South West London can explore specialist face-to-face assessment options outside the capital. The clinic can clarify which pathway is appropriate before you plan a visit.","If you are travelling from London with a child, ask about the appointment schedule and any access requirements. For adult assessments, bring relevant information as requested by the clinical team.","Is this a London clinic?","No. Our clinic is in Farnham, Surrey. We welcome London-based clients who can attend in person.","Travelling from London","South Western Railway services connect London Waterloo with Farnham on the Alton line; check your specific station and any changes. Allow for the onward journey from Farnham station to The Annexe."],
["camberley","Camberley","surrey","Camberley, Frimley and nearby Surrey Heath communities","Camberley families may find it useful to compare the child assessment pathways, particularly when both attention and communication differences are being explored.","Ask the clinical team how to share information from home, school or nursery before your appointment. The report can support discussions with relevant professionals.","Can families in Camberley book an early-years assessment?","Yes. Specialist autism assessment is available from age two at our Farnham clinic; ADHD and combined pathways are available from age five.","Travelling from Camberley","The A331 and A325 corridors connect the Surrey Heath and Blackwater Valley areas with Farnham. Check traffic and your exact destination at 3 Leigh Lane before leaving."],
["basingstoke","Basingstoke","hampshire","Basingstoke, Hook and nearby Hampshire communities","For families from Basingstoke, the pre-booking process helps clarify whether an autism, ADHD or combined assessment is most suitable. For younger children, the clinic offers the specialist under-five autism pathway.","Adults considering both autism and ADHD can compare the combined pathway and what is included before arranging travel.","Can I have a combined assessment if I live in Basingstoke?","Yes, subject to clinical suitability. Combined assessments are available for adults and children aged five and over at Farnham.","Travelling from Basingstoke","Check road routes via Hook and the A287 or alternatives depending on traffic. If travelling by rail, check connections to Farnham and allow time for changes."],
["alton","Alton","hampshire","Alton, Bentley and nearby East Hampshire villages","Families in Alton and the surrounding villages can enquire about in-person assessment at Farnham. Contact the team about any sensory or communication preferences before your appointment.","If you have concerns about a younger child's speech, language or interaction, explore the age two to four autism pathway and its joint specialist appointment.","Can I travel by train from Alton?","Alton and Farnham are on the same rail line. Check the timetable and plan the onward journey from Farnham station to the clinic.","Travelling from Alton","Farnham lies along the A31 corridor from Alton, and the Alton railway line also serves Farnham. Check road or rail conditions and confirm the clinic address before travel."],
["winchester","Winchester","hampshire","Winchester and central Hampshire communities","Winchester residents can enquire about specialist private autism, ADHD and combined assessment at Farnham. If comparing clinics, check the clinical expertise and what each assessment includes.","Before a longer journey, complete the relevant pre-booking form and confirm the appointment arrangements, including whether further appointments may be required.","Can adults from Winchester enquire?","Yes. The Farnham clinic welcomes adults as well as children and young people. Contact the team to discuss your pathway.","Travelling from Winchester","The A31 corridor runs from Winchester towards Alton and Farnham. Check current road conditions or compare rail connections before arranging your visit."],
["reading","Reading","berkshire","Reading and surrounding Berkshire communities","Adults in Reading who are exploring later recognition of autism or ADHD can compare the adult and combined pathways. Clinical assessment considers developmental history and current experiences.","If you need information for work or education, ask the relevant organisation about its evidence requirements. Assessment reports do not automatically guarantee adjustments or support.","Can I share the assessment report with my employer?","Yes. You can share your report with your employer or education provider. They decide how it is used within their processes.","Travelling from Reading","Compare road routes south towards Farnham using live directions, and check rail connections if you prefer public transport. Allow for the final journey from Farnham station."],
["bracknell","Bracknell","berkshire","Bracknell, Wokingham and nearby Berkshire communities","Families from Bracknell can explore child autism, ADHD and combined assessments. The assessment considers information across relevant settings, rather than a single questionnaire or observation.","If a school has already shared observations, ask the team which information to provide through the pre-booking process and how to prepare for your visit.","Do you assess children from Bracknell?","Yes. We welcome families from Bracknell to our Farnham clinic. The minimum age depends on the assessment pathway.","Travelling from Bracknell","Check directions towards the Blackwater Valley and Farnham, comparing routes based on your starting location. If using rail, check transfers and the final leg to the clinic."],
["petersfield","Petersfield","hampshire","Petersfield, Liss and nearby East Hampshire communities","Families from Petersfield seeking an assessment for a child can discuss the most suitable pathway before travelling. The early-years pathway includes joint specialist face-to-face assessment.","For older children, ask about the information needed from education settings and any adjustments that may help make the clinic visit more comfortable.","Can we discuss sensory needs before our appointment?","Yes. Please contact the clinic to discuss individual access, communication or sensory requirements before attending.","Travelling from Petersfield","Compare routes north via the A3 and A325 network towards Farnham. For rail travel, check connections rather than assuming the clinic is next to a station."],
["chichester","Chichester","west-sussex","Chichester and nearby West Sussex communities","People considering a private assessment from Chichester can explore adult, child and combined pathways in advance. Ask the clinical team about the expected appointment format before organising a longer trip.","For children, consider practical arrangements for time away from school and travel breaks. The clinic can discuss individual needs before you attend.","Will I need to travel to Farnham for my assessment?","Yes. All pathways include at least one face-to-face appointment in Farnham. Contact the clinic to confirm your appointment arrangements.","Travelling from Chichester","Check routes towards the A3 or through West Sussex and the Surrey Hills depending on conditions. Plan the trip to the Farnham clinic rather than to a Chichester branch."]
];
const pathFor=slug=>'/autism-adhd-assessments-'+slug;
const map='https://www.google.com/maps/search/?api=1&amp;query=Autism%20Assessments%20Farnham&amp;query_place_id=ChIJI6on1B0tdEgRGyBduzPQizM';
const link=(slug,label)=>'<a href="'+pathFor(slug)+'" data-link>'+label+'</a>';
const btn=(path,label)=>'<a class="btn" href="'+path+'" data-link>'+label+'</a>';
const fa=(q,a)=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>';
export const locationPages=Object.fromEntries(locations.map(([slug,name,region,coverage,local1,local2,q,answer,travelTitle,travelCopy])=>{
 const county=locations.find(x=>x[0]===region);const isCounty=slug===region;
 const nearby=locations.filter(x=>x[2]===region&&x[0]!==region&&x[0]!==slug);
 const regionHubs=['surrey','hampshire','berkshire','west-sussex','south-west-london','south-east-england','uk'];
 const hubParents={surrey:'south-east-england',hampshire:'south-east-england',berkshire:'south-east-england','west-sussex':'south-east-england','south-west-london':'uk','south-east-england':'uk'};
 const parentSlug=isCounty?hubParents[slug]:region;
 const parent=locations.find(x=>x[0]===parentSlug);
 const hubChildren=regionHubs.filter(x=>hubParents[x]===slug).map(x=>locations.find(y=>y[0]===x));
 const related=[...(parent?[parent]:[]),...nearby,...hubChildren,...(slug!=='uk'?[locations.find(x=>x[0]==='uk')]:[])].filter((x,i,a)=>x&&x[0]!==slug&&a.findIndex(y=>y?.[0]===x[0])===i);
 const placePhrase=slug==='surrey'?'in '+name:slug==='uk'?'for UK visitors':slug==='south-east-england'?'for South East England':'for clients from '+name;
 const path=pathFor(slug);const title='Private Autism & ADHD Assessments ' +placePhrase+' | Farnham';
 const description='Private face-to-face autism, ADHD and combined assessments for adults and children from '+name+' at our Farnham clinic. Typical wait 1–3 weeks; view pathways and fees.';
 const main='<section class="page-hero location-hero"><div class="breadcrumbs"><a href="/" data-link>Home</a> / '+(parent?link(parent[0],parent[1])+' / '+name:name)+'</div><div class="eyebrow">Serving '+name+' · Farnham assessment clinic</div><h1>Autism & ADHD Assessments ' +placePhrase+'</h1><p>Specialist face-to-face autism, ADHD and combined assessments for adults, children and young people from '+coverage+'. All clinic appointments take place in Farnham.</p><div class="location-actions">'+btn('/free-consultation','Book a free consultation')+btn('/fees','View fees')+'</div></section>'+
 '<section class="section location-section location-pathways"><div class="section-lead"><div class="eyebrow">Autism & ADHD assessment pathways · '+name+'</div><h2>Find the right assessment pathway</h2><p>Our multidisciplinary team provides autism assessments from age two, and ADHD and combined assessments from age five.</p></div><div class="location-cards">'+[
 ['Adult assessments','Autism, ADHD and combined pathways for adults, including later recognition and masking.','/adult-assessments','Explore adult assessments','<img class="editorial-image" src="/images/site/adult-assessment.webp" alt="Illustration of an adult assessment consultation" loading="lazy" decoding="async">'],
 ['Child & young person assessments','Autism, ADHD and combined pathways for children and young people.','/child-young-person-assessments','Explore child assessments','<img class="editorial-image" src="/images/site/child-assessment.webp" alt="Illustration of a child and young person assessment" loading="lazy" decoding="async">'],
 ['Early years autism assessments','Joint face-to-face autism assessment for children aged 2–4 with a paediatrician and speech and language therapist.','/autism-assessment-under-fives','Explore early years','<img class="editorial-image" src="/images/why-choose/personalised-process.webp" alt="Child taking part in an individual activity with clinician guidance" loading="lazy" decoding="async">']
 ].map(([heading,copy,url,label,photo])=>'<article class="location-card">'+photo+'<div class="location-card-copy"><h3>'+heading+'</h3><p>'+copy+'</p>'+btn(url,label)+'</div></article>').join('')+'</div></section>'+
 '<section class="section location-section location-visit"><div class="location-split"><div><div class="eyebrow">Travelling from '+name+'</div><h2>Planning your assessment from '+name+'</h2><p>'+local1+'</p><p>'+local2+'</p>'+(travelCopy?'<div class="location-travel-note"><h3>'+travelTitle+'</h3><p>'+travelCopy+'</p><a class="location-inline" href="https://www.nationalrail.co.uk/" target="_blank" rel="noopener noreferrer">Plan rail travel</a></div>':'')+'<p>Our in-house consultant neurodevelopmental paediatricians and multidisciplinary clinicians provide specialist assessment and clinical expertise. Assessments are conducted in line with NICE guidelines.</p><a class="location-inline" href="/our-team" data-link>Meet our clinical team</a></div><aside class="location-clinic"><img class="editorial-image" src="/images/site/farnham-clinic.webp" alt="Autism and ADHD Assessments Farnham clinic in South Farnham, Surrey" loading="lazy" decoding="async"><div class="eyebrow">Farnham clinic · Welcoming clients from '+name+'</div><h3>One clinic, welcoming clients across the UK</h3><p>The Annexe, 3 Leigh Lane<br>Farnham, Surrey GU9 8HP</p><p>On-site parking is available. Please check your journey before attending.</p><a class="btn" href="'+map+'" target="_blank" rel="noopener noreferrer">Get directions</a><a class="location-inline" href="/contact" data-link>Contact the clinic</a></aside></div></section>'+
 '<section class="section faq location-section location-faq-section" data-topic-grouped="yes"><div class="section-lead"><div class="eyebrow">Autism & ADHD FAQs · '+name+'</div><h2>Frequently asked questions</h2><p>Helpful information for clients travelling from '+name+'.</p></div><div class="faq-topic-group faq-tone-light" role="group" aria-labelledby="local-faq-visit"><h2 id="local-faq-visit">Assessment appointments for clients from '+name+'</h2>'+fa(q,answer)+fa('How long is the waiting time?','Typically 1–3 weeks from enquiry to the in-person clinic assessment, subject to clinician and pathway availability.')+fa('What is included in my assessment?','All assessments include at least one face-to-face session and a comprehensive written report. Autism and combined assessments also include a 30-minute online diagnostic feedback call. <a href="/how-assessments-work" data-link>Read about the assessment process.</a>')+'</div><div class="faq-topic-group faq-tone-cream" role="group" aria-labelledby="local-faq-process"><h2 id="local-faq-process">Assessment process and booking</h2>'+fa('What assessment tools do you use?','Our clinicians choose recognised assessment tools according to the pathway and individual needs. Explore the <a href="/adult-adhd-assessment" data-link>adult ADHD</a> and <a href="/child-adhd-assessment" data-link>child ADHD</a> pages for more detail.')+fa('How do I start an enquiry?','Complete the relevant adult or child pre-booking form. Our clinicians typically review it within 1–2 working days, often sooner.')+'</div><div class="location-actions location-faq-actions">'+btn('/adult-pre-booking','Adult pre-booking')+btn('/child-pre-booking','Child pre-booking')+btn('/faq','More FAQs')+'</div></section>'+
 '<section class="section location-section location-related"><div class="section-lead"><div class="eyebrow">Local areas served · '+county[1]+'</div><h2>Other nearby areas</h2><p>We welcome clients from across the UK. Explore information for nearby communities.</p></div><div class="location-links">' +related.map(x=>link(x[0],x[1])).join('')+'</div></section>';
 return [path,{slug,name,region,title,description,main}];
}));
