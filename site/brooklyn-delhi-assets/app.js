'use strict';
const $=id=>document.getElementById(id), num=(v,k=0)=>v.toLocaleString('en-US',{maximumFractionDigits:k,minimumFractionDigits:k}), usd=(v,k=2)=>(v<0?'−':'')+'$'+num(Math.abs(v),k), pct=v=>num(v*100,1)+'%', date=d=>new Date(Date.UTC(2027,0,11+d)).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'});
const icon=(key,z=18)=>`<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${({
graza:'M3 12h18 M12 3v18 M5 5l14 14 M19 5L5 19',product:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
'sell-through':'M4 18L12 10L16 14L22 4',price:'M3 3h9l10 10-9 9L3 12z M8 8h.1',market:'M3 4v16h18 M6 14l5-5 3 3 7-8 M16 4h5v5',
materials:'M12 2 2 7l10 5 10-5-10-5z M2 12l10 5 10-5 M2 17l10 5 10-5',
buying:'M2 4h3l3 12h11l3-9H6 M11 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0 M20 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
production:'M3 21V3h4l1 9 6-5v5l7-5v14H3z M7 16v1 M12 16v1 M17 16v1',
inventory:'M3 8l9-5 9 5v12H3V8z M7 20V10h10v10 M7 14h10 M7 17h10',
economics:'M3 6h18v13H3z M15 12.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M6 12h.1 M18 12h.1',
reset:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',brief:'M6 3h8l5 5v13H6z M14 3v6h5 M9 13h7 M9 17h5',
expand:'M4 10V4h6 M14 4h6v6 M20 14v6h-6 M4 14v6h6',
download:'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',
close:'M6 6l12 12 M18 6 6 18',check:'M4 12l5 5 11-11',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v5 M12 7v.2'})[key]}"/></svg>`;
$('petals').innerHTML=Array.from({length:12},(_,i)=>`<ellipse transform="rotate(${i*30} 20 20)" cx="20" cy="10" rx="4" ry="9.6" fill="currentColor"/>`).join('');
for(const key of ['brief','reset']) $(key).insertAdjacentHTML('afterbegin',icon(key));
const tabs={product:'Overview',market:'Market',price:'Price test',costs:'Cost plan','sell-through':'Sell-through',economics:'Margins',inventory:'Inventory',production:'Production',materials:'Materials',buying:'Purchasing'};
const chipTabs={chips:'Proposal','chip-retail':'Retail','trial-costs':'Trial costs','chip-test':'Shelf test',graza:'Tasting'};
const chipAnchors=['chip-retail','trial-costs','chip-test'];
const conceptCaption='This is a concept product only.';
const assets=[['jar','Concept jar','A glass jar of roasted garlic achaar aioli on a golden backdrop'],['toast','Tomato toast','Aioli on a slice of heirloom tomato toast'],['dip','Serving idea','Golden fries with chili-speckled aioli'],['case','Six-pack','Six jars packed in one corrugated shipper']];
const urls={product:'https://brooklyndelhi.com/products/roasted-garlic-achaar',recipe:'https://brooklyndelhi.com/blogs/recipes/spicy-roasted-garlic-aioli-curry-ketchup-recipe',toast:'https://brooklyndelhi.com/blogs/recipes/tomato-toast',sales:'https://www.pmidpi.com/blog/newsletter/summer-sauce/',oil:'https://www.foodnavigator.com/Article/2026/03/11/premium-condiments-rise-as-classic-mayo-and-ketchup-sales-slip/'};
const link=(k,t)=>`<a target="_blank" rel="noreferrer" href="${urls[k]}">${t}</a>`;
let s={...initial},m=plan(s),tab='product',view=0;
const D=$('dialog'), sections={}, go=(k,t,cn='link')=>`<a class="${cn}" href="#${k}">${t||tabs[k]}</a>`;
const note=(text,alert=false)=>`<div class="callout ${alert?'warn':''}">${icon('info',20)}<div>${text}</div></div>`;
const stat=(label,value)=>`<div><span>${label}</span><strong>${value}</strong></div>`;
const row=(a,b,cn='')=>`<div class="row ${cn}"><span>${a}</span><b>${b}</b></div>`;
const seg=(key,l,r,step=1)=>`<div class="switch">${[l,r].map((v,i)=>`<button data-set="${key}" data-val="${i*step}" aria-pressed="${s[key]===i*step}">${v}</button>`).join('')}</div>`;
const field=(key,label,min,max,step=1,unit='',d=0)=>`<label class="field"><span>${label}</span><span class="input">${unit==='$'?'$':''}<input aria-label="${label}" type="number" inputmode="${step<1?'decimal':'numeric'}" data-field="${key}" value="${s[key].toFixed(d)}" min="${min}" max="${max}" step="${step}">${unit==='$'?'':unit}</span></label>`;
const rate=(key,label)=>field(key,label,.01,100,.01,'$',2);
const table=(cols,rows,caption)=>`<div tabindex="0" class="scrolltable" role="region" aria-label="${caption}"><table><thead><tr>${cols.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>i?`<td>${x}</td>`:`<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function hurdle(){
 const p=plan({...s,premium:0}),a=plan({...s,premium:1}),extra=p.profit/a.profit-1;
 if(a.profit<=0||p.profit<=0)return 'At least one recipe earns no gross profit. Review price and cost before comparing sales.';
 if(extra<=0)return 'Avocado earns at least as much per jar as sunflower. Check repeat purchases before expanding.';
 return `At ${usd(s.price)}, avocado must sell <b>${pct(extra)} more jars</b> to match sunflower’s gross profit. That requires ${num(s.velocity*(1+extra),2)} jars per store per week instead of ${num(s.velocity,1)}. A shelf price of <b>${usd(a.gmPrice(p.margin))}</b> would match sunflower’s margin.`;
}
const head=(title,sub)=>`<div class="sectionhead"><div><div class="eyebrow">Achaar aioli &nbsp; / &nbsp; ${tabs[tab]}</div><h1>${title}</h1><p>${sub}</p></div><div class="summary"><img src="/brooklyn-delhi-assets/assets/jar.jpg" alt=""><div><b>${num(m.received)} jars${s.short?` received · ${num(6*s.short)} short`:''}</b><span>${usd(m.unit,3)} per received jar · ${pct(m.margin)} GM</span></div></div></div>`;
const planInputs=()=>`<div class="fields">${field('cases','Cases of six',100,10000)}${field('price','Shelf price',1,200,.01,'$',2)}</div>`;
Object.assign(urls,{
  "ark": "https://www.fillmorecontainer.com/a08-14c-case12ct-1-12oz.html",
  "gold": "https://www.fillmorecontainer.com/single-piece-regular-mouth-gold-canning-lids-safety-button.html",
  "draw": "https://www.fillmorecontainer.com/media/amasty/amfile/attach/A0008-140C.pdf",
  "maker": "https://www.agcc.com/our-products",
  "bok": "https://boklan.en.made-in-china.com/product/ZwAamOnFhEYW/China-Wholesale-250ml-Clear-Round-Glass-Jar-with-Golden-Twist-off-Cap.html",
  "bokPrice": "https://boklan.en.made-in-china.com/product-group/QbMxPmfJxUrn/Glass-Storage-Jar-3.html",
  "olu": "https://olupack.en.made-in-china.com/product/QGhUITBXOYkW/China-250ml-500ml-750ml-Clear-Twist-off-Glass-Sauce-Packing-Jars-with-Lid.html"
});
const jarNames=['Arkansas Glass','Boklan','OLU Pack'];
const jarSwitch=()=>`<div class="switch jar-switch" role="group" aria-label="Glass supplier">${jarNames.map((v,i)=>`<button data-set="bulk" data-val="${i}" aria-pressed="${s.bulk===i}">${v}</button>`).join('')}</div>`;
const toggle=()=>`<div class="choice"><b>Plant-based mayo</b>${seg('premium','Sunflower oil','Avocado oil')}</div><div class="choice jar-choice"><b>Glass supplier</b>${jarSwitch()}</div>`;
const jarMeta=[
 ['Arkansas Glass','Via Lancaster, PA','8 oz · 70-450 thread','A0008-140C1C',link('ark','Fillmore prices')+' &nbsp; '+link('draw','Drawing')],
 ['Xuzhou Boklan','Xuzhou, China','250 mL · gold twist-off','W-0-9',link('bok','Made-in-China')+' &nbsp; '+link('bokPrice','FOB listing')],
 ['OLU Pack','Xuzhou, China','250 mL · cylinder','Sauce jar series',link('olu','Made-in-China')]
];
function priceBreak(x){
 const g=x.glass;
 if(!g.gap)return 'Glass on hand covers this run.';
 if(!g.next||g.saving<=.0001)return `Order <b>${num(g.cases)} cases</b> at ${usd(g.step[1])} per dozen. ${g.next?'The next tier costs more after freight.':'This is the lowest listed rate.'}`;
 const n=g.next[0];
 return `Buying <b>${num(n)} cases instead of ${num(g.cases)}</b> saves <b>${usd(g.stickerSaving)}</b> before freight. ${g.extraFreight?'Extra freight of '+usd(g.extraFreight)+' reduces savings to '+usd(g.saving)+'.':'The extra '+num(g.nextQty-g.exact)+' jars fit on the same pallets at no extra freight cost.'}`;
}
function stockNote(){
 const g=m.glass;
 if(g.local)return priceBreak(m);
 const alt=plan({...s,bulk:0}),delta=m.packCash-alt.packCash;
 return `${g.source.name} leaves <b>${num(m.lines[2].left)} spare jars</b>. Glass and lids cost <b>${Math.abs(delta)<.005?'the same as':usd(Math.abs(delta))+(delta<0?' less than':' more than')}</b> Arkansas Glass.`;
}
function readout(){

 if(s.bulk===0&&m.glass.upsize)return `Fillmore’s next tier buys <b>${num(m.glass.nextQty-m.glass.exact)} extra Arkansas jars for ${usd(m.glass.stickerSaving)} less</b> before freight.`;
 if(s.bulk===2)return `At ${usd(m.glass.glassBase)} per jar before freight, OLU’s <b>${num(m.lines[2].order)}-jar order</b> leaves ${num(m.lines[2].left)} unused.`;
 if(s.bulk===1)return `${stockNote()} ${m.delay?'Production starts '+m.delay+(m.delay===1?' day':' days')+' late.':''}`;
 return `${stockNote()}`;
}
// Each jar consumes one lid, but glass and closures have different stock and pack quantities.
const nycOnly=g=>s.plant===1&&g.entry&&!g.entry.truck;
function jarComparison(){
 const options=jarMeta.map((_,bulk)=>plan({...s,bulk}));
 const missing=options.some(x=>nycOnly(x.glass));
 const city=copackers[lanes[s.plant].candidate][2];
 return `<section class="unit-panel" aria-labelledby="unit-title">
 <h2 id="unit-title">Landed cost per empty jar</h2>
 <p>Delivered to ${city} with lid, glass freight and estimated import charges. Confirm lid freight separately.</p>
 <table class="unit-table" aria-labelledby="unit-title" aria-describedby="unit-scope">
 <thead><tr><th scope="col">Supplier</th><th scope="col" class="part">Delivered glass</th><th scope="col" class="part">Lid</th><th scope="col" class="unit-sum">Jar + lid</th><th scope="col" class="qty">Jars to buy</th><th scope="col">Order total</th></tr></thead>
 <tbody>${options.map(x=>{
   const g=x.glass,only=nycOnly(g);
   return `<tr><th scope="row">${g.source.short}${only?'*':''}</th>
    <td class="part">${g.order?usd(g.rate,3):'In stock'}</td>
    <td class="part">${g.capRate?usd(g.capRate,3):'Included'}</td>
    <td class="unit-sum">${g.order?usd(g.rate+g.capRate,3):'In stock'}</td>
    <td class="qty">${num(g.order)}</td><td>${usd(x.packCash)}</td></tr>`
 }).join('')}</tbody></table>
 <p id="unit-scope">${missing?'<b>* Priced to New York City only. Add delivery to Albany.</b> ':''}The order total uses separate quantities for jars and lids. Each reflects available stock, minimum orders and pack sizes.</p>
 </section>${supplierStrip(options)}`;
}

