/* One-SKU simulation. Currency USD, mass kg, lead times calendar days.
   No company operating data. All material rates are delivered to the plant. */
const initial = Object.freeze({premium:0,bulk:0,testLocations:8,testDuration:4,jointCost:960,share:50,jarReturn:2.50,density:1,doors:20,bags:12000,chipPrice:6.99,royalty:5,launch:4500,oilGrams:52,oilRate:8.5,potato:.36,spice:.16,pouch:.24,fry:.48,transport:.16,cases:800,price:9.99,spread:20,process:96,reject:1.5,stores:160,velocity:4.5,buffer:1,slot:21,short:0,
 retail:35,distribution:22,trade:6,fillFee:.48,setup:425,freight:570,
 regular:2.90,avocado:4.55,achaar:7.80,headspace:10,optimize:1,arkInbound:.06,
 bokOcean:550,bokPort:350,bokTruck:350,bokBroker:150,
 oluOcean:5000,oluPort:3000,oluTruck:4000,oluBroker:150,
 generalDuty:0,section301:25,chinaDuty:12.5,mpfRate:.3464,hmfRate:.125,
 bokRate:.23,oluRate:.13,bokLid:.13,oluLid:.13,label:.10,carton:.76,
 jarStock:480,baseStock:75,achaarStock:40,jarLead:12,bokLead:60,oluLead:85});
