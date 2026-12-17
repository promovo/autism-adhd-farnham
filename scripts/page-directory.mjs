// Shared public page catalogue. Dates are verified substantive content revisions, not build dates.
// Update a date only when the corresponding page content or SEO metadata changes materially.
export const pageGroups=[
  [
    "Main website",
    [
      [
        "/",
        "Home"
      ],
      [
        "/choose-your-assessment",
        "Choose your assessment"
      ],
      [
        "/how-assessments-work",
        "How assessments work"
      ],
      [
        "/fees",
        "Fees & availability"
      ],
      [
        "/our-team",
        "Meet the clinical team"
      ],
      [
        "/lisa-mayatt",
        "Lisa Mayatt — Founder & Clinical Director"
      ]
    ]
  ],
  [
    "Adult autism & ADHD assessment pathways",
    [
      [
        "/adult-assessments",
        "Adult assessments"
      ],
      [
        "/adult-autism-assessment",
        "Adult autism assessment"
      ],
      [
        "/adult-adhd-assessment",
        "Adult ADHD assessment"
      ],
      [
        "/combined-adult-autism-adhd-assessment",
        "Combined adult autism & ADHD assessment"
      ]
    ]
  ],
  [
    "Child autism, ADHD & early years assessments",
    [
      [
        "/child-young-person-assessments",
        "Child & young person assessments"
      ],
      [
        "/child-autism-assessment",
        "Child autism assessment"
      ],
      [
        "/child-adhd-assessment",
        "Child ADHD assessment"
      ],
      [
        "/combined-child-autism-adhd-assessment",
        "Combined child autism & ADHD assessment"
      ],
      [
        "/autism-assessment-under-fives",
        "Early years autism assessments (ages 2–4)"
      ]
    ]
  ],
  [
    "Specialist support and resources",
    [
      [
        "/autism-adhd-women",
        "Autism & ADHD in women and girls"
      ],
      [
        "/pda-demand-avoidant-presentation",
        "PDA and demand-avoidant presentations"
      ],
      [
        "/post-assessment-advice",
        "Post-assessment support"
      ],
      [
        "/ehcp-expert-witness-reports",
        "Speech Therapy Farnham"
      ],
      [
        "/faq",
        "Frequently asked questions"
      ],
      [
        "/local-resources",
        "Local resources"
      ]
    ]
  ],
  [
    "Areas served — Surrey",
    [
      [
        "/autism-adhd-assessments-surrey",
        "Surrey"
      ],
      [
        "/autism-adhd-assessments-guildford",
        "Guildford"
      ],
      [
        "/autism-adhd-assessments-godalming",
        "Godalming"
      ],
      [
        "/autism-adhd-assessments-haslemere",
        "Haslemere"
      ],
      [
        "/autism-adhd-assessments-woking",
        "Woking"
      ]
    ]
  ],
  [
    "Areas served — North Hampshire",
    [
      [
        "/autism-adhd-assessments-hampshire",
        "North Hampshire"
      ],
      [
        "/autism-adhd-assessments-aldershot",
        "Aldershot"
      ],
      [
        "/autism-adhd-assessments-farnborough",
        "Farnborough"
      ],
      [
        "/autism-adhd-assessments-fleet",
        "Fleet"
      ]
    ]
  ],
  [
    "Enquiries and website information",
    [
      [
        "/free-consultation",
        "Free consultation"
      ],
      [
        "/contact",
        "Contact the Farnham clinic"
      ],
      [
        "/adult-pre-booking",
        "Adult pre-booking form"
      ],
      [
        "/child-pre-booking",
        "Child pre-booking form"
      ],
      [
        "/privacy-policy",
        "Privacy & data handling"
      ],
      [
        "/accessibility-statement",
        "Accessibility statement"
      ]
    ]
  ]
];