function supplierStrip(options){
 return `<div class="jar-options" role="group" aria-label="Compare jar suppliers">${jarMeta.map(([name,city,spec,ref,more],i)=>{
   const x=options[i],g=x.glass,gl=x.lines[2],sel=s.bulk===i;
   return `<article class="jar-offer${sel?' picked':''}">
    <div class="origin-label">${city}</div><h3>${name}</h3><p>${spec}<br>${ref}</p>
    <div class="list-tag">${g.order?usd(g.rate+g.capRate,3):'In stock'}</div>
    <small>${!g.order?'No glass purchase':nycOnly(g)?'Jar + lid to NYC only':'Landed jar + lid · est.'}</small>
    <details id="glass-break-${i}" class="supplier-detail"><summary>Freight and order details</summary><div class="order-list">
    ${row('Glass before freight',g.order?usd(g.glassBase,3):'In stock')}
    ${row('Freight / jar',g.order?usd(g.entry?g.entry.freight/g.order:g.inbound,3):'—')}
    ${row('Import fees / jar',g.entry?usd((g.entry.customs+g.entry.broker)/g.order,3):'—')}
    ${row('One lid',g.capRate?usd(g.capRate,3):'Included')}
    ${row('Jars to buy',num(gl.order))}${row('Lids to buy',g.capRate?num(x.lines[3].order):'Included')}
    ${row('Jars left',num(gl.left))}${row('Packed weight · est.',num(g.entry?g.entry.load.gross:g.domestic.gross)+' kg')}
    ${row('Pallet positions',num(g.entry?g.entry.load.pallets:g.domestic.pallets))}${row('Glass lead time',g.order?g.lead+' days':'In stock')}
    ${row('Est. freight',usd(g.entry?g.entry.freight:g.inbound*g.order))}${row('Customs + broker',g.entry?usd(g.entry.customs+g.entry.broker):'—')}
    </div></details>
    <div class="order-list totals">${row('Order total',usd(x.packCash),'total')}${row(nycOnly(g)?'Before Albany leg':'Run date',date(x.start)+(x.delay?' · +'+x.delay+'d':''))}</div>
    <div class="jar-filled">${row("Filled jar at warehouse",usd(x.unit))}</div>
    <button data-set="bulk" data-val="${i}" aria-pressed="${sel}" class="choose-jar">${sel?icon('check',16)+' In the plan':'Use '+name}</button>
    <div class="jar-refs">${more}</div>
    </article>`}).join('')}</div>`;
}
function fitNote(){
 const g=m.glass,v=num(g.required,1),d=g.clearance;
 if(g.local)return d<0?`<b>Hold the order.</b> Fill and headspace exceed capacity by ${num(-d,1)} mL. Test a larger jar.`:`<b>${num(d,1)} mL to spare</b> after headspace. The drawing lists 8.20 fl oz (${num(g.source.capacity,1)} mL) to overflow. Verify a minimum density of ${num(Math.ceil(1000*227/(g.source.capacity-s.headspace))/1000,3)} g/mL with a trial fill.`;
 return `<b>${v} mL required.</b> ${d<0?'This exceeds 250 mL. Request a larger sample and drawing.':'The 250 mL rating is nominal. Request a drawing with overflow capacity, neck finish and tolerances.'}`;
}
Object.assign(urls,{
 hts:'https://hts.usitc.gov/search?query=7010.90.50.35',
 list301:'https://www.cbp.gov/sites/default/files/2024-07/customs_bulletin_weekly_vol._58_july_31_2024_no._30.pdf#page=19',
 china:'https://content.govdelivery.com/accounts/USDHSCBP/bulletins/421d887',
 mpf:'https://www.govinfo.gov/content/pkg/FR-2026-07-31/pdf/2026-15530.pdf#page=2',
 hmf:'https://www.law.cornell.edu/cfr/text/19/24.24',
 formal:'https://www.law.cornell.edu/cfr/text/19/143.21'
});
Object.assign(urls,{
 pallet250:'https://kangar.co.id/en/products/food-jar-250-ml-018017',
 caseWeight:'https://www.burchbottle.com/8oz-Flint-Straight-Sided-Jar-70-450',
 skid:'https://www.thecarycompany.com/8-oz-glass-straight-sided-jars-70-450',

 ltl:'https://humble3pl.com/rates/northeast-ltl-rate-report/',
 wm:'https://www.freightos.com/freight-resources/chargeable-and-volumetric-weight-calculator-freightos/',
 fit40:'https://landedcost.co/blog/how-many-pallets-fit-in-a-container',
 miles:'https://router.project-osrm.org/table/v1/driving/-76.353958,40.080335;-74.102179,40.664220;-73.753430,42.641163;-87.962220,42.004059;-98.587857,29.413492;-122.224296,47.473796?sources=0&destinations=1;2;3;4;5&annotations=distance'
});
for(const [k,row] of Object.entries(metroRates))urls[k]='https://www.freightos.com/routes/route/cn-shanghai-shanghai/'+row[1];
const cashRange=([lo,hi])=>usd(lo,0)+'–'+usd(hi,0);
function routeChoice(){
 const l=lanes[s.plant],metro=metroRates[l.market],target=copackers[l.candidate];
 const ocean=plan({...s,bulk:s.bulk||1}).glass,load=ocean.entry.load;
 const gal=m.fill*.227/s.density/3.785411784;
 return `<div class="route-choice">
 <div><label for="plant">Co-packer location</label>
 <select id="plant">${lanes.map(({candidate,zip},i)=>`<option value="${i}" ${s.plant===i?'selected':''}>${copackers[candidate][2]} · ${zip}</option>`).join('')}</select>
 <p>${link(target[6],target[1])} · Verify receiving address.</p></div>
 <div><div class="over">${s.bulk?'Sea freight estimate':'Import comparison'} · ${ocean.source.short}</div>
 <h3>Shanghai to ${metro[0]} · ${load.days.join('–')} days</h3>
 <p>Estimated load of ${num(load.cube,2)} m³ and ${num(load.gross)} kg. ${link(l.market,cashRange(load.band))} for ${load.service}. Allow ${load.low}–${load.high} days including production, plus inspections and any local transfer.</p></div>
 </div>${s.plant===1?note('The benchmark ends in New York City. '+(nycOnly(ocean)?'Add the truck cost to Albany for '+ocean.source.short+'.':ocean.source.short+' includes your truck estimate.')+' Confirm Albany delivery time.',nycOnly(ocean)):''}
 ${target[5]&&gal<target[5]?note(`At ${num(gal,0)} gallons, this pilot falls below ${target[1]}’s ${num(target[5])}-gallon minimum. Use this route for comparison only.`,true):''}`;
}
function domesticEvidence(g){
 const d=g.domestic,l=lanes[s.plant];
 if(!g.order)return '<p>Stock covers this run. No glass freight.</p>';
 return `<div class="freight-notes">
 <h3>Lancaster to ${copackers[l.candidate][2]}</h3>
 <p>${num(g.order/12)} cases on ${num(d.pallets)} ${d.pallets===1?'pallet':'pallets'} · about ${num(d.gross/.45359237)} lb. Confirm shipment from Fillmore’s Lancaster, PA warehouse.</p>
 ${row('Road distance · approx.',num(l.miles)+' mi')}
 ${row('One pallet · distance median',usd(l.ltl[1],0))}
 ${row('Heavy pallet · weight median','$370')}
 ${d.full?row(d.full+' full × '+usd(d.fullRate),usd(d.full*d.fullRate)):''}
 ${d.extra?row('Partial · '+d.extra+' cases',usd(d.lastRate)):''}
 ${row('Estimated truck cost',usd(d.truck),'total')}
 <details id="ground-math"><summary>Pallet size and rate sources</summary>
 <p>${link('ark','Fillmore')} lists 12 jars per 12 × 9 × 4 in case, 18 cases per layer and 378 per pallet. I used ${link('caseWeight','Burch Bottle')}’s 5.17 lb case plus 25 kg per skid and wrap. ${link('skid','Cary')} lists 49 × 43 × 93 in per loaded pallet. Confirm stacking limits.</p>
 <p>${link('ltl','Humble’s 2026 Northeast LTL report')} gives a middle range of ${cashRange([l.ltl[0],l.ltl[2]])} per pallet in this ${link('miles','distance band')} and $300–$480 for 1,500–2,499 lb across distances. At 1,500 lb or more, I use the higher median per pallet. Request a combined rate for multiple pallets.</p>
 ${field('arkTruck','Quoted $ per pallet',0,100000,.01,'$',2)}<small>Zero restores the estimate. Set transit time separately.</small>
 </details></div>`;
}
function seaEvidence(g){
 const l=lanes[s.plant],e=g.entry,b=e.load,k=g.source.route,metro=metroRates[l.market];
 const bok=k==='bok';

 const caseSize=bok?`${link('bok','Boklan')} lists 7 × 7 × 9.5 cm and 141 g gross. If these figures cover one jar, ${num(g.order)} jars occupy ${num(g.order*.07*.07*.095,2)} m³ and weigh ${num(g.order*.141,1)} kg before outer packing.`:`${link('olu','OLU')} lists a 20 × 20 × 30 cm, 2 kg package without a jar count. I assumed 140 g per jar pending a packing list.`;
 return `<div class="freight-notes">
 <div class="over">Inbound glass · ${g.source.short}</div>
 <h2>Shanghai to ${b.city}</h2>
 <p>${num(g.order)} jars · ${num(b.pallets)} pallet positions · ${num(b.cube,2)} m³ · estimated ${num(b.gross)} kg packed.</p>
 ${row(b.service,cashRange(b.band))}
 ${row('Sea route · pickup to delivery',b.days.join('–')+' days')}
 ${row(bok?'Factory after sample sign-off':'Factory · custom order',b.build.join('–')+' days')}
 ${row('Combined range',b.low+'–'+b.high+' days','total')}
 <p>Allow ${b.factory} days for production and ${b.transit} for transit. Estimated arrival at the ${s.plant===1&&!s[k+'Transit']?'New York gateway':'destination'} is <b>${date(b.lead)}</b>. ${s.plant===1&&!s[k+'Transit']?'Add Albany delivery time. ':''}Sample approval, customs exams and dock scheduling may add time.</p>
 <p class="fine">${link(l.market,'Freightos city benchmark')} · Dec 29, 2026. Budget uses ${b.quote?'your quote':'the range midpoint'} via Shanghai. For FOB terms, request port-to-dock delivery to ${l.zip}. Exclude supplier-paid charges. Confirm insurance and local fees.</p>
 <details id="sea-math"><summary>Shipment size and freight rates</summary>
 <p>${caseSize}</p>
 <p>${link('pallet250','Kangar’s 250 mL reference')} fits 4,335 jars per 1,220 × 1,016 × 1,586 mm pallet. ${bok?'Boklan’s package fits 3,332 per pallet (17 × 14 × 14 layers), allowing 150 mm for the skid and one protective layer. ':''}Each partial pallet takes a full position. Add 5% packing weight and 25 kg per skid.</p>
 ${row(num(g.order)+' × '+b.grams+' g',num(b.net,2)+' kg')}
 ${row('Loaded pallets',num(b.pallets)+' × '+num(b.cube/b.pallets,3)+' m³')}
 <p>${b.fcl?`A ${link('fit40','single layer')} allows 20 positions per 40 ft container or nine per 20 ft container. ${b.n40?b.n40+' × 40 ft at '+cashRange(metro[5])+' each. ':''}${b.n20?'One 20 ft at '+cashRange(metro[4])+'. ':''}Confirm space, payload and shared freight for any remainder.`:`${link('wm','Shared freight')} uses the larger of ${num(b.cube,2)} m³ and ${num(b.gross/1000,2)} metric tons. I round ${num(b.wm,2)} chargeable units up to the 5 or 10 m³ rate.`}</p>
 <p>Above 10 chargeable units, estimates use full containers. Confirm carton counts, pallet layout and stacking limits.</p>
 <div class="fields">${field(k+'Pack','Jars per pallet',100,bok?3332:10000)}${field(k+'Grams','Weight per jar',50,1000,1,'g')}</div>
 </details>
 <details id="quote-terms"><summary>Enter a forwarder’s quote</summary>
 <p>Enter total transport. Add port or truck charges only if excluded. Zero restores the transport or transit estimate. Changing plant or shipment size clears transport overrides.</p>
 <div class="fields">${field(k+'Ocean','Transport quote',0,999999,.01,'$',2)}${field(k+'Port','Extra port charges',0,999999,.01,'$',2)}</div>
 <div class="fields">${field(k+'Truck','Extra trucking',0,999999,.01,'$',2)}${field(k+'Broker','Broker + bond',0,999999,.01,'$',2)}</div>
 <div class="fields">${field(k+'Build','Factory days',1,180)}${field(k+'Transit','Transit override',0,180,1,'days')}</div>
 <small>Confirm brokerage and bond costs. The published ranges remain visible.</small>
 </details>
 ${row('Transport + extra charges',usd(e.freight))}${row('Broker and bond',usd(e.broker))}${row('Before duty and fees',usd(e.freight+e.broker),'total')}
 </div>`;
}
function shipment(g){
 const e=g.entry;
 const rateInput=(name,label,d=2,max=200)=>field(name,label,0,max,1/10**d,'%',d);
 return `<div class="shipment">
 ${seaEvidence(g)}
 <h3>Customs on ${usd(e.goods)} of goods</h3>
 <p class="fine">Both import options assume one formal entry at FOB value, excluding separate freight, insurance and U.S. lids.</p>
 <div class="fields">${rateInput('generalDuty','Base duty')}${rateInput('section301','Section 301')}</div>
 <div class="fields">${rateInput('chinaDuty','Other China duty')}${rateInput('mpfRate','Processing fee',4,10)}</div>
 <div class="fields">${rateInput('hmfRate','Harbor fee',3,10)}<p class="fine">FY 2027 processing fee limits are $34.58 to $670.86. Enter zero if exempt.</p></div>
 ${row('Duty · '+num(s.generalDuty+s.section301+s.chinaDuty,2)+'%',usd(e.duty))}
 ${row('Merchandise processing',usd(e.mpf))}${row('Harbor maintenance',usd(e.hmf))}
 ${row('Duty and U.S. fees',usd(e.customs),'total')}
 <p class="fine">December 2026 estimate under ${link('hts','HTS 7010.90.5035')} for a 250 mL packing jar with a mouth at least 38 mm wide. Ask a broker to verify the drawing, valuation, ${link('formal','entry type')}, exclusions and additional duties at entry.</p>
 <p class="fine">${link('list301','9903.88.03')} · ${link('china','CBP 9903.05.31')} · ${link('mpf','Processing fee')} · ${link('hmf','Harbor fee')}</p>
 </div>`;
}
function comparison(){
 const us=plan({...s,bulk:0}),x=plan({...s,bulk:s.bulk||1}),g=x.glass,e=g.entry;
 const ceiling=us.packCash-e.goods-e.customs-e.broker-x.lines[3].cash;
 const difference=x.packCash-us.packCash;
 const cost=x.unit-us.unit;
 const capDelta=difference-x.lines[3].cash;
 const tie=Math.abs(difference)<.005;
 return `<div class="bid-break"><b>Order cost and timing</b>
 <p>${g.source.short} ${tie?'requires the same cash as Arkansas':'requires <strong>'+usd(Math.abs(difference))+(difference>0?' more':' less')+'</strong> cash than Arkansas'}. ${ceiling>=-.004?`The break-even freight and handling budget is <strong>${usd(Math.max(0,ceiling))}</strong> against an estimate of ${usd(e.freight)}.`:`Even without freight and handling, the order costs ${usd(-ceiling)} more.`}</p>
 <p>${Math.abs(cost)<.0005?'Both plans cost the same per filled jar to the nearest 0.1¢.':`${g.source.short} ${cost>0?'adds':'saves'} ${num(Math.abs(cost)*100,2)}¢ per filled jar.`} ${x.start>us.start?`Production starts ${x.start-us.start} days later.`:x.start<us.start?`Production starts ${us.start-x.start} days earlier.`:'Both plans start on the same date.'}
 ${x.lines[3].cash>0?`With lids included, ${g.source.short} would cost ${Math.abs(capDelta)<.005?'the same as Arkansas':`${usd(Math.abs(capDelta))} ${capDelta>0?'more':'less'} than Arkansas`} upfront.`:''}</p>
 <button class="link" data-action="rfq">${icon('download',15)} Download ${m.glass.source.short} quote request</button></div>`;
}