const roundUp=(x,by)=>Math.ceil(x/by-1e-10)*by;
// The glass comparison uses the same 227 g fill and reject rate as the BOM.
// Published prices exclude our freight assumptions. Product links are in app.js.
const glassSources = [
  {name:'Arkansas Glass',short:'Arkansas',jar:'8 oz straight-sided jar',lid:'Gold 70-450 CT lid',house:'Fillmore Container',capHouse:'Tecnocap via Fillmore',
   pack:12,min:12,lead:'jarLead',logistics:'arkInbound',capacity:8.2*29.5735295625, tiers:[[1,6.80],[198,6.35],[378,5.90],[1512,5.45]]},
  {name:'Xuzhou Boklan',short:'Boklan',jar:'250 mL W-0-9 jar',lid:'Gold twist-off lid',house:'Xuzhou Boklan',capHouse:'U.S. lid allowance',
   pack:1,min:5000,lead:'bokLead',route:'bok',basis:'bokRate',capacity:250},
  {name:'OLU Pack',short:'OLU Pack',jar:'250 mL cylinder jar',lid:'Gold lid to confirm',house:'Xuzhou OLU',capHouse:'U.S. lid allowance',
   pack:1,min:100000,lead:'oluLead',route:'olu',basis:'oluRate',capacity:250}
];
// One formal ocean entry per order. Freight budgets are per shipment.
// Separately stated transport and domestic lids are outside the customs base.
function importEntry(s,key,order,price){
 if(!key||!order)return null;
 const cents=x=>Math.round((x+1e-9)*100)/100;
 const goods=cents(order*price), onValue=rate=>cents(goods*rate/100);
 const ocean=s[key+'Ocean'],port=s[key+'Port'],truck=s[key+'Truck'],broker=s[key+'Broker'];
 const freight=cents(ocean+port+truck);
 const general=onValue(s.generalDuty),section301=onValue(s.section301),china=onValue(s.chinaDuty);
 const duty=cents(general+section301+china);
 const mpf=s.mpfRate?Math.min(670.86,Math.max(34.58,onValue(s.mpfRate))):0;
 const hmf=onValue(s.hmfRate),customs=cents(duty+mpf+hmf);
 return {goods,ocean,port,truck,broker,freight,general,section301,china,duty,mpf,hmf,customs,
   total:cents(freight+broker+customs)};
}
function glassBuy(s,fill){
 const source=glassSources[s.bulk], local=s.bulk===0, opening=local?s.jarStock:0;
 const gap=Math.max(0,fill-opening), localFreight=local?s.arkInbound:0;
 const exact=gap?roundUp(Math.max(source.min,gap),source.pack):0;
 const cases=exact/source.pack;
 const step=local?source.tiers.filter(t=>t[0]<=Math.max(1,cases)).pop():null;
 const next=local&&cases?source.tiers.find(t=>t[0]>cases):null;
 const list=local?step[1]/12:s[source.basis];
 const nextQty=next?next[0]*12:0;
 const stickerSaving=next?exact*list-next[0]*next[1]:0;
 const saving=next?stickerSaving-(nextQty-exact)*localFreight:0;
 const upsize=Boolean(next&&saving>0.0001&&s.optimize);
 const order=upsize?nextQty:exact, glassBase=upsize?next[1]/12:list;
 const entry=importEntry(s,source.route,order,glassBase);
 const inbound=entry?entry.total/order:localFreight;
 const lidStock=local?600:0,lidDue=local?1000:0;
 const lidPack=local?1000:500, lidMin=1000;
 const capCases=Math.ceil(Math.max(0,fill-lidStock-lidDue)/lidPack);
 const capRate=local ? (capCases>=6 ? .175 : capCases>=3 ? .210 : .220) : s.bulk===1 ? s.bokLid : s.oluLid;
 const volume=227/s.density, required=volume+s.headspace;
 return {source,local,opening,gap,inbound,entry,order,exact,cases,step,next,nextQty,stickerSaving,saving,upsize,
    glassBase,rate:glassBase+inbound,lead:s[source.lead],lidStock,lidDue,lidPack,lidMin,capRate,volume,required,
    clearance:source.capacity-required};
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
 add('BASE',s.premium?'Avocado oil base':'Sunflower oil base','kg',mix*(1-s.spread/100),s.premium?0:s.baseStock,0,s.premium?'avocado':'regular',20,200,s.premium?17:10,'Emulsion supplier');
 add('ACH','Roasted Garlic Achaar','kg',mix*s.spread/100,s.achaarStock,0,'achaar',10,50,8,'Bulk achaar');
 const glass=glassBuy(s,fill),src=glass.source;
 add('GLS',src.jar,'ea',fill,glass.opening,0,null,src.pack,src.min,glass.lead,src.house,glass.rate,glass.order);
 const bundled=!glass.local&&glass.capRate===0;
 add('LID',src.lid,'ea',fill,glass.lidStock,glass.lidDue,null,
   bundled?src.pack:glass.lidPack,bundled?src.min:glass.lidMin,glass.lead,
   bundled?src.house+' · included with jars':src.capHouse,glass.capRate,bundled?glass.order:undefined);
 add('LAB','Printed label','ea',fill,0,0,'label',1000,3000,14,'Print shop');
 add('CS6','Six-pack shipper','ea',s.cases,100,0,'carton',50,250,10,'Corrugator');
 const sum=k=>lines.reduce((n,l)=>n+l[k],0),cash=sum('cash'),materials=sum('cost'),remain=lines.reduce((n,l)=>n+l.left*l.rate,0);
 const ingredients=lines[0].cost+lines[1].cost,packaging=materials-ingredients,conversion=s.setup+fill*s.fillFee;
 const batch=materials+conversion+s.freight,received=(s.cases-s.short)*6;
 const unit=batch/received,channel=(1-s.retail/100)*(1-s.distribution/100)*(1-s.trade/100),net=s.price*channel;
 const profit=net-unit,margin=profit/net,gmPrice=g=>Math.ceil(100*unit/((1-g)*channel)-1e-9)/100;
 const ready=Math.max(...lines.map(l=>l.ready)),critical=lines.filter(l=>l.ready===ready).map(l=>l.name).join(', ');
 const first=ready+2,delay=Math.max(0,first-s.slot),start=s.slot+delay,eta=start+5,weekly=s.stores*s.velocity,cover=received/weekly;
 const lead=Math.max(...lines.map(l=>l.left+1e-8>=l.need?0:l.days))+7;
 const reorder=roundUp((lead+7*s.buffer)*weekly/7,1),next=Math.floor((received-reorder)*7/weekly+1e-9);
 const moves=Array.from({length:8},(_,i)=>{const open=Math.max(0,received-Math.round(weekly*i)),demand=Math.round((i+1)*weekly)-Math.round(i*weekly);return {week:i+1,open,demand,ship:Math.min(open,demand),close:Math.max(0,open-demand),miss:Math.max(0,demand-open)}});
 return {glass,packCash:lines[2].cash+lines[3].cash,lines,fill,mix,target,cash,materials,remain,ingredients,packaging,conversion,batch,received,unit,channel,net,profit,margin,gmPrice,ready,critical,first,delay,start,eta,weekly,cover,lead,reorder,next,moves};
}
if(typeof module!=='undefined') module.exports={initial,plan,glassBuy,glassSources};
