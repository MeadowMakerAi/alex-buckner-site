'use strict';
const $=id=>document.getElementById(id), num=(v,k=0)=>v.toLocaleString('en-US',{maximumFractionDigits:k,minimumFractionDigits:k}), usd=(v,k=2)=>(v<0?'−':'')+'$'+num(Math.abs(v),k), pct=v=>num(v*100,1)+'%', date=d=>new Date(Date.UTC(2027,0,11+d)).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'});
const icon=(key,z=18)=>`<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${({
graza:'M3 12h18 M12 3v18 M5 5l14 14 M19 5L5 19',product:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
price:'M3 3h9l10 10-9 9L3 12z M8 8h.1',market:'M3 4v16h18 M6 14l5-5 3 3 7-8 M16 4h5v5',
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
const tabs={product:'Product',price:'Price test',market:'Market',materials:'Bill of materials',buying:'Purchasing',production:'Co-packer',inventory:'Inventory',economics:'Margins',graza:'Graza × Brooklyn Delhi'};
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
 if(a.profit<=0||p.profit<=0)return 'At least one base loses money or breaks even per jar. Improve the price or costs before comparing sales velocity.';
 if(extra<=0)return 'The avocado option already matches or exceeds sunflower gross profit per jar at this price. Test repeat purchases before increasing volume.';
 return `At ${usd(s.price)}, avocado needs <b>${pct(extra)} more unit sales</b> to match sunflower’s gross profit dollars. That means selling ${num(s.velocity*(1+extra),2)} instead of ${num(s.velocity,1)} jars per store per week. To keep the same margin percentage, test <b>${usd(a.gmPrice(p.margin))}</b> for avocado.`;
}
const head=(title,sub)=>`<div class="sectionhead"><div><div class="eyebrow">Achaar aioli &nbsp; / &nbsp; ${tabs[tab]}</div><h1>${title}</h1><p>${sub}</p></div><div class="summary"><img src="/brooklyn-delhi-assets/assets/jar.jpg" alt=""><div><b>${num(m.target)} jars</b><span>${usd(m.unit)} per filled jar · ${pct(m.margin)} GM</span></div></div></div>`;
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
 if(!g.gap)return 'Matching glass on hand covers every fill. No new jar purchase.';
 if(!g.next||g.saving<=.0001)return `Order <b>${num(g.cases)} cases</b> at ${usd(g.step[1])} per dozen. ${g.next?'The next tier increases delivered spend.':'This uses the lowest listed tier.'}`;
 const n=g.next[0];
 return `${g.upsize?'Buying':'Switching to'} <b>${num(n)} cases instead of ${num(g.cases)}</b> saves <b>${usd(g.stickerSaving)}</b> before freight. ${g.extraFreight?'The extra freight costs '+usd(g.extraFreight)+', leaving '+usd(g.saving)+' in savings.':'The extra '+num(g.nextQty-g.exact)+' jars fit on the same number of pallets, so the estimated freight stays flat.'}`;
}
function stockNote(){
 const g=m.glass;
 if(g.local)return priceBreak(m);
 const alt=plan({...s,bulk:0}),delta=m.packCash-alt.packCash;
 return `${g.source.name} leaves <b>${num(m.lines[2].left)} jars</b> after this run. The glass and lid order costs <b>${Math.abs(delta)<.005?'the same as':usd(Math.abs(delta))+(delta<0?' less than':' more than')}</b> Arkansas Glass.`;
}
function readout(){
 const action=go('buying','Compare landed jar costs →');
 if(s.bulk===0&&m.glass.upsize)return `Arkansas Glass · <b>${num(m.glass.nextQty-m.glass.exact)} extra jars for ${usd(m.glass.stickerSaving)} less</b> at Fillmore’s next price break, before freight. ${action}`;
 if(s.bulk===2)return `OLU’s ${usd(m.glass.glassBase)} jar requires <b>${num(m.lines[2].order)} units</b>. That leaves ${num(m.lines[2].left)} unused after the pilot. ${action}`;
 if(s.bulk===1)return `${stockNote()} ${m.delay?'The run slips '+m.delay+' days.':''} ${action}`;
 return `${stockNote()} ${action}`;
}
// Each jar consumes one lid, but glass and closures have different stock and pack quantities.
const nycOnly=g=>s.plant===1&&g.entry&&!g.entry.truck;
function jarComparison(){
 const options=jarMeta.map((_,bulk)=>plan({...s,bulk}));
 const missing=options.some(x=>nycOnly(x.glass));
 const city=copackers[lanes[s.plant].candidate][2];
 return `<section class="unit-panel" aria-labelledby="unit-title">
 <h2 id="unit-title">Landed cost per empty jar</h2>
 <p>Estimates for ${city}. The highlighted price includes one empty jar, its lid, inbound freight and any applicable duties, fees and brokerage.</p>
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
 <p id="unit-scope">${missing?'<b>* Priced to New York City only. Add delivery to Albany.</b> ':''}Order totals cover new jars and lids only. Pack sizes and stock levels differ, so we may buy different quantities of each. Confirm delivery charges with the supplier.</p>
 </section>${supplierStrip(options)}`;
}

function supplierStrip(options){
 return `<div class="jar-options" role="group" aria-label="Compare jar suppliers">${jarMeta.map(([name,city,spec,ref,more],i)=>{
   const x=options[i],g=x.glass,gl=x.lines[2],sel=s.bulk===i;
   return `<article class="jar-offer${sel?' picked':''}">
    <div class="origin-label">${city}</div><h3>${name}</h3><p>${spec}<br>${ref}</p>
    <div class="list-tag">${g.order?usd(g.rate+g.capRate,3):'In stock'}</div>
    <small>${!g.order?'No glass purchase':nycOnly(g)?'Jar + lid to NYC only':'Landed jar + lid · est.'}</small>
    <div class="order-list">
    ${row('Glass before freight',g.order?usd(g.glassBase,3):'In stock')}
    ${row('Freight / jar',g.order?usd(g.entry?g.entry.freight/g.order:g.inbound,3):'—')}
    ${row('Import fees / jar',g.entry?usd((g.entry.customs+g.entry.broker)/g.order,3):'—')}
    ${row('One lid',g.capRate?usd(g.capRate,3):'Included')}
    ${row('Jars to buy',num(gl.order))}${row('Lids to buy',g.capRate?num(x.lines[3].order):'Included')}
    ${row('Jars left',num(gl.left))}${row('Packed weight · est.',num(g.entry?g.entry.load.gross:g.domestic.gross)+' kg')}
    ${row('Pallet positions',num(g.entry?g.entry.load.pallets:g.domestic.pallets))}${row('Glass lead time',g.order?g.lead+' days':'In stock')}
    ${row('Est. freight',usd(g.entry?g.entry.freight:g.inbound*g.order))}${row('Customs + broker',g.entry?usd(g.entry.customs+g.entry.broker):'—')}
    ${row('Order total',usd(x.packCash),'total')}${row(nycOnly(g)?'Before Albany leg':'Run date',date(x.start)+(x.delay?' · +'+x.delay+'d':''))}</div>
    <div class="jar-filled">${row("Filled jar at warehouse",usd(x.unit))}</div>
    <button data-set="bulk" data-val="${i}" aria-pressed="${sel}" class="choose-jar">${sel?icon('check',16)+' In the plan':'Use '+name}</button>
    <div class="jar-refs">${more}</div>
    </article>`}).join('')}</div>`;
}
function fitNote(){
 const g=m.glass,v=num(g.required,1),d=g.clearance;
 if(g.local)return d<0?`<b>Hold the order.</b> The planned fill and headspace exceed the published overflow volume by ${num(-d,1)} mL. Trial a larger jar.`:`<b>${num(d,1)} mL to spare</b> after the headspace allowance, using the drawing’s 8.20 fl oz overflow (${num(g.source.capacity,1)} mL). Confirm with a filled sample. At this headspace, density must be at least ${num(Math.ceil(1000*227/(g.source.capacity-s.headspace))/1000,3)} g/mL.`;
 return `<b>${v} mL required.</b> ${d<0?'That exceeds the nominal 250 mL size. Request a larger sample and drawing.':'The listing gives nominal size only. Ask for a drawing with overflow capacity, neck finish and tolerances.'}`;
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
 <div><label for="plant">Proposed co-packer location</label>
 <select id="plant">${lanes.map(({candidate,zip},i)=>`<option value="${i}" ${s.plant===i?'selected':''}>${copackers[candidate][2]} · ${zip}</option>`).join('')}</select>
 <p>${link(target[6],target[1])} · Confirm the receiving dock.</p></div>
 <div><div class="over">Sea freight estimate · ${ocean.source.short}</div>
 <h3>Shanghai to ${metro[0]} · ${load.days.join('–')} days</h3>
 <p>${num(load.cube,2)} m³ · ${num(load.gross)} kg packed, estimated. ${link(l.market,cashRange(load.band))} for ${load.service}. With factory time, allow ${load.low}–${load.high} days plus any extra delivery or inspection time.</p></div>
 </div>${s.plant===1?note('The benchmark ends in New York City. '+(nycOnly(ocean)?'Add the truck cost to Albany for '+ocean.source.short+'.':'The '+ocean.source.short+' total includes the trucking you entered.')+' Check transit time separately.',nycOnly(ocean)):''}
 ${target[5]&&gal<target[5]?note(`This ${num(gal,0)}-gallon pilot falls below ${target[1]}’s ${num(target[5])}-gallon minimum. Use this route for comparison only.`,true):''}`;
}
function domesticEvidence(g){
 const d=g.domestic,l=lanes[s.plant];
 if(!g.order)return '<p>Stock covers this run. No inbound glass freight.</p>';
 return `<div class="freight-notes">
 <h3>Lancaster to ${copackers[l.candidate][2]}</h3>
 <p>${num(g.order/12)} cases on ${num(d.pallets)} ${d.pallets===1?'pallet':'pallets'} · about ${num(d.gross/.45359237)} lb total. I used Fillmore’s Lancaster, PA warehouse as the shipping point. Confirm the actual origin.</p>
 ${row('Road distance · approx.',num(l.miles)+' mi')}
 ${row('One pallet · distance median',usd(l.ltl[1],0))}
 ${row('Heavy pallet · weight median','$370')}
 ${d.full?row(d.full+' full × '+usd(d.fullRate),usd(d.full*d.fullRate)):''}
 ${d.extra?row('Partial · '+d.extra+' cases',usd(d.lastRate)):''}
 ${row('Estimated truck cost',usd(d.truck),'total')}
 <details id="ground-math"><summary>Check the pallet and rate</summary>
 <p>${link('ark','Fillmore')} lists 12 × 9 × 4 in cases of 12 jars, 18 per layer and 378 cases per pallet. ${link('caseWeight','Burch Bottle')} lists a comparable case at 5.17 lb. I added 25 kg per pallet for the skid and wrap. ${link('skid','Cary')} lists a full pallet at 49 × 43 × 93 in. Confirm height and stackability.</p>
 <p>${link('ltl','Humble’s 2026 Northeast LTL report')} puts the middle half of one-pallet loads in this ${link('miles','distance band')} at ${cashRange([l.ltl[0],l.ltl[2]])}. The 1,500–2,499 lb group runs $300–$480 across distances. I test each pallet separately and use the higher median at 1,500 lb or more. Get a consolidated rate for multiple pallets.</p>
 ${field('arkTruck','Quoted $ per pallet',0,100000,.01,'$',2)}<small>Zero restores the benchmark. Transit is a separate planning assumption.</small>
 </details></div>`;
}
function seaEvidence(g){
 const l=lanes[s.plant],e=g.entry,b=e.load,k=g.source.route,metro=metroRates[l.market];
 const bok=k==='bok';

 const caseSize=bok?`The ${link('bok','Boklan listing')} gives 7 × 7 × 9.5 cm and 141 g gross. If that is one jar, ${num(g.order)} occupy ${num(g.order*.07*.07*.095,2)} m³ and weigh ${num(g.order*.141,1)} kg before outer packing.`:`${link('olu','OLU')} lists 20 × 20 × 30 cm and 2 kg for a package but gives no jar count. I used comparable 140 g glass until the factory supplies the packing list.`;
 return `<div class="freight-notes">
 <div class="over">Inbound glass · ${g.source.short}</div>
 <h2>Shanghai to ${b.city}</h2>
 <p>${num(g.order)} jars · ${num(b.pallets)} pallet positions · ${num(b.cube,2)} m³ · estimated ${num(b.gross)} kg packed.</p>
 ${row(b.service,cashRange(b.band))}
 ${row('Sea route · pickup to delivery',b.days.join('–')+' days')}
 ${row(bok?'Factory after sample sign-off':'Factory · custom order',b.build.join('–')+' days')}
 ${row('Combined range',b.low+'–'+b.high+' days','total')}
 <p>For scheduling I used ${b.factory} days at the factory plus ${b.transit} in transit. That puts glass at the ${s.plant===1&&!s[k+'Transit']?'New York gateway':'destination'} around <b>${date(b.lead)}</b>. ${s.plant===1&&!s[k+'Transit']?'Add the Albany delivery time. ':''}Allow extra time for sample approval, customs exams and dock appointments.</p>
 <p class="fine">${link(l.market,'Freightos city benchmark')} · checked Dec 29, 2026. I used ${b.quote?'your transport override':'the midpoint of the published range'}. Shanghai is a routing assumption. For an FOB price, request a port-to-dock rate to ${l.zip}. Exclude any origin charges the supplier already pays. Check insurance and delivery fees.</p>
 <details id="sea-math"><summary>How I sized and priced the shipment</summary>
 <p>${caseSize}</p>
 <p>${link('pallet250','Kangar’s 250 mL reference')} holds 4,335 jars on a 1,220 × 1,016 × 1,586 mm pallet. ${bok?'For Boklan, I cap that at 3,332. The listed package fits 17 across by 14 deep. I allow 14 layers after reserving 150 mm for the skid and one layer for protection. ':''}I reserve a full position even for a partial pallet. The weight allowance is 5% for packing plus 25 kg per skid.</p>
 ${row(num(g.order)+' × '+b.grams+' g',num(b.net,2)+' kg')}
 ${row('Loaded pallets',num(b.pallets)+' × '+num(b.cube/b.pallets,3)+' m³')}
 <p>${b.fcl?`For a ${link('fit40','single layer')} I budget 20 positions per 40 ft container or nine per 20 ft. ${b.n40?b.n40+' × 40 ft at '+cashRange(metro[5])+' each. ':''}${b.n20?'One 20 ft at '+cashRange(metro[4])+'. ':''}The containers travel together. Verify floor space, payload and whether the remainder is cheaper as shared cargo.`:`For ${link('wm','shared containers')} I compare ${num(b.cube,2)} m³ with ${num(b.gross/1000,2)} metric tons. The higher figure is ${num(b.wm,2)}. I round up to the 5 or 10 m³ price band for budgeting.`}</p>
 <p>Above 10 chargeable units the model switches to full containers. A forwarder may find a better split. Confirm jars per carton, pallet pattern and whether the load can be stacked.</p>
 <div class="fields">${field(k+'Pack','Jars per pallet',100,bok?3332:10000)}${field(k+'Grams','Weight per jar',50,1000,1,'g')}</div>
 </details>
 <details id="quote-terms"><summary>Enter a forwarder’s quote</summary>
 <p>Enter total transport to replace the midpoint. Add port or truck charges only when excluded. Zero for transport or transit restores the benchmark. Changing the plant or shipment size clears transport overrides.</p>
 <div class="fields">${field(k+'Ocean','Transport quote',0,999999,.01,'$',2)}${field(k+'Port','Extra port charges',0,999999,.01,'$',2)}</div>
 <div class="fields">${field(k+'Truck','Extra trucking',0,999999,.01,'$',2)}${field(k+'Broker','Broker + bond',0,999999,.01,'$',2)}</div>
 <div class="fields">${field(k+'Build','Factory days',1,180)}${field(k+'Transit','Transit override',0,180,1,'days')}</div>
 <small>Broker and bond are a placeholder. The published rate and time ranges above remain visible for comparison.</small>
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
 <p class="fine">One formal entry. Both China options use the rates below. Customs value assumes the FOB amount, excluding separately invoiced freight, insurance and U.S. lids.</p>
 <div class="fields">${rateInput('generalDuty','Base duty')}${rateInput('section301','Section 301')}</div>
 <div class="fields">${rateInput('chinaDuty','Other China duty')}${rateInput('mpfRate','Processing fee',4,10)}</div>
 <div class="fields">${rateInput('hmfRate','Harbor fee',3,10)}<p class="fine">FY 2027 processing fee limits are $34.58 to $670.86. Enter zero if exempt.</p></div>
 ${row('Duty · '+num(s.generalDuty+s.section301+s.chinaDuty,2)+'%',usd(e.duty))}
 ${row('Merchandise processing',usd(e.mpf))}${row('Harbor maintenance',usd(e.hmf))}
 ${row('Duty and U.S. fees',usd(e.customs),'total')}
 <p class="fine">December 2026 planning case. Check ${link('hts','HTS 7010.90.5035')} for a 250 mL commercial packing jar with a mouth at least 38 mm across. Have a broker confirm the drawing, valuation, ${link('formal','entry type')}, exclusions and any additional duties at entry.</p>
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
 return `<div class="bid-break"><b>What would change my decision?</b>
 <p>${g.source.short} ${tie?'matches Arkansas on cash':'needs <strong>'+usd(Math.abs(difference))+(difference>0?' more':' less')+'</strong> in cash than Arkansas'}. ${ceiling>=-.004?`Transport and handling would need to total <strong>${usd(Math.max(0,ceiling))}</strong> to match Arkansas. The current budget is ${usd(e.freight)}.`:`Even with free transport and handling, the order costs ${usd(-ceiling)} more.`}</p>
 <p>${Math.abs(cost)<.0005?'The two plans have the same cost per finished jar to the nearest tenth of a cent.':`At the delivered rates, ${g.source.short} ${cost>0?'adds':'saves'} ${num(Math.abs(cost)*100,2)}¢ per finished jar.`} ${x.start>us.start?`Production starts ${x.start-us.start} days later.`:x.start<us.start?`Production starts ${us.start-x.start} days earlier.`:'Both plans start on the same date.'}
 ${x.lines[3].cash>0?`If the listed price includes matching lids, ${g.source.short} ${Math.abs(capDelta)<.005?'matches Arkansas':`comes in ${usd(Math.abs(capDelta))} ${capDelta>0?'above':'below'} Arkansas`} on cash.`:''}</p>
 <button class="link" data-action="rfq">${icon('download',15)} Download ${m.glass.source.short} quote request</button></div>`;
}

function sourcingDetail(){
 const g=m.glass,l=m.lines[2],cap=m.lines[3];
 const unitField=(key,label)=>field(key,label,0,10,.01,'$',2);
 const desc=[
   `The ${link('maker','glassmaker')} lists a 2.63″ diameter and 3.54″ height. The ${link('draw','drawing')} allows a 1.99″ label panel. Proof a shorter label than the concept shows. Ask the co-packer to test the ${link('gold','Tecnocap gold lid')} and its hot-fill liner with the chosen process.`,
   `Xuzhou Boklan is an exporter. Its listing shows a gold twist-off cap and a 15–35 day production window after sample approval. The starting price is the midpoint of the ${link('bokPrice','listed FOB range')}. Ask for the factory name, neck drawing and a delivered price with the cap itemized.`,
   `Xuzhou OLU lists several sizes and finishes together. Its product table specifies 100,000 pieces, while the FAQ mentions smaller stock lots. Verify the 250 mL price and minimum, gold cap and tooling before comparing bids. The listing gives 45–55 days for custom work, before transit.`
 ];
 const assumptions=g.local?`<div class="choice case-choice"><b>Case order</b>${seg('optimize','Minimum','Best price')}</div><p>${priceBreak(m)}</p>`:`<p>${stockNote()}</p>
 <div class="fields">${unitField(g.source.basis,'FOB price / jar')}${unitField(s.bulk===1?'bokLid':'oluLid','U.S. lid / jar')}</div>`;
 const e=g.entry;
 const fit=`<div class="over fit-head">Co-packer check</div><h2>Will 227 g fit?</h2>
 <div class="fields">${field('density','Aioli density',.7,1.4,.01,'g/mL',2)}${field('headspace','Headspace',0,60,1,'mL')}</div>
 ${row('227 g ÷ '+num(s.density,2)+' g/mL',num(g.volume,1)+' mL')}${row('With headspace',num(g.required,1)+' mL','total')}
 ${note(fitNote(),g.clearance<0)}<p>${desc[s.bulk]}</p>`;
 return `<section class="jar-detail"><div class="two"><div>
 <div class="over">Selected source</div><h2>${g.source.name}</h2>${assumptions}
 <div class="fields">${g.local?field('jarLead','Days to plant',1,180,1,'days'):''}</div>
 ${row(num(l.order)+' jars × '+usd(g.glassBase,3)+'¹',usd(l.order*g.glassBase))}
 ${e?row('Transport and handling',usd(e.freight))+row('Broker + bond',usd(e.broker))+row('Duty + U.S. fees',usd(e.customs)):row('Inbound freight',usd(g.inbound*l.order))}
 ${row(nycOnly(g)?'Glass to NYC only':'Glass at the plant',usd(l.cash),'total')}${row(cap.rate?num(cap.order)+' lids × '+usd(cap.rate,3):'Lids included in FOB',usd(cap.cash))}${row('Glass + lid purchase',usd(m.packCash),'total')}
 <p class="fine">¹ Rates are rounded for display. ${g.local?'Lids come in 1,000s at $220 per case, $210 at three cases and $175 at six.':'The listing shows a lid. Confirm if it’s included and set the U.S. lid allowance to zero if so. Otherwise budget for separate matching lids in packs of 500, minimum 1,000.'}</p>
 ${e?fit:domesticEvidence(g)}</div>${e?shipment(g):`<div>${fit}</div>`}</div>
 ${comparison()}</section>`;
}

const fullFig=()=>`<div class="photo"><img src="/brooklyn-delhi-assets/assets/${assets[view][0]}.jpg" alt="${assets[view][2]}"><button class="round" data-action="${D.open?'close':'zoom'}" aria-label="${D.open?'Close image':'Expand image'}">${icon(D.open?'close':'expand',20)}</button></div>`;
const gallery=()=>`${fullFig()}<div class="film">${assets.map(([id,name],i)=>`<button class="thumb" aria-pressed="${view===i}" data-view="${i}" aria-label="Show ${name}"><img src="/brooklyn-delhi-assets/assets/${id}.jpg" alt=""></button>`).join('')}<span>${assets[view][1]}</span><button class="round" data-action="download" aria-label="Save image" title="Save image">${icon('download')}</button></div>`;
sections.price=priceLab.render;
const testLink=()=>'<a class="pl-link" href="#price">Can we keep 45% at $8.99? Compare 8 oz and 6 oz <span aria-hidden="true">→</span></a>';
sections.product=()=>`<div class="spread"><section class="gallery" aria-label="Concept photography">${gallery()}</section>
<section class="identity"><div class="eyebrow">Brooklyn Delhi &nbsp; / &nbsp; Independent concept</div>
<h1>Roasted Garlic<br><em>Achaar Aioli</em></h1>
<p class="lede">An 8 oz plant-based spread inspired by Brooklyn Delhi’s tomato toast. ${go('market','Why this product?')}</p>
<a class="watchfold" href="#chips"><span class="circleplay" aria-hidden="true">▶</span> Watch the Graza chip film <span>5 sec</span></a>
<div class="controls">${toggle()}${planInputs()}</div>
<div class="metrics">${stat('Landed / filled jar',usd(m.unit))}${stat('Gross margin',pct(m.margin))}${stat('New orders',usd(m.cash,0))}</div>
<div class="tip">${readout()}</div><div class="ctas">${go('materials','Explore the bill of materials','primary')}${go('price','Test $8.99 · 8 oz vs. 6 oz')}</div></section></div>
<div class="strip"><span>SKU &nbsp; <b>GA-08</b></span><span>Planned &nbsp; <b>${num(m.target)} jars</b></span><span>Warehouse ETA &nbsp; <b>${date(m.eta)}</b></span><button data-action="sources">${icon('info',16)} Illustrative data</button></div><a class="promo" href="#graza"><img src="/brooklyn-delhi-assets/assets/aioli-bowl.jpg" alt="The 8 oz Roasted Garlic Achaar Aioli concept jar beside a bowl of the spread"><div><div class="eyebrow">Proposed recipe partnership</div><h2>Graza × Brooklyn Delhi</h2><p>Before making the 8 oz aioli, I’d test the recipe with Brooklyn Delhi’s original achaar and Graza Drizzle.</p><span class="link">Test the tasting budget</span></div></a>`;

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
  "chipsSM": "https://www.instacart.com/products/111221238-graza-zesty-caesar-homestyle-potato-chips-5-50-oz?retailerSlug=sprouts",
  "chipsT": "https://www.target.com/p/-/A-95034602",
  "chaat": "https://brooklyndelhi.com/blogs/recipes/potato-chip-chaat",
  "collab": "https://www.nosh.com/pr/2024/11/19/brooklyn-delhi-x-little-spoon-collab",
  "oilchips": "https://www.graza.co/products/hot-n-sweet-olive-oil-potato-chips?variant=48239480438998",
  "snacks": "https://www.conagrabrands.com/files/future-of-snacking-report-2026#page=12",
  "unfi": "https://briarpatch.coop/wp-content/uploads/2023/08/UNFI-Catalog-Jun-Dec2023.pdf",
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
 ['Foodtown · Noll Street, Brooklyn',6.99,'foodBD','Golden Coconut Curry · 12 oz / $8.99','foodT','Terrapin Ridge Garlic Avocado Aioli · 7.75 oz / $6.99','foodG','Graza Fancy Mayo · 12 fl oz / $11.99']
];
function shelfBoard(){
 const trial=plan({...s,bulk:0,premium:0});
 return `<div class="block" id="shelf"><div class="over">Retail price check · December 28, 2026</div>
 <h2>Where does the jar fit?</h2><p>These grocers already list Brooklyn Delhi. I used a comparable aioli’s package price at each one to test our 8 oz jar. Select a price to use it across the plan.</p>
 <div class="retails">${retailerData.map(([name,price,b,bl,g,gl,k,kl])=>{
 const n=price*m.channel,c=n*.55,gm=1-m.unit/n,gap=m.unit-c;
 return `<section><h3>${name}</h3><div class="ref"><small>Brooklyn Delhi</small>${link(b,bl)}</div><div class="ref"><small>Adjacent shelf</small>${link(g,gl)}${link(k,kl)}</div>
 ${row('Brand net',usd(n))}${row('Pilot margin',pct(gm),gm<.45?'danger':'total')}
 ${row('Landed ceiling at 45%',usd(Math.floor(c*100)/100))}<p class="adjust">${gap>0?'Cut at least '+usd(Math.ceil(gap*100)/100)+'/jar to hit target.':usd(-gap)+'/jar of cost headroom.'}</p>
 <button class="selectprice" data-set="price" data-val="${price}" aria-pressed="${s.price===price}">${s.price===price?icon('check')+' Using':'Test'} ${usd(price)}</button></section>`}).join('')}</div>
 <p class="fine">These are online listings. In-store prices need a local shelf check. Prices can vary by ZIP code, offer and fulfillment channel. Sprouts also showed Graza at $8.49 on promotion. Net weight and fluid ounces are different measures. I compare package prices and show each source size. Cost ceilings round down to the nearest cent.</p>
 <div class="two tight"><div><h3>My first test</h3><p>I’d start with the Arkansas jar and sunflower mayo. ${trial.unit>8.99*trial.channel*.55?'At $8.99, negotiate the packing fee or jar price before booking the run.':'At $8.99, this combination clears the 45% margin target. Check weekly sales before buying more glass.'} ${trial.unit>6.99*trial.channel*.55?'At $6.99, I’d price a direct sale to the retailer.':'Even the $6.99 price clears the target on these inputs.'}</p></div>
 <div><h3>Your current model</h3>${row('Shelf price for a 45% margin',usd(m.gmPrice(.45)))}${row('Selected shelf price',usd(s.price))}${row('Selected gross margin',pct(m.margin))}
 <p class="fine">I modeled a ${s.retail}% retail margin, a ${s.distribution}% distributor margin and ${s.trade}% of invoiced sales for trade spend. ${s.trade<10?'That assumes limited promotions. ':''}Confirm terms with each buyer. ${go('economics','Change channel terms')}</p></div></div>
 </div>`
}
const copackers=[
 ['NY','Vital Eats','Albany, NY','Cold and hot fill, dressings and condiments. Publishes an 80-gallon minimum for bottled products.','Does that minimum apply to a glass jar? Can you handle a plant-based emulsion with a textured inclusion?',80,'ny'],
 ['NJ','It’s Saucery','Bayonne, NJ','Dee & L Foods makes cold-process mayonnaise and develops private-label dressings, sauces and dips.','Can your line run an egg-free base, clean down between allergens and fill a 227 g glass jar?',0,'nj'],
 ['IL','Legacy Foods','Elk Grove Village, IL','Lists ambient aiolis, vegan options, avocado oil bases and custom sauce manufacturing.','Will you run this inclusion size, jar finish and closure? What are trial and repeat minimums?',0,'il'],
 ['TX','Creative Foodworks','San Antonio, TX','Lists 8–32 oz glass and plastic, with a 1,000-gallon floor. Creamy emulsion fit depends on process.','Is this formula compatible with your fill process? Confirm the billed batch basis before scaling.',1000,'tx'],
 ['WA','Northwest Gourmet Foods','Renton, WA','Mayonnaise manufacturing, vegan formulation and 8–32 oz retail jars in glass or PET.','Can you quote a process trial, confirm fill volume and separate conversion from freight to the East Coast?',0,'nw']
];
function network(){
 const gal=m.fill*.227/s.density/3.785411784;
 const density=field('density','Assumed density',.7,1.4,.01,'kg/L',2);
 return `<section class="block"><div class="over">Supplier research · Five regional candidates</div><h2>Who could run the pilot?</h2>
 <div class="two tight"><div><p>My first calls would be Bayonne for proximity and Renton for documented glass and vegan capabilities. These are potential manufacturers. No quotes, relationships or capacity are implied.</p></div>
 <div>${density}${row('Pre-reject fill volume',num(gal,1)+' US gal','total')}<small>Planned fills × 227 g, after blend loss. Use measured density to verify vessel size, fill and headspace.</small></div></div>
 <div class="partners">${copackers.map(([state,name,city,fit,ask,min,key])=>`<article><div><span class="region">${state}</span><h3>${link(key,name)}</h3><small>${city}</small></div><div><b>${min?(gal>=min?'Above published volume floor':'Below published volume floor'):'Minimum to confirm'}</b><p>${fit}</p></div><div><b>What I’d ask</b><p>${ask}</p></div></article>`).join('')}</div>
 <p class="fine">The volume screen uses fill volume before reject allowance is deducted. Vendors may quote by input volume, kettle size or finished units. An 8 oz net weight does not establish jar capacity. Confirm process, cold chain and shelf life with a qualified team.</p></section>`;
}
function cinView(){
 const alloc=Math.min(m.received,Math.round(m.weekly)),avail=m.received-alloc;
 const fields={SKU:'GA-08',Location:'3PL East',Batch:'GA-01',OnHand:m.received,Allocated:alloc,Available:avail,OnOrder:0,InTransit:0};
 return `<section class="block cin" id="cin"><div class="over">Cin7 Core · Read-only integration preview</div><h2>What can we promise a buyer?</h2>
 <p>Simulate the finished-goods purchase at the warehouse. Change the receiving test above to see how a short shipment affects the item record. No account is connected.</p>
 <div class="record"><div class="recordtop"><b>GA-08 &nbsp; / &nbsp; 3PL East</b><span>Lot GA-01 · Simulated</span></div>
 <div class="ledger">${stat('On hand',num(m.received))}${stat('Allocated',num(alloc))}${stat('Available',num(avail))}${stat('Unmatched',num(6*s.short))}</div></div>
 <div class="two tight"><div><h3>Receipt check</h3>${row('Packing list · '+num(s.cases)+' cases',num(m.target)+' jars')}${row('Warehouse count · '+num(s.cases-s.short)+' cases',num(m.received)+' jars')}${row('Receipt variance',s.short?'−18 jars':'Matched',s.short?'danger':'total')}
 <p>${s.short?'Hold the mismatch open. Compare the signed delivery receipt and approved purchase receipt by SKU, location and lot. Ask for a recount before any manual correction.':'The simulated purchase receipt matches the shipment. A live workflow would check the signed warehouse receipt before closing the order.'}</p></div>
 <div><h3>What Cin7 contributes</h3><p>I’d retrieve <b>OnHand</b>, <b>Allocated</b> and <b>Available</b> for this item at this location. I’ve reserved the first week’s expected orders here. They’re included in the sales forecast and counted only once.</p>
 <p>Stock in transit stays separate. The forecast starts with physical units, while a new customer can draw on only <b>${num(avail)} available jars</b>.</p></div></div>
 <details><summary>Inspect the Cin7 v2 field mapping</summary>
 <p>A private server would authenticate, read each page of results, filter by warehouse and lot, and return only the selected fields to this view. The sample row illustrates the response after the counted receipt is recorded.</p>
 <code>GET /externalapi/v2/ref/productavailability?Sku=GA-08&amp;Location=3PL%20East&amp;NonZeroProductsOnly=false</code>
 <pre>${JSON.stringify({ProductAvailabilityList:[fields]},null,2)}</pre>
 <p>For a simple PO, read <code>GET /externalapi/v2/purchase/stock?TaskID={guid}</code>. Check authorized receipt lines using SKU, Location, BatchSN, Quantity and Received. Sum each receipt once. Match BatchSN to Batch when recorded. A transfer or an advanced purchase needs its own receipt workflow.</p>
 <small>${link('docs','Cin7 developer guide')} · ${link('cin','API schema')} · ${link('calc','Stock definitions')} · ${link('auth','Authentication')}</small></details></section>`
}


function chipPlan(){
 const bags=s.bags,price=s.chipPrice,distrib=s.distribution/100,retailer=s.retail/100,promo=s.trade/100;
 const receipts=price*(1-retailer)*(1-distrib)*(1-promo),fee=receipts*s.royalty/100;
 const oil=s.oilGrams/1000*s.oilRate,food=s.potato+oil+s.spice;
 const variable=food+s.pouch+s.fry+s.transport,fullyLoaded=variable+s.launch/bags;
 const cash=receipts-fee-variable,profit=cash*bags-s.launch;
 const outlay=variable*bags+s.launch,recover=Math.ceil(outlay/(receipts-fee)-1e-9);
 return {outlay,recover,bags,price,receipts,fee,oil,food,variable,fullyLoaded,cash,profit,margin:profit/(bags*receipts),breakeven:cash<=0?Infinity:Math.ceil(s.launch/cash)}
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
<figcaption><span>Chip film · 5 seconds &nbsp; / &nbsp; AI concept for a proposed collaboration</span><button type="button" class="link" id="take">Play film</button></figcaption>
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
      if(clip.getBoundingClientRect().bottom>innerHeight+35)clip.scrollIntoView({block:'center',behavior:'auto'});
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
 <section class="foldhead"><h1>One spoonful of achaar.</h1><p>Chitra’s aioli recipe already calls for olive oil. I’d start there.</p></section>
 <figure class="foldhero"><img src="/brooklyn-delhi-assets/assets/fold.jpg" alt="Roasted garlic achaar and mayo beside the original 9 oz jar."><figcaption>Recipe test · The original 9 oz achaar goes into the aioli. AI concept image. <a href="#chips">Watch the chip film</a></figcaption></figure>
 <div class="two pitch"><div><h2>It started with a jar.</h2><p>In ${link('story','a photo from Brooklyn Delhi’s story')}, Chitra and Ben are eating by the kitchen window, plates in hand.</p>
 <p>Chitra started documenting her family’s recipes in Brooklyn. In 2014, she and Ben made small batches of achaar and sold them at New York markets. I’d give a new customer the same chance to taste what’s in the jar.</p></div>
 <div><h2>A recipe both brands can share.</h2><p>Take Brooklyn Delhi’s ${link('recipe','Spicy Roasted Garlic Aioli')}. Mash the achaar, then whisk in mayo, olive oil and fresh lemon. I’d try ${link('grazaOil','Graza Drizzle')} here and serve it on a piece of warm toast with a slice of tomato.</p>
 <p>As a second bite, serve Brooklyn Delhi’s simpler ${link('toast','Tomato Toast')} with just achaar and mayo. Do people who like the first bite want the original jar to take home?</p></div></div>
 <section class="block"><div class="over">First test &nbsp; / &nbsp; Two existing products</div><h2>What would the tasting have to sell?</h2>
 <p>Offer the recipe at stores carrying both products. Match each store to a similar one without the tasting. Compare the change in weekly jar sales in the two groups, then check for reorders. Graza would measure its own oil sales separately.</p>
 <div class="two pitch"><div><div class="fields">${field('testLocations','Test stores',1,500)}${field('testDuration','Weeks',1,26)}</div>
 <div class="fields">${field('jointCost','Total tasting cost',1,200000,1,'$')}${field('share','Brooklyn Delhi share',1,100,1,'%')}</div>
 ${rate('jarReturn','Contribution per extra 9 oz jar')}
 </div><div>${row('Brooklyn Delhi’s cost',usd(t.spend))}${row('Extra jars to break even',num(t.needed))}${row('Extra jars per store per week',num(t.lift,2),'total')}
 <p>Use the contribution on the existing 9 oz achaar after variable costs. The 8 oz aioli has its own ${go('economics','margin model')}.</p></div></div>
 <small>Planning assumptions only. The sample budget includes staffing, ingredients, materials and fees. Replace it with store-specific quotes and use actual jar contribution before booking.</small></section>
 <div class="two block"><div><div class="over">Before a shared label</div><h2>Check the oil spec.</h2><p>${link('product','Roasted Garlic Achaar')} contains canola oil. Graza says all the oil in its ${link('grazaMayo','Garlic Aioli')} comes from olives. Adding even a spoonful of the current achaar changes that.</p><p>For a packaged version, I’d ask Chitra to taste an olive-oil trial against her original, then verify formula cost and process with the co-packer before discussing packaging.</p></div>
 <div><div class="over">Where that leaves the pilot</div><h2>Two recipes, two jobs.</h2><p>The ${go('materials','pilot bill of materials')} models the simpler tomato-toast spread. Its starting 20% achaar is a costing assumption by weight. The tasting adds oil and lemon separately, as in the published aioli recipe.</p><p>I’d keep the ${go('product','8 oz concept')} in the Arkansas jar for the pilot, subject to a fill and closure test.</p></div></div>
 <a class="promo nextchip" href="#chips"><img src="/brooklyn-delhi-assets/assets/graza.jpg" alt="Speculative roasted garlic achaar chip bag"><div><div class="eyebrow">A second test &nbsp; / &nbsp; If the tasting works</div><h2>Could the flavor travel to the snack aisle?</h2><p>A dry seasoning would have to earn its place there. Test the cost of a run and the sales it takes to recover it.</p><span class="link">Watch the chip film and check the costs</span></div></a>`;
}
function recipeBrief(){
 const t=partnership();
 return `<div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent proposal</div>
 <h2 id="dialogtitle">One spoonful of achaar.</h2><div class="receipt"><img src="/brooklyn-delhi-assets/assets/fold.jpg" alt="Illustration of the achaar and mayo"><p>Pair Brooklyn Delhi’s Roasted Garlic Achaar with Graza Drizzle in a tasting based on Brooklyn Delhi’s spicy aioli recipe. Let the visitor try it alongside a simpler achaar mayo on tomato toast.</p></div>
 <h3>What I’d measure</h3><p>Compare the change in jars sold per store per week against matched stores. Check follow-up orders. Have Graza track oil separately. Use the existing 9 oz jar’s contribution.</p>
 <div class="briefgrid"><div>${row('Test stores',num(s.testLocations))}${row('Test weeks',num(s.testDuration))}${row('Joint spend',usd(s.jointCost))}${row('Brooklyn Delhi share',s.share+'%')}</div><div>${row('Cost to Brooklyn Delhi',usd(t.spend))}${row('Contribution per jar',usd(s.jarReturn))}${row('Extra jars needed',num(t.needed))}${row('Jars / store / week above baseline',num(t.lift,2),'total')}</div></div>
 <h3>Before a production run</h3><p>Roasted Garlic Achaar contains canola oil. Graza uses only olive-derived oil in its aioli. Test the flavor, process and cost of a reformulation before putting both brands on one jar.</p><p class="fine">Illustrative costs and AI concept image. No agreement with either brand. Sources and model at the Graza tab of this proposal.</p>
 <div class="ctas noprint"><button class="primary" data-action="print">Print / Save PDF</button></div>`
}