function sourcingDetail(){
 const g=m.glass,l=m.lines[2],cap=m.lines[3];
 const unitField=(key,label)=>field(key,label,0,10,.01,'$',2);
 const desc=[
   `The ${link('maker','glassmaker')} lists a 2.63″ diameter and 3.54″ height. Shorten the label to fit the ${link('draw','1.99″ panel')}. Have the co-packer test the ${link('gold','Tecnocap gold lid')} and hot-fill liner with the proposed process.`,
   `Boklan, an exporter, lists a gold twist-off lid and 15–35 production days after sample approval. I used the midpoint of its ${link('bokPrice','FOB range')}. Request the factory name, neck drawing and delivered price with the lid itemized.`,
   `OLU lists 100,000 pieces but mentions smaller stock lots. Confirm the price, minimum, gold lid and tooling for the 250 mL jar. Allow 45–55 days for custom work before transit.`
 ];
 const assumptions=g.local?`<div class="choice case-choice"><b>Case order</b>${seg('optimize','Minimum','Best price')}</div><p>${priceBreak(m)}</p>`:`<p>${stockNote()}</p>
 <div class="fields">${unitField(g.source.basis,'FOB price / jar')}${unitField(s.bulk===1?'bokLid':'oluLid','U.S. lid / jar')}</div>`;
 const e=g.entry;
 const fit=`<div class="over fit-head">Co-packer check</div><h2>Jar capacity for 227 g</h2>
 <div class="fields">${field('density','Aioli density',.7,1.4,.01,'g/mL',2)}${field('headspace','Headspace',0,60,1,'mL')}</div>
 ${row('227 g ÷ '+num(s.density,2)+' g/mL',num(g.volume,1)+' mL')}${row('With headspace',num(g.required,1)+' mL','total')}
 ${note(fitNote(),g.clearance<0)}<p>${desc[s.bulk]}</p>`;
 return `<section class="jar-detail"><div class="two"><div>
 <div class="over">Selected source</div><h2>${g.source.name}</h2>${assumptions}
 <div class="fields">${g.local?field('jarLead','Days to plant',1,180,1,'days'):''}</div>
 ${row(num(l.order)+' jars × '+usd(g.glassBase,3)+'¹',usd(l.order*g.glassBase))}
 ${e?row('Transport and handling',usd(e.freight))+row('Broker + bond',usd(e.broker))+row('Duty + U.S. fees',usd(e.customs)):row('Inbound freight',usd(g.inbound*l.order))}
 ${row(nycOnly(g)?'Glass to NYC only':'Glass at the plant',usd(l.cash),'total')}${row(cap.rate?num(cap.order)+' lids × '+usd(cap.rate,3):'Lids included in FOB',usd(cap.cash))}${row('Glass + lid purchase',usd(m.packCash),'total')}
 <p class="fine">¹ Display rates are rounded. ${g.local?'Lids cost $220 per 1,000, $210 per case at three cases and $175 at six.':'Confirm whether the price includes lids. If so, set the U.S. allowance to zero. Otherwise, budget for packs of 500 lids with a 1,000 minimum.'}</p>
 ${e?fit:domesticEvidence(g)}</div>${e?shipment(g):`<div>${fit}</div>`}</div>
 ${comparison()}</section>`;
}

const fullFig=(zoom=false)=>`<div class="photo"><img src="/brooklyn-delhi-assets/assets/${assets[view][0]}.jpg" alt="${assets[view][2]}"><button class="round" data-action="${zoom?'close':'zoom'}" aria-label="${zoom?'Close image':'Expand image'}">${icon(zoom?'close':'expand',20)}</button></div>`;
const gallery=()=>`${fullFig()}<div class="film">${assets.map(([id,name],i)=>`<button class="thumb" aria-pressed="${view===i}" data-view="${i}" aria-label="Show ${name}"><img src="/brooklyn-delhi-assets/assets/${id}.jpg" alt=""></button>`).join('')}<span>${assets[view][1]}</span><button class="round" data-action="download" aria-label="Save image" title="Save image">${icon('download')}</button></div>`;
sections.price=priceLab.render;
sections.costs=priceLab.costs;
sections['sell-through']=retailPlan.render;
const reports=['economics','inventory','production'];
// A direct entry from the application opens the same 800-case example as the résumé.
const receiptEntry=location.hash==='#inventory';
let retail=!receiptEntry;
if(receiptEntry)s.short=3;
function inPilot(){return tab==='sell-through'||(retail&&reports.includes(tab))}
function changeScope(){
 return `<div class="switch st-mode" role="group" aria-label="Select plan"><button data-scope="pilot" aria-pressed="${retail}">Deli forecast</button><button data-scope="purchase" aria-pressed="${!retail}">8 oz purchase plan</button></div>`;
}
const testLink=()=>'<a class="pl-link" href="#price">Compare 6 oz and 8 oz <span aria-hidden="true">→</span></a>';
sections.product=()=>`<div class="spread"><section class="gallery" aria-label="Achaar aioli gallery">${gallery()}</section>
<section class="identity"><div class="eyebrow">Brooklyn Delhi &nbsp; / &nbsp; Independent proposal</div>
<h1>Roasted Garlic<br><em>Achaar Aioli</em></h1>
<p class="lede">A plant-based spread inspired by ${link('toast','Brooklyn Delhi’s tomato toast')}.<br><small>${conceptCaption}</small></p>
<div class="st-home"><div class="eyebrow">Greene Grape deli pilot</div><p>Offer the spread on a sandwich. Track jar sales at pickup before committing to a full run.</p><div class="ctas">${go('sell-through','Model deli sales','primary')}${go('costs','Compare shelf prices')}</div><div class="ctas cost-jump">${go('price','Compare 8 oz and 6 oz →')}</div></div>
<a class="chip-feature" href="#chips"><img src="/brooklyn-delhi-assets/assets/chips-poster.jpg" alt="Proposed Graza chip bag"><span><b>Graza × Brooklyn Delhi</b><span>Olive oil chips · Film and trial costs →</span></span></a>
</section></div><div class="st-buy"><div><h2>8 oz purchase plan</h2><p>This supplier comparison uses existing stock. The deli forecast assumes a fresh packaging order.</p><div class="controls">${toggle()}${planInputs()}</div>
</div><div><div class="metrics">${stat(s.short?'Landed / received jar':'Landed / filled jar',usd(m.unit))}${stat('Gross margin',pct(m.margin))}${stat('New orders',usd(m.cash,0))}</div>
<div class="tip">${readout()}</div><div class="ctas">${go('materials','Bill of materials','primary')}${go('buying','Compare suppliers')}</div></div></div>
<div class="strip"><span>SKU &nbsp; <b>GA-08</b></span><span>Planned &nbsp; <b>${num(m.target)} jars${s.short?` · ${num(6*s.short)} short`:''}</b></span><span>Warehouse ETA &nbsp; <b>${date(m.eta)}</b></span><button data-action="sources">${icon('info',16)} Illustrative data</button></div><a class="promo" href="#graza"><img src="/brooklyn-delhi-assets/assets/aioli-bowl.jpg" alt="The 8 oz Roasted Garlic Achaar Aioli concept jar beside a bowl of the spread"><div><div class="eyebrow">Alternative tasting</div><h2>Graza × Brooklyn Delhi</h2><p>Test the recipe with Brooklyn Delhi’s existing achaar and Graza Drizzle before committing to a new product.</p><span class="link">Estimate tasting costs</span></div></a>`;

Object.assign(urls,{
  "sproutBD": "https://shop.sprouts.com/store/sprouts/products/21125121-brooklyn-delhi-mango-chutney-9-oz",
  "sproutAioli": "https://shop.sprouts.com/store/sprouts/products/94732633-grz-aioli-garlic-112-fl-oz",
  "sproutPrimal": "https://shop.sprouts.com/store/sprouts/products/66367289-primal-kitchen-garlic-aioli-mayonnaise-with-avocado-oil-85-fl-oz",
  "freshBD": "https://shop.thefreshmarket.com/store/the-fresh-market/products/21125121-brooklyn-delhi-mango-chutney-9-oz",
  "freshT": "https://shop.thefreshmarket.com/store/the-fresh-market/products/24672143-terrapin-ridge-farms-roasted-garlic-avo-aioli-7-75-oz",
  "freshG": "https://shop.thefreshmarket.com/store/the-fresh-market/products/94325458-graza-garlic-aioli-1-each",
  "foodBD": "https://shop.foodtown.com/store/foodtown-54-noll-llc/products/20646299-brooklyn-delhi-indian-simmer-sauce-golden-coconut-curry-mild-12-oz",
  "foodT": "https://shop.foodtown.com/store/foodtown-54-noll-llc/products/24672143-terrapin-ridge-farms-roasted-garlic-avo-aioli-7-75-oz",
  "foodG": "https://shop.foodtown.com/store/foodtown-54-noll-llc/products/94732634-graza-fancy-mayo-12-fl-oz",
  "chipsFM": "https://delivery.thefreshmarket.com/store/the-fresh-market/products/113885834-graza-classic-sea-salt-homestyle-potato-chips-5-50-oz",
  "chipsSM": "https://shop.sprouts.com/store/sprouts/products/113885834-graza-classic-sea-salt-homestyle-potato-chips-5-50-oz",
  "chipsT": "https://www.target.com/p/-/A-95034602",
  "chaat": "https://brooklyndelhi.com/blogs/recipes/potato-chip-chaat",
  "collab": "https://www.nosh.com/pr/2024/11/19/brooklyn-delhi-x-little-spoon-collab",
  "oilchips": "https://www.graza.co/products/hot-n-sweet-olive-oil-potato-chips?variant=48239480438998",
  "snacks": "https://www.conagrabrands.com/files/future-of-snacking-report-2026#page=12",
  "unfi": "https://briarpatch.coop/wp-content/uploads/2026/12/UNFI-Catalog-Jan-June27FINAL.pdf",
  "wholesale": "https://brooklyndelhi.com/pages/faqs",
  "nw": "https://www.nwgourmetfoods.com/pages/services",
  "ny": "https://www.vitaleats.com/co-packing-faq",
  "nj": "https://www.itssaucery.com/about",
  "il": "https://legacyfoodsmanufacturing.com/what-we-do/",
  "tx": "https://creativefw.com/products/dressings",
  "cin": "https://coreapi.cin7.com/openapi.yaml",
  "docs": "https://coreapi.cin7.com/#operation/get_ref_productavailability",
  "calc": "https://help.core.cin7.com/hc/en-us/articles/17647517073295-Calculation-of-Available-On-Hand-and-Allocated-Stock-quantity",
  "auth": "https://help.core.cin7.com/hc/en-us/articles/9982480315407-Connecting-to-the-Cin7-Core-API"
});

