/* One-SKU simulation. Currency USD, mass kg, lead times calendar days.
   No company operating data. All material rates are delivered to the plant. */
const initial = Object.freeze({premium:0,bulk:0,testLocations:8,testDuration:4,jointCost:960,share:50,jarReturn:2.50,density:1,doors:100,bags:6000,chipPace:8,chipPrice:6.99,chipRetail:35,chipDist:22,chipTrade:6,royalty:5,launch:4500,oilGrams:52,oilRate:8.5,potato:.36,spice:.16,pouch:.24,fry:.48,transport:.16,cases:800,price:9.99,spread:20,process:96,reject:1.5,stores:160,velocity:4.5,buffer:1,slot:21,short:0,
 retail:35,distribution:22,trade:6,fillFee:.48,setup:425,freight:0,
 regular:2.90,avocado:4.55,achaar:7.80,headspace:10,optimize:1,plant:0,arkTruck:0,
 skidL:1220,skidW:1016,skidH:1586,
 bokPack:3332,oluPack:4335,bokGrams:141,oluGrams:140,
 bokTransit:0,oluTransit:0,bokBuild:25,oluBuild:50,
 bokOcean:0,bokPort:0,bokTruck:0,bokBroker:150,
 oluOcean:0,oluPort:0,oluTruck:0,oluBroker:150,
 generalDuty:0,section301:25,chinaDuty:12.5,mpfRate:.3464,hmfRate:.125,
 bokRate:.23,oluRate:.13,bokLid:.13,oluLid:.13,label:.10,carton:.76,
 jarStock:480,baseStock:75,achaarStock:40,jarLead:12});
const roundUp=(x,by)=>Math.ceil(x/by-1e-10)*by;
// The glass comparison uses the same 227 g fill and reject rate as the BOM.
// Published prices exclude our freight assumptions. Product links are in app.js.
const glassSources = [
  {name:'Arkansas Glass',short:'Arkansas',jar:'8 oz straight-sided jar',lid:'Gold 70-450 CT lid',house:'Fillmore Container',capHouse:'Tecnocap via Fillmore',
   pack:12,min:12,lead:'jarLead',capacity:8.2*29.5735295625, tiers:[[1,6.80],[198,6.35],[378,5.90],[1512,5.45]]},
  {name:'Xuzhou Boklan',short:'Boklan',jar:'250 mL W-0-9 jar',lid:'Gold twist-off lid',house:'Xuzhou Boklan',capHouse:'U.S. lid allowance',
   pack:1,min:5000,route:'bok',basis:'bokRate',capacity:250},
  {name:'OLU Pack',short:'OLU Pack',jar:'250 mL cylinder jar',lid:'Gold lid to confirm',house:'Xuzhou OLU',capHouse:'U.S. lid allowance',
   pack:1,min:100000,route:'olu',basis:'oluRate',capacity:250}
];
// Freightos Shanghai city lanes, USD, accessed 2026-12-29. Each pair is a
// published range for one service. No separate port/truck fee is presumed.
const metroRates={
 nyc:['New York','us-newyork-ny',[2043,2724],[3320,4427],[5678,7570],[6501,8668],[45,61],[43,56]],
 chi:['Chicago','us-chicago-il',[2651,3535],[4582,6110],[7572,10096],[9049,12065],[42,57],[40,52]],
 sat:['San Antonio','us-1410scallaghanrd-sanantonio-tx78227',[2089,2786],[3459,4612],[5415,7220],[6330,8440],[41,56],[39,51]],
 sea:['Seattle','us-seattle-wa',[1675,2234],[2631,3508],[3759,5012],[4260,5680],[31,44],[29,39]]
};
// Road miles approximate the route from the distributor, not the factory.
// One-pallet rate by distance in the Humble Northeast LTL study.
const lanes=[
 {candidate:1,zip:'07002',market:'nyc',miles:155,ltl:[214,235,289]},
 {candidate:0,zip:'12202',market:'nyc',miles:277,ltl:[256,298,340]},
 {candidate:2,zip:'60007',market:'chi',miles:711,ltl:[280,310,373]},
 {candidate:3,zip:'78237',market:'sat',miles:1710,ltl:[297,345,440]},
 {candidate:4,zip:'98057',market:'sea',miles:2759,ltl:[351,416,498]}
];
function trucking(s,qty){
 const lane=lanes[s.plant],pallets=Math.ceil(qty/4536),cases=qty/12;
 const gross=cases*5.17*.45359237+25*pallets;
 // A light last pallet must not dilute the weight of the full pallets.
 const full=Math.floor(cases/378),extra=cases%378;
 const tier=n=>n*5.17+25/.45359237>=1500?Math.max(lane.ltl[1],370):lane.ltl[1];
 const fullRate=s.arkTruck||tier(378),lastRate=s.arkTruck||tier(extra);
 const truck=Math.round((full*fullRate+(extra?lastRate:0))*100)/100;
 return {pallets,gross,full,extra,fullRate,lastRate,truck};
}
function oceanPlan(s,key,qty){
 const lane=lanes[s.plant], [city,slug,small,medium,short,long,lclDays,fclDays]=metroRates[lane.market];
 // Respect the external carton footprint as well as the reference pallet.
 // A 150 mm skid and one layer of protective clearance are provisional.
 const cap=Math.floor(s.skidL/70)*Math.floor(s.skidW/70)*Math.max(1,Math.floor((s.skidH-150)/95)-1);
 const capacity=key==='bok'?Math.min(s.bokPack,cap):s.oluPack,grams=s[key+'Grams'],pallets=Math.ceil(qty/capacity);
 const net=qty*grams/1000,gross=net*1.05+25*pallets;
 const cube=pallets*s.skidL*s.skidW*s.skidH/1e9;
 const wm=Math.max(cube,gross/1000),fcl=wm>10;
 // Floor-loaded, single-height reference pallets. Confirm a load plan
 // for custom footprints, heavy loads and any partial container.
 const rest=pallets%20;
 const n20=fcl&&rest>0&&rest<=9?1:0,n40=fcl?Math.floor(pallets/20)+Number(rest>9):0;
 const band=fcl?[0,1].map(i=>n20*short[i]+n40*long[i]):wm<=5?small:medium;
 const service=fcl?[n40&&n40+' × 40 ft',n20&&n20+' × 20 ft'].filter(Boolean).join(' + ')+' FCL':(wm<=5?'5':'10')+' m³ LCL';
 const days=fcl?fclDays:lclDays,build=key==='bok'?[15,35]:[45,55];
 const factory=s[key+'Build'],transit=s[key+'Transit']||Math.ceil((days[0]+days[1])/2);
 const low=build[0]+days[0],high=build[1]+days[1];
 const quote=s[key+'Ocean'],mid=(band[0]+band[1])/2;
 return {city,slug,capacity,grams,pallets,net,gross,cube,wm,fcl,n20,n40,band,service,days,build,
         factory,transit,low,high,lead:factory+transit,quote,mid,amount:quote||mid};
}