// Extend the directory automatically from the same location inventory.
import {locationPages} from './location-pages.mjs';
const locationGroups={surrey:'Areas served — Surrey',hampshire:'Areas served — North Hampshire',berkshire:'Areas served — Berkshire','west-sussex':'Areas served — West Sussex','south-west-london':'Areas served — London','south-east-england':'Wider regional and UK coverage',uk:'Wider regional and UK coverage'};
for(const [path,p] of Object.entries(locationPages)){
 const groupName=locationGroups[p.region];let group=pageGroups.find(x=>x[0]===groupName);
 if(!group){group=[groupName,[]];pageGroups.splice(pageGroups.length-1,0,group);}
 if(!group[1].some(x=>x[0]===path))group[1].push([path,p.name]);
}
export const pageDates={
  "/combined-child-autism-adhd-assessment": "2026-12-17",
  "/adult-autism-assessment": "2026-12-17",
  "/child-autism-assessment": "2026-12-17",
  "/": "2026-12-15",
  "/our-team": "2026-12-15",
  "/lisa-mayatt": "2026-12-15",
  "/autism-assessment-under-fives": "2026-12-15",
  "/adult-adhd-assessment": "2026-12-17",
  "/child-adhd-assessment": "2026-12-17",
  "/combined-adult-autism-adhd-assessment": "2026-12-17",
  "/post-assessment-advice": "2026-12-15",
  "/autism-adhd-assessments-surrey": "2026-12-15",
  "/autism-adhd-assessments-guildford": "2026-12-15",
  "/autism-adhd-assessments-godalming": "2026-12-15",
  "/autism-adhd-assessments-haslemere": "2026-12-15",
  "/autism-adhd-assessments-woking": "2026-12-15",
  "/autism-adhd-assessments-hampshire": "2026-12-15",
  "/autism-adhd-assessments-aldershot": "2026-12-15",
  "/autism-adhd-assessments-farnborough": "2026-12-15",
  "/autism-adhd-assessments-fleet": "2026-12-15",
  "/sitemap": "2026-12-15"
};
for(const path of Object.keys(locationPages))pageDates[path]="2026-12-15";
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const publicPath=p=>p==='/'?'/':p.replace(/\/+$/,'')+'/';
export function inventory(paths,meta,noindex=[]){
 const lookup=new Map(pageGroups.flatMap(([group,pages])=>pages.map(([p,label])=>[p,{label,group}])));
 lookup.set('/blog',{label:'News & articles',group:'Specialist support and resources'});
 lookup.set('/sitemap',{label:'Website sitemap',group:'Enquiries and website information'});
 return paths.map(path=>{
   const info=lookup.get(path)||{label:meta[path]?.title||path,group:'Other website pages'};
   return {path,url:publicPath(path),...info,title:meta[path]?.title||'',description:meta[path]?.description||'',lastUpdated:pageDates[path]||null,indexable:!noindex.includes(path)};
 });
}
export function directoryHTML(rows){
 const names=[...pageGroups.map(x=>x[0]),'Other website pages'];
 const all=rows.length,eligible=rows.filter(p=>p.indexable).length;
 return '<section class="page-hero"><div class="breadcrumbs"><a href="/" data-link>Home</a> / Sitemap</div><div class="eyebrow">Autism &amp; ADHD Assessments Farnham</div><h1>Autism &amp; ADHD Assessments Farnham — Website Sitemap</h1><p>Find private autism and ADHD assessment pathways, specialist support, clinic information and local service-area guides across Surrey, Hampshire and the UK.</p></section><section class="section sitemap-directory"><div class="section-lead"><div class="eyebrow">Explore our website</div><h2>Explore all assessment, support and location pages</h2><p>All face-to-face appointments take place at our Farnham, Surrey clinic.</p><div class="sitemap-count" data-base-count="'+all+'" data-base-indexable="'+eligible+'"><strong id="sitemap-total">'+all+'</strong> public website pages · <span id="sitemap-eligible">'+eligible+'</span> eligible for search indexing <small>Includes enquiry pages, the news directory and this sitemap. Excludes private workspaces, redirects and files.</small></div></div><div class="sitemap-directory-grid">'+names.map(group=>{const items=rows.filter(p=>p.group===group);if(!items.length)return '';return '<section class="sitemap-group"><h2>'+escapeHtml(group)+'</h2><ul>'+items.map(p=>'<li data-directory-page="'+escapeHtml(p.path)+'"><a href="'+escapeHtml(p.url)+'" data-link>'+escapeHtml(p.path.startsWith('/autism-adhd-assessments-')?(p.path.endsWith('-uk')?'Assessments for visitors across the UK':'Autism & ADHD assessments for '+p.label+' clients'):p.label+(p.path==='/sitemap'?' (this page)':''))+'</a><p>'+escapeHtml(p.description)+'</p>'+(p.lastUpdated?'<small>Last updated <time datetime="'+p.lastUpdated+'">'+new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(p.lastUpdated+'T00:00:00Z'))+'</time></small>':'')+'</li>').join('')+'</ul></section>'}).join('')+'<section id="sitemap-published-articles" class="sitemap-group" hidden><h2>Published autism &amp; ADHD articles</h2><ul id="sitemap-article-list"></ul></section></div><p class="sitemap-note">Dates are shown where a substantive page update has been recorded. For search engines: <a href="/sitemap.xml">XML sitemap</a> · <a href="/image-sitemap.xml">Image sitemap</a>.</p></section>';
}