const retailerData=[
 ['Sprouts',9.99,'sproutBD','Mango Chutney · 9 oz / $7.99','sproutAioli','Graza Garlic Aioli · 11.2 fl oz / $9.99 list','sproutPrimal','Primal Kitchen Garlic Aioli · 8.5 fl oz / $7.49'],
 ['The Fresh Market',8.99,'freshBD','Mango Chutney · 9 oz / $8.99','freshT','Terrapin Ridge Garlic Avocado Aioli · 7.75 oz / $8.99','freshG','Graza Garlic Aioli · 12 fl oz / $12.39'],
 ['Foodtown · Noll Street, Brooklyn',5.99,'foodBD','Golden Coconut Curry · 12 oz / $8.99','foodT','Terrapin Ridge Garlic Avocado Aioli · 7.75 oz / $5.99–$6.99','foodG','Graza Fancy Mayo · 12 fl oz / $11.99']
];
function shelfBoard(){
 const trial=plan({...s,bulk:0,premium:0});
 return `<div class="block" id="shelf"><div class="over">Online price check · December 29, 2026</div>
 <h2>Comparable shelf prices</h2><p>These grocers list Brooklyn Delhi products. Select a price for the 8 oz purchase plan or ${go('costs','compare lower shelf prices')} for the deli pilot.</p>
 <div class="retails">${retailerData.map(([name,price,b,bl,g,gl,k,kl])=>{
 const n=price*m.channel,c=n*.55,gm=1-m.unit/n,gap=m.unit-c;
 return `<section><h3>${name}</h3><div class="ref"><small>Brooklyn Delhi</small>${link(b,bl)}</div><div class="ref"><small>Other condiments</small>${link(g,gl)}${link(k,kl)}</div>
 ${row('Brand net',usd(n))}${row('Purchase plan GM',pct(gm),gm<.45?'danger':'total')}
 ${row('Max landed cost at 45%',usd(Math.floor(c*100)/100))}<p class="adjust">${gap>0?'Reduce cost by '+usd(Math.ceil(gap*100)/100)+'/jar to reach 45%.':usd(-gap)+'/jar below the limit.'}</p>
 <button class="selectprice" data-set="price" data-val="${price}" aria-pressed="${s.price===price}">${s.price===price?icon('check')+' Using':'Test'} ${usd(price)}</button></section>`}).join('')}</div>
 <p class="fine">The Foodtown test uses the lower of two observed prices. Store and delivery prices vary. These are listed package prices. Fluid ounces and net weights aren’t interchangeable.</p>
 <div class="two tight"><div><h3>Arkansas glass and sunflower mayo</h3><p>${trial.unit>8.99*trial.channel*.55?'At $8.99, negotiate a lower fill fee or jar cost before booking.':'At $8.99, this combination meets the 45% target. Verify weekly sales before reordering glass.'} ${trial.unit>5.99*trial.channel*.55?'At $5.99, evaluate direct wholesale.':'At $5.99, it still meets the target.'}</p></div>
 <div><h3>8 oz purchase plan</h3>${row('Shelf price for a 45% margin',usd(m.gmPrice(.45)))}${row('Selected shelf price',usd(s.price))}${row('Selected gross margin',pct(m.margin))}
 <p class="fine">Assumes ${s.retail}% retail margin, ${s.distribution}% distributor margin and ${s.trade}% of invoiced sales for trade spend. Confirm buyer terms. <a class="link" data-purchase href="#economics">Change purchase terms</a></p></div></div>
 </div>`
}
const copackers=[
 ['NY','Vital Eats','Albany, NY','Hot and cold fill for dressings and condiments. Bottles start at 80 gallons.','Confirm the jar minimum and ability to fill a textured, plant-based emulsion.',80,'ny'],
 ['NJ','It’s Saucery','Bayonne, NJ','Dee & L Foods makes cold-process mayonnaise and private-label sauces, dressings and dips.','Verify egg-free production, allergen controls and 227 g fills in glass.',0,'nj'],
 ['IL','Legacy Foods','Elk Grove Village, IL','Ambient aiolis, vegan options, avocado oil bases and custom sauces.','Check particle size, jar finish, closure and minimums for trials and reorders.',0,'il'],
 ['TX','Creative Foodworks','San Antonio, TX','Glass and plastic from 8 to 32 oz. Published minimum of 1,000 gallons.','Confirm emulsion compatibility and how the plant calculates billable volume.',1000,'tx'],
 ['WA','Northwest Gourmet Foods','Renton, WA','Mayonnaise, vegan formulations and 8–32 oz glass or PET jars.','Request a trial quote and fill limits. Separate processing from East Coast freight.',0,'nw']
];
function network(){
 const gal=m.fill*.227/s.density/3.785411784;
 const density=field('density','Assumed density',.7,1.4,.01,'kg/L',2);
 return `<section class="block"><div class="over">Supplier research</div><h2 id="packers" tabindex="-1">Five potential co-packers</h2>
 <div class="two tight"><div><p>I’d ask the Bayonne plant for a local bid and the Renton plant for a vegan formulation trial. Confirm line availability and pricing.</p></div>
 <div>${density}${row('Volume before rejects',num(gal,1)+' US gal','total')}<small>Each planned fill uses 227 g after blend loss. Measure density to verify tank size, fill and headspace.</small></div></div>
 <div class="partners">${copackers.map(([state,name,city,fit,ask,min,key])=>`<article><div><span class="region">${state}</span><h3>${link(key,name)}</h3><small>${city}</small></div><div><b>${min?(gal>=min?'Meets listed minimum':'Below listed minimum'):'Minimum unconfirmed'}</b><p>${fit}</p></div><div><b>Items to verify</b><p>${ask}</p></div></article>`).join('')}</div>
 <p class="fine">Plants may quote by ingredient input, kettle size or finished units. Verify jar capacity separately from net weight. Confirm processing, storage temperature and shelf life with a qualified team.</p></section>`;
}
function cinView(record,inputs,sku='GA-08'){
 const m=record||plan(s),order=inputs||s;
 const alloc=Math.min(m.received,Math.round(m.weekly)),avail=m.received-alloc;
 const fields={SKU:sku,Location:'3PL East',Batch:'GA-01',OnHand:m.received,Allocated:alloc,Available:avail,OnOrder:0,InTransit:0};
 return `<section class="block cin" id="cin"><div class="over">Cin7 Core · Read-only preview</div><h2>Stock available to sell</h2>
 <p>Simulated warehouse data. Change the receipt above to update the stock available for sale.</p>
 <div class="record"><div class="recordtop"><b>${sku} &nbsp; / &nbsp; 3PL East</b><span>Lot GA-01 · Simulated</span></div>
 <div class="ledger">${stat('On hand',num(m.received))}${stat('Allocated',num(alloc))}${stat('Available',num(avail))}${stat('Unmatched',num(6*order.short))}</div></div>
 <div class="two tight"><div><h3>Receipt check</h3>${row('Packing list · '+num(order.cases)+' cases',num(m.target)+' jars')}${row('Warehouse count · '+num(order.cases-order.short)+' cases',num(m.received)+' jars')}${row('Receipt variance',order.short?'−'+num(6*order.short)+' jars':'Matched',order.short?'danger':'total')}
 <p>${order.short?'Keep the receipt open. Match the signed delivery record to the purchase receipt by SKU, location and lot. Request a recount before adjusting stock.':'The quantities match. Verify the signed warehouse receipt before closing the order.'}</p></div>
 <div><h3>Cin7 stock balances</h3><p>From <b>OnHand</b>, subtract the first week’s <b>Allocated</b> orders to calculate <b>Available</b> stock for this warehouse.</p>
 <p>Excluding goods in transit, new orders can draw on <b>${num(avail)} available jars</b>.</p></div></div>
 <details><summary>Cin7 v2 field mapping</summary>
 <p>A private server would authenticate, retrieve each page and filter by warehouse and lot. This sample shows the selected fields after receipt.</p>
 <code>GET /externalapi/v2/ref/productavailability?Sku=${sku}&amp;Location=3PL%20East&amp;NonZeroProductsOnly=false</code>
 <pre>${JSON.stringify({ProductAvailabilityList:[fields]},null,2)}</pre>
 <p>For a simple purchase order, use <code>GET /externalapi/v2/purchase/stock?TaskID={guid}</code>. Check SKU, Location, BatchSN, Quantity and Received on authorized lines. Count each receipt once. Match BatchSN to Batch where available. Transfers and advanced purchases require separate checks.</p>
 <small>${link('docs','Cin7 developer guide')} · ${link('cin','API schema')} · ${link('calc','Stock definitions')} · ${link('auth','Authentication')}</small></details></section>`
}


function chipPlan(){
 const bags=s.bags,price=s.chipPrice,distrib=s.chipDist/100,retailer=s.chipRetail/100,promo=s.chipTrade/100;
 const receipts=price*(1-retailer)*(1-distrib)*(1-promo),fee=receipts*s.royalty/100;
 const oil=s.oilGrams/1000*s.oilRate,food=s.potato+oil+s.spice;
 const variable=food+s.pouch+s.fry+s.transport;
 const cash=receipts-fee-variable,profit=cash*bags-s.launch;
 const outlay=variable*bags+s.launch,recover=Math.ceil(outlay/(receipts-fee)-1e-9);
 const sold=Math.min(bags,Math.round(s.chipPace*s.doors*6));
 const funding=sold*(receipts-fee)-outlay;
 return {outlay,recover,bags,price,receipts,fee,oil,food,variable,cash,profit,sold,funding,margin:profit/(bags*receipts)}
}

Object.assign(urls,{story:'https://brooklyndelhi.com/pages/our-story',grazaOil:'https://www.graza.co/products/drizzle',grazaMayo:'https://www.graza.co/products/garlic-aioli'});
function partnership(){
 const spend=s.jointCost*s.share/100,needed=Math.ceil(spend/s.jarReturn-1e-9),lift=needed/(s.testLocations*s.testDuration);
 return {spend,needed,lift}
}
const motionPolicy=matchMedia('(prefers-reduced-motion: reduce)');
const filmHTML=()=>`<figure class="foldhero" id="chip-film"><div class="cinema">
<video id="chip-video" muted playsinline preload="metadata" poster="/brooklyn-delhi-assets/assets/chips-poster.jpg" aria-label="Golden potato chips fall around a proposed Graza and Brooklyn Delhi chip bag." controls>
<source src="/brooklyn-delhi-assets/assets/chips.mp4" type="video/mp4">
</video><button class="playcover" id="still" aria-label="Play the five-second chip film"><img src="/brooklyn-delhi-assets/assets/chips-poster.jpg" alt=""><span aria-hidden="true">▶</span></button></div>
<figcaption><span>${conceptCaption}</span><button type="button" class="link" id="take">Play film</button></figcaption>
</figure>`;
function wireFilm(){
 const clip=$('chip-video'),btn=$('take');
 if(!clip||!btn)return;
 clip.muted=true;
 const sync=()=>{btn.textContent=clip.ended?'Replay film':clip.paused?'Play film':'Pause film'};
 const play=()=>{if(clip.ended)clip.currentTime=0;clip.play().catch(sync)};
 const cover=$('still');
 clip.onplaying=()=>{cover.hidden=true};
 cover.onclick=play;
 btn.onclick=()=>clip.paused?play():clip.pause();
 clip.onplay=clip.onpause=clip.onended=sync;
 clip.onerror=()=>{btn.hidden=true;btn.style.display='none'; cover.hidden=false;cover.disabled=true;cover.querySelector('span').hidden=true};
 const watcher=new IntersectionObserver(entries=>{
  if(!clip.isConnected){watcher.disconnect();return}
  if(entries.some(e=>e.intersectionRatio>=0.46)){
    watcher.disconnect();
    if(!motionPolicy.matches&&clip.currentTime===0&&clip.paused){
      play();
    }
  }
 },{threshold:[0,.46]});
 watcher.observe(clip);
}
motionPolicy.addEventListener('change',e=>{if(e.matches)$('chip-video')?.pause()});


