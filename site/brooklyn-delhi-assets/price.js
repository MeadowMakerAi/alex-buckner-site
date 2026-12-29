'use strict';
// Alternative sizes are mutually exclusive bids. Keep the GA-08 PO, stock
// ledger and export independent of this exercise until a format is qualified.
const priceLab=(()=>{
 const base={price:8.99,goal:45,retail:40,direct:true,dist:22,trade:8,sale:7.99,share:30,fund:100,
  cases:864,fee:.38,discount:0,jar6:0,jar8:0,order:4,ship:3,density:1,stores:20,velocity:4.5};
 const presets=[
  ['6 oz trial',{}],
  ['8 oz trial',{retail:35,trade:6,fee:.48}],
  ['Distributor',{direct:false,trade:15,fee:.48}],
  ['Keystone',{retail:50}],
 ];
 let a={...base},active=0;
 const refs={
  history:'https://brooklyndelhi.com/blogs/blog/our-first-two-stores-a-note-on-wholesale-pricing',
  faireFees:'https://www.faire.com/support/articles/360015893392?section=4',
  small:'https://www.fillmorecontainer.com/6-oz-straight-sided-jar-lug-finish-case-12.html',smallLid:'https://www.fillmorecontainer.com/63-lug-gold-plastisol.html',smallWt:'https://www.burchbottle.com/6oz-Flint-Straight-Sided-Jar-63mm-T-O'
 };
 function smallGlass(fill){
  const tiers=[[1,9.45],[72,8.45],[234,7.99],[450,7.60]];
  const required=Math.ceil(fill/12);
  function bid(cases){
   const rate=tiers.filter(t=>t[0]<=cases).pop()[1];
   const freight=n=>n*4.05+25/.45359237>=1500?Math.max(370,lanes[0].ltl[1]):lanes[0].ltl[1];
   const truck=Math.floor(cases/450)*freight(450)+(cases%450?freight(cases%450):0);
   const total=rate*cases+truck;
   return {cases,rate,truck,total};
  }
  const first=bid(required);
  const best=tiers.filter(t=>t[0]>required).map(t=>bid(t[0])).reduce((b,v)=>v.total<b.total?v:b,first);
  const lids=Math.ceil(fill/1200);
  return {...best,required,first,lids,left:best.cases*12-fill,saving:first.total-best.total,
   set:best.total/(best.cases*12)+185/1200,spend:best.total+185*lids};
 }
 function solve(p){
  const r=1-p.discount/100;
  // Both bids start with no packaging inventory. Each pays its own full inbound freight.
  const run=plan({...initial,jarStock:0,lidStock:0,lidDue:0,cases:p.cases,fillFee:p.fee,density:p.density,regular:initial.regular*r,achaar:initial.achaar*r});
  const {target,fill,outbound,glass}=run,small=smallGlass(fill),loss=fill/target;
  const buy=p.price*(1-p.retail/100),invoice=buy*(p.direct?1:1-p.dist/100);
  // Price support is a draw on the total trade budget. Retail markdowns
  // paid by the store reduce shopper spend only.
  const markdown=(p.price-Math.min(p.price,p.sale))*p.share/100;
  const paid=p.price-markdown,funded=markdown*p.fund/100,reserve=invoice*p.trade/100;
  const trade=Math.max(funded,reserve),net=invoice-trade;
  const orders=Math.ceil(p.cases/p.order),units=target/orders;
  const payment=p.direct?invoice*.024+.30/units:0;
  const service=payment+(p.direct?p.ship/units:0);
  const limit=net*(1-p.goal/100)-service;
  const sizes=[8,6].map(oz=>{
   const big=oz===8,grams=big?227:170,capacity=big?glass.source.capacity:6.63*29.5735295625;
   const density=grams/(capacity-initial.headspace),fit=p.density>=density;
   const recipe=run.ingredients/target*grams/227;
   const listed=big?glass.rate+glass.capRate:small.set;
   const pack=p['jar'+oz]||listed;
   const carton=initial.label*loss+initial.carton/6,conversion=p.fee*loss+initial.setup/target;
   const cost=recipe+pack*loss+carton+conversion+outbound.amount/target;
   const dollars=net-cost-service,gap=limit-cost;
   const gross=net>0?(net-cost)/net:null,margin=net>0?dollars/net:null;
   return {oz,grams,capacity,density,fit,recipe,listed,pack,carton,conversion,cost,dollars,gap,gross,margin,
    capFee:p.fee+gap/loss,capPack:pack+gap/loss,capShip:p.ship+gap*units,hit:net>0&&gap>=-1e-10,perOz:p.price/oz};
  });
  return {run,small,sizes,buy,invoice,paid,funded,reserve,trade,net,orders,units,payment,service,limit,
   weeks:target/(p.stores*p.velocity),doors:Math.ceil(target/(8*p.velocity))};
 }
 // Round a bid limit down to cents. A rounded-up quote can miss the target.
 const bid=x=>x<0?'No room':usd(Math.floor(x*100+1e-8)/100);
 const rate=x=>x===null?'—':Math.abs(x*100-a.goal)<.05&&x*100<a.goal-1e-8?'&lt;'+a.goal+'%':pct(x);
 const diff=x=>Math.abs(x)<.0005?(x<0?'Under 0.1¢ short':'Under 0.1¢ left'):usd(Math.abs(x),3)+(x<0?' short':' left');
 const outcome=x=>!x.fit?'Check fill':x.hit?'Meets target':'Below target';
 const inputs={
  price:['Shelf price',5,15,.01,'$'],goal:['Target margin',25,65,.5,'%'],
  retail:['Retail margin',25,55,.5,'%'],dist:['Distributor margin',0,40,.5,'%'],
  trade:['Trade budget',0,35,.5,'%'],order:['Six-packs per order',1,20,1,''],
  ship:['Net cost per order',0,60,.25,'$'],sale:['Sale price',1,15,.01,'$'],
  share:['Units on sale',0,100,1,'%'],fund:['Brand share of discount',0,100,1,'%'],
  cases:['Six-packs in run',50,3000,1,''],fee:['Fee per fill',.10,1.50,.01,'$'],
  discount:['Ingredient savings',0,30,.5,'%'],density:['Density',.8,1.2,.001,'g/mL'],
  jar8:['8 oz jar + lid',0,2,.001,'$'],jar6:['6 oz jar + lid',0,2,.001,'$'],
  stores:['Stores',1,500,1,''],velocity:['Jars per store per week',.5,15,.5,'']
 };
 function control(key){
  const [name,min,max,step,unit]=inputs[key];
  return `<div class="lever"><label for="pl-${key}">${name}</label><span>${unit==='$'?unit:''}<input id="pl-${key}" type="number" inputmode="${step<1?'decimal':'numeric'}" data-pl="${key}" min="${min}" max="${max}" step="${step}">${unit==='$'?'':unit}</span>
  <input type="range" aria-label="${name} slider" data-pl="${key}" min="${min}" max="${max}" step="${step}"></div>`;
 }
 const group=(...keys)=>`<div class="levers">${keys.map(control).join('')}</div>`;
 function render(){
  Object.assign(urls,refs);
  return `<section class="price-lab" id="lab">
   <div class="eyebrow">Achaar Aioli &nbsp; / &nbsp; Price test</div>
   <h1>What can we afford to make?</h1>
   <p class="pl-intro">Compare two jar sizes for the same sunflower recipe in Bayonne. Each scenario starts with 864 six-packs and no glass or lids on hand. The 8 oz purchase plan stays separate.</p>
   <div class="pl-presets" role="group" aria-label="Load a full pricing scenario">${presets.map(([name],i)=>`<button data-trial="${i}">${name}</button>`).join('')}</div>
   <p id="pl-context"></p>
   <div class="pl-grid">
    <div class="pl-controls">
     <h3>Buyer terms</h3>
     ${group('price','goal')}
     <div class="switch" role="group" aria-label="Route to market"><button data-direct="1">Faire Direct</button><button data-direct="0">Distributor</button></div>
     ${group('retail','trade')}
     <div id="pl-via">${group('dist')}</div>
     <div id="pl-direct">${group('order','ship')}</div>
     <div class="pl-copy" id="pl-route"></div>
     <h3>Promotions</h3>
     ${group('sale','share','fund')}
     <div class="pl-copy" id="pl-promo"></div>
     <h3>Production &amp; packaging</h3>
     ${group('cases','fee','discount','density')}
     <p>The 6 oz trial asks for 38¢ per fill against the 48¢ planning rate. Both need quotes. Savings apply to both ingredient rates. The recipe stays at 20% achaar. Check density on a sample before ordering glass.</p>
     <details id="pl-overrides"><summary>Enter delivered jar and lid quotes</summary>
     <p>Leave either value at zero to use the published tiers plus estimated freight. Include lid delivery in your own quote.</p>
     ${group('jar8','jar6')}</details>
     <div class="pl-copy" id="pl-buy"></div>
     <h3>Can these stores sell the run?</h3>
     ${group('stores','velocity')}
     <div class="pl-copy" id="pl-volume"></div>
     <button id="pl-size" class="primary"></button>
    </div>
    <aside class="pl-summary" aria-label="Margin comparison">
     <div id="pl-results"></div>
     <button class="primary" data-action="brief">View price brief ${icon('brief')}</button>
    </aside>
    <div class="pl-mobile" id="pl-mobile" aria-hidden="true"></div>
   </div>
   <section class="pl-detail"><div><div class="eyebrow">Cost per saleable jar</div><h2>Where the money goes</h2><div id="pl-breakdown"></div></div>
   <div><div class="eyebrow">Before committing</div><h2>What I’d verify</h2><div id="pl-next"></div></div></section>
   <details class="pl-source"><summary>Sources, estimates and exclusions</summary>
    <p>${link('history','Brooklyn Delhi’s early pricing example')} used a 40% specialty retail margin. Its ${link('wholesale','wholesale FAQ')} lists Faire, UNFI and KeHE. Neither establishes current terms or a commitment to this product. I used ${link('faireFees','Faire’s US fee schedule')} for eligible brand-referred orders with a 30-day payout. Marketplace orders carry other fees.</p>
    <p>Each run uses a 96% process yield, 1.5% rejects, a $425 setup, a 10¢ label and a 76¢ six-pack carton. The assumed ingredient rates before savings are $2.90/kg for sunflower base and $7.80/kg for achaar. Both formats use the same fill fee and finished freight bands. Get separate bids for cartons, labels, setup, line speed, freight and lid delivery.</p>
    <p>For 8 oz I used the ${link('ark','Arkansas jar')} and ${link('gold','70-450 lid')} with no opening stock. The 6 oz comparison also starts with no stock and uses ${link('small','Fillmore B06-02W')} and a ${link('smallLid','63-2030 lug lid')}. These sizes need different tooling checks. The model expenses consumed units and carries spare parts in stock.</p>
    <p>Empty glass moves from Lancaster to Bayonne. I estimated ${link('ltl','truck freight')} at $235 per pallet, rising to $370 at 1,500 lb. For 6 oz I used a ${link('smallWt','similar jar’s 4.05 lb case')} and a 25 kg skid. The filled-product estimate assumes 160 six-packs per pallet to a Northeast warehouse. Confirm loads and rates for both sizes.</p>
    <p>These are planning scenarios. None of the costs or volumes represents Brooklyn Delhi’s internal data. No allowance for development, testing, storage, brokers, returns, overhead or launch marketing. Store commitments and sales history are unknown. Compare the separate ${go('economics','8 oz margin model')} or ${go('buying','glass sourcing study')}.</p>
   </details>
  </section>`;
 }

 function pair(x,label,format,style=''){
  return `<div class="pl-pair ${style}"><span>${label}</span>${x.sizes.map(v=>`<strong>${format(v)}</strong>`).join('')}</div>`;
 }
 const heads=x=>pair(x,'Net weight',v=>v.oz+' oz','pl-head');
 function matrix(x){
  return `${heads(x)}
   ${pair(x,'Shelf per oz',v=>usd(v.perOz))}
   ${pair(x,'Landed cost',v=>usd(v.cost,3))}
   ${pair(x,'Gross margin',v=>rate(v.gross))}
   ${pair(x,'After service',v=>`<span class="${v.hit?'good':'bad'}">${rate(v.margin)}</span>`,'pl-total')}
   ${pair(x,'At '+a.goal+'%',v=>diff(v.gap),'pl-gap')}
   ${pair(x,'Max fill bid',v=>bid(v.capFee))}
   ${pair(x,'Max jar + lid',v=>bid(v.capPack))}
   ${a.direct?pair(x,'Max fulfillment',v=>bid(v.capShip)):''}`;
 }
 function headline(x){
  const [b,t]=x.sizes;
  if(x.net<=0)return 'Trade consumes the invoice. Reduce the promotion before asking for a bid.';
  const pass=x.sizes.filter(v=>v.hit&&v.fit);
  if(!b.fit||!t.fit)return x.sizes.filter(v=>!v.fit).map(v=>v.oz+' oz').join(' and ')+' would overfill the jar at this density. Hold the glass order.';
  if(!pass.length)return `Neither size clears ${a.goal}%. The closer bid needs ${usd(Math.min(-b.gap,-t.gap),3)} less cost per jar or better terms.`;
  if(pass.length===2)return 'Both sizes clear the target. I’d test 8 oz first for its better shelf value.';
  const v=pass[0];
  return `Only ${v.oz} oz clears ${a.goal}%. ${v.gap<.05?'A five-cent cost increase would erase that cushion.':'Confirm the bid and test reorders before scaling.'}`;
 }
 function score(x){
  return `<div class="pl-lead"><div><span>Max landed cost</span><b>${x.limit<0?'No room':usd(x.limit,3)}</b></div>
   <div><span>Avg. paid · model</span><b>${usd(x.paid)}</b></div></div>
   <p>At ${usd(a.price)} on shelf, the brand nets ${usd(x.net,3)} after trade. ${x.limit>0?`Set aside ${usd(x.service,3)} for service and ${a.goal}% of net sales for profit.`:'No budget remains for the product.'}</p>
   ${matrix(x)}
   <p class="pl-decision">${headline(x)}</p>
   <p class="pl-note">Each maximum changes one cost at a time. ${a.direct?'Fulfillment is per order. Gross margin excludes service.':'No separate service cost assumed.'}</p>`;
 }
 function breakdown(x){
  const {run,small,sizes}=x;
  return `${row('Regular shelf',usd(a.price))}
   ${row('Retailer pays',usd(x.buy,3))}
   ${row('Brand invoice',usd(x.invoice,3))}
   ${row('Trade deduction',usd(x.trade,3))}
   ${row('Brand net sales',usd(x.net,3),'total')}
   ${row('Payment fees',usd(x.payment,3))}
   ${row('Pick, pack &amp; net delivery',usd(x.service-x.payment,3))}
   ${row('Target profit at '+a.goal+'%',x.net>0?usd(x.net*a.goal/100,3):'—')}
   ${row('Available for landed cost',usd(x.limit,3),'total')}
   ${heads(x)}
   ${pair(x,'Ingredients',v=>usd(v.recipe,3))}
   ${pair(x,'Glass + lid',v=>usd(v.pack*run.fill/run.target,3))}
   ${pair(x,'Label + case',v=>usd(v.carton,3))}
   ${pair(x,'Fill + setup',v=>usd(v.conversion,3))}
   ${pair(x,'To warehouse',()=>usd(run.outbound.amount/run.target,3))}
   ${pair(x,'Landed cost',v=>usd(v.cost,3),'pl-heavy')}
   ${pair(x,'After service',v=>usd(v.dollars,3),'pl-heavy')}
   <p>Uses ${num(run.fill)} fills to ship ${num(run.target)} jars. Freight to the warehouse is ${usd(run.outbound.amount,0)} for ${run.outbound.pallets} pallets. Totals use unrounded values.</p>`;
 }
 function next(x){
  const [b,t]=x.sizes,ref=8.99/7.75,premium=t.perOz/ref-1;
  const delta=b.recipe-t.recipe,penalty=(t.pack-b.pack)*x.run.fill/x.run.target;
  return `<h3>Will shoppers trade down in size?</h3>
   <p>${link('freshT','The Fresh Market listed a 7.75 oz Terrapin Ridge aioli')} at $8.99, or $1.16/oz, when checked December 29, 2026. At ${usd(a.price)}, the 6 oz jar asks ${pct(Math.abs(premium))} ${premium>=0?'more':'less'} per ounce than that listing. The 8 oz jar costs ${usd(b.perOz)}/oz.</p>
   <p>${b.dollars>0&&t.dollars>0?`If 8 oz sells ${num(a.velocity,1)} jars per store each week, 6 oz needs ${num(Math.ceil(100*a.velocity*b.dollars/t.dollars)/100,2)} to match its weekly contribution. Measure paid sales and reorders at the same stores before settling on a size.`:'Resolve the loss per jar before testing volume.'}</p>
   <h3>What does a smaller jar save?</h3>
   <p>Removing 57 g saves ${usd(delta,3)} in ingredients. ${penalty>0?`The smaller jar and lid offset ${usd(penalty,3)} of that saving.`:`Packaging saves another ${usd(-penalty,3)}.`} The 6 oz jar costs ${usd(Math.abs(b.cost-t.cost),3)} ${b.cost>=t.cost?'less':'more'} to land.</p>
   <h3>Can we run both jars?</h3>
   <p>Allow 10 mL of headspace. Sample the emulsion, weigh the fill and verify the liner, closure and process with the co-packer. A nominal jar size describes volume, while the label specifies net weight.</p>
   ${heads(x)}
   ${pair(x,'Net fill',v=>v.grams+' g')}
   ${pair(x,'Overflow',v=>num(v.capacity,1)+' mL')}
   ${pair(x,'Min. density',v=>num(Math.ceil(v.density*1000)/1000,3)+' g/mL')}
   ${pair(x,'At '+num(a.density,3)+' g/mL',v=>v.fit?'Fits':'Hold','pl-heavy')}
   <p>Check the ${link('draw','8 oz drawing')} and ${link('small','6 oz specifications')}. Both fills still need a physical trial.</p>`;
 }
 function update(){
  const x=solve(a),{run,small:g,sizes:[b,t]}=x;
  $('pl-context').innerHTML=`<b>${a.direct?'Faire Direct':'Distributor at '+a.dist+'%'}</b> &nbsp;·&nbsp; ${a.retail}% retail &nbsp;·&nbsp; ${a.trade}% trade &nbsp;·&nbsp; ${num(run.target)} jars &nbsp;·&nbsp; ${usd(a.fee)} per fill ${a.fee<.48?'(below 48¢ plan)':''}`;
  $('pl-results').innerHTML=score(x);
  $('pl-mobile').innerHTML=`<span>${a.goal}% target</span>`+x.sizes.map(v=>`<b>${v.oz} oz &nbsp;${v.fit?rate(v.margin):'Hold'}</b>`).join('');
  $('pl-direct').hidden=!a.direct;$('pl-via').hidden=a.direct;
  $('pl-route').innerHTML=a.direct?
   `<p>Only eligible ${link('faireFees','Faire Direct orders')} qualify for 0% commission. At 30-day payout, I allowed 2.4% of the invoice plus 30¢ per order across ${num(x.orders)} orders.</p>
   <p><b>${usd(a.ship)} per order</b> covers picking, packing and any freight the buyer doesn’t cover. The $3 starting estimate assumes most freight is reimbursed. Try $8 to test that assumption.</p>`:
   `<p>The retailer pays ${usd(x.buy,3)}. After the distributor’s margin, the brand invoices ${usd(x.invoice,3)}. This assumes warehouse pickup with no further fees. Verify deductions and delivery terms.</p>`;
  $('pl-promo').innerHTML=`<p>${a.sale>a.price?'Sale price capped at shelf. ':''}The modeled shopper average is <b>${usd(x.paid)}</b> across units sold. The brand funds ${usd(x.funded,3)} per jar on average. ${x.funded>x.reserve?`That exceeds the trade budget by ${usd(x.funded-x.reserve,3)}. The model deducts the higher amount.`:`That leaves ${usd(x.reserve-x.funded,3)} for other trade spend.`} The discount counts once.</p>`;
  $('pl-buy').innerHTML=`<p>At the listed tiers, a jar and lid delivered to Bayonne cost about <b>${usd(b.listed,3)} for 8 oz</b> and <b>${usd(t.listed,3)} for 6 oz</b>, before rejects. Lid freight needs a quote. ${a.jar6||a.jar8?'A manual quote overrides the listed cost for '+[a.jar6?'6 oz':'',a.jar8?'8 oz':''].filter(Boolean).join(' and ')+'.':''}</p>
   <p>For 8 oz, the list estimate uses ${num(run.glass.order/12)} cases of 12 at ${usd(run.glass.glassBase*12)}, plus ${usd(run.glass.domestic.truck,0)} trucking and ${num(run.lines[3].order/1000)} cases of 1,000 lids at ${usd(run.glass.capRate*1000,0)}. Budget ${usd(run.packCash)} at list.</p>
   <p>${g.saving>0?`For 6 oz, buying ${num(g.cases)} cases at ${usd(g.rate)} costs <b>${usd(g.saving)} less</b> than ${num(g.required)} at ${usd(g.first.rate)} after glass freight.`:`For 6 oz, order ${num(g.cases)} cases of 12 at ${usd(g.rate)} per case.`} With ${usd(g.truck,0)} trucking and ${g.lids} cases of 1,200 lids, budget ${usd(g.spend)} at list. That leaves ${num(g.left)} jars and ${num(g.lids*1200-run.fill)} lids.</p>`;
  const pilot=Math.ceil(a.stores*a.velocity*8/6);
  const size=$('pl-size');
  size.hidden=pilot<50||pilot>3000||pilot===a.cases;
  size.dataset.pilot=pilot;
  size.textContent='Price '+num(pilot)+' six-packs for 8 weeks';
  $('pl-volume').innerHTML=`<p><b>${num(x.weeks,1)} weeks of stock</b> across ${num(a.stores)} stores at that pace. To move ${num(run.target)} jars in eight weeks would take ${num(x.doors)} stores. ${x.weeks>8?`I’d run a ${go('graza','tasting with the existing achaar')} first. Verify paid reorders and secure commitments before booking this volume.`:'Verify commitments and shelf life before production.'}</p>`;
  $('pl-breakdown').innerHTML=breakdown(x);
  $('pl-next').innerHTML=next(x);
  $('lab').querySelectorAll('[data-trial]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.trial===active));
  $('lab').querySelectorAll('[data-direct]').forEach(el=>el.setAttribute('aria-pressed',Boolean(+el.dataset.direct)===a.direct));
  $('live').textContent=x.sizes.map(v=>v.oz+' oz '+rate(v.margin).replace('&lt;','under ')+' after service. '+outcome(v)+'.').join(' ');
 }
 function brief(){
  const x=solve(a);
  return `<div class="pl-print"><div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent price test</div>
   <h2 id="dialogtitle">Achaar Aioli at ${usd(a.price)}</h2>
   <p>${a.direct?'Faire Direct, eligible accounts only':'Distributor at '+a.dist+'%'} · ${a.retail}% retail margin · ${a.trade}% trade budget · ${a.goal}% target after service</p>
   <p>At ${num(a.share)}% of units sold for ${usd(Math.min(a.sale,a.price))}, shoppers average ${usd(x.paid)}. The brand funds ${a.fund}% of the markdown. Brand invoice ${usd(x.invoice,3)}, trade ${usd(x.trade,3)}, net ${usd(x.net,3)} and service ${usd(x.service,3)} per jar. ${a.direct?`Includes 2.4% plus 30¢ and ${usd(a.ship)} fulfillment per order of up to ${a.order} six-packs.`:'Assumes warehouse pickup.'}</p>
   <h3>Landed cost ceiling &nbsp; ${x.limit<0?'No room':usd(x.limit,3)}</h3>
   ${matrix(x)}
   <p><b>${headline(x)}</b> Bid limits vary one cost at a time. Gross margin excludes service.</p>
   <p>Bayonne · ${num(a.cases)} six-packs · ${num(x.run.fill)} fills at ${usd(a.fee)} · ${a.discount}% ingredient savings · ${num(a.density,3)} g/mL. Delivered sets ${x.sizes.map(v=>v.oz+' oz '+usd(v.pack,3)+(a['jar'+v.oz]?' entered':' estimated')).join(' and ')}.</p>
   <p>At ${num(a.velocity,1)} jars per store per week, ${num(a.stores)} stores would need ${num(x.weeks,1)} weeks. Confirm freight, repeat orders, fill and closure compatibility before committing. All figures are modeled. <a href="https://alexbuckner.com/brooklyn-delhi#price">Pricing assumptions and sources</a></p>
   <button class="primary noprint" data-action="print">Print or save PDF</button></div>`;
 }
 function sync(except){
  for(const el of $('lab').querySelectorAll('[data-pl]')){
   if(el===except)continue;
   const k=el.dataset.pl,d=inputs[k];
   el.value=d[4]==='$'?a[k].toFixed(d[3]===.001?3:2):a[k];
  }
 }
 function bind(){
  const root=$('lab');
  root.addEventListener('click',e=>{
   const el=e.target.closest('button');if(!el)return;
   const {trial,direct}=el.dataset;
   if(el.id==='pl-size'){active=-1;a.cases=+el.dataset.pilot}
   else if(trial!==undefined){active=+trial;a={...base,...presets[active][1]}}
   else if(direct!==undefined){active=-1;a.direct=Boolean(+direct)}
   else return;
   sync();update();
   if(el.id==='pl-size'){$('pl-cases').focus({preventScroll:true});$('pl-cases').scrollIntoView({block:'center'})}
  });
  root.addEventListener('input',e=>{
   const el=e.target,k=el.dataset.pl;
   if(!k||!el.validity.valid||el.value==='')return;
   a[k]=el.valueAsNumber;active=-1;sync(el);update();
  });
  root.addEventListener('focusout',e=>{
   if(!e.target.dataset.pl)return;
   if(!e.target.validity.valid||e.target.value==='')$('live').textContent='Outside range. Last valid value retained.';
   sync();
  });
  sync();update();
 }
 return {render,bind,brief,reset(){a={...base};active=0}};
})();