// One formal ocean entry per order. Freight budgets are per shipment.
// Separately stated transport and domestic lids are outside the customs base.
function importEntry(s,key,order,price){
 if(!key||!order)return null;
 const cents=x=>Math.round((x+1e-9)*100)/100;
 const goods=cents(order*price), onValue=rate=>cents(goods*rate/100);
 const load=oceanPlan(s,key,order);
 const ocean=load.amount,port=s[key+'Port'],truck=s[key+'Truck'],broker=s[key+'Broker'];
 const freight=cents(ocean+port+truck);
 const general=onValue(s.generalDuty),section301=onValue(s.section301),china=onValue(s.chinaDuty);
 const duty=cents(general+section301+china);
 const mpf=s.mpfRate?Math.min(670.86,Math.max(34.58,onValue(s.mpfRate))):0;
 const hmf=onValue(s.hmfRate),customs=cents(duty+mpf+hmf);
 return {goods,load,ocean,port,truck,broker,freight,general,section301,china,duty,mpf,hmf,customs,
   total:cents(freight+broker+customs)};
}
function glassBuy(s,fill){
 const source=glassSources[s.bulk], local=s.bulk===0, opening=local?s.jarStock:0;
 const gap=Math.max(0,fill-opening);
 const exact=gap?roundUp(Math.max(source.min,gap),source.pack):0;
 const cases=exact/source.pack;
 const tiers=s.glassTiers||source.tiers;
 const step=local?tiers.filter(t=>t[0]<=Math.max(1,cases)).pop():null;
 const next=local&&cases?tiers.find(t=>t[0]>cases):null;
 const list=local?step[1]/12:s[source.basis];
 const nextQty=next?next[0]*12:0;
 const stickerSaving=next?exact*list-next[0]*next[1]:0;
 const extraFreight=next?trucking(s,nextQty).truck-trucking(s,exact).truck:0;
 const saving=next?stickerSaving-extraFreight:0;
 const upsize=Boolean(next&&saving>0.0001&&s.optimize);
 const order=upsize?nextQty:exact, glassBase=upsize?next[1]/12:list;
 const entry=importEntry(s,source.route,order,glassBase);
 const domestic=local?trucking(s,order):null;
 const inbound=entry?entry.total/order:order?domestic.truck/order:0;
 const lidStock=local?(s.lidStock??600):0,lidDue=local?(s.lidDue??1000):0;
 const lidPack=local?1000:500, lidMin=1000;
 const capCases=Math.ceil(Math.max(0,fill-lidStock-lidDue)/lidPack);
 const capList=s.copper?[.175,.165,.155]:[.220,.210,.175];
 const capRate=local ? capList[capCases>=6?2:capCases>=3?1:0] : s.bulk===1 ? s.bokLid : s.oluLid;
 const volume=227/s.density, required=volume+s.headspace;
 return {source,local,domestic,extraFreight,opening,gap,inbound,entry,order,exact,cases,step,next,nextQty,stickerSaving,saving,upsize,
    glassBase,rate:glassBase+inbound,lead:entry?entry.load.lead:s.jarLead,lidStock,lidDue,lidPack,lidMin,capRate,volume,required,
    clearance:source.capacity-required};
}