function graza(){
 const c=chipPlan();
 return `<section class="duohead"><div><div class="eyebrow">Independent collaboration proposal</div><h1>Graza × Brooklyn Delhi</h1><p>Roasted Garlic Achaar Potato Chips &nbsp; / &nbsp; 5.5 oz</p></div><a class="link" href="#graza">Return to tasting</a></section>
 ${filmHTML()}

 <div class="two pitch"><div><h2>Give achaar a first bite.</h2><p>Brooklyn Delhi’s ${link('chaat','potato chip chaat')} features chickpea tikka masala and two chutneys. A garlic achaar chip would be a new idea. Graza already cooks ${link('oilchips','chips in extra virgin olive oil')}. I’d test a lemon-forward roasted garlic seasoning with chile, turmeric and a light jaggery finish.</p>
 <p>Graza already sells ${link('sproutAioli','garlic aioli')} and ${link('oilchips','Hot ’n Sweet chips')}. This test would put the tang of achaar first. Let shoppers taste the proposed chip alongside the original achaar. Can they recognize the garlic, lemon and slow warmth of the jar?</p></div>
 <div><h2>A reason to test it</h2><p>U.S. chili-lime snacks recorded about <b>$1.04 billion</b> in sales over the 52 weeks ending April 19, 2026. That is a signal for heat with citrus across snacks. The incremental demand for this particular flavor is unknown.</p>
 <small>${link('snacks','Circana US MULO+ with convenience, via Conagra · p. 12')}</small><p>The brands also have a common collaborator. Little Spoon worked with each of them on ${link('collab','separate launches')}. I’d ask for an introduction through that team.</p></div></div>
 <div class="block"><div class="over">Distribution evidence</div><h2>Start with two shared retailers.</h2>
 <p>Both retailers list Graza chips and Brooklyn Delhi chutney. The 2023 BriarPatch UNFI catalog lists <a href="${urls.unfi}#page=139" target="_blank" rel="noreferrer">Brooklyn Delhi achaar</a> and <a href="${urls.unfi}#page=189" target="_blank" rel="noreferrer">Graza oils</a>. Brooklyn Delhi still ${link('wholesale','lists UNFI')}. Confirm current distribution centers, snack-category buyer access and item authorization before committing inventory.</p>
 ${table(['Retail listing','Brooklyn Delhi','Graza · 5.5 oz','Test price'],[['Sprouts',link('sproutBD','Mango Chutney · $7.99'),link('chipsSM','Zesty Caesar · Instacart'),chipButton(6.99)],['The Fresh Market',link('freshBD','Mango Chutney · $8.99'),link('chipsFM','Classic Sea Salt · delivery'),chipButton(7.89)],['Target','Price reference only',link('chipsT','Hot ’n Sweet · Target'),chipButton(5.79)]],'Graza retail references')}
 <small>Online prices checked December 28, 2026. Individual listings may vary by region, format and promotion. Click a price to run the economics below.</small></div>
 <div class="block"><div class="over">Trial economics · Simulated terms</div><h2>What would each partner earn?</h2><p>Assume Graza manufactures and sells the bag. Brooklyn Delhi develops the seasoning profile and receives a royalty on net sales. These terms are illustrative. Trade deductions follow the ${go('economics','editable channel assumptions')} on the aioli model.</p>
 <div class="two"><div><div class="fields">${field('chipPrice','Shelf / bag',1,30,.01,'$',2)}${field('bags','Trial bags',500,500000)}</div>
 <div class="fields">${field('royalty','Brooklyn Delhi royalty',0,25,.5,'%',1)}${field('launch','Trial setup',0,100000,1,'$')}</div>
 <div class="fields">${field('oilGrams','Oil used / bag',1,150,1,'g') }${rate('oilRate','Olive oil / kg')}</div>
 <div class="fields">${rate('potato','Potatoes / bag') }${rate('spice','Seasoning / bag')}</div>
 <div class="fields">${rate('pouch','Printed bag') }${rate('fry','Fry and pack')}</div>
 ${rate('transport','Freight per bag')}
 </div><div><h3>Per bag</h3>${row('Net after channel deductions',usd(c.receipts,3))}${row('Food including '+usd(c.oil,3)+' oil',usd(c.food,3))}${row('Pack, conversion and freight',usd(c.variable-c.food,3))}${row('Royalty',usd(c.fee,3))}${row('Graza contribution before setup',usd(c.cash,3),'total')}
 <h3>At full sell-through</h3>${row('Brooklyn Delhi royalty revenue',usd(c.fee*s.bags,0))}${row('Graza contribution after setup',usd(c.profit,0),'total') }${row('Contribution margin',pct(c.margin))}${row('Setup break-even at variable cost',Number.isFinite(c.breakeven)?num(c.breakeven):'No break-even')}
 ${note(c.cash<=0?'Each bag loses money before setup. Change price, royalty or costs before testing.':c.profit<0?'The pilot does not cover its setup cost. Seek a smaller setup fee before committing.':'The trial covers setup if it sells through. Verify the actual oil uptake, seasoning application and packaging minimum before placing a run.',c.profit<0)}</div></div>
 <small>Setup break-even counts only the units made and sold. The cash test below charges the whole production run up front. Both exclude overhead, further selling expenses and the flavor developer’s R&amp;D.</small></div>
 <div class="two edge"><div><h2>A six-week shelf test</h2><p>${cashCheck(c)}</p>${field('doors','Test stores',1,5000)}${row('Weekly bags per store to sell out',num(c.bags/(s.doors*6),1),'total')}
 <p>I’d compare ${num(s.doors)} stores carrying the new flavor with ${num(s.doors)} similar stores without it. Keep price and promotion consistent. Compare total Graza chip sales and Brooklyn Delhi jar sales per store before and during the test. Check repeat purchases only where loyalty data are available.</p>
 <p>Separate new purchases from shoppers switching Graza flavors. Expand only if incremental contribution covers the launch and both brands see a benefit.</p></div><figure><img class="wide" src="/brooklyn-delhi-assets/assets/graza.jpg" alt="Independent 5.5 oz roasted garlic achaar chips concept"><figcaption>Proposed packaging · AI-generated study</figcaption></figure></div>`;
}
function chipButton(price){return `<button data-set="chipPrice" data-val="${price}" class="selectprice" aria-pressed="${s.chipPrice===price}">${s.chipPrice===price?icon('check'):''} ${usd(price)}</button>`;}


