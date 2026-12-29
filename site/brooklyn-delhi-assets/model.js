/* One-SKU simulation. Currency USD, mass kg, lead times calendar days.
   No company operating data. All material rates are delivered to the plant. */
const initial = Object.freeze({premium:0,bulk:0,testLocations:8,testDuration:4,jointCost:960,share:50,jarReturn:2.50,density:1,doors:20,bags:12000,chipPrice:6.99,royalty:5,launch:4500,oilGrams:52,oilRate:8.5,potato:.36,spice:.16,pouch:.24,fry:.48,transport:.16,cases:800,price:9.99,spread:20,process:96,reject:1.5,stores:160,velocity:4.5,buffer:1,slot:21,short:0,
 retail:35,distribution:22,trade:6,fillFee:.48,setup:425,freight:570,
 regular:2.90,avocado:4.55,achaar:7.80,stock:.53,volume:.39,lid:.13,label:.10,carton:.76,
 jarStock:480,baseStock:75,achaarStock:40,jarLead:12,bulkLead:35});
const roundUp=(x,by)=>Math.ceil(x/by-1e-10)*by;
function plan(s){
 const target=s.cases*6,fill=roundUp(target/(1-s.reject/100),1),mix=fill*.227/(s.process/100);
 const qty=(x)=>Math.round(x*1e9)/1e9;
 const lines=[];
 function add(id,name,unit,need,opening,inbound,rateKey,pack,min,days,from){
   need=qty(need);
   const rate=s[rateKey],gap=Math.max(0,need-opening-inbound);
   const order=gap>0?roundUp(Math.max(gap,min),pack):0;
   const left=opening+inbound+order-need;
   const ready=Math.max(order?days:0,need>opening&&inbound?7:0);
   lines.push({id,name,unit,need,opening,inbound,rateKey,rate,pack,min,days,order,from,left:Math.max(0,left),ready,cost:need*rate,cash:order*rate});
 }
 add('BASE',s.premium?'Avocado oil base':'Sunflower oil base','kg',mix*(1-s.spread/100),s.premium?0:s.baseStock,0,s.premium?'avocado':'regular',20,200,s.premium?17:10,'Emulsion supplier');
 add('ACH','Roasted Garlic Achaar','kg',mix*s.spread/100,s.achaarStock,0,'achaar',10,50,8,'Bulk achaar');
 add('GLS','8 oz glass jar','ea',fill,s.jarStock,0,s.bulk?'volume':'stock',240,s.bulk?10080:960,s.bulk?s.bulkLead:s.jarLead,s.bulk?'Glass mill':'Glass distributor');
 add('LID','Gold twist lid','ea',fill,600,1000,'lid',500,1000,10,'Closure supplier');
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
 return {lines,fill,mix,target,cash,materials,remain,ingredients,packaging,conversion,batch,received,unit,channel,net,profit,margin,gmPrice,ready,critical,first,delay,start,eta,weekly,cover,lead,reorder,next,moves};
}
if(typeof module!=='undefined') module.exports={initial,plan};
