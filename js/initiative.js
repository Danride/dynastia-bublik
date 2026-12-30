// Personal plans live with the character. Only consequential choices interrupt time.
const intentOf=r=>profile(r).initiative??={};
const intentFields={'Техника':['it','mechanic','electric'],'Рисование':['design','building'],'Музыка':['design','management'],'Садоводство':['agriculture','building'],'Чтение':['finance','it'],'Спорт':['management','mechanic'],'Кулинария':['food','management']};
function aspiration(r){
 const p=profile(r),s=intentOf(r);
 if(!s.track){
  const pool=intentFields[p.interest]||['it','management'];
  s.track=careerCurrent(r)?.t.id||pick(Math.random()<.75?pool:careerTracks.map(t=>t.id));
 }
 return careerById(s.track)
}
const flash=document.createElement('div');flash.id='lifeFlash';flash.hidden=true;flash.setAttribute('role','status');$('gameFrame').append(flash);
let flashTimer;
function feedback(id,label){
 const person=personList().find(([k])=>k===id);if(!person)return;
 const target=id==='root'?document.querySelector('#couple .portrait'):document.querySelector('[data-person-id="'+id+'"] svg');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target?.animate([{filter:'drop-shadow(0 0 0 transparent)'},{filter:'drop-shadow(0 0 9px #ce913f)'},{filter:'drop-shadow(0 0 0 transparent)'}],{duration:1600});
 flash.textContent=personLabel(person[1])+' · '+label;flash.hidden=false;
 clearTimeout(flashTimer);flashTimer=setTimeout(()=>flash.hidden=true,3400)
}
const intentClose=closeModal;closeModal=function(){
 const q=family.pendingLife,res=result;
 intentClose();
 if(!q||!res)return;
 const bits=[],h=res.happiness?.find(x=>x.name===personLabel(eventPerson(q.id)));
 if(res.m)bits.push(signedRub(res.m));if(res.i)bits.push(signedRub(res.i)+'/мес.');
 if(res.e)bits.push('расходы '+signedRub(res.e)+'/мес.');
 if(h)bits.push('♥ '+(h.delta>0?'+':'')+h.delta);
 if(bits.length)feedback(q.id,bits.join('  ·  '))
};
function quietAction(id,r,label,delta){
 const s=intentOf(r);s.last=label;s.lastDay=day;
 const d=moodChange(r,delta);moodHistory(r,d,label);lifeLog(r,label);familySignature='';draw();feedback(id,label);save()
}
function monthlyInitiatives(){
 const world=systems(),m=expenseMonth();if(world.intentMonth===m)return;world.intentMonth=m;
 const changes=[];
 for(const [id,r] of personList()){
  const a=personAge(r);if(a<18||a>=65)continue;
  const p=profile(r),s=intentOf(r),j=careerCurrent(r),state=careerStatus(r);
  if(!p.study&&!p.degrees.length&&!s.wish&&day>=(s.nextStudy||0)&&(a<=22||s.nextStudy||a<50&&Math.random()<(p.trait==='Амбициозный'?.05:.012))){
   aspiration(r);s.wish='study';s.since=day
  }
  if(!s.wish&&a>=23&&householdId(r)===id&&!ownedHome(id)&&!systems().housing[id]&&day>=(s.moveAfter||0)){
   const net=familyIncome()-familyExpense()+housingInfo(id).cost;
   const homes=propertyCatalog.filter(d=>d[3]>=householdPeople(id).length&&d[5]<=net&&cash>=d[5]*3&&d[5]!==housingInfo(id).cost);
   if(homes.length&&(a<25||householdPeople(id).length>housingInfo(id).capacity)){s.wish='move';s.home=homes[0][0];s.since=day}
  }
  if(!p.study&&!s.wish&&p.degrees.length&&p.degrees.length<3&&day>=(s.nextStudy??=day+1825)&&Math.random()<.015){
   const candidates=careerTracks.filter(t=>careerLevel(r,t)<3);
   if(candidates.length){s.track=pick(candidates).id;s.wish='study';s.since=day}
  }
  if(employed(id)||day<(s.searchAfter||0))continue;
  if(!j&&p.degrees.length&&!careerGraduate(r)){
   const t=careerTracks.find(t=>careerQualified(r,t)&&careerCanApply(r,t,0)&&careerPay(r,t,0)>salaryOf(r));
   if(t&&day>=(s.specialistAfter||0)){
    s.specialistAfter=day+180;
    if(Math.random()<careerChance(r,t,0)){changes.push(()=>{setJob(r,t.roles[0][0],careerPay(r,t,0));quietAction(id,r,'Работа по специальности — '+jobOf(r),7)});continue}
   }
  }
  if(salaryOf(r)<=3000){
   if(p.degrees.length&&careerGraduate(r))continue;
   const basic=pick(careerBasicJobs.slice(0,5));s.searchAfter=day+60;
   if(Math.random()<happinessChance(r,.8))changes.push(()=>{setJob(r,basic.name,basic.pay);quietAction(id,r,'Новая работа — '+basic.name+', '+fmt(basic.pay)+'/мес.',5)});
  }else if(j&&!j.legacy){
   const rank=careerTarget(r,j.t);
   if(rank!==null&&careerCanApply(r,j.t,rank)&&careerPay(r,j.t,rank)>salaryOf(r)){
    s.searchAfter=day+120;
    if(Math.random()<careerChance(r,j.t,rank))changes.push(()=>{const pay=careerPay(r,j.t,rank);setJob(r,j.t.roles[rank][0],pay);quietAction(id,r,'Повышение — '+jobOf(r)+', '+fmt(pay)+'/мес.',8)});
    else state.retry[j.t.id]=day+90
   }
  }
 }
 if(changes.length)pick(changes)()
}
const intentTimeline=timelineStep;timelineStep=function(n){intentTimeline(n);monthlyInitiatives()};
function intentDialog(q){
 active=-100;const r=eventPerson(q.id),p=profile(r),s=intentOf(r),name=personLabel(r),study=q.intent==='study',t=careerById(q.track),home=propertyCatalog.find(x=>x[0]===q.home);
 const c=modal(study?'Планы на учёбу':'Время переехать',study?name+' хочет изучать «'+t.field+'». Какой путь поддержит семья?':name+' предлагает снять жильё. '+home[1]+' · '+home[3]+' мест.','Для: '+name);
 const head=document.createElement('div');head.className='intentHead';head.innerHTML='<svg viewBox="0 0 128 128">'+agePortrait(r?r.gender:gender,personAge(r))+'</svg>';
 const info=document.createElement('div');info.textContent=name+' · '+personAge(r)+' г.';
 const sub=document.createElement('small');sub.textContent=study?p.interest+' · '+p.trait:'Баланс '+fmt(cash);info.append(sub);head.append(info);c.before(head);
 if(result){buttonTo(c,result.choice,()=>{});return}
 const net=familyIncome()-familyExpense();
 function option(label,detail,fn,disabled=false){
  const b=buttonTo(c,label,()=>{if(result||disabled)return;const before=cash,oi=familyIncome(),oe=familyExpense();const story=fn();delete s.wish;s.last=story;s.lastDay=day;lifeLog(r,story);finish(c,b,cash-before,familyIncome()-oi,familyExpense()-oe,story)},disabled);
  const x=document.createElement('small');x.textContent=detail;b.append(x);b.classList.add('intentOption')
 }
 if(study){
  for(const type of ['course','college','university']){
   const e=educationCatalog.find(x=>x[0]===type);if(!e[4].includes(t.field)||t.required&&type!==t.required||['','course','college','university'].indexOf(type)<=careerLevel(r,t))continue;
   const quote=educationProgram(type,t.field),monthly=tuitionMonthly(quote);
   const detail=fmt(quote.price)+' за программу · '+quote.duration/30+' мес. · ≈ '+fmt(monthly)+'/мес.'+(net<monthly?' · Дефицит бюджета '+fmt(monthly-net)+'/мес.':'');
   option(type==='course'?'Курсы':e[1],detail,()=>{startEducation(r,type,t.field);s.nextStudy=day+quote.duration+1825;moodChange(r,type==='university'?10:6);return 'Начало обучения — '+t.field+'. Полная стоимость '+fmt(quote.price)+', оплата в течение всего срока. После выпуска появится предложение о работе.'},cash<0)
  }
  option('Пока без обучения','Обсудить снова через 3 года',()=>{s.nextStudy=day+1095;moodChange(r,-4);return 'Учёба отложена. Текущая работа сохранена.'})
 }else{
  option('Снять жильё','Залог '+fmt(home[5])+' · '+fmt(home[5])+'/мес.',()=>{cash-=home[5];systems().housing[q.id]=home[0];moodChange(r,8);return 'Переезд состоялся. Залог оплачен один раз.'},cash<home[5]);
  option('Остаться','Сохранить нынешние условия',()=>{s.moveAfter=day+730;moodChange(r,-2);return 'Семья решила отложить переезд.'})
 }
 save()
}
const intentDispatch=dispatchEvent;dispatchEvent=function(q){return q.intent?intentDialog(q):intentDispatch(q)};
const intentShow=show;show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(family.pendingLife?.intent)return intentDialog(family.pendingLife);
 if(!family.pendingLife&&(idx===undefined||idx===-100)&&day>=(systems().nextIntent||0)){
  const pending=personList().filter(([id,r])=>{
   const s=intentOf(r);if(!s.wish)return false;
   if(personAge(r)>=65||personAge(r)<18||(s.wish==='study'?(profile(r).study||careerLevel(r,aspiration(r))===3):(householdId(r)!==id||ownedHome(id)||systems().housing[id]||cash<propertyCatalog.find(h=>h[0]===s.home)[5]))){delete s.wish;return false}return true
  }).sort((a,b)=>intentOf(a[1]).since-intentOf(b[1]).since);
  if(pending.length){const [id,r]=pending[0],s=intentOf(r);systems().nextIntent=day+150;return startEvent({q:{id,intent:s.wish,track:s.track,home:s.home},key:'initiative:'+s.wish,title:s.wish==='study'?'Планы на учёбу':'Время переехать'},id,r)}
 }
 return intentShow(idx)
};
const intentStats=drawStats;drawStats=function(){intentStats();const panel=$('statsPanel');if(panel.hidden)return;const r=relativeRecord(),s=intentOf(r),p=profile(r);
 const line=p.study?'Учится · '+p.study.field:s.wish==='study'?'Планирует учёбу · '+aspiration(r).field:s.wish==='move'?'Подбирает жильё':personAge(r)>=18&&personAge(r)<65&&salaryOf(r)<=3000?'Ищет работу':s.last&&day-s.lastDay<365?s.last:'';
 if(line){const el=document.createElement('div');el.className='intentLine';el.textContent=line;panel.querySelector('.profileHeading')?.after(el)}
};