sections.graza=recipeStory;sections.chips=graza;
const evidence=()=>`<div class="marketdata">
<div><strong>+60%</strong><p>Garlic specialty mayo sales growth, compared with 34% for specialty mayo overall.</p><small>${link('sales','SPINS via PRESENCE')} · 52 weeks to Apr 21, 2024</small></div>
<div><strong>+23%</strong><p>Avocado oil mayo sales growth in 2025, while mayo overall declined 1%.</p><small>${link('oil','SPINS via FoodNavigator')} · Mar 11, 2026</small></div></div>`;
const origin=()=>`<div class="origin"><img src="/brooklyn-delhi-assets/assets/reference.png" alt="Original Brooklyn Delhi Roasted Garlic Achaar jar"><div><h3>The existing ingredient</h3><p>Brooklyn Delhi lists garlic, lemon juice, canola oil, spices including chili and turmeric, salt, jaggery and distilled vinegar. Changing the mayo base leaves canola in the achaar.</p><small>${link('product','Label and original image © Brooklyn Delhi')}</small></div></div>`;
sections.market=()=>`${head('Would shoppers buy it ready-made?','Brooklyn Delhi already shows shoppers how to mix the spread at home.')}${testLink()}
<div class="two market"><div><img class="wide" src="/brooklyn-delhi-assets/assets/toast.jpg" alt="Concept photography of tomato toast and the proposed jar"><small>Serving concept based on ${link('toast','Brooklyn Delhi’s tomato toast')}.</small></div>
<div><h2>Start with a familiar use.</h2><p>Brooklyn Delhi’s ${link('toast','tomato toast')} starts with achaar and mayo. That two-ingredient spread is the basis for the pilot. Their ${link('recipe','aioli recipe')} also uses olive oil and fresh lemon. A jar turns that extra step into a ready spread for tomato sandwiches, burgers and fries.</p>
${evidence()}<p>These are separate category signals from different periods. Neither measures demand for this proposed SKU.</p>
<h3>Test the price before buying glass.</h3><p>Offer the two bases in a blind tasting. Then show price and measure paid conversion, repeat purchases and jars per store per week in matched stores.</p>
${go('economics','Test the price premium','primary')}</div></div>
${origin()}${shelfBoard()}`;
const unitName=l=>l.unit==='ea'?'each':'kg';
const q=(l,n)=>num(n,l.unit==='kg'?2:0);
sections.materials=()=>`${head('What goes into one jar?','Change the blend or a delivered rate. The order quantities, co-packer plan and margin update together.')}
<div class="two"><div><h2>The blend</h2>${toggle()}
<div class="fields">${field('spread','Achaar by weight',10,35,1,'%') }${field('process','Blend yield',80,100,.5,'%',1)}</div>
<div class="bargraph" aria-label="Recipe proportions"><i style="width:${s.spread}%"></i></div>
<div class="split"><b>${num(s.spread*.01*227,1)} g achaar</b><b>${num((100-s.spread)*.01*227,1)} g mayo base</b></div></div>
<div><h2>Material cost per received jar</h2>${row('Ingredients',usd(m.ingredients/m.received,3))}${row('Glass, closure, label and case',usd(m.packaging/m.received,3))}${row('Total materials',usd(m.materials/m.received,3),'total')}<p>Bulk achaar and mayo are purchased components. The model charges each once. It includes blend loss and discarded packs.</p></div></div>
<div class="toolbar"><h2>Bill of materials</h2><button data-action="csv">${icon('download')} Purchase plan CSV</button></div>
${table(['Component','Run need','Unit','Delivered rate','Run cost','Per jar'],m.lines.map(l=>[l.name,q(l,l.need),unitName(l),l.rateKey?`<span class="smallinput">${rate(l.rateKey,l.name+' rate')}</span>`:go('buying',usd(l.rate,3)+' ↗'),usd(l.cost),usd(l.cost/m.received,3)]),'Bill of materials')}
<p class="fine">Glass and lid rates link to Purchasing, where you can test freight, pricing and order size. Trial weights are planning assumptions. Each jar contains a nominal 227 g. The blend is untested and the artwork is illustrative. Validate the formula, packaging, safety process, labeling and shelf life before any sale.</p>${go('buying','Review purchase plan','primary')}`;
const scheduleNote=()=>m.delay?note(`<b>${m.critical}</b> puts the run ${m.delay} days behind the requested slot. Ask for an earlier delivery or move the run from ${date(s.slot)} to ${date(m.start)}. The later slot is unconfirmed.`,true):note(`<b>${m.critical}</b> sets the earliest start. After two days for receiving, the plan has ${s.slot-m.first} days of slack before the booked slot.`);
sections.buying=()=>`${head('Which jar would I buy?', 'I’d sample Arkansas Glass first. A low unit price can tie up cash in thousands of unused jars.')}
<div class="buy-inputs">${field('cases','Cases of six',100,10000)}${field('jarStock','Arkansas jars on hand',0,100000)}</div>
<div class="jar-note"><b>${num(m.fill)} fills</b> for ${num(m.target)} saleable jars at ${num(s.reject,1)}% rejects. Only Arkansas uses the assumed stock of matching jars and lids.</div>
${routeChoice()}

${jarComparison()}
<p class="jar-note">The filled jar adds ingredients, labels, cases, production losses, co-packing and freight to the warehouse. I round unit rates for display only. Confirm any separate lid delivery costs with the supplier.</p>
${sourcingDetail()}
<div class="two jar-panel"><div><h2>Other inputs</h2>
<div class="fields">${field('achaarStock','Achaar on hand',0,30000,1,'kg')}${s.premium?'<p class="fine">Avocado base has no starting stock.</p>':field('baseStock','Mayo on hand',0,30000,1,'kg')}</div></div>
<div><h2>What the run commits</h2>${row('New material purchases',usd(m.cash),'total')}${row('Materials consumed',usd(m.materials))}${row('Ending stock at standard cost',usd(m.remain))}</div></div>
${scheduleNote()}<div class="toolbar"><h2>Draft orders</h2><button data-action="csv">${icon('download')} Purchase plan CSV</button></div>
${table(['Material','Need','On hand','Due in','Min. / pack','Order','Arrives','New spend'],m.lines.map(l=>[l.name+`<small>${l.from} · ${l.unit}</small>`,q(l,l.need),num(l.opening),num(l.inbound),num(l.min)+' / '+num(l.pack),`<b>${num(l.order)}</b>`,l.order?date(l.days):'—',usd(l.cash)]),'Open purchase recommendations')}
<p class="fine">Assumes orders placed Jan 11, 2027. The Arkansas plan assumes 600 matching lids in stock and 1,000 due Jan 18. Imports start with no compatible lids or glass. Materials use the selected delivered rates for both existing and new stock. No orders are transmitted.</p><div class="workbook"><div><h3>Compare the three glass orders</h3><p>Excel starts with the 800-case Bayonne pilot. Choose a receiving plant in the workbook to compare routes. The CSV uses your current selection.</p></div><a download="Alex_Buckner_Glass_Pilot.xlsx" href="/brooklyn-delhi-assets/assets/glass-pilot.xlsx?v=units1" class="link">${icon('download')} Glass model · Excel</a></div>${go('production','Review co-packer run','primary')}`;
sections.production=()=>`${head('Can the co-packer run on time?','Lot GA-01 · One simulated production slot. Check materials, target yield and the handoff to the warehouse.')}
${routeChoice()}
<div class="two"><div><h2>Run parameters</h2><div class="fields">${field('cases','Cases of six',100,10000)}${field('slot','Days to booked slot',3,100)}</div>
<div class="fields">${field('process','Blend yield',80,100,.5,'%',1)}${field('reject','Pack rejects',0,15,.1,'%',1)}</div>
<div class="fields">${rate('fillFee','Fee per fill') }${field('setup','Setup per run',0,50000,1,'$')}</div>
${row('Ingredient input',num(m.mix,2)+' kg') }${row('Planned fills × 227 g',num(m.fill))}${row('Reject allowance',num(m.fill-m.target)+' jars') }${row('Good output',num(m.target)+' jars','total')}</div>
<div><h2>Co-packer schedule</h2>${[['Place material orders',0],['All materials in',m.ready],['Ready after receiving',m.first],['Run and pack',m.start],['Release after review',m.start+2],['Warehouse delivery',m.eta]].map(([name,day])=>`<div class="milestone"><span>${date(day)}</span><b>${name}</b></div>`).join('')}${scheduleNote()}</div></div>
<div class="two edge"><div><h2>Before authorizing a pilot</h2><p>${fitNote()} Confirm capacity and trial yields. Obtain ingredient specifications, allergen statements, lot records and current supplier certificates. Have the process, shelf life and label reviewed. No certification or shelf stability is assumed.</p></div>
<div><h2>Pack reconciliation</h2>${row('Expected to ship',num(s.cases)+' cases') }${row('Received at warehouse',num(s.cases-s.short)+' cases') }${go('inventory','Reconcile receipt','primary')}</div></div>${network()}`;