// Filled cases are a separate outbound move. Indicative US Northeast
// LTL distributions by pallet count. A larger shipment needs a truck bid.
function warehouseMove(s){
 const bands=[[260,310,385],[368,478,605],[477,608,800],[600,791,1050],[649,930,1268],[750,935,1330]];
 const pallets=Math.ceil(s.cases/160),full=Math.floor(pallets/6),tail=pallets%6;
 const costs=bands[5].map((v,i)=>v*full+(tail?bands[tail-1][i]:0));
 return {pallets,costs,amount:s.freight||costs[1]};
}
function plan(s){
 const target=s.cases*6,fill=roundUp(target/(1-s.reject/100),1),mix=fill*.227/(s.process/100);
 const qty=(x)=>Math.round(x*1e9)/1e9;
 const lines=[];
 function add(id,name,unit,need,opening,inbound,rateKey,pack,min,days,from,sourceRate,buyQty){
   need=qty(need);
   const rate=sourceRate??s[rateKey],gap=Math.max(0,need-opening-inbound);
   const order=buyQty??(gap>0?roundUp(Math.max(gap,min),pack):0);
   const left=opening+inbound+order-need;
   const ready=Math.max(order?days:0,need>opening&&inbound?7:0);
   lines.push({id,name,unit,need,opening,inbound,rateKey,rate,pack,min,days,order,from,left:Math.max(0,left),ready,cost:need*rate,cash:order*rate});
 }
 add('BASE',s.baseName||(s.premium?'Avocado oil base':'Sunflower oil base'),'kg',mix*(1-s.spread/100),s.premium?0:s.baseStock,0,s.premium?'avocado':'regular',20,200,s.premium?17:10,'Emulsion supplier');
 add('ACH','Roasted Garlic Achaar','kg',mix*s.spread/100,s.achaarStock,0,'achaar',10,50,8,'Bulk achaar');
 const glass=glassBuy(s,fill),src=glass.source;
 add('GLS',src.jar,'ea',fill,glass.opening,0,null,src.pack,src.min,glass.lead,src.house,glass.rate,glass.order);
 const bundled=!glass.local&&glass.capRate===0;
 add('LID',glass.local&&s.copper?'Copper 70-450 CT lid':src.lid,'ea',fill,glass.lidStock,glass.lidDue,null,
   bundled?src.pack:glass.lidPack,bundled?src.min:glass.lidMin,bundled?glass.lead:s.jarLead,
   bundled?src.house+' · included with jars':src.capHouse,glass.capRate,bundled?glass.order:undefined);
 add('LAB','Printed label','ea',fill,0,0,'label',1000,3000,14,'Print shop');
 add('CS6','Six-pack shipper','ea',s.cases,100,0,'carton',50,250,10,'Corrugator');
 const sum=k=>lines.reduce((n,l)=>n+l[k],0),cash=sum('cash'),materials=sum('cost'),remain=lines.reduce((n,l)=>n+l.left*l.rate,0);
 const ingredients=lines[0].cost+lines[1].cost,packaging=materials-ingredients,conversion=s.setup+fill*s.fillFee;
 const outbound=warehouseMove(s);
 const batch=materials+conversion+outbound.amount,received=(s.cases-s.short)*6;
 const unit=batch/received,channel=(1-s.retail/100)*(1-s.distribution/100)*(1-s.trade/100),net=s.price*channel;
 const profit=net-unit,margin=profit/net,gmPrice=g=>Math.ceil(100*unit/((1-g)*channel)-1e-9)/100;
 const ready=Math.max(...lines.map(l=>l.ready)),critical=lines.filter(l=>l.ready===ready).map(l=>l.name).join(', ');
 const first=ready+2,delay=Math.max(0,first-s.slot),start=s.slot+delay,eta=start+5,weekly=s.stores*s.velocity,cover=received/weekly;
 const lead=Math.max(...lines.map(l=>l.left+1e-8>=l.need?0:l.days))+7;
 const reorder=roundUp((lead+7*s.buffer)*weekly/7,1),next=Math.floor((received-reorder)*7/weekly+1e-9);
 const moves=Array.from({length:8},(_,i)=>{const open=Math.max(0,received-Math.round(weekly*i)),demand=Math.round((i+1)*weekly)-Math.round(i*weekly);return {week:i+1,open,demand,ship:Math.min(open,demand),close:Math.max(0,open-demand),miss:Math.max(0,demand-open)}});
 return {outbound,glass,packCash:lines[2].cash+lines[3].cash,lines,fill,mix,target,cash,materials,remain,ingredients,packaging,conversion,batch,received,unit,channel,net,profit,margin,gmPrice,ready,critical,first,delay,start,eta,weekly,cover,lead,reorder,next,moves};
}
if(typeof module!=='undefined') module.exports={initial,plan,glassBuy,glassSources};