// Courtship and family enterprises share one decision queue.
function socialPlans(){
 const w=systems();if(w.socialMonth===expenseMonth())return;w.socialMonth=expenseMonth();
 if(day<90||day<(w.socialAfter||0)||w.socialPlan)return;
 const plans=[];
 for(const [id,r] of eventPeople()){
  const a=personAge(r);if(a<18||id==='p'||r?.inlaw||day<(intentOf(r).dateAfter||0))continue;
  const partner=r?r.spouse:family.partner;
  if(!partner&&a<80&&descendants().length<180&&Math.random()<(mood(r)>=60?.09:.05)){
   plans.push({id,social:'meet',candidate:makeCandidate(r?r.gender:gender,a)})
  }else if(partner&&!partner.dead&&partner.status==='married'&&Math.random()<.045){
   plans.push({id,social:'date',uid:initRelative(partner).uid})
  }
 }
 for(const f of w.firms){
  if(!moodPerson(f.owner)||day<(f.planAfter||0))continue;
  const n=firmNumbers(f),slot=Array.from({length:n.slots},(_,i)=>i).find(i=>validFirmSlot(f,i));
  if(slot!==undefined){
   const wage=firmRolePay(f,slot);
   if(cash>=wage*2)plans.push({id:f.owner,social:'hire',firm:f.id,slot})
  }else if(f.level<4&&n.net>0&&cash>=firmType(f)[2]*.65*f.level+n.cost+n.wages)plans.push({id:f.owner,social:'expand',firm:f.id})
 }
 if(plans.length)w.socialPlan=pick(plans)
}
const socialTick=timelineStep;timelineStep=function(n){socialTick(n);socialPlans()};
function socialValid(q){
 const who=moodPerson(q.id);if(!who)return false;
 const r=who[1],partner=r?r.spouse:family.partner;
 if(q.social==='meet')return !partner&&personAge(r)<80;
 if(q.social==='date')return partner?.uid===q.uid&&!!moodPair(q.id,r);
 const f=systems().firms.find(z=>z.id===q.firm&&z.owner===q.id);
 return f&&(q.social==='hire'?validFirmSlot(f,q.slot):f.level<4&&firmNumbers(f).count===firmNumbers(f).slots)
}
const socialTitles={meet:'Первое свидание',date:'Вечер вдвоём',hire:'Новый сотрудник',expand:'Расширение бизнеса'};
function socialDialog(q){
 active=-100;
 const r=eventPerson(q.id),name=personLabel(r),f=systems().firms.find(z=>z.id===q.firm),pair=moodPair(q.id,r),candidate=q.candidate;
 const c=modal(socialTitles[q.social],q.description,'Для: '+name);
 const head=document.createElement('div');head.className='intentHead';
 for(const x of [r,candidate||pair?.spouse[1]].slice(0,f?1:2)){
  if(x===undefined)continue;
  head.insertAdjacentHTML('beforeend','<svg viewBox="0 0 128 128">'+agePortrait(x?x.gender:gender,personAge(x))+'</svg>')
 }
 head.append(document.createTextNode(q.caption));c.before(head);
 if(result){buttonTo(c,result.choice,()=>{});return}
 function choose(label,fn,disabled=false){
  const b=buttonTo(c,label,()=>{
   if(result||disabled)return;const m=cash,i=familyIncome(),e=familyExpense();
   const story=fn();if(f)f.planAfter=day+365;else intentOf(r).dateAfter=day+(candidate?365:730);
   lifeLog(r,story);familySignature='';finish(c,b,cash-m,familyIncome()-i,familyExpense()-e,story)
  },disabled)
 }
 if(candidate){
  choose('Предложить отношения · 70%',()=>{
   if(!candidate.accepts){moodChange(r,-3);return candidate.name+' предпочитает остаться друзьями.'}
   const partner=initRelative({...candidate,status:'dating',since:day,inlaw:!!r});delete partner.accepts;
   if(r)r.spouse=partner;else family.partner=partner;
   moodChange(r,9);return name+' и '+partner.name+' теперь встречаются.'
  });
  choose('Остаться друзьями',()=> 'Знакомство осталось дружеским.')
 }else if(pair&&!f){
  const spend=(amount,h)=>{cash-=amount;changeTension(pair,-h);for(const x of [r,pair.spouse[1]])moodChange(x,h);return 'Пара провела вечер вместе. Напряжение в отношениях снизилось.'};
  choose('Ужин на двоих · 3 000 ₽',()=>spend(3000,7),cash<3000);
  choose('Прогулка · бесплатно',()=>spend(0,3));
  choose('Отложить',()=>{changeTension(pair,4);return 'Встречу перенесли.'})
 }else if(f){
  if(q.social==='hire')choose('Нанять · '+fmt(firmRolePay(f,q.slot))+'/мес.',()=>hireExternal(f,q.slot)?'К команде присоединяется '+externalWorker(f,f.staff[q.slot]).name+'.':'Вакансия уже занята.',cash<firmRolePay(f,q.slot));
  else choose('Расширить · '+fmt(q.cost),()=>{cash-=q.cost;f.level++;return 'Уровень предприятия — '+f.level+'. Открылась новая вакансия.'},cash<q.cost);
  if(q.social==='hire'&&q.relative){
   const who=moodPerson(q.relative);
   if(who)choose(personLabel(who[1])+' переходит в семейное дело · '+fmt(firmRolePay(f,q.slot))+'/мес.',()=>assignEmployee(f,q.slot,q.relative)?'Место занимает '+personLabel(who[1])+'.':'Вакансия уже занята.',cash<0)
  }
  choose('Оставить как есть',()=> 'План отложен на год.')
 }
 save()
}
const socialDispatch=dispatchEvent;dispatchEvent=function(q){return q.social?socialDialog(q):socialDispatch(q)};
const socialShow=show;show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(family.pendingLife?.social)return socialDialog(family.pendingLife);
 const w=systems(),q=w.socialPlan;
 if(q&&!family.pendingLife&&(idx===undefined||idx===-100)&&day>=(w.nextIntent||0)){
  delete w.socialPlan;
  if(socialValid(q)){
   const r=eventPerson(q.id),name=personLabel(r),x=q.candidate;
   if(x){q.description=name+' и '+x.name+' познакомились и хотят встретиться снова.';q.caption=x.name+' · '+ageOf(x)+' г. · '+x.job+' · '+fmt(x.pay)+'/мес.'}
   else if(q.social==='date'){const pair=moodPair(q.id,r);q.participants=pair.ids;q.caption=name+' и '+pair.spouse[1].name;q.description='У пары впервые за долгое время совпали выходные. Как провести вечер?'}
   else{
    const f=w.firms.find(z=>z.id===q.firm),d=firmType(f),n=firmNumbers(f);
    q.caption=d[1]+' · '+signedRub(n.net)+'/мес.';
    if(q.social==='hire'){
     const relative=adultChoices().find(([id,x])=>moodPerson(id)&&personAge(x)<65&&!employed(id)&&!profile(x).study&&salaryOf(x)<=firmRolePay(f,q.slot)&&careerFirmEligible(f,q.slot,x));
     if(relative)q.relative=relative[0];
     const sim={...f,staff:{...f.staff,[q.slot]:'preview'},externalStaff:{...f.externalStaff,preview:{quality:1.08}}};
     q.description=name+' предлагает нанять сотрудника на должность «'+(d[5][q.slot]||'Помощник')+'». Прибыль после найма ≈ '+signedRub(firmNumbers(sim).net)+'/мес.'
    }else{q.cost=Math.round(d[2]*.65*f.level);q.description=name+' предлагает расширить предприятие. После оплаты останется '+fmt(cash-q.cost)+'. Появится ещё одно рабочее место.'}
   }
   w.socialAfter=day+210;w.nextIntent=day+90;
   return startEvent({q,key:'social:'+q.social,title:socialTitles[q.social]},q.id,r)
  }
 }
 return socialShow(idx)
};
// Keep existing engagement, wedding and birth events, retire duplicate introductions.
const oldFamilyRoll=familyEvent;familyEvent=function(){if(!family.partner)return;return oldFamilyRoll()};
const oldRelativeRoll=relativeOffer;relativeOffer=function(id,r,cat,age){if(cat===1&&r&&!r.inlaw&&!r.spouse)return null;return oldRelativeRoll(id,r,cat,age)};