const reText=()=>m.next>=0?`Order by <b>${date(m.eta+m.next)}</b> to keep ${s.buffer} ${s.buffer===1?"week":"weeks"} of buffer. That is ${m.next} ${m.next===1?"day":"days"} after receipt.`:`Start the next buy <b>${-m.next} days before receipt</b> to protect the buffer. Confirm a second slot or reduce the launch footprint.`;
sections.inventory=()=>`${head('How long will the run last?','Test a warehouse discrepancy and model eight weeks of sell-through with no further receipts.')}
<div class="two"><div><h2>Warehouse receipt</h2>
<div class="receipt"><img src="/brooklyn-delhi-assets/assets/case.jpg" alt="Six-jar concept case"><div>${row('Co-packer shipped',num(s.cases)+' cases') }${row('3PL received',num(s.cases-s.short)+' cases') }${row('On hand',num(m.received)+' jars','total')}</div></div>
<div class="choice"><b>Receiving test</b>${seg('short','Exact count','3 cases short',3)}</div>
${s.short?note(`<b>18 jars missing.</b> Match the packing list to the signed receipt and request a recount. Pending resolution, landed cost increases by ${usd(m.unit-m.batch/m.target,3)} per received jar. No credit is assumed.`,true):note('Case count matches the shipment. On-hand stock excludes planned pack rejects.')}</div>
<div><h2>Demand assumptions</h2>
<div class="fields">${field('stores','Stores',1,5000)}${field('velocity','Jars / store / week',.5,50,.5,'',1)}</div>
${field('buffer','Safety stock in weeks',0,8,.5,'wk',1)}
${row('Weekly demand',num(m.weekly,1)+' jars') }${row('Weeks of cover',num(m.cover,1),'total') }${row('Repeat lead time',m.lead+' days') }${row('Reorder point',num(m.reorder)+' jars')}
<p>${reText()}</p></div></div>
${cinView()}<div class="toolbar"><h2>Projected stock on hand</h2><small>First delivery · ${date(m.eta)}</small></div>
${table(['Week of','Opening','Demand','Shipped','Unfilled','Closing','Stock left'],m.moves.map(r=>[date(m.eta+(r.week-1)*7),num(r.open),num(r.demand),num(r.ship),r.miss?`<strong class="danger">${num(r.miss)}</strong>`:'—',num(r.close),`<div class="mini"><i style="width:${r.close/m.received*100}%"></i></div>`]),'Eight-week inventory projection')}
<p class="fine">Assumes zero finished jars before launch. Weekly demand rounds cumulatively to whole jars. Repeat lead uses the longest replenishment time for components still needed after this run, plus seven days for receiving, review and transit.</p>${go('economics','Review margins','primary')}`;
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
 <h2>What if the buyer wants keystone?</h2>
 <p>At ${usd(s.price)} on the shelf, a retailer taking 50% gross margin pays about ${usd(s.price/2)}. Selling direct removes the distributor margin. I’d price the extra deliveries and account service before committing.</p>
 <table class="unit-table" aria-label="Channel scenarios using the same jar and shelf price">
 <thead><tr><th scope="col">Route</th><th scope="col">Brand net</th><th scope="col" class="unit-sum">Brand GM</th><th scope="col">Shelf for 45% GM</th></tr></thead>
 <tbody>${examples.map(([name,retail,distribution,trade])=>{
  const x=plan({...s,retail,distribution,trade});
  return `<tr><th scope="row">${name}<small>${retail}% / ${distribution}% / ${trade}%</small></th><td>${usd(x.net)}</td><td class="unit-sum">${pct(x.margin)}</td><td>${usd(x.gmPrice(.45))}</td></tr>`
 }).join('')}</tbody></table>
 <p class="fine">Percentages read left to right as retailer margin, distributor margin and trade spend. Each margin applies to that seller’s price. Trade spend comes off the brand’s invoice.</p>
 <p class="fine">These are scenarios. ${link('groceryTerms','Montana’s grocery guide')} uses 40% for a slower-selling mustard. A ${link('promoTerms','Vermont Specialty Food Association example')} budgets 15% for marketing allowances. Condiment maker ${link('condimentSpend','True Made Foods')} reported 20% annual trade spend in 2021. I’d confirm the promotion calendar with each buyer.</p></section>`
}

const bridge=()=>{const retailer=s.price*s.retail/100,dist=(s.price-retailer)*s.distribution/100,trade=(s.price-retailer-dist)*s.trade/100;
 return row('Shelf price',usd(s.price))+row('Retailer margin','−'+usd(retailer))+row('Distributor margin','−'+usd(dist))+row('Trade allowance','−'+usd(trade))+row('Net to brand',usd(m.net),'total')+row('Landed cost','−'+usd(m.unit))+row('Gross profit per jar',usd(m.profit),'total');};
const scenarios=()=>table(['Mayo base','Glass route','Orders','Slot slip','Landed / filled jar','Gross margin','Shelf for 45% GM'],[0,1,2,3,4,5].map(i=>{const premium=i%2,bulk=Math.floor(i/2),x=plan({...s,premium,bulk}),on=s.premium===premium&&s.bulk===bulk;
return [`<button class="scenario" aria-pressed="${on}" data-scenario="${i}">${on?icon('check',16):''} ${premium?'Avocado':'Sunflower'}</button>`,jarNames[bulk],usd(x.cash,0),x.delay?x.delay+' days':'On time',usd(x.unit),pct(x.margin),usd(x.gmPrice(.45))]}),'Scenario comparison');
sections.economics=()=>`${head('Where does the shelf dollar go?','All six combinations use your current run size, channel terms and yield. Select a row to carry that choice through the entire plan.')}${testLink()}
${scenarios()}${note('<b>The retail test.</b> '+hurdle())}<div class="two edge"><div><h2>Channel assumptions</h2>${planInputs()}
<div class="fields">${field('retail','Retail margin',0,65,.5,'%',1)}${field('distribution','Distributor margin',0,50,.5,'%',1)}</div><div class="fields">${field('trade','Trade spend',0,40,.5,'%',1)}${field('freight','3PL quote override',0,999999,.01,'$',2)}</div>
<div class="freight-notes">
 ${row('Filled cases to warehouse',usd(m.outbound.amount))}
 <details id="outbound-math"><summary>How I costed the warehouse delivery</summary>
 <p>Estimated ${num(s.cases)} six-packs on ${m.outbound.pallets} pallets. I assumed a 10 × 7 in case, 20 per layer and 8 layers on a 48 × 40 in pallet. Confirm stacking limits and gross weight after the first pack test.</p>
 <p>${link('ltl','Humble’s Northeast LTL data')} gives ${m.outbound.pallets>6?'a rough comparison if split into lots of up to six pallets. Get a truckload bid before using this figure.':'a middle range by pallet count.'} I modeled ${cashRange([m.outbound.costs[0],m.outbound.costs[2]])}, with ${usd(m.outbound.costs[1],0)} as the base.</p>
 <p>${s.plant>1?'This Northeast comparison may be a poor fit outside the region. ':''}The warehouse location and delivery requirements are unknown. Replace this sensitivity estimate with a dock-to-dock rate from ${copackers[lanes[s.plant].candidate][2]}. Zero restores the benchmark. Inbound empty glass is priced separately.</p>
 </details></div>
