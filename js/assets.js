// Store just the proposal. Opening or restoring a dialog never changes ownership.
function assetPlans(){
 const s=systems(),plans=[];
 for(const [id,r] of householdChoices()){
  if(!moodPerson(id))continue;
  const name=personLabel(r),size=householdPeople(id).length,home=ownedHome(id),info=housingInfo(id);
  const add=(assetPlan,title,description,data)=>plans.push({id,assetPlan,title,description:name+' '+description,...data});
  const free=s.properties.filter(a=>a.owner===id&&a.use!=='home');
  for(const a of free){
   const d=propertyCatalog.find(x=>x[0]===a.type);
   if(!d||day<(a.reviewAfter||0))continue;
   add('property',d[1],a.use==='rent'?'получает предложение о продаже жилья. Аренда приносит '+fmt(d[6]-d[4])+' в месяц после расходов.':'предлагает решить, что делать со свободным жильём. Содержание обходится в '+fmt(d[4])+' в месяц.',{property:a.id});
  }
  if((!home||size>info.capacity)&&!free.some(a=>propertyCatalog.find(d=>a.type===d[0])?.[3]>=size)){
   const choices=propertyCatalog.filter(d=>d[3]>=size&&cash>=d[2]+3*d[4]);
   if(choices.length){
    const d=pick(choices.slice(-2));
    add('buy','Свой дом','предлагает купить жильё и переехать. '+d[1]+' · '+d[3]+' мест. Расходы на новое жильё составят '+fmt(d[4])+' в месяц.',{type:d[0]})
   }else if(size>info.capacity){
    const d=propertyCatalog.find(x=>x[3]>=size&&cash>=3*x[5]&&familyIncome()-familyExpense()+(home?0:info.cost)>=x[5]);
    if(d)add('rent','Семье тесно','предлагает снять жильё просторнее. '+d[1]+' · '+fmt(d[5])+' в месяц и такой же залог.',{type:d[0]})
   }
  }
  if(personAge(r)<65&&!s.firms.some(f=>f.owner===id)){
   const options=firmCatalog.filter(d=>cash>=d[2]+2*(d[3]+30000));
   if(options.length){
    const d=pick(options);
    add('open','Своё дело','хочет открыть предприятие «'+d[1]+'». В команде сразу будет управляющий. Содержание и зарплата составят '+fmt(d[3]+30000)+' в месяц. Пока есть вакансии, возможен убыток.',{type:d[0]})
   }
  }
 }
 for(const f of s.firms){
  const n=firmNumbers(f),who=moodPerson(f.owner);
  if(!who||day<(f.reviewAfter||0)||n.net>=0&&cash>=0)continue;
  plans.push({id:f.owner,assetPlan:'sell',firm:f.id,title:'Покупатель для бизнеса',description:personLabel(who[1])+' предлагает продать предприятие «'+firmType(f)[1]+'». Сейчас оно приносит '+signedRub(n.net)+' в месяц. Команда покинет предприятие.'})
 }
 return plans
}
function assetDialog(q){
 active=-100;
 const s=systems(),r=eventPerson(q.id),c=modal(q.title,q.description,'Для: '+personLabel(r)+' · Баланс '+fmt(cash));
 if(result){buttonTo(c,result.choice,()=>{});return}
 function choose(label,fn,price=0){
  const b=buttonTo(c,label,()=>{
   if(result||price>0&&cash<price)return;
   const m=cash,i=familyIncome(),e=familyExpense();
   cash-=price;const story=fn();
   lifeLog(r,story);familySignature='';finish(c,b,cash-m,familyIncome()-i,familyExpense()-e,story)
  },price>0&&cash<price)
 }
 function move(a){
  const prior=ownedHome(q.id);if(prior)prior.use='empty';
  if(a){a.use='home';delete s.housing[q.id]}else s.housing[q.id]=q.type;
  const w=intentOf(r);if(w.wish==='move')delete w.wish;
  return 'Семья переехала. '+housingInfo(q.id).label+'.'
 }
 const a=s.properties.find(x=>x.id===q.property),f=s.firms.find(x=>x.id===q.firm);
 if(q.assetPlan==='buy'||q.assetPlan==='rent'){
  const d=propertyCatalog.find(x=>x[0]===q.type);
  if(q.assetPlan==='buy')choose('Купить · '+fmt(d[2]),()=>{
   const p={id:++s.serial,type:q.type,owner:q.id,use:'home'};
   move(p);s.properties.push(p);return 'Семья переехала в своё жильё. '+d[1]+'.'
  },d[2]);
  else choose('Снять · залог '+fmt(d[5]),()=>move(null),d[5])
 }else if(q.assetPlan==='property'&&a){
  const d=propertyCatalog.find(x=>x[0]===a.type),price=Math.round(d[2]*.8);
  if(a.use==='empty')choose('Сдать · '+fmt(d[6])+'/мес.',()=>{a.use='rent';a.reviewAfter=day+1825;return 'Жильцы въехали. Доход после содержания — '+fmt(d[6]-d[4])+' в месяц.'});
  if(d[3]>=householdPeople(q.id).length&&(!ownedHome(q.id)||d[3]>housingInfo(q.id).capacity))choose('Переехать туда',()=>move(a));
  choose('Продать · '+fmt(price),()=>{s.properties=s.properties.filter(x=>x!==a);cash+=price;return 'Недвижимость продана.'})
 }else if(q.assetPlan==='open'){
  const d=firmCatalog.find(x=>x[0]===q.type);
  function launch(full){
   const firm={id:++s.serial,type:q.type,owner:q.id,level:1,reputation:85,staff:{},reviewAfter:day+365};
   s.firms.push(firm);
   for(let i=0;i<(full?d[5].length:1);i++)hireExternal(firm,i);
   s.socialAfter=day+30;
   return d[1]+' начинает работу. Прибыль с текущей командой — '+signedRub(firmNumbers(firm).net)+'/мес.'
  }
  choose('Открыть с управляющим · '+fmt(d[2]),()=>launch(false),d[2]);
  const payroll=30000+24000*(d[5].length-1);
  choose('Сразу нанять всю команду · '+fmt(d[2])+' и зарплаты '+fmt(payroll)+'/мес.',()=>launch(true),d[2])
 }else if(q.assetPlan==='sell'&&f){
  const price=Math.round(firmType(f)[2]*(.7+.3*(f.level-1)));
  choose('Продать · '+fmt(price),()=>{
   for(const slot of Object.keys(f.staff))releaseEmployee(f,+slot);
   s.firms=s.firms.filter(x=>x!==f);cash+=price;return 'Предприятие продано.'
  })
 }
 choose('Оставить как есть',()=>{if(a)a.reviewAfter=day+730;if(f)f.reviewAfter=day+730;return 'Семья сохранила прежние условия.'});
 save()
}
const previousAssetDispatch=dispatchEvent;
dispatchEvent=function(q){return q.assetPlan?assetDialog(q):previousAssetDispatch(q)};
const previousAssetShow=show;
show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(family.pendingLife?.assetPlan)return assetDialog(family.pendingLife);
 const s=systems();
 if(!family.pendingLife&&idx===undefined&&!s.socialPlan&&day>=(s.assetAfter??365)&&day>=(s.nextIntent||0)){
  const plans=assetPlans();s.assetAfter=day+90;
  if(plans.length){
   const q=pick(plans);s.assetAfter=day+365;s.nextIntent=day+90;
   return startEvent({q,title:q.title,key:'asset:'+q.assetPlan},q.id,eventPerson(q.id))
  }
 }
 return previousAssetShow(idx)
};
