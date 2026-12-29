'use strict';
// Alternative sizes are mutually exclusive bids. Keep the GA-08 PO, stock
// ledger and export independent of this exercise until a format is qualified.
const priceLab=(()=>{
 const base={price:8.99,goal:45,retail:40,direct:true,dist:22,trade:8,sale:7.99,share:30,fund:100,
  cases:864,fee:.38,emulsion:2.90,achaarRate:7.80,copper:false,jar6:0,jar8:0,order:4,ship:3,density:1,stores:20,velocity:4.5};
 const bidTerms={retail:35,trade:6,cases:960,order:6,copper:true};
 const presets=[
  ['6 oz trial',{}],
  ['8 oz trial',{retail:35,trade:6,fee:.48}],
  ['Distributor',{direct:false,trade:15,fee:.48}],
  ['Keystone',{retail:50}],
  ['$8.49 target',{...bidTerms,price:8.49}],
  ['$7.99 stretch',{...bidTerms,price:7.99,sale:7.49,fee:.32,emulsion:2.50}],
  ['$8.99 promo',bidTerms],
 ];
 let a={...base,...presets[1][1]},active=1;
 const refs={
  copper:'https://www.fillmorecontainer.com/70-450-copper-metal-lid-with-plastisol.html',
  highOleic:'https://www.webstaurantstore.com/high-oleic-sunflower-oil-35-lb/101SUNFLWRHO.html',
  pressed:'https://www.webstaurantstore.com/non-gmo-expeller-pressed-canola-oil-35-lb/101NGMOCANOL.html',
  veganMayo:'https://oliehoorn.nl/en/sauces/vegan-mayo/',
  freshMasala:'https://shop.thefreshmarket.com/store/the-fresh-market/products/20678577-brooklyn-delhi-indian-simmer-sauce-tikka-masala-mild-12-oz',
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
  // Price test uses the latest small-lot rate. The purchasing workbook keeps its dated snapshot.
  // Both bids start with no packaging inventory. Each pays its own full inbound freight.
  const run=plan({...initial,jarStock:0,lidStock:0,lidDue:0,cases:p.cases,fillFee:p.fee,density:p.density,regular:p.emulsion,achaar:p.achaarRate,
   glassTiers:[[1,7.05],...glassSources[0].tiers.slice(1)],copper:p.copper,baseName:'Vegan mayo base'});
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
  emulsion:['Vegan mayo / kg',1,9,.01,'$'],achaarRate:['Achaar / kg',2,16,.01,'$'],density:['Density',.8,1.2,.001,'g/mL'],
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
   <h1>Shelf price and cost limits</h1>
   <p class="pl-intro">Compare both sizes with fresh packaging in Bayonne. The three price bids use 5,760 jars and keep your store count and sales pace.</p>
   <div class="pl-presets" role="group" aria-label="Load a full pricing scenario">${[0,1,2,3,6,4,5].map(i=>`<button data-trial="${i}">${presets[i][0]}</button>`).join('')}${go('costs','Compare bids →','cp-open')}</div>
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
     ${group('cases','fee','emulsion','achaarRate','density')}
     <p>Use delivered ingredient bids. The recipe holds at 20% achaar and 80% finished vegan mayo by weight. All fill rates need quotes.</p>
     <h3>8 oz lid · 70-450</h3>
     <div class="switch" role="group" aria-label="8 oz closure"><button data-lid="0">Gold</button><button data-lid="1">Copper</button></div>
     <p>Confirm fit, liner, color and process. A delivered quote overrides the lid selection.</p>
     <details id="pl-overrides"><summary>Enter delivered jar and lid quotes</summary>
     <p>Zero uses list prices plus estimated freight. Include lid freight in quotes.</p>
     ${group('jar8','jar6')}</details>
     <div class="pl-copy" id="pl-buy"></div>
     <h3>Shelf demand before the deli test</h3>
     ${group('stores','velocity')}
     <div class="pl-copy" id="pl-volume"></div>
     <button id="pl-size" class="primary"></button>
    </div>
    <aside class="pl-summary" aria-label="Margin comparison">
     <div id="pl-results"></div><div id="pl-deli"></div>
     <button class="primary" data-action="brief">Price brief ${icon('brief')}</button>
    </aside>
    <div class="pl-mobile" id="pl-mobile" aria-hidden="true"></div>
   </div>
   <section class="pl-detail"><div><div class="eyebrow">Cost per saleable jar</div><h2>Cost breakdown</h2><div id="pl-breakdown"></div></div>
   <div><div class="eyebrow">Before committing</div><h2>Price and pack checks</h2><div id="pl-next"></div></div></section>
   <details class="pl-source"><summary>Sources, estimates and exclusions</summary>
    <p>${link('history','Brooklyn Delhi’s early pricing example')} used a 40% specialty retail margin. Its ${link('wholesale','wholesale FAQ')} lists Faire, UNFI and KeHE. Neither establishes current terms or a commitment to this product. ${link('faireFees','Faire Direct pricing')} assumes an eligible referral and a 30-day payout.</p>
    <p>Assumptions include 96% yield, 1.5% rejects, $425 setup, 10¢ per label and 76¢ per six-pack. The trial assumes $2.90/kg for sunflower mayo and $7.80/kg for achaar. The $7.99 bid tests $2.50/kg for canola mayo. Confirm both formats’ packaging and line costs.</p>
    <p>8 oz · ${link('ark','Arkansas glass')} (from $7.05 per 12 at the smallest volume) and ${link('gold','gold')} or ${link('copper','copper lid')}. 6 oz · ${link('small','Fillmore B06-02W')} and ${link('smallLid','63-2030 lid')}. Cost reflects parts consumed. Spare units stay in stock.</p>
    <p>${link('ltl','Truck freight')} from Lancaster to Bayonne uses $235 per pallet or $370 at 1,500 lb. The 6 oz estimate uses a ${link('smallWt','4.05 lb proxy case')} and 25 kg skid. Finished goods ship at 160 cases per pallet to a Northeast warehouse.</p>
    <p>Estimates exclude development, testing, storage, brokers, returns and overhead. ${go('sell-through','Sell-through')} adds the deli budget. The separate ${go('buying','8 oz purchase plan')} models existing inventory.</p>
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
  if(!pass.length)return `Neither size clears ${a.goal}%. The lower-cost option needs ${usd(Math.min(-b.gap,-t.gap),3)} less cost per jar or better terms.`;
  if(pass.length===2)return 'Both sizes meet the target. The 8 oz jar costs less per ounce.';
  const v=pass[0];
  return `Only ${v.oz} oz clears ${a.goal}%. ${v.gap<.05?'Less than 5¢ per jar remains.':'Confirm the bid and test reorders before scaling.'}`;
 }
 function score(x){
  return `<div class="pl-lead"><div><span>Max landed cost</span><b>${x.limit<0?'No room':usd(x.limit,3)}</b></div>
   <div><span>Avg. paid · model</span><b>${usd(x.paid)}</b></div></div>
   <p>The brand nets ${usd(x.net,3)} per jar at ${usd(a.price)} retail. ${x.limit>0?`Allow ${usd(x.service,3)} for service and target ${a.goal}% contribution.`:'No budget remains for the product.'}</p>
   ${matrix(x)}
   <p class="pl-decision">${headline(x)}</p>
   <p class="pl-note">Each limit holds other costs fixed. ${a.direct?'Fulfillment is per order. Gross margin excludes service.':'No separate service cost assumed.'}</p>`;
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
  return `<h3>Value per ounce</h3>
   <p>${link('freshT','The Fresh Market listed a 7.75 oz Terrapin Ridge aioli')} at $8.99, or $1.16/oz, when checked December 29, 2026. At ${usd(a.price)}, 6 oz costs ${pct(Math.abs(premium))} ${premium>=0?'more':'less'} per ounce than that listing. The 8 oz jar costs ${usd(b.perOz)}/oz.</p>
   <p>${b.dollars>0&&t.dollars>0?`If 8 oz sells ${num(a.velocity,1)} jars per store each week, 6 oz needs ${num(Math.ceil(100*a.velocity*b.dollars/t.dollars)/100,2)} to match its weekly contribution. Measure paid sales and reorders at the same stores before settling on a size.`:'Resolve the loss per jar before testing volume.'}</p>
   <h3>Cost difference</h3>
   <p>The smaller fill saves ${usd(delta,3)} in ingredients. ${penalty>0?`The smaller jar and lid add ${usd(penalty,3)}.`:`Packaging saves another ${usd(-penalty,3)}.`} The 6 oz jar costs ${usd(Math.abs(b.cost-t.cost),3)} ${b.cost>=t.cost?'less':'more'} to land.</p>
   <h3>Fill and closure fit</h3>
   <p>Allow 10 mL of headspace. Weigh a test fill and confirm the liner, closure and process with the co-packer.</p>
   ${heads(x)}
   ${pair(x,'Net fill',v=>v.grams+' g')}
   ${pair(x,'Overflow',v=>num(v.capacity,1)+' mL')}
   ${pair(x,'Min. density',v=>num(Math.ceil(v.density*1000)/1000,3)+' g/mL')}
   ${pair(x,'At '+num(a.density,3)+' g/mL',v=>v.fit?'Fits':'Hold','pl-heavy')}
   <p>Check the ${link('draw','8 oz drawing')} and ${link('small','6 oz specifications')}. </p>`;
 }
 function update(){
  const x=solve(a),{run,small:g,sizes:[b,t]}=x;
  $('pl-context').innerHTML=`<b>${a.direct?'Faire Direct':'Distributor at '+a.dist+'%'}</b> &nbsp;·&nbsp; ${a.retail}% retail &nbsp;·&nbsp; ${a.trade}% trade &nbsp;·&nbsp; ${num(run.target)} jars &nbsp;·&nbsp; ${usd(a.fee)} per fill · ${usd(a.emulsion)}/kg mayo · ${a.jar8?'8 oz quote':a.copper?'Copper lid':'Gold lid'}`;
  $('pl-results').innerHTML=score(x);
  $('pl-deli').innerHTML=retailPlan.summary()+go('sell-through','Adjust the deli test →');
  $('pl-mobile').innerHTML=`<span>${a.goal}% target</span>`+x.sizes.map(v=>`<b>${v.oz} oz &nbsp;${v.fit?rate(v.margin):'Hold'}</b>`).join('');
  $('pl-direct').hidden=!a.direct;$('pl-via').hidden=a.direct;
  $('pl-route').innerHTML=a.direct?
   `<p>${link('faireFees','Eligible Faire Direct orders')} carry no commission. At 30 days, allow 2.4% plus 30¢ per order. The model assumes ${num(x.orders)} orders and ${usd(a.ship)} each for picking, packing and unreimbursed freight.</p>`:
   `<p>The retailer pays ${usd(x.buy,3)}. The brand invoices ${usd(x.invoice,3)} after distribution. Assumes warehouse pickup. Confirm deductions.</p>`;
  $('pl-promo').innerHTML=`<p>${a.sale>a.price?'Sale price capped at shelf. ':''}Shoppers pay ${usd(x.paid)} on average in this scenario. The discount uses ${usd(x.funded,3)} per jar of the trade budget. ${x.funded>x.reserve?`The excess ${usd(x.funded-x.reserve,3)} counts once.`:`${usd(x.reserve-x.funded,3)} remains for other promotions.`}</p>`;
  $('pl-buy').innerHTML=`<p>Glass with estimated freight plus a lid costs <b>${usd(b.listed,3)} for 8 oz</b> and <b>${usd(t.listed,3)} for 6 oz</b>, before rejects. Lid freight needs a quote. ${a.jar6||a.jar8?'Quote applied to '+[a.jar6?'6 oz':'',a.jar8?'8 oz':''].filter(Boolean).join(' and ')+'.':''}</p>
   <p><b>8 oz</b> · ${num(run.glass.order/12)} cases of 12 at ${usd(run.glass.glassBase*12)}, plus ${usd(run.glass.domestic.truck,0)} trucking and ${num(run.lines[3].order/1000)} cases of 1,000 lids at ${usd(run.glass.capRate*1000,0)}. Budget ${usd(run.packCash)} at list.</p>
   <p>${g.saving>0?`<b>6 oz</b> · Buying ${num(g.cases)} cases at ${usd(g.rate)} costs <b>${usd(g.saving)} less</b> than ${num(g.required)} at ${usd(g.first.rate)} after glass freight.`:`<b>6 oz</b> · Order ${num(g.cases)} cases of 12 at ${usd(g.rate)} per case.`} With ${usd(g.truck,0)} trucking and ${g.lids} cases of 1,200 lids, budget ${usd(g.spend)} at list. That leaves ${num(g.left)} jars and ${num(g.lids*1200-run.fill)} lids.</p>`;
  const pilot=Math.ceil(a.stores*a.velocity*8/6);
  const size=$('pl-size');
  size.hidden=pilot<50||pilot>3000||pilot===a.cases;
  size.dataset.pilot=pilot;
  size.textContent='Price '+num(pilot)+' six-packs for 8 weeks';
  $('pl-volume').innerHTML=`<p>At the shelf rate, ${num(a.stores)} stores need <b>${num(x.weeks,1)} weeks</b> to sell ${num(run.target)} jars. Eight weeks would require ${num(x.doors)} stores.</p>`;
  $('pl-breakdown').innerHTML=breakdown(x);
  $('pl-next').innerHTML=next(x);
  $('lab').querySelectorAll('[data-trial]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.trial===active));
  $('lab').querySelectorAll('[data-direct]').forEach(el=>el.setAttribute('aria-pressed',Boolean(+el.dataset.direct)===a.direct));
  $('lab').querySelectorAll('[data-lid]').forEach(el=>{
   el.disabled=Boolean(a.jar8);
   el.setAttribute('aria-pressed',!a.jar8&&Boolean(+el.dataset.lid)===a.copper);
  });
  $('live').textContent=x.sizes.map(v=>v.oz+' oz '+rate(v.margin).replace('&lt;','under ')+' after service. '+outcome(v)+'.').join(' ');
 }
 // The three bids share a production volume and the current demand forecast.
 // Prices do not change demand automatically. Opening a bid changes the live pilot.
 let volume=960;
 function scenario(i,cases=presets[i][1].cases??base.cases){
  return {...base,...presets[i][1],cases,stores:a.stores,velocity:a.velocity};
 }
 function loadTrial(i,cases){
  a=scenario(i,cases);
  active=a.cases===(presets[i][1].cases??base.cases)?i:-1;
  if(i<2||i>=4)retailPlan.weight(i?8:6);
 }
 function compare(){
  const bids=[6,4,5].map(i=>{
   const p=scenario(i,volume),x=solve(p),z=retailPlan.preview(p,x);
   // A bid changes the cost of the entire run, including any jars lost in transit.
   const room=z.guard/z.sold*z.stock;
   const maxFee=p.fee+room/x.run.fill,maxMayo=p.emulsion+room/x.run.lines[0].need;
   return {...z,i,maxFee,maxMayo};
  });
  const [promo,target,stretch]=bids;
  // Equal support budgets cancel. Keep deli purchases flat and add the
  // incremental sales to the shelf only. No replenishment inside the test.
  for(const z of bids){
   z.lift=z.profit>0?promo.profit/z.profit-1:null;
   z.needed=z.lift===null?null:Math.ceil(promo.sold*(1+z.lift)-1e-8);
   z.shelfRate=z.needed===null||z.needed>z.stock?null:
    Math.ceil(100*(z.needed-promo.extra)/(z.w*z.p.stores)-1e-8)/100;
  }
  const original=solve(scenario(1)),ref=original.sizes[0];
  const standard=scenario(1,volume);
  const unchanged=retailPlan.preview(standard,solve(standard));
  const ceiling=solve({...target.p,retail:40}).sizes[0].margin;
  const wholesale=solve({...target.p,direct:false}).sizes[0].margin;
  const feeCut=(initial.fillFee-target.p.fee)*target.x.run.fill/target.x.run.target;
  const lidCut=unchanged.v.cost-target.v.cost-feeCut;
  const scale=ref.cost-unchanged.v.cost;
  return {bids,unchanged,promo,target,stretch,original,ref,ceiling,wholesale,feeCut,lidCut,scale};
 }
 const lots=[120,864,960,1920];
 function costs(){
  Object.assign(urls,refs);
  return `<section class="price-lab" id="cost-plan">
   <div class="eyebrow">Achaar Aioli &nbsp; / &nbsp; 8 oz cost plan</div>
   <h1>Shelf price and batch size</h1>
   <p class="pl-intro">Compare an $8.99 shelf price and $7.99 promotion with an everyday price of $8.49. Both use the same recipe and production costs.</p>
   <div class="cp-volume"><h3>Jars per run</h3>
    <div class="pl-presets" role="group" aria-label="Compare run sizes in jars">${lots.map(n=>`<button data-volume="${n}">${num(n*6)}</button>`).join('')}</div>
   </div>
   <div id="cp-results"></div>
   <details class="pl-source" id="cp-sources"><summary>Sources and quote requirements</summary>
    ${evidence()}
   </details>
   <div class="ctas"><button class="primary" data-action="brief">Cost brief ${icon('brief')}</button>${go('price','Edit buyer terms and costs →')}</div>
  </section>`;
 }
 function evidence(){
  return `<p>Public listings checked December 29, 2026. Prices vary by location and promotion. Brooklyn Delhi’s internal costs and sales data are unknown.</p>
   <p>${link('ark','8 oz glass')} ships from Lancaster to Bayonne. At 6,000 lids, ${link('gold','gold 70-450')} costs $175 per thousand and ${link('copper','copper')} costs $155. Verify liner, seal, process, color and lid freight. Use manufacturer drawings and test fills before ordering.</p>
   <p>A ${link('veganMayo','commercial vegan mayo')} uses 70% oil. At that share, 5,760 jars would need about 49 pails of oil, 35 lb each. WebstaurantStore lists ${link('highOleic','high-oleic sunflower')} at $63.11 and ${link('pressed','expeller-pressed non-GMO canola')} at $53.72 per pail for 20–59 pails. That spread is about $0.41 per kg of mayo.</p>
   <p>Use the oil spread to negotiate. Sunflower oil alone at that rate would cost $2.78 per kg of mayo. Confirm both delivered mayo bids, then test flavor and stability. Only finished mayo enters costs. Brooklyn Delhi already lists canola in its ${link('product','garlic achaar')}.</p>
   <p>${link('faireFees','Faire Direct')} assumes qualifying accounts and a 30-day payout. Allow 2.4% plus 30¢ per order and $3 for picking, packing and net delivery. Verify actual shipping costs at each order size. Trade covers funded markdowns once. Excludes storage, development, verification, returns, brokers and overhead.</p>`;
 }
 function grid(d,print=false){
  const line=(name,show,cn='')=>`<tr class="${cn}"><th scope="row">${name}</th>${d.bids.map(z=>`<td>${show(z)}</td>`).join('')}</tr>`;
  const percent=z=>z.guard<0&&pct(z.after)==='45.0%'?'&lt;45%':pct(z.after);
  return `<table class="cp-table" aria-label="Three bids for 8 oz jars">
   <thead><tr><th scope="col">Shelf price</th>${d.bids.map(z=>`<th scope="col">${usd(z.p.price)}</th>`).join('')}</tr></thead><tbody>
   ${line('Sale price',z=>usd(z.p.sale))}
   ${line('Avg. paid',z=>usd(z.x.paid))}
   ${line('Per oz at shelf',z=>usd(z.p.price/8))}
   ${line('Mayo / kg',z=>usd(z.p.emulsion))}
   ${line('Fee per fill',z=>usd(z.p.fee))}
   ${line('Landed / jar',z=>usd(z.unit,3),'cp-rule')}
   ${line('Brand net / jar',z=>usd(z.x.net,3))}
   ${line('Gross margin',z=>pct(z.gross))}
   ${line('After service',z=>pct(z.service))}
   ${line('After support',z=>percent(z),'cp-strong')}
   ${line('Per jar¹',z=>usd(z.profit-z.spend/z.sold))}
   ${line('Sales lift²',z=>z.i===6?'Base':z.lift===null?'Loss':z.shelfRate===null?'Stock cap':pct(z.lift))}
   ${line('Max fill at 45%',z=>bid(z.maxFee))}
   ${line('Max mayo / kg',z=>bid(z.maxMayo))}
   ${print?'':line('Edit in price test',z=>`<button data-bid="${z.i}" aria-label="Load ${usd(z.p.price)} in price test">Load<span aria-hidden="true"> →</span></button>`,'cp-action')}
   </tbody></table>`;
 }
 function assumptions(){
  return `Faire Direct · 35% retail margin · 6% trade · 30% of jars on sale. Assume a copper lid and 36 jars per order.`;
 }
 function support(z){
  return `¹ Contribution per jar after service and ${usd(z.spend)} in deli support across ${num(z.sold,Number.isInteger(z.sold)?0:1)} projected sales in ${z.w} weeks. Both bid limits target 45%, changing one cost at a time.${z.c.short?' Short by '+num(z.c.short)+' six-packs.':''} ² Extra sales to match $8.99 at fixed support. A stock cap means the run is too small.`;
 }
 function demand(z){
  return `Shelf demand of ${num(z.p.velocity,1)} jars a week per store across ${num(z.p.stores)} ${z.p.stores===1?'store':'stores'} implies ${num(z.baseWeeks,1)} weeks of stock. An eight-week run needs ${num(Math.ceil(z.stock/(8*z.p.velocity)))} stores.`;
 }
 function decision(d){
  const z=d.target;
  if(z.guard<0)return `At $8.49, this run falls ${usd(-z.guard/z.sold,3)} per jar short of 45% after support. ${z.maxFee<0?'Even free filling would leave a gap.':'Hold other costs steady and cap the fill bid at '+bid(z.maxFee)+'.'}`;
  return `At $8.49, a 38¢ fill leaves ${num(z.guard*100/z.sold,1)}¢ per jar above 45% after support. Confirm lid freight and delivery costs before committing.`;
 }
 function pace(d){
  const z=d.target;
  if(z.lift===null)return 'Each jar loses money. Review costs before testing demand.';
  if(z.shelfRate===null)return `Matching the $8.99 contribution at $8.49 takes ${num(z.needed)} sales. Only ${num(z.stock)} jars are available.`;
  return `With deli sales fixed, matching $8.99 at $8.49 takes ${num(z.needed)} sales. Weekly shelf sales must rise from ${num(z.p.velocity,1)} to ${num(z.shelfRate,2)} jars per store.${z.shelfRate>inputs.velocity[2]?' That exceeds the test range.':''}`;
 }
 function analysis(d){
  const {target:z,stretch:k,original:o,ref,scale,feeCut,lidCut}=d;
  const pack=ref.pack*o.run.fill/o.run.target+ref.carton;
  const base=o.run.lines[0].cost/o.run.target;
  const parts=[['Achaar',ref.recipe-base],['Vegan mayo',base],['Packaging',pack],['Fill and setup',ref.conversion],['Freight out',o.run.outbound.amount/o.run.target]];
  const changed=(label,n)=>row(label,(n>0?'−':n<0?'+':'')+usd(Math.abs(n),3));
  const single=z.x.run.target===o.run.target;
  const same=solve({...z.p,price:7.99,sale:7.49});
  return `<div class="cp-grid">
    <section>${grid(d)}
     <p class="pl-note">${support(z)}</p>
     <p class="pl-note">Load a bid to update the price test, deli forecast, inventory and next run.</p>
    </section>
    <section class="cp-advice">
     <h2>Bid limits</h2>
     <p><b>At $8.99, a 48¢ fill, gold lid and 24-jar orders yield ${pct(d.unchanged.after)} after support. The copper lid, 38¢ fill and 36-jar orders bring that to ${pct(d.promo.after)}.</b></p>
     <p>${decision(d)}</p>
     <p>A $1 discount on 30% of jars uses 30¢ of the 35¢ per-jar trade budget at $8.99.</p>
     <p>${pace(d)}</p>
     <p>${demand(z)} ${z.baseWeeks>8?'Secure orders first. Consider pooling glass purchases across products.':'Check capacity and replenishment dates before launch.'}</p>
     <div class="cp-channel"><h3>$8.49 by channel</h3>
      ${row('35% retail · direct',pct(z.v.margin))}
      ${row('40% retail · direct',pct(d.ceiling))}
      ${row('35% retail · 22% distributor',pct(d.wholesale))}
      <p class="pl-note">After service, before deli support. Assumes full delivery and distributor pickup.</p>
     </div>
     ${go('sell-through','Edit store count and sales pace →')}
    </section>
   </div>
   <div class="pl-detail">
    <section><h2>Where the money goes</h2>
     <p>The initial 5,184-jar trial uses 80% finished vegan mayo and 20% achaar. Together they cost ${usd(ref.recipe)} per jar. Packaging alone costs ${usd(pack)}.</p>
     <div class="cp-bar" aria-hidden="true">${parts.map(([,n])=>`<span style="width:${100*n/ref.cost}%"></span>`).join('')}</div>
     ${parts.map(([label,n],i)=>row(`<i class="cp-dot cp-d${i}"></i>${label}`,usd(n,3))).join('')}
     ${row('Landed per jar',usd(ref.cost,3),'total')}
     <p>The blend saves about ${usd((ref.recipe-base)*5-ref.recipe)} in ingredients compared with the same weight of straight achaar at $7.80/kg. Both figures assume 96% yield and 1.5% rejects.</p>
    </section>
    <section><h2>Cost reductions</h2>
     <p>The ${num(z.x.run.target)}-jar bid includes $425 for setup and ${usd(z.x.run.outbound.amount,0)} to ship ${num(z.x.run.outbound.pallets)} finished ${z.x.run.outbound.pallets===1?'pallet':'pallets'}. Costs below assume full delivery.</p>
     ${row('5,184-jar trial',usd(ref.cost,3))}
     ${changed(single?'Same run size':'Run size and freight',scale)}
     ${changed('Gold to copper lid',lidCut)}
     ${changed('Fill fee from 48¢ to 38¢',feeCut)}
     ${row('$8.49 target cost',usd(z.v.cost,3),'total')}
     ${changed('Canola mayo bid',z.v.recipe-k.v.recipe)}
     ${changed('Fill fee from 38¢ to 32¢',z.v.conversion-k.v.conversion)}
     ${row('$7.99 target cost',usd(k.v.cost,3),'total')}
     <p>At $7.99 with the $8.49 cost structure, contribution after service is ${pct(same.sizes[0].margin)}. The stretch bid assumes a lower fill rate and cheaper mayo. At the listed pail price, sunflower oil alone would cost $2.78 per kg of mayo. Verify bulk pricing first.</p>
    </section>
   </div>
   <h3>Price per ounce</h3>
   <p>The Fresh Market lists Brooklyn Delhi’s ${link('freshBD','mango chutney')} at $8.99 for 9 oz ($1.00/oz) and ${link('freshMasala','tikka masala')} at $8.99 for 12 oz ($0.75/oz). ${link('freshT','Terrapin Ridge garlic aioli')} is $8.99 for 7.75 oz ($1.16/oz). At $7.99, the proposed 8 oz jar matches the chutney per ounce.</p>
   <p>Brooklyn Delhi sells ${link('product','roasted garlic achaar')} directly at $12 for 9 oz ($1.33/oz). The $9.99 example in Purchasing is a separate distribution scenario.</p>`;
 }
 function bindCosts(){
  const root=$('cost-plan');
  function updateCosts(){
   const d=compare();
   root.querySelectorAll('[data-volume]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.volume===volume));
   $('cp-results').innerHTML=`<p class="cp-caption">${assumptions()} Costs need quotes.</p>${analysis(d)}`;
   $('live').textContent=num(volume*6)+' jars. '+decision(d);
  }
  root.addEventListener('click',e=>{
   const el=e.target.closest('button');
   if(!el)return;
   if(el.dataset.volume){volume=+el.dataset.volume;updateCosts()}
   if(el.dataset.bid){loadTrial(+el.dataset.bid,volume);location.hash='price'}
  });
  updateCosts();
 }
 function costBrief(){
  const d=compare(),z=d.target;
  return `<div class="pl-print cp-print"><div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent 8 oz cost plan</div>
   <h2 id="dialogtitle">Achaar Aioli · ${num(volume*6)} jars</h2>
   <p>${assumptions()} The formula holds at 20% achaar and 80% vegan mayo. Ingredient and co-packing prices are targets pending quotes.</p>
   ${grid(d,true)}
   <p>${support(z)}</p>
   <h3>What to quote</h3>
   <p>${decision(d)} Confirm delivered mayo costs for both oils. The $7.99 bid assumes a 32¢ fill.</p>
   <h3>When to scale</h3>
   <p>${demand(z)} ${pace(d)}</p>
   <p>Assumes $425 setup, 96% yield, 1.5% rejects and $3 net delivery and handling per order. Excludes overhead, development, storage and returns. <a href="https://alexbuckner.com/brooklyn-delhi#costs">Cost model and sources</a></p>
   <button class="primary noprint" data-action="print">Print or save PDF</button></div>`;
 }


 function brief(){
  const x=solve(a);
  return `<div class="pl-print"><div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent price test</div>
   <h2 id="dialogtitle">Achaar Aioli at ${usd(a.price)}</h2>
   <p>${a.direct?'Faire Direct, eligible accounts only':'Distributor at '+a.dist+'%'} · ${a.retail}% retail margin · ${a.trade}% trade budget · ${a.goal}% target after service</p>
   <p>At ${num(a.share)}% of units sold for ${usd(Math.min(a.sale,a.price))}, shoppers average ${usd(x.paid)}. The brand funds ${a.fund}% of the markdown. Per jar · invoice ${usd(x.invoice,3)}, trade ${usd(x.trade,3)}, net ${usd(x.net,3)}, service ${usd(x.service,3)}. ${a.direct?`Includes 2.4% plus 30¢ and ${usd(a.ship)} fulfillment per order of up to ${a.order} six-packs.`:'Assumes warehouse pickup.'}</p>
   <h3>Landed cost ceiling &nbsp; ${x.limit<0?'No room':usd(x.limit,3)}</h3>
   ${matrix(x)}
   <p><b>${headline(x)}</b> Bid limits vary one cost at a time. Gross margin excludes service.</p>
   <p>Bayonne · ${num(a.cases)} six-packs · ${num(x.run.fill)} fills at ${usd(a.fee)} · mayo ${usd(a.emulsion)}/kg · achaar ${usd(a.achaarRate)}/kg · 8 oz ${a.jar8?'quote':a.copper?'copper lid':'gold lid'} · ${num(a.density,3)} g/mL. Delivered sets ${x.sizes.map(v=>v.oz+' oz '+usd(v.pack,3)+(a['jar'+v.oz]?' entered':' estimated')).join(' and ')}.</p>
   <p>At ${num(a.velocity,1)} jars per store per week before the deli test, ${num(a.stores)} stores would need ${num(x.weeks,1)} weeks. Confirm freight, repeat orders, fill and closure compatibility before committing. All figures are modeled. <a href="https://alexbuckner.com/brooklyn-delhi#price">Pricing assumptions and sources</a></p>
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
   const {trial,direct,lid}=el.dataset;
   if(el.id==='pl-size'){active=-1;a.cases=+el.dataset.pilot}
   else if(trial!==undefined)loadTrial(+trial);
   else if(lid!==undefined){active=-1;a.copper=Boolean(+lid)}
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
 return {render,bind,brief,solve,costs,costBrief,bindCosts,values:()=>({...a}),set(k,value){a[k]=value;active=-1},
  reset(){volume=960;a={...base,...presets[1][1]};active=1}};
})();
