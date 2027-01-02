/* Unified scheduler — the family tree, not the founder, owns the event loop. */
const eventLegacyShow=show;
const eventBeforeFinish=finish;
const LIFE_COOLDOWN=365*5, WORLD_COOLDOWN=365*5, RECENT_EVENTS=12;
const eventRarityWeight={обычное:1,редкое:.38,уникальное:.6};
const eventBook=()=>systems().eventBook??={dates:{},recent:[],familyFlags:{},scheduled:[]};
function eventNormalized(t){return String(t).trim().toLowerCase().replace(/ё/g,'е')}
function eventFlags(r){return profile(r).eventFlags??={}}
function eventAgeRule(e,r){return personAge(r)}
function eventEligible(r,key,title,once=false,period=LIFE_COOLDOWN,scope='person',repeat=false){
 const b=eventBook(),m=eventMemory(r),prev=m[key],norm=eventNormalized(title);
 if(globalThis.DynastiaBlood?.ready)return !!DynastiaBlood.call('event_allowed',day,prev??-1,+(m['title:'+norm]!==undefined),+once,period,+repeat,b.dates[norm]??-1,systems().eventDates?.[title]??-1,WORLD_COOLDOWN,+b.recent.includes(norm),+(scope==='family'));
 if(prev!==undefined&&(once||day-prev<period))return false;
 if(once&&m['title:'+norm]!==undefined)return false;
 // Milestones and regular family transitions belong to one person's life, not to the world.
 if(!repeat&&!once&&((b.dates[norm]!==undefined&&day-b.dates[norm]<WORLD_COOLDOWN)||(systems().eventDates?.[title]!==undefined&&day-systems().eventDates[title]<WORLD_COOLDOWN)))return false;
 if(!repeat&&!once&&b.recent.includes(norm))return false;
 if(scope==='family'&&b.dates[norm]!==undefined&&day-b.dates[norm]<period)return false;
 return true
}
function noteEvent(r,key,title){
 rememberEvent(r,key,title);const b=eventBook(),norm=eventNormalized(title);eventMemory(r)['title:'+norm]=day;b.dates[norm]=day;b.recent.push(norm);if(b.recent.length>RECENT_EVENTS)b.recent.shift();
}
function eventPeople(){return personList().filter(([id,r])=>id==='root'?!family.founderDead:!!r&&!r.dead)}
function eventPartner(id,r){if(id==='root')return family.partner?.status==='married'&&!family.partner.dead?family.partner:null;if(id==='p')return r.status==='married'&&!family.founderDead?{name:personName}:null;if(r?.spouse?.status==='married'&&!r.spouse.dead)return r.spouse;return r?.inlaw?eventPeople().find(([k,p])=>p?.spouse===r&&r.status==='married')?.[1]:null}
function eventChildren(id,r){if(id==='root'||id==='p')return family.children||[];if(r?.inlaw)return eventPeople().find(([k,p])=>p?.spouse===r)?.[1]?.children||[];return r?.children||[]}
function eventFirm(id){return systems().firms.find(f=>f.owner===id)||employed(id)?.f}
function eventParticipants(id,r,e){
 const all=eventPeople(),same=all.filter(([k,p])=>householdId(p)===householdId(r));
 if(e.when==='married')return [[id,r],...all.filter(([k,p])=>k!==id&&(id==='p'?k==='root':p===eventPartner(id,r)))];
 if(e.when==='elder'||e.id==='elder-help')return [[id,r],...all.filter(([k,p])=>k!==id&&personAge(p)>=65).slice(0,1)];
 return e.when==='crowded'?same:all.slice(0,12)
}
function packEligible(e,id,r,firm=eventFirm(id)){
 const a=personAge(r),tag=e.when,p=profile(r),working=a>=18&&a<65&&salaryOf(r)>3000&&!employed(id);
 if(tag==='follow'||tag==='followFirm')return false;
 if(tag.startsWith('age:')){const [,lo,hi]=tag.split(':').map(Number);return a>=lo&&a<=hi}
 if(tag.startsWith('work:'))return working&&workContext(r)===tag.slice(5);
 if(tag.startsWith('flag:'))return working&&!!eventFlags(r)[tag.slice(5)];
 if(tag==='adult')return a>=18;
 if(tag==='study')return a>=16&&!!p.study;
 if(tag==='married')return a>=18&&!!eventPartner(id,r);
 if(tag==='relatives')return a>=18&&eventPeople().length>=2;
 if(tag==='elder')return a>=18&&eventPeople().some(([k,p])=>k!==id&&personAge(p)>=65);
 if(tag==='elderSelf')return a>=65&&eventPeople().length>1;
 if(tag==='crowded')return a>=18&&householdPeople(householdId(r)).length>housingInfo(householdId(r)).capacity;
 if(tag==='rentalOwner')return a>=18&&systems().properties.some(x=>x.owner===id&&x.use==='rent');
 if(tag==='property')return a>=18&&systems().properties.some(x=>x.owner===id);
 if(tag==='firm')return a>=18&&!!firm;
 if(tag==='staff')return a>=18&&!!firm&&firmNumbers(firm).count>0;
 return false
}
function renderPack(q){
 const e=eventPack.find(x=>x.id===q.pack),r=eventPerson(q.id),firm=systems().firms.find(x=>x.id===q.firm);
 active=-100;const people=(q.participants||[q.id]).map(id=>id==='root'?personName:eventPerson(id)?.name).filter(Boolean);
 const c=modal(e.title,(e.description||'')+' '+(e.scope==='family'?'Участники: '+people.join(', ')+'. ':'')+(firm?'Предприятие: '+firmType(firm)[1]+'. ':'')+(q.follow?'Последствие решения, принятого ранее. ':''),'Событие для: '+personLabel(r)+' · '+e.group+' · '+e.rarity);
 for(const [label,success,prob=1,failure] of e.options){
  const chance=prob<1?happinessChance(r,prob):1;const suffix=prob<1?' · '+Math.round(chance*100)+'%':'';const min=Math.min(success.money||0,failure?.money||0);
  // Reserve enough for the largest possible cash expense.
  const b=buttonTo(c,label+suffix,()=>{
   if(result||!canPay(-min))return;const blood=globalThis.DynastiaBlood?.ready;
   const won=chance===1||(blood?!!DynastiaBlood.call('roll',chance,Math.random()):Math.random()<chance),x=won?success:failure;
   const oldIncome=familyIncome(),oldExpense=familyExpense();
   const canSalary=personAge(r)<65&&!employed(q.id)&&salaryOf(r)>3000;
   if(blood){
    const [balance,pay,skill,rep]=DynastiaBlood.vectorN(4,'pack_effect',cash,salaryOf(r),profile(r).skill,firm?.reputation||0,x.money||0,x.salary||0,x.skill||0,x.reputation||0,+canSalary,+!!firm);
    cash=balance;if(x.salary&&canSalary)setJob(r,jobOf(r),pay);if(x.skill)profile(r).skill=skill;if(x.reputation&&firm)firm.reputation=rep;
   }else{
    cash+=x.money||0;
    if(x.salary&&canSalary)setJob(r,jobOf(r),Math.max(3000,salaryOf(r)+x.salary));
    if(x.skill)profile(r).skill=clampStat(profile(r).skill+x.skill);
    if(x.reputation&&firm)firm.reputation=Math.max(30,Math.min(120,firm.reputation+x.reputation));
   }
   if(x.flag){eventFlags(r)[x.flag]=day;if(e.scope==='family')eventBook().familyFlags[x.flag]=day}
   if(x.next){eventBook().scheduled.push({id:q.id,event:x.next,due:day+365*(x.years||1),minAge:x.minAge||0,firm:q.firm,participants:q.participants||[]})}
   if(q.follow)eventBook().scheduled=eventBook().scheduled.filter(z=>!(z.id===q.id&&z.event===q.pack&&z.due===q.follow));
   applyPackMood(q,e,success,won);const story=x.text;for(const id of new Set(q.participants||[q.id])){const person=eventPeople().find(([k])=>k===id);if(person)lifeLog(person[1],story)}
   finish(c,b,x.money||0,familyIncome()-oldIncome,familyExpense()-oldExpense,story);
  },!canPay(-min));
 }
 save()
}
function eventLifeContext(e,id,r){
 const a=personAge(r),t=e[2],d=e[3],working=a>=18&&a<65&&salaryOf(r)>3000;
 if(a<Math.max(7,e[1]))return false;
 if(/работ|начальник|смена|премия|поручение/.test((t+' '+d).toLowerCase())&&/на работе|дополнительная смена|премия|начальник/.test((t+' '+d).toLowerCase())&&!working)return false;
 if(/семей|родных|родственник|близкими/.test((t+' '+d).toLowerCase())&&eventPeople().length<2)return false;
 if(/^(Переезд|Ремонт комнаты|Потоп|Холодильник|Стиральная машина|Разбитое окно|Прорыв трубы|Комфортное жильё)$/.test(t)&&a<18)return false;
 if(t==='Комфортное жильё'&&(ownedHome(householdId(r))||systems().housing[householdId(r)]))return false;
 if(t==='Штраф')return false; // no vehicle ownership system yet
 return true
}
function eventLegacyContext(i,id,r){
 const a=personAge(r),e=events[i],t=e[1],work=a>=18&&a<65&&salaryOf(r)>3000&&!employed(id);
 if(a<18)return false;
 if(e[0]==='Карьера'&&!work)return false;
 if(/офис|начальник|работ|зарплат|сокращен|премия|увольнен/i.test(t+' '+e[2])&&!work)return false;
 if(e[0]==='Жильё'&&(ownedHome(householdId(r))||systems().housing[householdId(r)]))return false;
 if(t==='Аренда дорожает'&&!/аренд/i.test(housingInfo(householdId(r)).label))return false;
 if(t==='Неожиданное наследство'&&eventPeople().length<2)return false;
 return true
}
function eventChooseWeighted(xs){if(globalThis.DynastiaBlood?.ready)return xs[DynastiaBlood.weighted(xs.map(x=>x.weight),Math.random())];let sum=xs.reduce((v,x)=>v+x.weight,0),n=Math.random()*sum;for(const x of xs){n-=x.weight;if(n<=0)return x}return xs.at(-1)}
const eventOnceTitles=new Set([...permanentTitles,'Первое слово','Первый школьный день','Первый друг','Первый блог','Пора съезжать','Первый школьный день','Неожиданное наследство']);
function eventPick(id,r){
 const a=personAge(r),list=[],f=eventFirm(id),p=profile(r),add=(q,key,title,weight=1,once=false,period=LIFE_COOLDOWN,scope='person',repeat=false)=>{if(eventEligible(r,key,title,once,period,scope,repeat))list.push({q,key,title,weight})};
 const arc=storyOffer(id,r);
 if(arc&&arc.chapter===0&&['Рисование','Музыка','Техника'].includes(p.interest))add(arc,'arc:'+arc.arc+':0',arcs[arc.arc][0].title,9,true);
 // Birth, partnership and job transitions are regular opportunities; retries are scoped to one person.
 if(a>=18){
  if(id==='root'&&a<80){const i=familyEvent();if(i!==undefined)add({id,rootFamily:i},'family:'+i,familyTitles[i-familyStart],18,false,(i===familyStart+2?1825:i===familyStart+3?730:365),'person',true)}
  else if(id!=='root'&&id!=='p'&&r&&!r.inlaw&&a<80&&!r.spouse?.dead){const q=relativeOffer(id,r,1,a);if(q)add(q,'special:'+q.kind,q.title,18,false,(q.kind==='married'?1825:q.kind==='child'?730:365),'person',true)}
  if(a<65&&!employed(id)){if(id==='root'&&eligibleJobs(r,a).some(j=>j.name!==job&&j.pay<=Math.max(45000,income*1.65)))add({id,rootCareer:true},'career','Предложение работы',3,false,365*5,'person',true);else if(r){const q=relativeOffer(id,r,6,a);if(q)add(q,'career',q.title,3,false,365*5,'person',true)}}
 }
 for(const x of contextCandidates(id,r,a)){
  const e=contextScenes[x.context],t=e[1];
  if(e[0]==='married'&&!eventPartner(id,r)||e[0]==='parent'&&!eventChildren(id,r).some(k=>!k.dead)||e[0]==='firm'&&!f||t==='Семейный спор'&&eventPeople().length<2||t==='Передача опыта'&&!eventPeople().some(([k,z])=>k!==id&&personAge(z)<a)||t==='Время для семьи'&&eventPeople().length<2)continue;
  if(e[0]==='firm'&&['Плохие отзывы','Местная ярмарка'].includes(t)&&firmNumbers(f).count===0)continue;
  if(list.some(x2=>x2.q.context===x.context))continue;
  add(x,'ctx:'+x.context,t,a<7?5:3,eventOnceTitles.has(t));
 }
 for(const [i,e] of lifeScenes.entries()){if(eventLifeContext(e,id,r))add({id,scene:i},'life:'+i,e[2],e[0]===2?.55:1,eventOnceTitles.has(e[2]))}
 for(let i=0;i<specialStart;i++){if(eventLegacyContext(i,id,r))add({id,legacy:i},'legacy:'+i,events[i][1],rarity(i)===0?.8:.35,eventOnceTitles.has(events[i][1]))}
 if(a>=7&&!(r?r.chain:chain))add({id,legacy:specialStart+5},'legacy:'+(specialStart+5),events[specialStart+5][1],.6,true);
 for(const e of eventPack){if(!packEligible(e,id,r,f))continue;add({id,pack:e.id,firm:f?.id,participants:e.scope==='family'?eventParticipants(id,r,e).map(([k])=>k):[id]},'pack:'+e.id,e.title,3*(eventRarityWeight[e.rarity]||1),!!e.once,LIFE_COOLDOWN,e.scope)}
 const transitions=list.filter(x=>x.q.rootFamily!==undefined||['dating','engaged','married','child'].includes(x.q.kind));if(transitions.length&&Math.random()<.5)return eventChooseWeighted(transitions);
 const jobs=list.filter(x=>x.q.rootCareer||x.q.kind==='career');if(jobs.length&&Math.random()<(salaryOf(r)<=3000?.28:.12))return jobs[0];
 return eventChooseWeighted(list)
}
function dispatchEvent(q){
 if(q.pack)return renderPack(q);
 if(q.arc)return showArc(q);
 if(q.rootFamily!==undefined)return legacyShow(q.rootFamily);
 if(q.rootCareer)return legacyShow(careerId);
 return oldShow()
}
function startEvent(x,id,r){family.eventTurns??={};noteEvent(r,x.key,x.title);family.eventTurns[id]=(family.eventTurns[id]||0)+1;family.pendingLife=x.q;return dispatchEvent(x.q)}
finish=function(c,b,m,i,e,story,changes=[]){
 if(!result){const q=family.pendingLife,id=q?.id??'root',person=eventPeople().find(([k])=>k===id);
 for(const pid of new Set(q?.participants?.length?q.participants:[id])){const person=eventPeople().find(([k])=>k===pid);if(person){const p=profile(person[1]),mem=p.eventChoices??=[];mem.push({day,title:c.closest('.event')?.querySelector('h2')?.textContent||'',choice:b.textContent});if(mem.length>32)mem.shift()}}}
 return eventBeforeFinish(c,b,m,i,e,story,changes)
};
show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(idx!==undefined&&idx!==-100)return legacyShow(idx);
 const people=eventPeople();if(!people.length)return;
 if(family.pendingLife){const q=family.pendingLife;if(q.pack||q.arc||q.rootFamily!==undefined||q.rootCareer)return dispatchEvent(q);return oldShow()}
 const b=eventBook();
 // Scheduled follow-ups persist with the save and are removed only upon resolution.
 b.scheduled=b.scheduled.filter(z=>people.some(([id])=>id===z.id)&&(!z.firm||eventPack.find(e=>e.id===z.event)?.when!=='followFirm'||systems().firms.some(f=>f.id===z.firm)));
 const due=b.scheduled.filter(z=>z.due<=day&&personAge(eventPerson(z.id))>=z.minAge).sort((a,b)=>a.due-b.due)[0];
 family.eventTurns??={};const min=Math.min(...people.map(([id])=>family.eventTurns[id]??0));for(const [id] of people)family.eventTurns[id]??=min;
 if(due){const e=eventPack.find(x=>x.id===due.event),r=eventPerson(due.id);if(e)return startEvent({q:{id:due.id,pack:due.event,follow:due.due,firm:due.firm,participants:[...new Set([due.id,...(due.participants||[]).filter(k=>people.some(([id])=>id===k))])]},key:'pack:'+e.id,title:e.title},due.id,r)}
 for(const [id,r] of people){const q=storyOffer(id,r);if(q?.chapter>0)return startEvent({q,key:'arc:'+q.arc+':'+q.chapter,title:arcs[q.arc][q.chapter].title},id,r);const ch=r?r.chain:chain;if(ch&&day>=ch.due)return startEvent({q:{id,legacy:specialStart+6},key:'legacy:'+(specialStart+6),title:events[specialStart+6][1]},id,r)}
 const order=people.map(x=>({x,t:Math.random()})).sort((a,b)=>family.eventTurns[a.x[0]]-family.eventTurns[b.x[0]]||a.t-b.t);
 for(const {x:[id,r]} of order){const x=eventPick(id,r);if(x)return startEvent(x,id,r)}
 // Never break the cooldown just to fill a window.
 save()
};
