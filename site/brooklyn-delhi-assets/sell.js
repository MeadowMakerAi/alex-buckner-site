'use strict';
// Retail demand is a finite campaign. Day 0 is receipt, with no further
// inbound stock until the proposed next run. All quantities are estimates.
const retailPlan=(()=>{
 const defaults={counters:1,sandwiches:100,conversion:5,weeks:8,repeat:0,support:5,
  lead:21,buffer:1,short:0};
 let t={...defaults},oz=8,allStores=false;
 const urlsForPilot={
  founder:'https://www.modernretail.co/operations/we-make-a-premium-product-brooklyn-delhis-chitra-agrawal-on-the-changing-grocery-landscape-for-startups/',
  counter:'https://greenegrape.com/pages/deli-counter',
  menu:'https://greenegrape.com/products/signature-sandwich-platter'
 };
 function forecast(p,x,c,weight){
  const v=x.sizes.find(z=>z.oz===weight);
  const stock=x.run.target-c.short*6,unit=v.cost*x.run.target/stock;
  const profit=x.net-unit-x.service,goal=p.goal/100;
  const margin=z=>x.net>0?z/x.net:null;
  const n=Math.min(c.counters,p.stores),w=c.weeks,base=p.stores*p.velocity;
  const first=n*c.sandwiches*c.conversion/100,repeat=first*c.repeat/100;
  // One incremental jar per new buyer. A share of each cohort buys one
  // more jar after four weeks. Only the last four cohorts spill past the test.
  const elapsed=week=>Math.min(w,Math.max(week,0));
  const demand=week=>base*Math.max(0,week)+first*elapsed(week)+repeat*elapsed(week-4);
  const balance=week=>Math.max(0,stock-demand(week));
  const baseWeeks=stock/base;
  let low=0,high=baseWeeks;
  for(let i=0;i<54;i++){
   const mid=(low+high)/2;
   if(demand(mid)<stock)low=mid;else high=mid;
  }
  const cover=high,days=Math.floor(cover*7+1e-7),receipt=days-Math.ceil(c.buffer*7);
  const order=receipt-c.lead,pack=receipt-5,earlier=Math.floor(baseWeeks*7+1e-7)-days;
  const reorder=Math.ceil(stock-demand(order/7)-1e-8);
  const served=Math.min(w,cover),buyers=first*served,returns=repeat*Math.max(0,served-4);
  const baseline=Math.min(stock,base*w),sold=Math.min(stock,demand(w)),extra=sold-baseline;
  const spend=n*w*c.support,delta=extra*profit-spend;
  const after=profit-spend/sold,guard=x.net>0?(profit-x.net*goal)*sold-spend:null;
  const exposure=n*c.sandwiches*w,repeatFactor=1+c.repeat/100*Math.max(w-4,0)/w;
  const breakEven=!spend?0:profit<=0||!exposure||spend>profit*Math.min(stock-baseline,exposure*repeatFactor)+1e-8?
    null:spend/(profit*exposure*repeatFactor);
  // Rebid 8 weeks from the planned receipt. Carry the safety buffer
  // forward. Replacement pricing assumes fresh packaging for each lot.
  const from=Math.max(0,receipt/7);
  const nextCases=Math.max(1,Math.ceil((demand(from+8)-demand(from))/6-1e-8));
  const next=nextCases>=50&&nextCases<=3000?priceLab.solve({...p,cases:nextCases}):null;
  const quote=next?.sizes.find(z=>z.oz===weight);
  const projected=week=>Math.min(stock,Math.round(demand(week)));
  const moves=Array.from({length:8},(_,i)=>{
   const start=projected(i),end=projected(i+1),need=Math.round(demand(i+1))-Math.round(demand(i));
   return {week:i+1,open:stock-start,demand:need,ship:end-start,miss:need-end+start,close:stock-end};
  });
  return {p,x,c,v,n,w,stock,unit,profit,base,first,repeat,demand,balance,baseWeeks,cover,
   order,pack,receipt,earlier,reorder,buyers,returns,baseline,sold,extra,spend,delta,guard,breakEven,
   gross:margin(x.net-unit),service:margin(profit),after:margin(after),nextCases,quote,next,moves,
   eta:x.run.eta,shortage:Math.max(0,demand(w)-stock)};
 }
 function current(){
  const p=priceLab.values();
  t.counters=allStores?p.stores:Math.min(t.counters,p.stores);
  return forecast(p,priceLab.solve(p),t,oz);
 }
 const dateAt=(z,d)=>new Date(Date.UTC(2027,0,11+z.eta+d)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 const rate=v=>v===null?'N/A':pct(v);
 const adjusted=z=>z.after!==null&&z.guard<-.00001&&pct(z.after)===num(z.p.goal,1)+'%'?'&lt;'+z.p.goal+'%':rate(z.after);
 const supportLimit=z=>z.n&&z.guard!==null&&z.guard+z.spend>=0?
  Math.floor((z.guard+z.spend)*100/(z.n*z.w)+1e-8)/100:null;
 const qty=v=>num(v,Math.abs(v-Math.round(v))>.001?1:0);
 const count=(n,word)=>qty(n)+' '+word+(Math.abs(n-1)<1e-9?'':'s');
 const difference=v=>(v>.004?'+':'')+usd(v);
 const ceiling=v=>v===null||v<0?'None':usd(Math.floor(v*100+1e-8)/100);
 const warning=z=>!z.v.fit?'Hold for a fill test. The jar lacks headspace.':z.x.net<=0?'Trade spending consumes the invoice. Review the terms.':
   z.order<0?'The order deadline precedes launch. Confirm a second slot before release.':
   z.shortage>0?'The test exhausts the first lot. Sales exclude the next shipment.':'';
 const limitNote=z=>z.after===null?'No positive net sales.':z.guard<-.00001?
   `${usd(-z.guard)} below the ${z.p.goal}% target.${z.profit<z.x.net*z.p.goal/100?' Unit margin is already below target before support.':''}`:
   `${usd(Math.max(0,z.guard))} above the ${z.p.goal}% target across ${count(z.p.stores,'store')}.`;
 const keyTerms=z=>`${z.v.oz} oz · ${usd(z.p.price)} shelf · ${z.p.direct?'Faire Direct':'Distributor'} · ${num(z.stock)} jars`;
 const timing=z=>z.earlier>0?`Order ${count(z.earlier,'day')} earlier than shelf sales alone require`:'The order date is unchanged';
 const settings={
  stores:['Retail stores',1,500,1],velocity:['Jars / store / week',.5,15,.5],
  counters:['Deli counters',0,500,1],sandwiches:['Sandwiches / counter / week',0,500,1],
  conversion:['Jar conversion',0,40,.1,'%'],repeat:['Repeat after 4 weeks',0,100,1,'%'],
  weeks:['Weeks on menu',1,52,1],support:['Support / counter / week',0,200,.01,'$'],
  cases:['Six-packs per run',50,3000,1],lead:['Order to delivery · days',7,120,1],
  buffer:['Safety stock · weeks',0,8,.5],price:['Shelf price',5,15,.01,'$'],
  goal:['Target margin',25,65,.5,'%'],retail:['Retail margin',25,55,.5,'%'],
  trade:['Trade budget',0,35,.5,'%'],sale:['Sale price',1,15,.01,'$'],
  share:['Units on sale',0,100,1,'%'],fund:['Brand share of discount',0,100,1,'%']
 };
 function lever(k){
  const [name,min,max,step,unit='']=settings[k];
  const attr=`data-st="${k}" min="${min}" max="${max}" step="${step}"`;
  return `<div class="lever"><label for="st-${k}">${name}</label><span>${unit==='$'?unit:''}<input id="st-${k}" type="number" inputmode="${step<1?'decimal':'numeric'}" ${attr}>${unit==='%'?'%':''}</span>
   <input type="range" aria-label="${name} slider" ${attr}></div>`;
 }
 const group=(...keys)=>`<div class="levers">${keys.map(lever).join('')}</div>`;
 const sizes=()=>`<div class="switch st-switch" role="group" aria-label="Retail jar size"><button data-oz="8">8 oz</button><button data-oz="6">6 oz</button></div>`;
 const reach=()=>`<div class="switch st-switch" role="group" aria-label="Deli participation"><button data-reach="off">Shelf only</button><button data-reach="one">One counter</button><button data-reach="all">All stores</button></div>`;
 const links=(skip='')=>`<div class="st-links">${[['sell-through','Sell-through'],['economics','Margins'],['inventory','Inventory'],['production','Next run'],['price','Price test']].filter(([id])=>id!==skip).map(([id,label])=>go(id,label)).join('')}</div>`;
 function chart(z){
  const horizon=z.baseWeeks,top=12,bottom=120,left=3,right=497;
  const x=w=>left+(right-left)*Math.max(0,w)/horizon,y=n=>bottom-(bottom-top)*n/z.stock;
  const path=[...new Set([0,4,z.w,z.w+4,z.cover].filter(w=>w<=z.cover))].sort((a,b)=>a-b)
   .map(w=>x(w).toFixed(2)+','+y(z.balance(w)).toFixed(2)).join(' ');
  const marker=Math.max(0,z.order/7),mx=x(marker),my=y(z.balance(marker));
  return `<figure class="st-plot">
   <figcaption><span>Stock on hand</span><span>First delivery · ${dateAt(z,0)}</span></figcaption>
   <svg viewBox="0 0 500 130" role="img" aria-label="Stock reaches zero in ${num(z.cover,1)} weeks with the deli test, versus ${num(z.baseWeeks,1)} on the shelf alone.">
   <path d="M3 12H497M3 66H497M3 120H497" stroke="var(--line)" fill="none"/>
   <path d="M3 12L497 120" stroke="#746657" stroke-width="2.6" stroke-dasharray="6 5" fill="none"/>
   <polygon points="3,120 ${path}" fill="var(--green)" opacity=".09"/>
   <polyline points="${path}" fill="none" stroke="var(--green)" stroke-width="4"/>
   ${z.order>=0?`<path d="M${mx} 5V120" stroke="var(--red)" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${mx}" cy="${my}" r="4.7" fill="var(--red)"/>`:''}
   </svg>
   <div class="st-legend"><span>Forecast &nbsp;${num(z.cover,1)} wk</span><span>Shelf alone &nbsp;${num(horizon,1)} wk</span></div>
  </figure>`;
 }

 function score(z){
  return `<div class="st-overline">Estimate · ${keyTerms(z)}</div>
   <div class="st-big"><div><span>Week 1 demand · jars</span><b>${qty(z.base+z.first)}</b></div><div><span>Added contribution</span><b class="${z.delta<0?'bad':''}">${difference(z.delta)}</b></div></div>
   <p>${z.n?`Weekly demand per featured store · ${qty(z.p.velocity)} to ${qty(z.p.velocity+z.first/z.n)} jars before repeats. The test adds ${count(z.extra,'sale')} in ${count(z.w,'week')}.${z.baseline>=z.stock&&z.first>0?' Shelf demand already uses the full run. Extra demand cannot cover support without more stock.':''}`:`Shelf sales only. Choose a counter to compare the ${z.w}-week test.`}</p>
   ${row('Margin after support',`<span id="st-margin">${adjusted(z)}</span>`)}
   ${z.n?row('Weekly cap per counter at '+z.p.goal+'%',supportLimit(z)===null?'None':usd(supportLimit(z))):''}
   ${row('Closing stock · week '+z.w,qty(z.stock-z.sold)+' jars')}
   ${chart(z)}
   <div class="st-deadline"><span>Order materials by</span><b id="st-order">${dateAt(z,z.order)}</b></div>
   <p>${timing(z)}. Fill by ${dateAt(z,z.pack)}.</p>
   ${warning(z)?`<p class="st-warning">${warning(z)}</p>`:''}
   ${links('sell-through')}`;
 }
 function proof(z){
  const weekly=z.n?z.p.velocity+z.first/z.n:z.p.velocity;
  return `<h3>Counter economics · ${count(z.w,'week')}</h3>
   ${row('Jars / featured store / week¹',qty(weekly))}
   ${row('New buyers served',qty(z.buyers))}
   ${row('Repeat jars sold during test',qty(z.returns))}
   ${row('Additional gross profit',difference(z.extra*(z.x.net-z.unit)))}
   ${row('Brand support',usd(z.spend))}
   ${row('Cost per new buyer',z.buyers?usd(z.spend/z.buyers):'N/A')}
   ${row('Break-even conversion',z.breakEven===null?'Unreachable':!z.n?'N/A':z.breakEven>.4?'Above 40% limit':num(Math.ceil(z.breakEven*1000-1e-8)/10,1)+'%')}
   ${row('Added contribution',difference(z.delta),'total')}
   <p>¹ Before repeats or stock limits. Break-even covers support after service costs. ${limitNote(z)}</p>`;
 }
 function render(){
  Object.assign(urls,urlsForPilot);
  return `<section class="st-plan" id="retail">
   <div class="eyebrow">Sell-through &nbsp; / &nbsp; Proposed retail test</div>
   <h1>Greene Grape deli pilot</h1>
   <div class="st-story"><p>Greene Grape once served ${link('founder','Brooklyn Delhi’s tomato achaar on a sandwich')}. I’d test roasted garlic achaar aioli at its ${link('counter','Fort Greene counter')} and sell jars at pickup.</p>
   <p><b>Proposed special</b><br>${link('menu','House-roasted turkey')}, sharp cheddar, pickled red onion, arugula and achaar aioli on toasted sourdough.</p></div>
   <div class="st-grid">
    <section class="st-tools">
     <div class="st-reach"><h3>Store coverage</h3>${reach()}</div>
     ${group('stores','counters','velocity','weeks')}
     <h3>Sales per counter</h3>
     ${group('sandwiches','conversion','repeat','support')}
     <button class="link" id="st-cap"></button>
     <p>Conversion is the share of sandwich buyers who buy a jar. Repeats add one jar four weeks later. Support covers sampling, signs and kitchen costs beyond trade spend.</p>
     <h3>Retail price and promotions</h3>
     ${sizes()}${group('price','goal','sale','share','fund','trade')}
     <p id="st-terms"></p>
     <h3>Replenishment</h3>
     ${group('cases','lead','buffer')}
     <p>After the special ends, only repeat purchases add to shelf demand. Confirm shelf life and lead time before placing an order.</p>
    </section>
    <aside id="st-score" aria-label="Results of deli trial"></aside>
    <div id="st-mobile" aria-hidden="true"></div>
   </div>
   <div class="st-grid st-review"><section id="st-proof"></section>
    <section><h3>How I’d measure the test</h3>
    <p>Match Greene Grape with a store selling the jar at the same price and shelf placement, without the sandwich.</p>
    <p>Count sandwich orders, paid jars and stockouts. Subtract the comparison store’s change in sales.</p>
    <p>Expand if added sales cover support and stores reorder.</p>
    <p class="fine">Independent proposal. All figures are assumptions. Additional counters represent other stores. The model excludes kitchen stock and foodservice revenue.</p>
    <button class="primary" data-action="brief">Pilot brief ${icon('brief')}</button></section></div>
   </section>`;
 }
 function update(){
  const z=current();
  $('st-score').innerHTML=score(z);
  const cap=supportLimit(z),btn=$('st-cap');
  btn.hidden=cap===null||cap>=z.c.support;
  btn.textContent=btn.hidden?'':'Set weekly support to '+usd(cap)+' per counter';
  $('st-proof').innerHTML=proof(z);
  $('st-mobile').innerHTML=`<span>${adjusted(z)} margin</span><span>Order by ${dateAt(z,z.order)}</span>`;
  $('st-terms').innerHTML=`${z.p.retail}% retail margin. Average shopper price ${usd(z.x.paid)}. Brand net ${usd(z.x.net,3)} per jar. Promotions change the price paid. Enter any lift separately. ${go('price','Edit buyer terms')}`;
  const root=$('retail');
  root.querySelectorAll('[data-reach]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.reach===(allStores?'all':z.n===0?'off':z.n===1?'one':'')));
  root.querySelectorAll('[data-oz]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.oz===oz));
  $('live').textContent=`${qty(z.base+z.first)} jars per week at launch. ${rate(z.after)} after support. Order by ${dateAt(z,z.order)}.`;
 }
 function sync(except){
  const p=priceLab.values();
  t.counters=allStores?p.stores:Math.min(p.stores,t.counters);
  for(const el of $('retail').querySelectorAll('[data-st]')){
   const k=el.dataset.st,v=t[k]??p[k];
   if(k==='counters')el.max=p.stores;
   if(el!==except)el.value=settings[k][4]==='$'?v.toFixed(2):v;
  }
 }
 function bind(){
  const root=$('retail');
  root.addEventListener('click',e=>{
   const el=e.target.closest('button');if(!el)return;
   const {reach,oz:weight}=el.dataset;
   if(el.id==='st-cap'){
    const cap=supportLimit(current());
    if(cap===null||cap>=t.support)return;
    t.support=cap;
    $('st-support').focus({preventScroll:true});
   }else if(weight)oz=+weight;
   else if(reach){
    allStores=reach==='all';
    t.counters=reach==='off'?0:reach==='one'?1:priceLab.values().stores;
   }
   else return;
   sync();update();
  });
  root.addEventListener('input',e=>{
   const el=e.target,k=el.dataset.st;
   if(!k||el.value===''||!el.validity.valid)return;
   if(Object.hasOwn(t,k)){
    t[k]=el.valueAsNumber;
    if(k==='counters')allStores=t.counters===priceLab.values().stores;
   }
   else priceLab.set(k,el.valueAsNumber);
   sync(el);update();
  });
  root.addEventListener('focusout',e=>{
   if(!e.target.dataset.st)return;
   if(!e.target.validity.valid||e.target.value==='')$('live').textContent='Last valid value restored.';
   sync();
  });
  sync();update();
 }

 function schedule(z){
  return `<h3>Next production run</h3>
    ${row('Order materials by',dateAt(z,z.order),'total')}
    ${row('Fill and pack by',dateAt(z,z.pack))}
    ${row('Receive by',dateAt(z,z.receipt))}
    ${row('First lot sells out',dateAt(z,Math.floor(z.cover*7+1e-7)))}
    <p>${timing(z)}. Allow ${z.c.lead} days from order to delivery, including five days after filling. Safety stock covers ${count(z.c.buffer,'week')}.</p>
    ${warning(z)?`<p class="st-warning">${warning(z)}</p>`:''}`;
 }
 function finance(z){
  const {x,p,v}=z;
  return `<div class="st-grid">
   <section><h3>Per jar</h3>
    ${row('Shelf price',usd(p.price))}
    ${row('Average shopper price',usd(x.paid))}
    ${row('Retailer pays',usd(x.buy,3))}
    ${row('Brand invoice',usd(x.invoice,3))}
    ${row('Less trade spend',usd(x.trade,3))}
    ${row('Brand net',usd(x.net,3),'total')}
    ${row('Landed cost',usd(z.unit,3))}
    ${row('Gross margin',rate(z.gross))}
    ${row('Service cost',usd(x.service,3))}
    ${row('Contribution before support',usd(z.profit,3),'total')}
    <p>${p.retail}% retail margin${p.direct?' through Faire Direct':', '+p.dist+'% distributor margin'}. Trade covers the larger of the ${p.trade}% allowance and the brand’s share of discounts.</p>
    ${go('price','Edit pricing and buyer terms')}</section>
   <section><h3>All stores · ${count(z.w,'week')}</h3>
    ${row('Shelf sales without the test',qty(z.baseline)+' jars')}
    ${row('Sales with the test',qty(z.sold)+' jars')}
    ${row('Margin before support',rate(z.service))}
    ${row('Support budget',usd(z.spend))}
    ${row('Margin after support',adjusted(z),'total')}
    ${row('Contribution without the test',usd(z.baseline*z.profit))}
    ${row('Contribution with the test',usd(z.sold*z.profit-z.spend))}
    ${row('Change in contribution',difference(z.delta),'total')}
    ${row('Max support at '+p.goal+'% margin',ceiling(z.guard===null?null:z.guard+z.spend))}
    <p>${limitNote(z)} Only incremental sales count toward break-even. Support is separate from trade spend.</p>
    ${go('sell-through','Adjust the deli test')}</section>
   </div>
   <div class="st-grid st-review"><section>${proof(z)}</section><section>${schedule(z)}</section></div>`;
 }
 function stock(z){
  const {c,p,x}=z;
  const sim={received:z.stock,target:x.run.target,weekly:z.base+z.first};
  return `<div class="st-grid">
   <section><h3>Warehouse receipt · ${dateAt(z,0)}</h3>
    <div class="switch st-switch"><button data-short="0" aria-pressed="${!c.short}">Exact count</button><button data-short="3" aria-pressed="${!!c.short}">3 cases short</button></div>
    ${row('Received',num(p.cases-c.short)+' six-packs')}
    ${row('Demand in week 1',qty(z.base+z.first)+' jars')}
    ${row('Reorder point',num(z.reorder)+' jars')}
    ${row('Stock cover',num(z.cover,1)+' weeks','total')}
    <p>${c.short?'No credit assumed. Each received jar now costs '+usd(z.unit,3)+'. ':''}The reorder point includes safety stock.</p>
    ${go('sell-through','Change demand or lead time')}</section>
   <section>${schedule(z)}${go('production','Review the next run')}</section></div>
   <div class="st-review"><h2>First eight weeks</h2>
   ${table(['Week of','Opening','Demand','Sold','Unfilled','Closing','Stock left'],z.moves.map(r=>[date(z.eta+(r.week-1)*7),num(r.open),num(r.demand),num(r.ship),r.miss?`<b class="danger">${num(r.miss)}</b>`:'0',num(r.close),`<div class="mini"><i style="width:${r.close/z.stock*100}%"></i></div>`]),'First eight weeks of retail inventory')}
   <p>First lot only. Cumulative sales round to whole jars.</p></div>
   ${cinView(sim,{cases:p.cases,short:c.short},'GA-0'+z.v.oz)}`;
 }
 function production(z){
  const {quote,next,nextCases,v,p}=z;
  return `<div class="st-grid">
   <section>${schedule(z)}
    ${row('First receipt',dateAt(z,0))}
    ${row('First lot',num(z.stock)+' jars')}
    ${row('First lot at shelf pace',num(z.baseWeeks,1)+' weeks')}
    ${row('With deli sales',num(z.cover,1)+' weeks','total')}
    <p>${z.cover>52?'This lot represents over a year of sales. Verify shelf life and buyer commitments before booking.':'Confirm shelf life, reorders and line availability before booking.'}</p>
    ${go('sell-through','Adjust lead time and safety stock')}</section>
   <section><h3>Eight weeks of replacement stock</h3>
    ${row('Six-packs to quote',num(nextCases),'total')}
    ${row('Saleable jars',num(nextCases*6))}
    ${quote?`${row('Fills at '+v.grams+' g',num(next.run.fill))}
     ${row('Blend inputs',num(next.run.fill*v.grams/1000/.96,1)+' kg')}
     ${row('First lot cost / jar',usd(z.unit,3))}
     ${row('Replacement cost / jar',usd(quote.cost,3))}
     ${row('Margin after service',rate(quote.margin),'total')}
     <p>${!quote.fit?'Hold for a fill test.':quote.hit?'The new lot clears the '+p.goal+'% target before any future deli support.':'This volume falls short of the '+p.goal+'% target. Requote setup, freight and packaging before reordering.'}</p>`:'<p>Outside the 50 to 3,000 case pricing range. Request a separate quote.</p>'}
    <p>Use eight weeks of forecast sales from the next receipt, rounded up to full cases. Preserve the buffer. This estimate assumes a fresh packaging order and the same buyer terms.</p>
    ${go('inventory','Check stock by week')}</section>
   </div>`;
 }
 function report(k){
  const z=current();
  const title={production:'Production schedule',inventory:'Stock and replenishment',economics:'Retail margins'}[k];
  return `<section class="st-report">
   <div class="eyebrow">Greene Grape proposal &nbsp; / &nbsp; ${keyTerms(z)}</div>
   <h1>${title}</h1>
   ${k==='production'?'<a href="#co-packers" class="link factory">Compare five 8 oz co-packers →</a>':''}
   <div class="st-strip">${stat('Counters / stores',z.n+' / '+z.p.stores)}${stat('Week 1 demand',qty(z.base+z.first))}${stat('After support',adjusted(z))}${stat('Order by',dateAt(z,z.order))}</div>
   ${k==='inventory'&&z.cover>16?note(`<b>Confirm orders before scaling.</b> At this pace, ${num(z.moves[7].close)} jars would remain after eight weeks. Check shelf life and quote a smaller run.`,true):''}
   ${{economics:finance,inventory:stock,production}[k](z)}
   ${links(k)}</section>`;
 }
 function summary(){
  const z=current();
  return `<p><b>${z.v.oz} oz deli test</b> · ${count(z.extra,'extra jar')} in ${count(z.w,'week')}. Margin after support is ${adjusted(z)}.</p>`;
 }
 function brief(){
  const z=current(),{p,c,x}=z;
  return `<div class="pl-print"><div class="eyebrow">Alex Buckner &nbsp; / &nbsp; Independent proposal</div>
   <h2 id="dialogtitle">Greene Grape deli pilot</h2>
   <p>${keyTerms(z)}. Serve roasted turkey with achaar aioli. Stock jars at pickup and compare paid sales with a similar store.</p>
   <p>Base demand · ${count(p.stores,'store')} at ${count(p.velocity,'jar')} per week each. ${z.n?`The test covers ${count(z.n,'counter')} for ${count(z.w,'week')} at ${usd(c.support)} per counter per week. Assume ${c.sandwiches} sandwiches per counter weekly, ${c.conversion}% conversion and ${c.repeat}% repeat after four weeks.`:'Shelf sales only.'}</p>
   <h3>Sales and contribution · ${count(z.w,'week')}</h3>
   ${row('Baseline / with deli',qty(z.baseline)+' / '+qty(z.sold)+' jars')}
   ${row('Net / landed / service per jar',[x.net,z.unit,x.service].map(n=>usd(n,3)).join(' / '))}
   ${row('Margin before / after support',rate(z.service)+' / '+adjusted(z))}
   ${row('Total support',usd(z.spend))}
   ${row('Change in contribution',difference(z.delta),'total')}
   <p>${limitNote(z)} ${supportLimit(z)!==null?`Weekly support limit per counter · ${usd(supportLimit(z))}.`:''} Excludes kitchen sales.</p>
   ${schedule(z)}
   <p>Replacement order · ${num(z.nextCases)} six-packs. ${z.quote?`At ${usd(z.quote.cost,3)} per jar the replacement margin after service is ${rate(z.quote.margin)} before new support.`:'Quote this volume separately.'} Verify reorders, shelf life and line capacity.</p>
   <p>Planning assumptions only. No agreement with Greene Grape. <a href="https://alexbuckner.com/brooklyn-delhi#sell-through">Open the pilot</a></p>
   <button class="primary noprint" data-action="print">Print or save PDF</button></div>`;
 }
 function preview(p,x){
  return forecast(p,x,{...t,counters:allStores?p.stores:Math.min(t.counters,p.stores)},8);
 }
 return {render,bind,report,brief,summary,current,preview,sources:urlsForPilot,weight:v=>{oz=v},receive:v=>{t.short=v},reset(){t={...defaults};oz=8;allStores=false}};
})();