function recipeStory(){
 const t=partnership();
 return `<div class="eyebrow">Independent proposal &nbsp; / &nbsp; Brooklyn Delhi × Graza</div>
 <section class="foldhead"><h1>Roasted garlic achaar tasting</h1><p>Measure sales of the existing achaar and oil before developing a new product.</p></section>
 <figure class="foldhero"><img src="/brooklyn-delhi-assets/assets/fold.jpg" alt="Roasted garlic achaar and mayo beside the original 9 oz jar."><figcaption>Proposed tasting with the original 9 oz achaar. <a href="#chips">Watch the chip film</a></figcaption></figure>
 <div class="two pitch"><div><h2>Store selection</h2><p>Brooklyn Delhi started selling ${link('story','achaar at New York markets')}. I’d start with stores that stock both the achaar and Graza Drizzle. Compare jar and oil sales against similar stores without tastings.</p></div>
 <div><h2>Two recipes on toast</h2><p>Start with the achaar and mayo from ${link('toast','tomato toast')}. For the second sample, follow Brooklyn Delhi’s ${link('recipe','aioli recipe')} with ${link('grazaOil','Graza Drizzle')} and lemon.</p></div></div>
 <section class="block"><div class="over">Existing products</div><h2>Tasting budget and break-even sales</h2>
 <p>Measure the change in weekly sales and reorders. This tests the jars and oil. The chips need a separate trial.</p>
 <div class="two pitch"><div><div class="fields">${field('testLocations','Test stores',1,500)}${field('testDuration','Weeks',1,26)}</div>
 <div class="fields">${field('jointCost','Total tasting cost',1,200000,1,'$')}${field('share','Brooklyn Delhi share',1,100,1,'%')}</div>
 ${rate('jarReturn','Contribution per 9 oz jar')}
 </div><div>${row('Brooklyn Delhi’s cost',usd(t.spend))}${row('Extra jars to break even',num(t.needed))}${row('Extra jars per store per week',num(t.lift,2),'total')}
 <p>Use contribution after variable costs for the original 9 oz achaar. The 8 oz aioli has a separate ${go('costs','cost plan')}.</p></div></div>
 <small>The budget covers staffing, ingredients, materials and fees. Verify store costs and contribution per jar before booking.</small></section>
 <div class="block"><h2>Oil choice</h2><p>Brooklyn Delhi’s ${link('product','achaar')} contains canola oil. Matching the all-olive-oil specification of ${link('grazaMayo','Graza’s Garlic Aioli')} would require reformulating both the achaar and the mayo. The proposed chips use a dry seasoning.</p></div>
 <a class="promo nextchip" href="#chips"><img src="/brooklyn-delhi-assets/assets/graza.jpg" alt="Proposed roasted garlic achaar chip bag"><div><div class="eyebrow">Follow-up concept</div><h2>Roasted garlic achaar chips</h2><p>Test a roasted garlic seasoning on Graza’s olive oil chips.</p><span class="link">View the film and trial costs</span></div></a>`;
}
function recipeBrief(){
 const t=partnership();
 return `<div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent proposal</div>
 <h2 id="dialogtitle">Roasted garlic achaar tasting</h2><div class="receipt"><img src="/brooklyn-delhi-assets/assets/fold.jpg" alt="Illustration of achaar and mayo"><p>Serve Brooklyn Delhi’s spicy aioli with Graza Drizzle alongside a simpler spread of Roasted Garlic Achaar and mayo. Offer both on tomato toast.</p></div>
 <h3>Sales and reorders</h3><p>Compare changes in weekly sales of 9 oz achaar at tasting stores and matched stores without tastings. Track reorders. Graza would measure oil sales separately.</p>
 <div class="briefgrid"><div>${row('Test stores',num(s.testLocations))}${row('Test weeks',num(s.testDuration))}${row('Joint spend',usd(s.jointCost))}${row('Brooklyn Delhi share',s.share+'%')}</div><div>${row('Cost to Brooklyn Delhi',usd(t.spend))}${row('Contribution per jar',usd(s.jarReturn))}${row('Extra jars needed',num(t.needed))}${row('Extra jars per store per week',num(t.lift,2),'total')}</div></div>
 <h3>Product development</h3><p>Roasted Garlic Achaar contains canola oil. To meet Graza’s olive oil specification for a packaged aioli, reformulate the achaar and mayo.</p><p class="fine">This tasting is a proposal. Costs are estimates. Neither brand has agreed to participate.</p>
 <div class="ctas noprint"><button class="primary" data-action="print">Print / Save PDF</button></div>`
}


const catalog=()=>`BriarPatch’s <a href="https://briarpatch.coop/special-order-request/" target="_blank" rel="noreferrer">January–June 2027 UNFI catalog</a> lists <a href="${urls.unfi}#page=196" target="_blank" rel="noreferrer">Roasted Garlic Achaar, p. 196</a> and <a href="${urls.unfi}#page=266" target="_blank" rel="noreferrer">four Graza chip flavors, p. 266</a>.`;
function chipDecision(c){
 const weekly=c.recover/(s.doors*6);
 if(c.profit<0)return `Even at sellout, Graza falls ${usd(-c.profit,0)} short. Revise the price or production bid before a trial.`;
 const gap=c.funding<0?`At ${num(s.chipPace,1)} per week, the gap is <b>${num(c.recover-c.sold)} bags</b> or ${usd(-c.funding,0)} in upfront costs.`:`Graza covers the run with <b>${usd(c.funding,0)} left</b> after six weeks.`;
 return `Graza needs to sell <b>${num(c.recover)} bags</b> to recover ${usd(c.outlay,0)}. Over six weeks, that’s about ${num(weekly,weekly<1?2:1)} bags per store per week across ${num(s.doors)} stores. ${gap}`;
}
function graza(){
 const c=chipPlan();
 return `<section class="chip-intro">
 <div class="eyebrow">Brooklyn Delhi × Graza &nbsp; / &nbsp; Unofficial concept</div>
 <h1>Roasted Garlic<br><em>Achaar Chips</em></h1>
 <p>I’d bring roasted garlic, lemon and chile to Graza’s olive oil potato chips. A ${link('toast','tomato toast recipe')} on the bag could introduce snack shoppers to the original achaar.</p>
 <div class="chip-return"><b>Brooklyn Delhi royalty · six-week estimate</b><strong>${usd(c.fee*c.sold,0)}</strong>
 <span>${num(c.sold)} of ${num(c.bags)} bags sold · ${usd(c.price)} retail · ${num(s.royalty,1)}% of net sales</span></div>
 <a href="#trial-costs" class="link">Adjust price, sales and royalty →</a>
 </section>
 ${filmHTML()}
 <div class="chip-call"><h2>Before booking a run</h2><p>${chipDecision(c)}</p></div>
 <div class="two pitch"><div><h2>Flavor test</h2>
 <p>Brooklyn Delhi’s ${link('chaat','potato chip chaat')} pairs chips with chutney and chickpeas. I’d test a dry blend of garlic, lemon, chile, turmeric and jaggery on ${link('oilchips','Graza’s chips')}. Compare heat and acidity against the ${link('product','original achaar')}.</p></div>
 <div><h2>Demand signal</h2><p>U.S. shoppers spent $1.04 billion on chili-lime snacks in the year to April 19, 2026. The shelf test would measure demand for achaar chips.</p>
 <small>${link('snacks','Circana via Conagra · U.S. MULO+ and convenience, p. 12')}</small></div></div>
 <div class="block" id="chip-retail"><div class="over">Distribution</div><h2>Where to test</h2>
 <p>${catalog()} Brooklyn Delhi ${link('wholesale','names UNFI as a distributor')}. Confirm the local distribution center, buyer and new item approval before proposing a shelf date.</p>
 <small>UNFI · 26 MB PDF · Achaar 46461 · Chips 36524, 36525, 36543 and 36549</small>
 <p>Sprouts and The Fresh Market list both brands. Select a Graza price to update the trial.</p>
 ${table(['Retailer','Brooklyn Delhi','Graza chips · 5.5 oz','Test price'],[['Sprouts',link('sproutBD','Mango Chutney · $7.99'),link('chipsSM','Classic Sea Salt'),chipButton(6.99)],['The Fresh Market',link('freshBD','Mango Chutney · $8.99'),link('chipsFM','Classic Sea Salt'),chipButton(7.89)],['Target','Price reference only',link('chipsT','Hot ’n Sweet'),chipButton(5.79)]],'Graza retail references')}
 <small>Online listings checked December 29, 2026. Local prices, delivery markups and promotions vary.</small>
 <div class="chip-live">${row('Net sales per bag at '+usd(c.price),usd(c.receipts,3))}${row('Six-week royalty',usd(c.fee*c.sold,0))}</div></div>
 <div class="block" id="trial-costs"><div class="over">Illustrative terms</div><h2>Costs and royalties</h2>
 <p>Graza would make and sell the chips. Brooklyn Delhi would develop the seasoning for a royalty. All costs, store counts and sales rates are assumptions for a 5.5 oz bag.</p>
 <div class="two"><div><div class="fields">${field('chipPrice','Shelf price / bag',1,30,.01,'$',2)}${field('bags','Trial bags',500,500000)}</div>
 <div class="fields">${field('chipRetail','Retail margin',0,65,.5,'%',1)}${field('chipDist','Distributor margin',0,50,.5,'%',1)}</div>
 <div class="fields">${field('chipTrade','Trade spend',0,40,.5,'%',1)}${field('royalty','Royalty',0,25,.5,'%',1)}</div>
 <div class="fields">${field('doors','Test stores',1,5000)}${field('chipPace','Bags / store / week',0,500,.5,'',1)}</div>
 ${field('launch','Trial setup',0,100000,1,'$')}
 <div class="trial-results">${row('Six-week sales',num(c.sold)+' bags') }${row('Brooklyn Delhi royalty',usd(c.sold*c.fee,0))}${row(c.funding<0?'Graza cash still at risk':'Graza cash above run cost',usd(Math.abs(c.funding),0),'total')}</div>
 <details id="chip-inputs"><summary>Ingredients, packaging and freight</summary>
 <div class="fields">${field('oilGrams','Oil used / bag',1,150,1,'g')}${rate('oilRate','Olive oil / kg')}</div>
 <div class="fields">${rate('potato','Potatoes / bag')}${rate('spice','Seasoning / bag')}</div>
 <div class="fields">${rate('pouch','Printed bag')}${rate('fry','Fry and pack')}</div>
 ${rate('transport','Freight per bag')}</details>
 <small>Retail and distributor margins apply in sequence. Trade spend reduces invoiced sales. The royalty applies to the balance.</small></div>
 <div><h3>Per bag</h3>${row('Graza net sales',usd(c.receipts,3))}${row('Ingredients, including '+usd(c.oil,3)+' oil',usd(c.food,3))}${row('Frying, packaging and freight',usd(c.variable-c.food,3))}${row('Royalty',usd(c.fee,3))}${row('Graza contribution before setup',usd(c.cash,3),'total')}
 <h3>At full sell-through</h3>${row('Brooklyn Delhi royalty revenue',usd(c.fee*s.bags,0))}${row('Graza contribution after setup',usd(c.profit,0),'total')}${row('Contribution margin',pct(c.margin))}
 </div></div>
 <small>Estimates exclude overhead, extra selling costs and flavor development. Confirm production minimums and get delivered bids.</small></div>
 <div class="two edge" id="chip-test"><div><h2>Six-week shelf test</h2>
 ${row('Upfront cash',usd(c.outlay,0))}${row('Bags to recover cash',c.recover>c.bags?'Above run size':num(c.recover))}
 ${row('Weekly bags per store to sell out',num(c.bags/(s.doors*6),1),'total')}
 <p>Check the required pace against Graza’s existing flavors before booking. Match trial stores with similar stores at the same prices. Track total chip and jar sales in both groups.</p>
 <p>Allow for lost sales of other flavors. Expand only if both brands earn more after launch costs.</p>
 <a class="link" href="#graza">Compare an in-store tasting →</a></div><figure><img class="wide" src="/brooklyn-delhi-assets/assets/graza.jpg" alt="Proposed 5.5 oz roasted garlic achaar chip bag"><figcaption>${conceptCaption}</figcaption></figure></div>`;
}

function chipButton(price){return `<button data-set="chipPrice" data-val="${price}" class="selectprice" aria-pressed="${s.chipPrice===price}">${s.chipPrice===price?icon('check'):''} ${usd(price)}</button>`;}