<h3>Cost per received jar</h3>
${[['Ingredients',m.ingredients],['Packaging',m.packaging],['Co-packer and setup',m.conversion],['Filled cases to 3PL',m.outbound.amount]].map(([n,v])=>row(n,usd(v/m.received,3))).join('')}
${row('Landed cost',usd(m.unit),'total')}</div>
<div><h2>Retail to brand</h2>${bridge()}
<div class="metrics duo">${stat('Gross margin',pct(m.margin))}${stat('Gross profit at sellout',usd(m.profit*m.received,0))}</div>
${note(`A <b>${usd(m.gmPrice(.45))}</b> shelf price supports a 45% gross margin with these assumptions. ${m.gmPrice(.45)<=200?'<button class="link" data-set="price" data-val="'+m.gmPrice(.45)+'">Use this price</button>':''}`)}
<p class="fine">Gross profit assumes all received jars sell. It excludes ongoing storage, outbound fulfillment, returns, commissions, overhead and taxes. Calculations use unrounded values.</p></div></div>${channelCheck()}`;
function sources(){return `<h2 id="dialogtitle">Sources &amp; assumptions</h2><p>This is Alex Buckner’s independent proposal. All proposed Graza terms, costs and artwork are illustrative. Retail listings and co-packer capabilities link to their sources. Brooklyn Delhi has not endorsed it. Product concepts, recipe imagery and the chip film are AI-generated studies. The chip concept is an independent proposal. The 8 oz finished spread is a separate proposal. The original jar shown below is the brand’s existing achaar.</p>
${origin()}<p>Brooklyn Delhi’s ${link('recipe','aioli recipe')} and ${link('toast','tomato toast')} inspired this concept. The 20% starting weight share is an illustrative costing assumption.</p>
${evidence()}<p>PRESENCE reports the SPINS natural and conventional multi-outlet channels, powered in part by Circana. These data describe category sales, not purchase intent for this product.</p>
<h3>How the model works</h3><p>The costs, terms, volumes, yields, production dates, lots and lead times are assumptions. Manufacturer names and published capabilities come from the linked sources. For glass, compare ${link("ark","Arkansas Glass via Fillmore")}, ${link("gold","Tecnocap closures")}, ${link("bok","Boklan")} (${link("bokPrice","FOB prices")}) and ${link("olu","OLU Pack")}. Prices and minimums come from public listings. Inbound glass freight uses ${link('ltl','Humble truck rates')} and ${link(lanes[s.plant].market,'Freightos sea routes')} as benchmarks. Import charges, lids, headspace and delivery remain assumptions. No quotes or partnerships have been arranged. This simulator runs locally without connecting to Cin7, QuickBooks or a supplier. Changes reset on reload.</p>
<ul><li>Target output is six good jars per case. Fills round up for rejects. Ingredient input is fills × 227 g divided by blend yield. The two components sum to 100%.</li>
<li>Draft buys cover shortages after existing and inbound quantities. The model applies minimums, pack sizes and the selected price-break rule. If no purchase is needed, it uses first-tier replacement cost. Existing stock is valued at the selected replacement rate, including glass.</li>
<li>Inbound freight, duty and fees are spread over all jars purchased. Only the jars used enter the batch cost. The separate warehouse move uses a Northeast pallet-count benchmark until a quote is available. Confirm the warehouse ZIP and handling requirements. Landed cost includes materials consumed, conversion, setup and warehouse freight, divided by jars received. New order spend includes all new packs, excluding outstanding orders and labor.</li>
<li>Gross margin uses net brand revenue after successive channel deductions. A 45% target is a test assumption. Input values are USD, calendar days from Jan 11, 2027 and unverified trial weights.</li>
<li>Packaging fit, shelf life, storage conditions, label, certifications and co-packer process require review before any production decision.</li></ul>`}

function chipBrief(){
 const c=chipPlan();
 return `<div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent proposal</div><h2 id="dialogtitle">Graza × Brooklyn Delhi</h2>
 <div class="receipt"><img src="/brooklyn-delhi-assets/assets/graza.jpg" alt="Proposed bag"><div><h3>Roasted Garlic Achaar Potato Chips</h3><p>${num(s.bags)} bags of 5.5 oz at ${usd(s.chipPrice)}. A dry seasoning inspired by roasted garlic achaar, with lemon, chile, turmeric and jaggery.</p></div></div>
 <h3>The proposed arrangement</h3><p>Graza would make and sell the chips. Brooklyn Delhi would develop the flavor for a ${num(s.royalty,1)}% royalty on net sales. Model a ${s.retail}% retail margin, ${s.distribution}% distributor margin and ${s.trade}% trade spend.</p>
 <div class="briefgrid"><div>${row('Net per bag',usd(c.receipts,3))}${row('Make and deliver',usd(c.variable,3))}${row('Royalty',usd(c.fee,3))}${row('Contribution per bag',usd(c.cash,3),'total')}</div>
 <div>${row('Setup cost',usd(s.launch,0))}${row('Cash to fund run',usd(c.outlay,0))}${row('Bags to recover cash',num(c.recover))}${row('Test stores',num(s.doors),'total')}</div></div>
 <h3>At full sell-through</h3><p>Brooklyn Delhi earns ${usd(c.fee*s.bags,0)} in royalties. Graza’s contribution after setup is ${usd(c.profit,0)} (${pct(c.margin)}). Excludes overhead, further selling expenses and development costs.</p>
 <h3>Decision before production</h3><p>${cashCheck(c)} Match the ${num(s.doors)} test stores to control stores. Check whether total chip and jar sales grow over six weeks before expanding.</p>
 <p class="fine">Independent concept. Invented commercial terms, sample costs and AI-generated packaging. No agreement with either brand.</p>
 <div class="ctas noprint"><button class="primary" data-action="print">Print / Save PDF</button></div>`;
}
function cashCheck(c){
 return c.recover>s.bags ? `Even full sell-through falls short by ${usd(-c.profit,0)}. Renegotiate before booking production.` :
 `Recovering ${usd(c.outlay,0)} in committed costs requires selling ${num(c.recover)} bags (${pct(c.recover/c.bags)} of the run). Across ${num(s.doors)} test stores in six weeks, that’s ${num(c.recover/(6*s.doors),1)} bags per store per week. Compare that with actual Graza velocity before committing.`;
}

function brief(){
if(tab==='price')return priceLab.brief();
if(tab==='graza')return recipeBrief();if(tab==='chips')return chipBrief();
return `<div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent proposal</div><h2 id="dialogtitle">Roasted Garlic Achaar Aioli</h2>
<div class="receipt"><img src="/brooklyn-delhi-assets/assets/jar.jpg" alt="Pilot jar"><div><h3>${s.premium?'Avocado':'Sunflower'} oil · ${m.glass.source.name}</h3><p>${num(s.cases)} six-packs at ${usd(s.price)} retail per jar. ${s.spread}% achaar by input weight. Lot GA-01.</p></div></div>
<h3>The buying decision</h3><p>${stockNote()} ${briefRoute()} ${m.glass.entry?`The order includes ${usd(m.glass.entry.freight)} transport and handling, ${usd(m.glass.entry.broker)} brokerage and bond, ${usd(m.glass.entry.duty)} duty and ${usd(m.glass.entry.mpf+m.glass.entry.hmf)} U.S. fees. Verify quotes and classification.`:''} ${m.delay?'The current plan misses the requested slot by '+m.delay+' days. Expedite '+m.critical.toLowerCase()+' or rebook.':'The current plan fits the proposed production date.'}</p>
<p>${hurdle()}</p>
<div class="briefgrid"><div>${row('New material orders',usd(m.cash))}${row('Run cost',usd(m.batch))}${row('Net revenue / jar',usd(m.net))}${row('Landed / filled jar',usd(m.unit))}${row('Gross margin',pct(m.margin),'total')}</div><div>${row('Proposed run',date(m.start))}${row('Warehouse ETA',date(m.eta))}${row('Jars received',num(m.received))}${row('Weekly demand',num(m.weekly,1))}${row('Weeks of cover',num(m.cover,1),'total')}</div></div>
<h3>Production &amp; inventory</h3><p>Plan ${num(m.mix,2)} kg of blend for ${num(m.fill)} fills. Allow ${num(m.fill-m.target)} rejected jars. Confirm ${m.critical.toLowerCase()} by ${date(m.start-2)}.</p><p>${s.short?'Investigate the 18-jar receiving shortage. ':''}${reText()}</p><p class="fine">Simulated plan for 2027. Based on Brooklyn Delhi’s public recipe. Supplier listings are indicative. Freight and timing are estimates. Obtain quotes, validate product and process, and confirm the co-packer slot before placing orders.</p>
<div class="ctas noprint"><button class="primary" data-action="print">Print / Save PDF</button><button data-action="csv">${icon('download')} Purchase CSV</button><a download="Alex_Buckner_Glass_Pilot.xlsx" class="link" href="/brooklyn-delhi-assets/assets/glass-pilot.xlsx?v=units1">Base case · Excel</a></div>`;}


function paint(message=''){
 m=plan(s);
 const main=$('content'), old=document.activeElement,sel=old?.dataset?.field, scroll=main.querySelector('.scrolltable')?.scrollLeft||0;
 const locator=old?.dataset?.set?`[data-set="${old.dataset.set}"][data-val="${old.dataset.val}"]`:old?.dataset?.scenario?`[data-scenario="${old.dataset.scenario}"]`:old?.dataset?.view?`[data-view="${view}"]`:'';
 const opened=[...main.querySelectorAll('details[open][id]')].map(x=>x.id);
 const playing=tab==='chips'?main.querySelector('#chip-film'):null;
 if(tab!=='chips')main.querySelector('video')?.pause();
 const next=document.createElement('template');
 next.innerHTML=sections[tab]();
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
 if(tab==='price'){priceLab.bind();return}
 if(tab==='graza'){$('live').textContent=message||num(partnership().needed)+' extra jars to break even.';return}
 if(tab==='chips'){const c=chipPlan();$('live').textContent=message||`${usd(c.cash,3)} contribution per bag. ${num(c.recover)} bags to recover cash.`;return}
 $('live').textContent=message||`${usd(m.unit)} landed cost. ${pct(m.margin)} gross margin. ${usd(m.cash)} in new orders.`;
}
document.querySelector('.jump').addEventListener('click',e=>{e.preventDefault();$('content').focus()});
function route(){
 if(D.open)D.close();
 const part=location.hash.slice(1)||'product';
 tab=Object.hasOwn(sections,part)?part:'product';
 $('brief').innerHTML=icon('brief')+(tab==='price'?'Price brief':tab==='graza'?'Test brief':tab==='chips'?'Chip brief':'Run brief');
 $('nav').innerHTML=Object.entries(tabs).map(([k,t])=>`<a href="#${k}" ${(tab===k||(tab==='chips'&&k==='graza'))?'aria-current="page"':''}>${icon(k)}${t}</a>`).join('');
 paint();$('nav').querySelector('[aria-current]').scrollIntoView({block:'nearest',inline:'nearest'});window.scrollTo(0,0);
 document.title=tab==='chips'?'Achaar chips | Alex Buckner':tab==='graza'?'Graza × Brooklyn Delhi | Alex Buckner':tabs[tab]+' · Achaar Aioli | Alex Buckner';
}
function openModal(which){
 D.className=which;D.innerHTML=which==='zoom'?`<h2 id="dialogtitle" class="hidden">Concept gallery</h2>${fullFig()}<div class="zoombar"><button data-action="prev" aria-label="Previous image">${icon('left')}</button><span>${assets[view][1]}</span><button data-action="next" aria-label="Next image">${icon('right')}</button></div>`:`<button data-action="close" class="round x" aria-label="Close">${icon('close')}</button>${which==='sources'?sources():brief()}`;
 if(!D.open)D.showModal();D.scrollTop=0;
}
function picture(i){view=(i+assets.length)%assets.length; paint(); if(D.open)openModal('zoom')}
function save(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}
function briefRoute(){
 const g=m.glass,l=lanes[s.plant],dest=copackers[l.candidate][2],b=g.entry?.load;
 if(!g.order)return '';
 return b?`${dest} · ${g.source.short}, ${b.pallets} ${b.pallets===1?'pallet':'pallets'}, ${num(b.cube,2)} m³ and ${num(b.gross)} kg estimated. Shanghai to ${b.city}, ${b.service}. Allow ${b.factory} factory days and ${b.transit} transit days. ${nycOnly(g)?'Albany transfer needs a quote.':s.plant===1&&!s[g.source.route+'Transit']?'Confirm Albany transit time.':''}`:`${dest} · ${num(g.domestic.pallets)} ${g.domestic.pallets===1?'pallet':'pallets'} from Lancaster, PA. Budget ${usd(g.domestic.truck)} for inbound trucking.`;
}
function requestGlass(){
 const g=m.glass, l=m.lines[2], lid=m.lines[3], ref=jarMeta[s.bulk];
 const lines=[
  'DRAFT  /  Glass and closure quote request  /  GA-08',
  'Independent sourcing exercise by Alex Buckner. No order or purchase commitment.',
  '',g.source.name+'  /  '+ref[3], ref[2], [urls.ark,urls.bok,urls.olu][s.bulk],
  'Product concept: roasted garlic achaar aioli, 227 g net weight.',
  'Trial fill: '+num(g.volume,1)+' mL at '+num(s.density,2)+' g/mL. Allow '+num(s.headspace)+' mL for headspace pending trials.',
  'Please supply a dimensioned drawing, nominal and overflow volumes, label area, case dimensions, pallet counts and gross weight.',
  '',
  'Please price 12 samples with matching gold closures, then quote the following quantities separately.',
  'Glass: '+(l.order?num(l.order)+' jars'+(g.local?' ('+num(l.order/12)+' cases).':'.'):'Sample only. Pilot stock covers this run.'),
  g.local&&g.next&&g.stickerSaving>0?'Compare '+num(g.cases)+' and '+num(g.next[0])+' cases with separate inbound freight.':'Confirm minimum order, case multiples and the next two price breaks.',
  'Gold closures: '+(lid.order?num(lid.order)+' pieces.':'Sample only.')+' Specify whether lids are included in glass pricing. Identify the finish, liner, sealing method and capper settings.',
  'Confirm food-contact documentation, formulation and process compatibility, lead time after sample sign-off and the breakage policy.',
  'Show currency, Incoterm, place of delivery, freight, import charges, payment terms and quote validity separately.',
  ...(g.local?[]:[
    'Please show FOB at the named origin port and any delivered option separately. Identify the producing factory, country of origin, proposed HS code, export carton volume and pallet gross weight.',
    'Split ocean freight, insurance, terminal charges and final truck delivery. Identify who imports the goods, and who pays for brokerage, bond, duty and U.S. fees. Show clearance time and transit separately.'
  ]),
  'Quote delivery to '+copackers[lanes[s.plant].candidate][2]+' '+lanes[s.plant].zip+' for comparison only. Confirm receiving address before booking.',
  'Planning assumptions to check: '+briefRoute(),
  'Provide loaded pallet dimensions, gross weights, stack limits and the number of jars per case and pallet. State factory, sailing and final delivery times separately.',
  'Target arrival for the original slot: '+date(s.slot-2)+', 2027. Can you meet that date?',
  'For quotation only. Do not ship samples or start work.'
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
 const b=e.target.closest('button'),tr=e.target.closest('tr');
 if(!b&&tr&&tr.querySelector('.scenario'))return tr.querySelector('.scenario').click();
 if(e.target===D){const r=D.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)D.close()}
 if(!b)return;
 const {action,set,val,scenario,view:idx}=b.dataset;
 if(idx!==undefined)return picture(+idx);
 if(set){s[set]=+val;return paint()}
 if(scenario!==undefined){s.premium=+scenario%2;s.bulk=Math.floor(+scenario/2);return paint()}
 if(action==='reset'){priceLab.reset();s={...initial};view=0;paint('All assumptions reset.');const r=$('reset');r.innerHTML=icon('check')+'Reset';setTimeout(()=>r.innerHTML=icon('reset')+'Reset',1050)}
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