sections.graza=recipeStory;sections.chips=graza;
const evidence=()=>`<div class="marketdata">
<div><strong>+60%</strong><p>Garlic specialty mayo sales growth vs. 34% for all specialty mayo.</p><small>${link('sales','SPINS via PRESENCE')} · 52 weeks to Apr 21, 2024</small></div>
<div><strong>+23%</strong><p>Avocado oil mayo sales growth in 2025. Overall mayo sales fell 1%.</p><small>${link('oil','SPINS via FoodNavigator')} · Mar 11, 2026</small></div></div>`;
const origin=()=>`<div class="origin"><img src="/brooklyn-delhi-assets/assets/reference.png" alt="Original Brooklyn Delhi Roasted Garlic Achaar jar"><div><h3>Roasted Garlic Achaar</h3><p>Brooklyn Delhi lists garlic, lemon juice, canola oil, spices including chili and turmeric, salt, jaggery and distilled vinegar. Both mayo options retain the achaar’s canola oil.</p><small>${link('product','Label and original image © Brooklyn Delhi')}</small></div></div>`;
sections.market=()=>`${head('Retail prices and demand','Use comparable products to set an 8 oz test price.')}${testLink()}
<div class="two market"><div><img class="wide" src="/brooklyn-delhi-assets/assets/toast.jpg" alt="Tomato toast beside the proposed jar of achaar aioli"><small>${conceptCaption}</small></div>
<div><h2>Recipe and use</h2><p>Brooklyn Delhi’s ${link('toast','tomato toast')} combines achaar and mayo. The proposed spread uses those two ingredients. Brooklyn Delhi’s ${link('recipe','aioli recipe')} also adds olive oil and lemon.</p>
${evidence()}<p>These are category trends. The deli test measures demand for this spread.</p>
<h3>Retail test</h3><p>Compare sunflower and avocado oil bases in a blind tasting. Reveal the price, then track purchases, repeat sales and jars sold per store per week against similar stores.</p>
${go('sell-through','Greene Grape pilot','primary')}</div></div>
${origin()}${shelfBoard()}`;
const unitName=l=>l.unit==='ea'?'each':'kg';
const q=(l,n)=>num(n,l.unit==='kg'?2:0);
sections.materials=()=>`${head('Recipe and unit costs','Adjust the blend or delivered prices to update purchasing, production and margin.')}
<div class="two"><div><h2>Blend by weight</h2>${toggle()}
<div class="fields">${field('spread','Achaar by weight',10,35,1,'%') }${field('process','Blend yield',80,100,.5,'%',1)}</div>
<div class="bargraph" aria-label="Recipe proportions"><i style="width:${s.spread}%"></i></div>
<div class="split"><b>${num(s.spread*.01*227,1)} g achaar</b><b>${num((100-s.spread)*.01*227,1)} g mayo base</b></div></div>
<div><h2>Materials per jar received</h2>${row('Ingredients',usd(m.ingredients/m.received,3))}${row('Glass, closure, label and case',usd(m.packaging/m.received,3))}${row('Total materials',usd(m.materials/m.received,3),'total')}<p>Costs include bulk achaar, prepared mayo, blending losses and rejected packs.</p></div></div>
<div class="toolbar"><h2>Bill of materials</h2><button data-action="csv">${icon('download')} Purchase plan CSV</button></div>
${table(['Component','Run need','Unit','Delivered rate','Run cost','Per jar'],m.lines.map(l=>[l.name,q(l,l.need),unitName(l),l.rateKey?`<span class="smallinput">${rate(l.rateKey,l.name+' rate')}</span>`:go('buying',usd(l.rate,3)+' ↗'),usd(l.cost),usd(l.cost/m.received,3)]),'Bill of materials')}
<p class="fine">Glass and lid rates link to Purchasing. The 227 g recipe and artwork are provisional. Validate the formula, packaging, process safety, labeling and shelf life before sale.</p>${go('buying','Review purchase plan','primary')}`;
const scheduleNote=()=>m.delay?note(`<b>${m.critical}</b> delays production by ${m.delay} ${m.delay===1?'day':'days'}. Request earlier delivery or confirm a new slot on ${date(m.start)} instead of ${date(s.slot)}.`,true):note(`<b>${m.critical}</b> sets the earliest start. After two days for receiving, ${s.slot-m.first} ${s.slot-m.first===1?'day remains':'days remain'} before production.`);
sections.buying=()=>`${head('Glass and material orders', 'I’d sample Arkansas Glass first. Compare delivered costs, cash required and unused stock.')}
<div class="buy-inputs">${field('cases','Cases of six',100,10000)}${field('jarStock','Arkansas jars on hand',0,100000)}</div>
<div class="jar-note"><b>${num(m.fill)} fills</b> for ${num(m.target)} saleable jars at ${num(s.reject,1)}% rejects. Only Arkansas matches the assumed inventory.</div>
${routeChoice()}

${jarComparison()}
<p class="jar-note">Filled cost includes ingredients, labels, cases, losses, co-packing and freight to the warehouse. Totals use unrounded rates.</p>
${sourcingDetail()}
<div class="two jar-panel"><div><h2>Other inputs</h2>
<div class="fields">${field('achaarStock','Achaar on hand',0,30000,1,'kg')}${s.premium?'<p class="fine">Avocado base has no starting stock.</p>':field('baseStock','Mayo on hand',0,30000,1,'kg')}</div></div>
<div><h2>Run costs and inventory</h2>${row('New material purchases',usd(m.cash),'total')}${row('Materials consumed',usd(m.materials))}${row('Ending stock at standard cost',usd(m.remain))}</div></div>
${scheduleNote()}<div class="toolbar"><h2>Draft orders</h2><button data-action="csv">${icon('download')} Purchase plan CSV</button></div>
${table(['Material','Need','On hand','Due in','Min. / pack','Order','Arrives','New spend'],m.lines.map(l=>[l.name+`<small>${l.from} · ${l.unit}</small>`,q(l,l.need),num(l.opening),num(l.inbound),num(l.min)+' / '+num(l.pack),`<b>${num(l.order)}</b>`,l.order?date(l.days):'—',usd(l.cash)]),'Open purchase recommendations')}
<p class="fine">Jan 11, 2027 simulation. Only Arkansas has existing lids, with 600 on hand and 1,000 due Jan 18. Stock uses current rates.</p><div class="workbook"><div><h3>Glass comparison workbook</h3><p>Excel starts with 800 cases in Bayonne. Select another plant to compare routes. The CSV reflects your current plan.</p></div><a download="Alex_Buckner_Glass_Pilot.xlsx" href="/brooklyn-delhi-assets/assets/glass-pilot.xlsx?v=units1" class="link">${icon('download')} Glass model · Excel</a></div>${go('production','Review co-packer run','primary')}`;
sections.production=()=>`${head('Production schedule','Lot GA-01 · Simulated material arrivals, pack yield and warehouse delivery.')}
${routeChoice()}
<div class="two"><div><h2>Run parameters</h2><div class="fields">${field('cases','Cases of six',100,10000)}${field('slot','Days to booked slot',3,100)}</div>
<div class="fields">${field('process','Blend yield',80,100,.5,'%',1)}${field('reject','Pack rejects',0,15,.1,'%',1)}</div>
<div class="fields">${rate('fillFee','Fee per fill') }${field('setup','Setup per run',0,50000,1,'$')}</div>
${row('Ingredient input',num(m.mix,2)+' kg') }${row('Planned fills × 227 g',num(m.fill))}${row('Reject allowance',num(m.fill-m.target)+' jars') }${row('Good output',num(m.target)+' jars','total')}</div>
<div><h2>Co-packer schedule</h2>${[['Place material orders',0],['All materials in',m.ready],['Ready after receiving',m.first],['Run and pack',m.start],['Release after review',m.start+2],['Warehouse delivery',m.eta]].map(([name,day])=>`<div class="milestone"><span>${date(day)}</span><b>${name}</b></div>`).join('')}${scheduleNote()}</div></div>
<div class="two edge"><div><h2>Pilot requirements</h2><p>${fitNote()} Verify capacity, yield, allergens, lot records and ingredient specifications. Confirm process safety, shelf life and labeling. Certification and shelf stability remain unverified.</p></div>
<div><h2>Pack reconciliation</h2>${row('Expected to ship',num(s.cases)+' cases') }${row('Received at warehouse',num(s.cases-s.short)+' cases') }${go('inventory','Reconcile receipt','primary')}</div></div>${network()}`;


const reText=()=>m.next>=0?`Order by <b>${date(m.eta+m.next)}</b>, ${m.next} ${m.next===1?"day":"days"} after receipt, to keep ${s.buffer} ${s.buffer===1?"week":"weeks"} of safety stock.`:`Order <b>${-m.next} ${m.next===-1?"day":"days"} before receipt</b> to maintain safety stock. Reserve another slot or launch in fewer stores.`;
sections.inventory=()=>`${head('Inventory and reorders','Match the invoice to the warehouse receipt before paying the co-packer.')}
<div class="two"><div><h2>Warehouse receipt</h2>
<div class="receipt"><img src="/brooklyn-delhi-assets/assets/case.jpg" alt="Six-jar concept case"><div>${row('Co-packer billed',num(s.cases)+' cases') }${row('3PL received',num(s.cases-s.short)+' cases') }${row('On hand',num(m.received)+' jars','total')}</div></div>
<div class="choice"><b>Receiving test</b>${seg('short','Exact count','3 cases short',3)}</div>
${s.short?note(`<b>${num(6*s.short)} jars missing.</b> Hold payment on ${s.short} cases. Without a credit, each received jar costs ${usd(m.unit-m.batch/m.target,3)} more.`,true):note('The count matches. Rejects are excluded.')}</div>
<div><h2>Demand assumptions</h2>
<div class="fields">${field('stores','Stores',1,5000)}${field('velocity','Jars / store / week',.5,50,.5,'',1)}</div>
${field('buffer','Safety stock in weeks',0,8,.5,'wk',1)}
${row('Weekly demand',num(m.weekly,1)+' jars') }${row('Weeks of cover',num(m.cover,1),'total') }${row('Repeat lead time',m.lead+' days') }${row('Reorder point',num(m.reorder)+' jars')}
<p>${reText()}</p></div></div>
${cinView()}<div class="toolbar"><h2>Projected stock on hand</h2><small>First delivery · ${date(m.eta)}</small></div>
${table(['Week of','Opening','Demand','Shipped','Unfilled','Closing','Stock left'],m.moves.map(r=>[date(m.eta+(r.week-1)*7),num(r.open),num(r.demand),num(r.ship),r.miss?`<strong class="danger">${num(r.miss)}</strong>`:'—',num(r.close),`<div class="mini"><i style="width:${r.close/m.received*100}%"></i></div>`]),'Eight-week inventory projection')}
<p class="fine">First lot only. Reorder lead time includes the slowest outstanding component plus seven days for receiving, review and transit.</p>${go('economics','Review margins','primary')}`;
Object.assign(urls,{
 groceryTerms:'https://prod-agr.mt.gov/_docs/marketing-docs/sellingtoretail/selling_to_grocery_stores-Chapter_3_pricing.pdf#page=2',
 condimentSpend:'https://republic.com/true-made-foods',
 promoTerms:'https://vtspecialtyfoods.org/client_media/files/event%20presentations/webinars/VSFA%202020%20Trade%20Spend%20Webinar%209_16_20.pdf#page=7'
});
function channelCheck(){
 const examples=[
   ['Current plan',s.retail,s.distribution,s.trade],
   ['Specialty grocery',40,22,15],
   ['Keystone, direct',50,0,s.trade],
   ['Keystone, distributed',50,22,s.trade]
 ];
 return `<section class="block terms-test">
 <h2>Keystone pricing</h2>
 <p>At ${usd(s.price)} retail, a 50% margin leaves ${usd(s.price/2)} for the buyer to pay. Direct sales still incur delivery and service costs.</p>
 <table class="unit-table" aria-label="Channel scenarios using the same jar and shelf price">
 <thead><tr><th scope="col">Route</th><th scope="col">Brand net</th><th scope="col" class="unit-sum">Brand GM</th><th scope="col">Shelf for 45% GM</th></tr></thead>
 <tbody>${examples.map(([name,retail,distribution,trade])=>{
  const x=plan({...s,retail,distribution,trade});
  return `<tr><th scope="row">${name}<small>${retail}% / ${distribution}% / ${trade}%</small></th><td>${usd(x.net)}</td><td class="unit-sum">${pct(x.margin)}</td><td>${usd(x.gmPrice(.45))}</td></tr>`
 }).join('')}</tbody></table>
 <p class="fine">Rates show retail margin, distributor margin and trade spend. Trade applies to the brand invoice.</p>
 <p class="fine">${link('groceryTerms','Montana’s grocery guide')} uses 40% for a slower-selling mustard. A ${link('promoTerms','Vermont Specialty Food Association example')} budgets 15% for marketing allowances. Condiment maker ${link('condimentSpend','True Made Foods')} reported 20% annual trade spend in 2021. Confirm terms with the buyer.</p></section>`
}

const bridge=()=>{const retailer=s.price*s.retail/100,dist=(s.price-retailer)*s.distribution/100,trade=(s.price-retailer-dist)*s.trade/100;
 return row('Shelf price',usd(s.price))+row('Retailer margin','−'+usd(retailer))+row('Distributor margin','−'+usd(dist))+row('Trade allowance','−'+usd(trade))+row('Net to brand',usd(m.net),'total')+row('Landed cost','−'+usd(m.unit))+row('Gross profit per jar',usd(m.profit),'total');};
const scenarios=()=>table(['Mayo base','Glass route','Orders','Slot slip','Landed / filled jar','Gross margin','Shelf for 45% GM'],[0,1,2,3,4,5].map(i=>{const premium=i%2,bulk=Math.floor(i/2),x=plan({...s,premium,bulk}),on=s.premium===premium&&s.bulk===bulk;
return [`<button class="scenario" aria-pressed="${on}" data-scenario="${i}">${on?icon('check',16):''} ${premium?'Avocado':'Sunflower'}</button>`,jarNames[bulk],usd(x.cash,0),x.delay?x.delay+' days':'On time',usd(x.unit),pct(x.margin),usd(x.gmPrice(.45))]}),'Scenario comparison');
sections.economics=()=>`${head('Gross margin by supplier','Select a base and jar supplier to update the 8 oz purchase plan.')}${testLink()}
${scenarios()}${note('<b>Base comparison.</b> '+hurdle())}<div class="two edge"><div><h2>Channel assumptions</h2>${planInputs()}
<div class="fields">${field('retail','Retail margin',0,65,.5,'%',1)}${field('distribution','Distributor margin',0,50,.5,'%',1)}</div><div class="fields">${field('trade','Trade spend',0,40,.5,'%',1)}${field('freight','3PL quote override',0,999999,.01,'$',2)}</div>
<div class="freight-notes">
 ${row('Filled cases to warehouse',usd(m.outbound.amount))}
 <details id="outbound-math"><summary>Warehouse delivery estimate</summary>
 <p>Estimated ${num(s.cases)} six-packs on ${m.outbound.pallets} pallets. Assumes 20 cases per layer, eight layers per pallet. Confirm stacking limits and gross weight.</p>
 <p>${link('ltl','Humble’s Northeast LTL data')} gives ${m.outbound.pallets>6?'a proxy for groups of six pallets. Request a truckload bid.':'a middle range by pallet count.'} I modeled ${cashRange([m.outbound.costs[0],m.outbound.costs[2]])}, with ${usd(m.outbound.costs[1],0)} as the base.</p>
 <p>${s.plant>1?'Verify this Northeast estimate for other regions. ':''}Enter a dock-to-dock quote from ${copackers[lanes[s.plant].candidate][2]}. Zero restores the benchmark. Inbound empty glass is priced separately.</p>
 </details></div>
<h3>Cost per received jar</h3>
${[['Ingredients',m.ingredients],['Packaging',m.packaging],['Co-packer and setup',m.conversion],['Filled cases to 3PL',m.outbound.amount]].map(([n,v])=>row(n,usd(v/m.received,3))).join('')}
${row('Landed cost',usd(m.unit),'total')}</div>
<div><h2>Retail to brand</h2>${bridge()}
<div class="metrics duo">${stat('Gross margin',pct(m.margin))}${stat('Gross profit at sellout',usd(m.profit*m.received,0))}</div>
${note(`A <b>${usd(m.gmPrice(.45))}</b> shelf price supports a 45% gross margin with these assumptions. ${m.gmPrice(.45)<=200?'<button class="link" data-set="price" data-val="'+m.gmPrice(.45)+'">Use this price</button>':''}`)}
<p class="fine">Assumes all jars sell. Excludes storage, fulfillment, returns, commissions, overhead and taxes.</p></div></div>${channelCheck()}`;
function sources(){Object.assign(urls,retailPlan.sources);
 const chipRefs=`<h3>Graza olive oil chips</h3><p>${catalog()} Confirm local availability with ${link('wholesale','UNFI')}. Online prices come from ${link('chipsSM','Sprouts')}, ${link('chipsFM','The Fresh Market')} and ${link('chipsT','Target')}.</p><p>${link('snacks','Circana via Conagra, p. 12')} covers chili-lime snacks. Costs, rates and store counts are estimates. Cash recovery assumes prompt payment and no proceeds from unsold bags. Neither brand has agreed to terms.</p>`;
 if(tab==='chips'||tab==='graza')return `<h2 id="dialogtitle">Sources &amp; assumptions</h2>${chipRefs}<h3>Recipe and tasting</h3><p>${link('chaat','Potato chip chaat')}, ${link('recipe','roasted garlic aioli')} and ${link('oilchips','Graza’s chips')} informed this concept. Tasting costs and sales targets are estimates. The chips are a concept product only.</p>`;
 return `<h2 id="dialogtitle">Sources &amp; assumptions</h2><p>The aioli and chips are concept products only. Brooklyn Delhi already sells the 9 oz achaar. I developed this proposal independently. Neither brand has agreed to the terms shown.</p>
${origin()}<p>Brooklyn Delhi’s ${link('recipe','aioli recipe')} and ${link('toast','tomato toast')} inspired the spread. Initial costs assume 20% achaar by weight.</p>
${evidence()}<p>PRESENCE reports SPINS data from natural and conventional retail channels, powered in part by Circana. Category sales alone cannot establish demand for the spread.</p>
<h3>Deli forecast</h3><p>${link('founder','Chitra Agrawal’s account')} of a tomato achaar sandwich inspired the ${link('counter','Greene Grape')} proposal. No retail agreement or sales history is assumed. Price test sets costs and terms. Sell-through adds incremental jar sales and counter support. Inventory and production assume the first lot arrives on February 6, 2027.</p><h3>8 oz purchase plan</h3><p>Costs, terms, volumes, yields, lots and dates are estimates. Links document plant capabilities and supplier listings for ${link("ark","Arkansas Glass")}, ${link("gold","Tecnocap lids")}, ${link("bok","Boklan")} (${link("bokPrice","FOB prices")}) and ${link("olu","OLU Pack")}. Freight estimates use ${link('ltl','Humble truck rates')} and ${link(lanes[s.plant].market,'Freightos sea routes')}. Confirm import costs, lids, headspace and final delivery. No quotes or partnerships are in place. This local model has no connection to Cin7, QuickBooks or suppliers. Reloading resets it.</p>
<ul><li>Each case holds six saleable jars. Planned fills include rejects. Multiply fills by 227 g and divide by blend yield to calculate ingredient input.</li>
<li>Orders cover shortages after stock on hand and inbound deliveries. Minimums, pack sizes and price breaks apply. Stock uses the selected replacement rate or the first price tier if no order is needed.</li>
<li>Allocate glass freight, duty and fees across purchased jars. Landed cost per jar divides materials consumed, conversion, setup and warehouse freight by jars received. Warehouse freight uses Northeast pallet rates pending a quote. Verify destination and handling. New spend covers full packs ordered and excludes prior orders and labor.</li>
<li>Gross margin uses net sales after channel deductions. The 45% target and trial weights are assumptions. Costs are in USD. Dates count calendar days from January 11, 2027.</li>
<li>Before production, verify package fit, shelf life, storage, labeling, certifications and the co-packer’s process.</li></ul>${chipRefs}`}

function chipBrief(){
 const c=chipPlan();
 return `<div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent proposal</div><h2 id="dialogtitle">Graza × Brooklyn Delhi</h2>
 <div class="receipt"><img src="/brooklyn-delhi-assets/assets/graza.jpg" alt="Proposed bag"><div><h3>Roasted Garlic Achaar Potato Chips</h3><p>${num(s.bags)} bags of 5.5 oz at ${usd(s.chipPrice)} each. Roasted garlic seasoning with lemon, chile, turmeric and jaggery.</p></div></div>
 <h3>Proposed terms</h3><p>Graza would produce and sell the chips. Brooklyn Delhi would develop the flavor for a ${num(s.royalty,1)}% royalty on net sales. Assumptions include ${s.chipRetail}% retail margin, ${s.chipDist}% distributor margin and ${s.chipTrade}% trade spend.</p>
 <div class="briefgrid"><div>${row('Net per bag',usd(c.receipts,3))}${row('Make and deliver',usd(c.variable,3))}${row('Royalty',usd(c.fee,3))}${row('Contribution per bag',usd(c.cash,3),'total')}</div>
 <div>${row('Setup cost',usd(s.launch,0))}${row('Cash to fund run',usd(c.outlay,0))}${row('Bags to recover cash',num(c.recover))}${row('Test stores',num(s.doors),'total')}</div></div>
 <h3>At full sell-through</h3><p>Brooklyn Delhi would earn ${usd(c.fee*s.bags,0)} in royalties. Graza would retain ${usd(c.profit,0)} (${pct(c.margin)}) after setup, before overhead, additional selling expenses and development.</p>
 <h3>Six-week test</h3><p>At ${num(s.chipPace,1)} bags per store per week, projected sales are ${num(c.sold)} bags. Brooklyn Delhi would earn ${usd(c.fee*c.sold,0)}. ${chipDecision(c)}</p>
 <p class="fine">${conceptCaption} Terms and costs are estimates. Neither brand has agreed to a partnership. <a href="https://alexbuckner.com/brooklyn-delhi#chip-retail">UNFI and retail sources</a>.</p>
 <div class="ctas noprint"><button class="primary" data-action="print">Print / Save PDF</button></div>`;
}
function brief(){
if(inPilot())return retailPlan.brief();
if(tab==='costs')return priceLab.costBrief();
if(tab==='price')return priceLab.brief();
if(tab==='graza')return recipeBrief();if(tab==='chips')return chipBrief();
return `<div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent proposal</div><h2 id="dialogtitle">Roasted Garlic Achaar Aioli</h2>
<div class="receipt"><img src="/brooklyn-delhi-assets/assets/jar.jpg" alt="Pilot jar"><div><h3>${s.premium?'Avocado':'Sunflower'} oil · ${m.glass.source.name}</h3><p>${num(s.cases)} six-packs at ${usd(s.price)} retail per jar. ${s.spread}% achaar by input weight. Lot GA-01.</p></div></div>
<h3>Glass and delivery</h3><p>${stockNote()} ${briefRoute()} ${m.glass.entry?`The order includes ${usd(m.glass.entry.freight)} transport and handling, ${usd(m.glass.entry.broker)} brokerage and bond, ${usd(m.glass.entry.duty)} duty and ${usd(m.glass.entry.mpf+m.glass.entry.hmf)} U.S. fees. Verify quotes and classification.`:''} ${m.delay?'The current plan misses the requested slot by '+m.delay+' days. Expedite '+m.critical.toLowerCase()+' or rebook.':'The current plan fits the proposed production date.'}</p>
<p>${hurdle()}</p>
<div class="briefgrid"><div>${row('New material orders',usd(m.cash))}${row('Run cost',usd(m.batch))}${row('Net revenue / jar',usd(m.net))}${row('Landed / filled jar',usd(m.unit))}${row('Gross margin',pct(m.margin),'total')}</div><div>${row('Proposed run',date(m.start))}${row('Warehouse ETA',date(m.eta))}${row('Jars received',num(m.received))}${row('Weekly demand',num(m.weekly,1))}${row('Weeks of cover',num(m.cover,1),'total')}</div></div>
<h3>Production &amp; inventory</h3><p>Plan ${num(m.mix,2)} kg of ingredients for ${num(m.fill)} fills. Allow ${num(m.fill-m.target)} rejected jars. Confirm ${m.critical.toLowerCase()} by ${date(m.start-2)}.</p><p>${s.short?`Investigate the ${num(6*s.short)}-jar receiving shortage. `:''}${reText()}</p><p class="fine">${conceptCaption} The simulation uses Brooklyn Delhi’s public recipe and a proposed 2027 schedule. Verify quotes, process and co-packer availability.</p>
<div class="ctas noprint"><button class="primary" data-action="print">Print / Save PDF</button><button data-action="csv">${icon('download')} Purchase CSV</button><a download="Alex_Buckner_Glass_Pilot.xlsx" class="link" href="/brooklyn-delhi-assets/assets/glass-pilot.xlsx?v=units1">Base case · Excel</a></div>`;}


function paint(message=''){
 m=plan(s);
 const main=$('content'), old=document.activeElement,sel=old?.dataset?.field, scroll=main.querySelector('.scrolltable')?.scrollLeft||0;
 const locator=old?.dataset?.set?`[data-set="${old.dataset.set}"][data-val="${old.dataset.val}"]`:old?.dataset?.scenario?`[data-scenario="${old.dataset.scenario}"]`:old?.dataset?.view?`[data-view="${view}"]`:'';
 const opened=[...main.querySelectorAll('details[open][id]')].map(x=>x.id);
 const playing=tab==='chips'?main.querySelector('#chip-film'):null;
 if(tab!=='chips')main.querySelector('video')?.pause();
 const next=document.createElement('template');
 next.innerHTML=(reports.includes(tab)?changeScope():'')+(retail&&reports.includes(tab)?retailPlan.report(tab):sections[tab]());
 if(playing){
  const marker=next.content.querySelector('#chip-film');
  const before=document.createDocumentFragment();
  while(next.content.firstChild!==marker)before.append(next.content.firstChild);
  marker.remove();
  while(playing.previousSibling)playing.previousSibling.remove();
  while(playing.nextSibling)playing.nextSibling.remove();
  main.prepend(before);main.append(next.content);
 }else{main.replaceChildren(next.content);wireFilm()}
 for(const id of opened){const node=main.querySelector('details#'+id);if(node)node.open=true}
 if(scroll&&main.querySelector('.scrolltable'))main.querySelector('.scrolltable').scrollLeft=scroll;
 if(sel&&main.querySelector('[data-field="'+sel+'"]')){
   main.querySelector('[data-field="'+sel+'"]').replaceWith(old);old.focus({preventScroll:true});
 }else if(locator)main.querySelector(locator)?.focus({preventScroll:true});
 if(tab==='sell-through'){retailPlan.bind();return}
 if(inPilot()){$('live').textContent=message||main.querySelector('.st-strip').innerText;return}
 if(tab==='costs'){priceLab.bindCosts();return}
 if(tab==='price'){priceLab.bind();return}
 if(tab==='graza'){$('live').textContent=message||num(partnership().needed)+' extra jars to break even.';return}
 if(tab==='chips'){const c=chipPlan();$('live').textContent=message||`${usd(c.cash,3)} contribution per bag. ${num(c.recover)} bags to recover cash.`;return}
 $('live').textContent=message||`${usd(m.unit)} landed cost. ${pct(m.margin)} gross margin. ${usd(m.cash)} in new orders.`;
}
document.querySelector('.jump').addEventListener('click',e=>{e.preventDefault();$('content').focus()});
function route(){
 if(D.open)D.close();
 const part=location.hash.slice(1)||'product';
 const jump=chipAnchors.includes(part)||part==='co-packers';
 tab=part==='co-packers'?'production':jump?'chips':Object.hasOwn(sections,part)?part:'product';
 if(part==='co-packers')retail=false;
 if(['price','costs','sell-through'].includes(tab))retail=true;
 if(['materials','buying'].includes(tab))retail=false;
 $('brief').innerHTML=icon('brief')+(inPilot()?'Pilot brief':tab==='costs'?'Cost brief':tab==='price'?'Price brief':tab==='graza'?'Test brief':tab==='chips'?'Chip brief':'Run brief');
 const partner=tab==='graza'||tab==='chips';
 $('concepts').innerHTML=`<a href="#product" ${partner?'':'aria-current="true"'}><img src="/brooklyn-delhi-assets/assets/jar.jpg" alt="">Achaar Aioli</a><a href="#chips" ${partner?'aria-current="true"':''}><img src="/brooklyn-delhi-assets/assets/chips-poster.jpg" alt="">Graza Olive Oil Chips</a>`;
 $('nav').classList.toggle('chip-tabs',partner);
 $('content').classList.toggle('chip-page',tab==='chips');
 const shorter={'sell-through':'Deli pilot',price:'Pricing',costs:'Costs',materials:'Recipe',buying:'Orders'};
 const entries=Object.entries(partner?chipTabs:tabs);
 const menuItem=([k,t])=>`<a href="#${k}" ${(k===(partner&&jump?part:tab))?'aria-current="page"':''}>${shorter[k]?`<span class="wide-name">${t}</span><span class="short-name">${shorter[k]}</span>`:t}</a>`;
 $('nav').innerHTML=[entries.slice(0,5),entries.slice(5)].filter(part=>part.length).map(part=>`<div class="nav-group">${part.map(menuItem).join('')}</div>`).join('');
 paint();
 const menu=$('nav'),active=menu.querySelector('[aria-current]');
 menu.scrollLeft=active.offsetLeft-menu.offsetLeft-(menu.clientWidth-active.offsetWidth)/2;
 if(jump){
  const el=$(part==='co-packers'?'packers':part);
  el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start'});
 }else window.scrollTo(0,0);
 document.title=tab==='costs'?'8 oz cost plan | Alex Buckner':tab==='chips'?'Achaar chips | Alex Buckner':tab==='graza'?'Graza × Brooklyn Delhi | Alex Buckner':tabs[tab]+' · Achaar Aioli | Alex Buckner';
}
function openModal(which){
 D.className=which;D.innerHTML=which==='zoom'?`<h2 id="dialogtitle" class="hidden">Concept gallery</h2>${fullFig(true)}<div class="zoombar"><button data-action="prev" aria-label="Previous image">${icon('left')}</button><span>${assets[view][1]}</span><button data-action="next" aria-label="Next image">${icon('right')}</button></div>`:`<button data-action="close" class="round x" aria-label="Close">${icon('close')}</button>${which==='sources'?sources():brief()}`;
 if(!D.open)D.showModal();D.scrollTop=0;
}
function picture(i){view=(i+assets.length)%assets.length; paint(); if(D.open)openModal('zoom')}
function save(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}
function briefRoute(){
 const g=m.glass,l=lanes[s.plant],dest=copackers[l.candidate][2],b=g.entry?.load;
 if(!g.order)return '';
 return b?`${dest} · ${g.source.short}, ${b.pallets} ${b.pallets===1?'pallet':'pallets'}, est. ${num(b.cube,2)} m³ and ${num(b.gross)} kg. Shanghai to ${b.city}, ${b.service}. Allow ${b.factory} days for production and ${b.transit} for transit. ${nycOnly(g)?'Quote the Albany transfer.':s.plant===1&&!s[g.source.route+'Transit']?'Confirm Albany transit time.':''}`:`${dest} · ${num(g.domestic.pallets)} ${g.domestic.pallets===1?'pallet':'pallets'} from Lancaster, PA. Estimated trucking costs ${usd(g.domestic.truck)}.`;
}
function requestGlass(){
 const g=m.glass, l=m.lines[2], lid=m.lines[3], ref=jarMeta[s.bulk];
 const lines=[
  'DRAFT  /  Glass and closure quote request  /  GA-08',
  'Independent sourcing study by Alex Buckner. No purchase commitment.',
  '',g.source.name+'  /  '+ref[3], ref[2], [urls.ark,urls.bok,urls.olu][s.bulk],
  'Roasted garlic achaar aioli, 227 g net weight.',
  'Trial fill of '+num(g.volume,1)+' mL at '+num(s.density,2)+' g/mL plus '+num(s.headspace)+' mL of headspace.',
  'Please provide a dimensioned drawing with nominal and overflow volumes, label area and neck finish.',
  '',
  'Quote 12 samples with matching gold closures separately from production quantities.',
  'Glass · '+(l.order?num(l.order)+' jars'+(g.local?' ('+num(l.order/12)+' cases).':'.'):'Samples only. Stock covers the run.'),
  g.local&&g.next&&g.stickerSaving>0?'Compare '+num(g.cases)+' and '+num(g.next[0])+' cases. Itemize freight.':'Confirm minimum order, case multiples and the next two price breaks.',
  'Gold closures · '+(lid.order?num(lid.order)+' pieces.':lid.rate?'Samples only.':'Confirm inclusion with each jar.')+' Specify lid pricing, finish, liner, sealing method and capper settings.',
  'Provide food-contact documentation and confirm formula and process compatibility, sample approval lead time and breakage policy.',
  'State currency, Incoterm, destination, freight, import charges, payment terms and quote validity.',
  ...(g.local?[]:[
    'Quote FOB at the named port and delivered terms separately. Identify the factory, country of origin, proposed HS code and export carton volume.',
    'Itemize ocean freight, insurance, terminal fees and truck delivery. Identify the importer and payer of brokerage, bond, duty and U.S. fees. Separate clearance and transit times.',
  ]),
  'Quote delivery to '+copackers[lanes[s.plant].candidate][2]+' '+lanes[s.plant].zip+'. Confirm the address before booking.',
  g.order?'Please verify the estimate. '+briefRoute():'',
  'Provide case and pallet dimensions, gross weights, stacking limits and jar counts. Separate production time after sample approval from transit and final delivery.',
  'Confirm delivery by '+date(s.slot-2)+', 2027 for the original slot.',
  'Quote only. Do not ship samples or start work.'
 ];
 const blob=new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(blob);
 save(u,'GA-08-'+g.source.short.replace(' ','-')+'-RFQ.txt');setTimeout(()=>URL.revokeObjectURL(u),2500);
}

function csv(){
 const rows=[['GA-01 simulation only','Supplier type','Material','Unit','Need','Opening','On order','MOQ','Pack','New buy','Delivered USD per unit','New spend USD','Lead days','Arrival if purchased','Ending units','Consumed USD'],...m.lines.map(l=>[l.id,l.from,l.name,l.unit,l.need.toFixed(6),l.opening,l.inbound,l.min,l.pack,l.order,l.rate.toFixed(6),l.cash.toFixed(2),l.days,l.order?date(l.days)+' 2027':'',l.left.toFixed(6),l.cost.toFixed(2)])];
 // Extend the glass row without changing the six-line purchase plan.
 const g=m.glass,e=g.entry;
 const cols=['Jar goods USD','Route transport USD','Extra port USD','Truck or domestic freight USD','Broker and bond USD','Base duty USD','Section 301 USD','Other China duty USD','MPF USD','HMF USD','Inbound total USD'];
 rows[0].push(...cols);
 const legs=e?[e.goods,e.ocean,e.port,e.truck,e.broker,e.general,e.section301,e.china,e.mpf,e.hmf,e.total]:
   [g.order*g.glassBase,0,0,g.order*g.inbound,0,0,0,0,0,0,g.order*g.inbound];
 for(const line of rows.slice(1))line.push(...(line[0]==='GLS'?legs.map(n=>n.toFixed(2)):cols.map(()=>'')));
 const lane=lanes[s.plant],b=e?.load;
 const info=['Destination ZIP','LTL or ocean market','Pallets','Weight kg est','Volume m3 est','Transport low USD','Transport high USD','Factory days','Route days','Reference link'];
 const detail=['"'+lane.zip+'"',b?b.city:'Lancaster PA',b?b.pallets:g.domestic.pallets,(b?b.gross:g.domestic.gross).toFixed(2),b?b.cube.toFixed(3):'',b?b.band[0]:'',b?b.band[1]:'',b?b.factory:'',b?b.transit:'',urls[b?lane.market:'ltl']];
 rows[0].push(...info);
 for(const line of rows.slice(1))line.push(...(line[0]==='GLS'?detail:info.map(()=>'')));
 const blob=new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob);
 save(u,'GA-01-purchase-plan.csv');setTimeout(()=>URL.revokeObjectURL(u),2500);
}
$('content').addEventListener('change',e=>{
 if(e.target.id!=='plant')return;
 s.plant=Number(e.target.value);s.freight=0;
 for(const k of ['arkTruck','bokOcean','bokTruck','bokPort','bokTransit','oluOcean','oluTruck','oluPort','oluTransit'])s[k]=0;
 paint('Destination changed. Transport overrides reset.');
 $('plant').focus({preventScroll:true});
});
$('content').addEventListener('input',e=>{const el=e.target;if(el.dataset.field&&el.value!==''&&el.validity.valid){
 s[el.dataset.field]=el.valueAsNumber;
 if(el.dataset.field==='cases')s.freight=0;
 if(['cases','reject','bokPack','oluPack','oluGrams','bokGrams'].includes(el.dataset.field)){
   for(const k of ['bokOcean','bokTruck','bokPort','bokTransit','oluOcean','oluTruck','oluPort','oluTransit'])s[k]=0;
 }
 paint();
}});
$('content').addEventListener('focusout',e=>{
 const el=e.target;
 if(!el.dataset.field||!el.isConnected)return;
 const key=el.dataset.field;
 if(el.value===''||!el.validity.valid){el.value=s[key];$('live').textContent='Outside range. Previous value restored.'}
 if(el.step==='0.01')el.value=s[key].toFixed(2);
});
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'&&e.key==='Enter')return e.target.blur();
 if((D.open?D.className==='zoom':e.target.closest('.gallery'))&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();picture(view+(e.key==='ArrowLeft'?-1:1))}
});
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a[href^="#"]');
 if(anchor&&anchor.hash===location.hash&&anchor.hash!=='#content'){e.preventDefault();route();return}
 if(e.target.closest('[data-purchase]'))retail=false;
 const b=e.target.closest('button'),tr=e.target.closest('tr');
 if(!b&&tr&&tr.querySelector('.scenario'))return tr.querySelector('.scenario').click();
 if(e.target===D){const r=D.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)D.close()}
 if(!b)return;
 const {action,set,val,scenario,view:idx}=b.dataset;
 if(idx!==undefined)return picture(+idx);
 if(set){s[set]=+val;return paint()}
 if(scenario!==undefined){s.premium=+scenario%2;s.bulk=Math.floor(+scenario/2);return paint()}
 if(b.dataset.scope){retail=b.dataset.scope==='pilot';$('brief').innerHTML=icon('brief')+(retail?'Pilot brief':'Run brief');paint();document.querySelector('[data-scope][aria-pressed=true]').focus({preventScroll:true});return}
 if(b.dataset.short!==undefined){retailPlan.receive(+b.dataset.short);paint();document.querySelector('[data-short][aria-pressed=true]').focus({preventScroll:true});return}
 if(action==='reset'){retailPlan.reset();priceLab.reset();s={...initial};view=0;paint('All assumptions reset.');const r=$('reset');r.innerHTML=icon('check')+'Reset';setTimeout(()=>r.innerHTML=icon('reset')+'Reset',1050)}
 if(action==='download')save(document.querySelector('.photo img').src,'Achaar-Aioli-'+assets[view][0]+'.jpg');
 if(action==='csv')csv();
 if(action==='rfq')requestGlass();
 if(action==='close')D.close();
 if(action==='next'||action==='prev')picture(view+(action==='next'?1:-1));
 if(action==='zoom'){D.className='zoom';D.showModal();openModal('zoom')}
 if(action==='brief'||action==='sources')openModal(action);
 if(action==='print'){D.close();$('print').innerHTML=brief();requestAnimationFrame(()=>window.print())}
});
window.addEventListener('beforeprint',()=>{$('print').innerHTML=brief()});
window.addEventListener('hashchange',route);route();
