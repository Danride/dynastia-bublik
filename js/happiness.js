/* Happiness is the only visible personal stat. No passive decay or salary penalty. */
const moodClamp=n=>(globalThis.DynastiaBlood?.ready?DynastiaBlood.call('clamp',DynastiaBlood.call('round',Number.isFinite(n)?n:70)):(Math.max(0,Math.min(100,Math.round(Number.isFinite(n)?n:70)))));
function mood(r){const v=r?ensureStats(r):stats;return v[2]=moodClamp(v[2])}
function moodChange(r,n){const v=r?ensureStats(r):stats,old=mood(r);v[2]=moodClamp(old+n);return v[2]-old}
function moodLabel(n){return n>=80?'Счастлив':n>=60?'Доволен':n>=40?'Нейтрален':n>=20?'Несчастлив':'Кризис'}
function happinessChance(r,base){const h=mood(r),bonus=h>=80?.10:h>=60?.05:h<20?-.10:h<40?-.05:0;return (globalThis.DynastiaBlood?.ready?DynastiaBlood.call('chance',base,h):(Math.max(.05,Math.min(.95,base+bonus))))}
function moodPerson(id){return eventPeople().find(([k])=>k===id)}
function moodId(r){return r?personId(r):'root'}
function moodPair(id,r,includeDivorced=false){
 let owner,spouse;
 if(id==='root'||id==='p'){owner=['root',null];spouse=family.partner?['p',family.partner]:null}
 else if(r?.inlaw){const found=descendants().find(x=>x.spouse===r);if(found){owner=[personId(found),found];spouse=[id,r]}}
 else if(r?.spouse){owner=[id,r];spouse=[personId(r.spouse),r.spouse]}
 if(!owner||!spouse||spouse[1].dead||owner[1]?.dead||owner[0]==='root'&&family.founderDead)return null;
 if(spouse[1].status!=='married'&&!(includeDivorced&&spouse[1].status==='divorced'))return null;
 return {owner,spouse,ids:[owner[0],spouse[0]],status:spouse[1].status,key:owner[0]+':'+initRelative(spouse[1]).uid}
}
function moodClose(id,r){
 const ids=new Set(),pair=moodPair(id,r,true);if(pair)for(const k of pair.ids)ids.add(k);
 for(const child of eventChildren(id,r))if(!child.dead)ids.add(personId(child));
 const parent=descendants().find(x=>x.children?.includes(r));if(parent){ids.add(personId(parent));if(parent.spouse&&!parent.spouse.dead)ids.add(personId(parent.spouse))}
 if(r&&family.children.includes(r)){if(!family.founderDead)ids.add('root');if(family.partner&&!family.partner.dead)ids.add('p')}
 ids.delete(id);return [...ids].filter(k=>moodPerson(k))
}
function moodHistory(r,delta,title){if(!delta)return;const p=profile(r),h=p.moodHistory??=[];h.push({day,delta,title});if(h.length>8)h.shift()}
const moodPackValues={
 'trade-training':[3,0,6], 'delivery-route':[5,0], 'office-client':[4,0], 'manual-tools':[5,1],
 'craft-order':[7,0], 'career-recommend':[10,0], 'school-book':[8,2], 'school-exhibit':[10,-2], 'education-grant':[12,0],
 'student-team':[6,2], 'graduate-contact':[7,4], 'couple-plan':[7,4], 'family-reserve-return':[5,2], 'family-reunion':[12,7,-5],
 'family-tradition':[8,4], 'elder-help':[8,5], 'crowded-home':[6,1], 'rent-repair':[3,1,-4], 'property-inspection':[3,0],
 'staff-training':[5,3,-2], 'staff-result':[8,0], 'business-review':[7,0], 'business-contract':[10,0], 'business-fault':[2,4],
 'senior-memoir':[12,7], 'friend-loan':[5,-3], 'friend-return':[6,4], 'absurd-goose':[5,3]
};
function applyPackMood(q,e,success,won){
 const index=e.options.findIndex(x=>x[1]===success),delta=won?(moodPackValues[e.id]?.[index]??3):-6;
 for(const id of new Set(q.participants?.length?q.participants:[q.id])){const x=moodPerson(id);if(x)moodChange(x[1],delta)}
}
const moodState=()=>systems().moodState??={tensions:{},queue:[],serial:0,nextGoals:0};
function tension(pair){return moodState().tensions[pair.key]??0}
function changeTension(pair,d){if(pair)moodState().tensions[pair.key]=(globalThis.DynastiaBlood?.ready?DynastiaBlood.call('clamp',tension(pair)+d):(Math.max(0,Math.min(100,tension(pair)+d))))}
function scheduleDrama(q,years){const s=moodState();if(s.queue.some(x=>x.drama===q.drama&&x.id===q.id&&x.pairKey===q.pairKey))return;
 s.queue.push({...q,due:day+Math.round(365*years),token:++s.serial})}
function activeGoal(id,r){
 const p=profile(r),a=personAge(r),band=a<7?'child':a<18?'school':a<65?'adult':'senior',old=p.ambition;
 if(old&&old.band===band&&(old.completed===null||day-old.completed<365*5))return old;
 const choices=band==='child'?['play']:band==='school'?['hobby','studyPrep']:band==='senior'?['memoir','familyTime']:
 ['trip','hobby', ...(salaryOf(r)>3000&&salaryOf(r)<160000?['career']:[]), ...(!p.degrees.length&&!p.study?['education']:[]), ...(!ownedHome(householdId(r))?['home']:[]), ...(!systems().firms.some(f=>f.owner===id)?['business']:[]), ...(!moodPair(id,r)&&!r?.inlaw&&a<48&&((id==='root'&&!family.partner)||(id!=='root'&&!r?.spouse))?['family']:[])];
 let prefer={'Амбициозный':'career','Трудолюбивый':'career','Творческий':'hobby','Щедрый':'family','Экономный':'home','Жадный':'business','Ленивый':'trip','Спокойный':'familyTime'}[p.trait];
 let type=choices.includes(prefer)?prefer:pick(choices);if(old&&choices.length>1&&type===old.type)type=pick(choices.filter(x=>x!==old.type));
 const labels={play:'Провести особенный день с родными',hobby:'Развить увлечение: '+p.interest,studyPrep:'Добиться успеха в учёбе',career:'Повысить зарплату до '+fmt(Math.max(35000,Math.ceil((salaryOf(r)+10000)/5000)*5000)),education:'Получить профессиональное образование',home:'Жить в собственном жилье',business:'Открыть своё предприятие',family:'Создать семью',trip:'Съездить в запоминающуюся поездку',memoir:'Оставить семейные воспоминания',familyTime:'Провести время с близкими'};
 return p.ambition={type,band,title:labels[type],started:day,target:type==='career'?Math.max(35000,Math.ceil((salaryOf(r)+10000)/5000)*5000):type==='hobby'?Math.min(100,(p.skill||0)+15):type==='studyPrep'?Math.min(100,(p.intellect||0)+10):1,token:++moodState().serial,completed:null,offerAt:day+180};
}
function goalProgress(id,r,g=activeGoal(id,r)){
 const p=profile(r);switch(g.type){
 case 'career':return Math.min(1,salaryOf(r)/g.target);
 case 'hobby':return Math.min(1,(p.skill||0)/g.target);
 case 'studyPrep':return Math.min(1,(p.intellect||0)/g.target);
 case 'education':return p.degrees.length?1:p.study?.end?Math.max(0,Math.min(.95,1-(p.study.end-day)/720)):0;
 case 'home':return ownedHome(householdId(r))?1:0;
 case 'business':return systems().firms.some(f=>f.owner===id)?1:0;
 case 'family':return moodPair(id,r)?1:0;
 default:return g.done?1:0;
 }}
function completeGoal(id,r,g){if(g.completed!==null)return;g.completed=day;const d=moodChange(r,14);moodHistory(r,d,'Мечта исполнена');lifeLog(r,'Мечта исполнена: '+g.title+'.');}
function checkGoals(){for(const [id,r] of eventPeople()){const g=activeGoal(id,r);if(g.completed===null&&goalProgress(id,r,g)>=1)completeGoal(id,r,g)}}
const moodTimeline=timelineStep;timelineStep=function(n){moodTimeline(n);const s=moodState();if(day>=s.nextGoals){s.nextGoals=day+30;checkGoals()}};
const moodDrawStats=drawStats;
drawStats=function(){moodDrawStats();const panel=$('statsPanel'),r=relativeRecord();if(panel.hidden)return;const h=mood(r),id=moodId(r),g=activeGoal(id,r);
 const el=document.createElement('section');el.className='wellbeingCard';const title=document.createElement('div');title.className='moodHeader';title.innerHTML='<b>Счастье</b><strong>'+h+'/100</strong>';
 const bar=document.createElement('div');bar.className='moodBar';bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Счастье');bar.setAttribute('aria-valuenow',h);bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');const fill=document.createElement('i');fill.style.width=h+'%';fill.style.background=h<40?'#bd615b':h<60?'#c19c53':'#679a79';bar.append(fill);
 const info=document.createElement('small');info.textContent=moodLabel(h)+' · '+(h>=80?'+10 п.п. к шансам':h>=60?'+5 п.п. к шансам':h<20?'−10 п.п. к шансам':h<40?'−5 п.п. к шансам':'Обычные шансы');
 const aim=document.createElement('div');aim.className='ambitionLine';aim.textContent=(g.completed!==null?'✓ Цель достигнута: ':'Цель: ')+g.title;
 const gp=document.createElement('small');gp.textContent=g.completed!==null?'Исполнено':Math.round(goalProgress(id,r,g)*100)+'% готовности';
 el.append(title,bar,info,aim,gp);
 const last=profile(r).moodHistory?.at(-1);if(last){const t=document.createElement('small');t.className='moodLast';t.textContent=(last.delta>0?'+':'')+last.delta+' · '+last.title;el.append(t)}
 panel.querySelector('.profileMoney')?.after(el);
};
/* Snapshot the actual result, including old event implementations and relatives. */
let moodBefore=null,moodResultExtra=null;
const moodModal=modal;modal=function(title,desc,kind){const c=moodModal(title,desc,kind);moodBefore=stage==='play'&&!result?new Map(eventPeople().map(([id,r])=>[id,{r,mood:mood(r),status:r?.status}])):null;return c};
const moodRenderResult=renderResult;
renderResult=function(c){if(moodResultExtra&&result)Object.assign(result,moodResultExtra);moodRenderResult(c);
 const p=c.parentElement.querySelector('.outcome'),b=p?.querySelector('button');if(!p||!b)return;
 for(const x of result?.happiness||[]){const row=document.createElement('div');row.className='delta';const a=document.createElement('span'),v=document.createElement('b');a.textContent='Счастье · '+x.name;v.textContent=(x.delta>0?'+':'')+x.delta;v.className=x.delta>0?'green':'red';row.append(a,v);p.insertBefore(row,b)}
 if(result?.later){const t=document.createElement('p');t.className='futureNote';t.textContent='Последствие: '+result.later;p.insertBefore(t,b)}
};
const moodFinish=finish;
finish=function(c,b,m,i,e,story,changes=[]){if(result)return;const q=family.pendingLife,actor=q?.id??'root',title=c.closest('.event')?.querySelector('h2')?.textContent||'Событие';
 const curr=moodPerson(actor),old=moodBefore?.get(actor);if(curr&&old&&!q?.pack&&!q?.drama){
  // Life scenes already author mood effects; arcs/career choices sometimes had none.
  if(mood(curr[1])===old.mood){if(q?.arc){const positive=!/отказ|не |пропуст|другой|другую/i.test(b.textContent);moodChange(curr[1],positive?7:-3)}else if(q?.rootCareer||q?.kind==='career'){if(i>0)moodChange(curr[1],6);else if(i<0)moodChange(curr[1],-3)}}
  const prior=old.mood,delta=mood(curr[1])-prior,paired=moodPair(actor,curr[1]);
  if(paired&&((q?.rootFamily===familyStart+2||q?.rootFamily===familyStart+3)||['married','child'].includes(q?.kind))&&delta>0){for(const id of paired.ids)if(id!==actor){const x=moodPerson(id);if(x)moodChange(x[1],Math.round(delta*.65))}}
  if(q?.scene!==undefined&&/семей|родных|родственник|близкими/i.test(title)&&delta!==0){for(const id of moodClose(actor,curr[1]).slice(0,4)){const x=moodPerson(id);if(x)moodChange(x[1],Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)*.35)))}}
 }
 checkGoals();
 const ds=[];if(moodBefore)for(const [id,x] of moodBefore){const d=mood(x.r)-x.mood;if(d){moodHistory(x.r,d,title);ds.push({name:personLabel(x.r),delta:d})}}
 const next=moodState().queue.filter(x=>x.createdAt===day&&x.id===actor).sort((a,b)=>a.due-b.due)[0];
 const follow=eventBook().scheduled.filter(x=>x.id===actor&&x.due>day).sort((a,b)=>a.due-b.due)[0];
 moodResultExtra={happiness:ds,later:q?.drama&&next?'Через '+Math.max(1,Math.round((next.due-day)/365))+' г. семья вернётся к этому решению.':q?.pack&&follow?'Возможное продолжение: '+(eventPack.find(x=>x.id===follow.event)?.title||'связанное событие')+'.':undefined};
 try{return moodFinish(c,b,m,i,e,story,changes)}finally{moodResultExtra=null;moodBefore=null}
};
function bereavement(id,r){for(const k of moodClose(id,r)){const p=moodPerson(k);if(p){const d=moodChange(p[1],-12);moodHistory(p[1],d,'Потеря близкого')}}}
const moodDeath=recordDeath;recordDeath=function(r,id){if(!r.dead)bereavement(id,r);return moodDeath(r,id)};
const moodFounderDeath=recordFounderDeath;recordFounderDeath=function(){if(!family.founderDead)bereavement('root',null);return moodFounderDeath()};
/* Family drama: deliberate, reversible paths; no recurring automatic punishment. */
const dramaTitles={goal:'Личная мечта',goalFollow:'Обещание не забыто',joy:'Удачный период',crisis:'Трудный период',workCrisis:'Разговор с руководителем',couple:'Супружеский конфликт',jealousy:'Причина для ревности',affair:'Тайна в отношениях',coupleFollow:'Разговор после ссоры',reconcile:'Возможность примирения',generations:'Разногласия поколений',inheritance:'Разговор о наследстве',familySecret:'Семейная тайна'};
function dramaOffer(id,r){
 const a=personAge(r),h=mood(r),g=activeGoal(id,r),pair=moodPair(id,r,true),candidates=[];
 const add=(drama,weight,extra={},period=1825)=>{const title=dramaTitles[drama],key='drama:'+drama+(drama==='goal'?':'+g.token:'');if(eventEligible(r,key,title,false,period,'person',drama==='goal'))candidates.push({key,title,weight,q:{id,drama,...extra}})};
 if(g.completed===null&&day>=g.offerAt)add('goal',4,{goal:g.token},730);
 if(h>=80&&a>=7)add('joy',2);
 if(h<40&&a>=7)add('crisis',h<20?5:3);
 if(h<20&&a>=18&&a<65&&salaryOf(r)>3000&&!employed(id))add('workCrisis',4);
 if(pair&&pair.owner[0]===id){
  const q={pairKey:pair.key,participants:pair.ids};const other=pair.spouse[1],low=Math.min(h,mood(other));
  if(pair.status==='married'){if(low<60||tension(pair)>=20)add('couple',low<40?5:2,q);if(low<45||tension(pair)>=25)add('jealousy',2,q);if(tension(pair)>=45)add('affair',1.5,q,3650)}
  if(pair.status==='divorced'&&day-(other.divorcedAt||0)>=1095)add('reconcile',2,q,1825);
 }
 const kids=eventChildren(id,r).filter(x=>!x.dead&&personAge(x)>=12);
 if(a>=30&&kids.length){const child=pick(kids);add('generations',2,{participants:[id,personId(child)]})}
 const adults=eventPeople().filter(([k,p])=>k!==id&&personAge(p)>=18);
 if(a>=60&&adults.length&&systems().properties.some(x=>x.owner===id)||a>=60&&adults.length&&systems().firms.some(x=>x.owner===id))add('inheritance',2,{participants:[id,adults[0][0]]});
 if(a>=25&&adults.length>=2)add('familySecret',.6,{participants:[id,adults[0][0]]},3650);
 if(!candidates.length)return null;return eventChooseWeighted(candidates)
}
const previousEventPick=eventPick;eventPick=function(id,r){
 const x=dramaOffer(id,r);if(x&&(Math.random()<(mood(r)<20?.35:mood(r)<40?.25:mood(r)>=80?.20:.14)))return x;return previousEventPick(id,r)||x
};
function renderDrama(q){
 const r=eventPerson(q.id),name=personLabel(r),ids=q.participants?.length?q.participants:[q.id],people=ids.map(id=>moodPerson(id)).filter(Boolean),pair=moodPair(q.id,r,true),g=activeGoal(q.id,r);
 active=-100;let text='',opts=[];
 const schedule=(drama,years)=>scheduleDrama({id:q.id,drama,pairKey:q.pairKey,participants:ids,goal:q.goal,createdAt:day},years);
 const all=(delta)=>{for(const [,p] of people)moodChange(p,delta)};
 const choice=(label,fn,cost=0)=>opts.push({label,fn,cost});
 const divorce=()=>{if(!pair||pair.status!=='married')return 'Разговор потерял актуальность.';pair.spouse[1].status='divorced';pair.spouse[1].divorcedAt=day;all(-14);for(const child of eventChildren(q.id,r))if(!child.dead)moodChange(child,-8);changeTension(pair,-30);familySignature='';return 'Супруги развелись. Дети остались в древе, бывшие супруги ведут отдельные домохозяйства.'};
 if(q.drama==='goal'||q.drama==='goalFollow'){
  const personal=['play','trip','memoir','familyTime'].includes(g.type);
  text=name+' мечтает: '+g.title+'. '+(q.drama==='goalFollow'?'Прошлое обещание вспомнили.':'Хочется сделать первый шаг.');
  const cost=g.type==='trip'?18000:g.type==='play'?1500:3500;
  choice('Поддержать · '+fmt(cost),()=>{if(personal){g.done=true}else if(g.type==='hobby'){profile(r).skill=clampStat(profile(r).skill+12)}else if(g.type==='studyPrep'){profile(r).intellect=clampStat(profile(r).intellect+10)}else{g.offerAt=day+365*3;profile(r).skill=clampStat(profile(r).skill+6)}moodChange(r,7);return personal?'Желание исполнено.':'Персонаж получил поддержку. Цель остаётся до её реального достижения.'},cost);
  choice(personal&&g.type!=='trip'?'Провести время вместе бесплатно':'Поддержать словами и составить план',()=>{if(personal&&g.type!=='trip')g.done=true;else if(g.type==='hobby')profile(r).skill=clampStat(profile(r).skill+5);else if(g.type==='studyPrep')profile(r).intellect=clampStat(profile(r).intellect+4);moodChange(r,4);g.offerAt=day+365*3;return 'Семья поддержала желание без лишних расходов.'});
  if(q.drama==='goal')choice('Пообещать вернуться через год',()=>{g.offerAt=day+365*3;schedule('goalFollow',1);return 'Персонаж запомнил обещание.'});
  choice('Отказать',()=>{moodChange(r,q.drama==='goalFollow'?-10:-7);g.offerAt=day+365*3;return q.drama==='goalFollow'?'Обещание не выполнено.':'Персонаж расстроился, но цель сохранилась.'});
 }else if(q.drama==='joy'){
  text=name+' чувствует себя уверенно и хочет попробовать что-то новое.';
  choice('Взяться за новый проект · '+Math.round(happinessChance(r,.7)*100)+'%',()=>{let chance=happinessChance(r,.7);if(Math.random()<chance){cash+=4500;moodChange(r,6);return 'Проект удался и принёс 4 500 ₽.'}moodChange(r,-3);return 'Проект не удался, зато появился опыт.'});
  choice('Насладиться спокойным временем',()=>{moodChange(r,4);return 'Хорошие дни подарили новые силы.'});
 }else if(q.drama==='crisis'){
  text=name+' тяжело переносит последнее время. Нужна поддержка, а не новые наказания.';
  choice('Устроить отдых · 3 000 ₽',()=>{moodChange(r,18);return 'Отдых помог восстановиться.'},3000);
  choice('Поговорить и изменить планы',()=>{moodChange(r,12);return 'Разговор помог пережить трудный период.'});
  choice('Оставить всё как есть',()=>{moodChange(r,-3);return 'Проблема остаётся, но выход всё ещё возможен.'});
 }else if(q.drama==='workCrisis'){
  text=name+' потерял интерес к работе. Руководитель предлагает обсудить нагрузку.';
  choice('Обсудить обязанности',()=>{moodChange(r,12);return 'Удалось договориться о более комфортной работе.'});
  choice('Попросить отпуск · 2 000 ₽',()=>{moodChange(r,18);return 'Небольшой отпуск помог отдохнуть.'},2000);
  choice('Уволиться',()=>{if(!employed(q.id))setJob(r,'Безработный',3000);moodChange(r,8);return 'Работа оставлена. Теперь нужно искать новое место.'});
  choice('Игнорировать разговор · 35% риск увольнения',()=>{if(Math.random()<.35&&!employed(q.id)){setJob(r,'Безработный',3000);moodChange(r,-8);return 'Руководитель решил прекратить сотрудничество.'}moodChange(r,-5);return 'Работа сохранена, но недовольство осталось.'});
 }else if(['couple','jealousy','affair','coupleFollow','reconcile'].includes(q.drama)){
  const other=pair?.spouse[1],names=pair?personLabel(pair.owner[1])+' и '+other.name:name;
  text={couple:names+' поссорились из-за планов на будущее.',jealousy:names+' столкнулись с недоверием и ревностью.',affair:'В отношениях '+names+' обнаружилась измена. Нужно решить, что делать дальше.',coupleFollow:'Прошёл год после ссоры. '+names+' возвращаются к нерешённой проблеме.',reconcile:names+' после развода хотят обсудить возможность снова быть вместе.'}[q.drama];
  if(q.drama==='reconcile'){
   choice('Попробовать восстановить отношения',()=>{if(pair?.status==='divorced'){pair.spouse[1].status='married';pair.spouse[1].since=day;changeTension(pair,-30);all(12);familySignature='';return 'Супруги снова вместе.'}return 'Отношения уже изменились.'});
   choice('Остаться в разводе',()=>{return 'Сохранили отдельную жизнь и уважение к детям.'});
  }else{
   choice('Спокойно поговорить',()=>{all(9);changeTension(pair,-25);return 'Супруги услышали друг друга, конфликт ослаб.'});
   choice('Семейная консультация · 5 000 ₽',()=>{all(16);changeTension(pair,-40);return 'Удалось восстановить доверие.'},5000);
   if(q.drama!=='coupleFollow')choice('Отложить разговор',()=>{all(-7);changeTension(pair,25);schedule('coupleFollow',1);return 'Проблема не исчезла. К ней вернутся через год.'});
   else choice('Продолжить жить порознь эмоционально',()=>{all(-8);changeTension(pair,20);return 'Доверие снизилось, конфликт не разрешён.'});
   if(q.drama!=='jealousy')choice('Развестись',divorce);
  }
 }else if(q.drama==='generations'){
  text=people.map(([,p])=>personLabel(p)).join(' и ')+' не согласны в вопросе будущего младшего поколения.';
  choice('Выслушать обе стороны',()=>{all(8);return 'В семье удалось найти общий язык.'});
  choice('Поддержать младшего',()=>{moodChange(r,-5);if(people[1])moodChange(people[1][1],12);return 'Младший родственник почувствовал поддержку.'});
  choice('Настаивать на решении старшего',()=>{moodChange(r,4);if(people[1])moodChange(people[1][1],-12);return 'Младший родственник почувствовал, что его не услышали.'});
 }else if(q.drama==='inheritance'){
  text='Родственники спорят, кому в будущем достанется семейное имущество.';
  choice('Обсудить интересы всех',()=>{all(8);return 'Семья договорилась обсуждать наследство открыто.'});
  choice('Назначить наследника: '+(people[1]?personLabel(people[1][1]):'родственник'),()=>{if(people[1]){profile(r).preferredHeir=people[1][0];moodChange(people[1][1],8);for(const id of moodClose(q.id,r).filter(id=>id!==people[1][0])){const x=moodPerson(id);if(x)moodChange(x[1],-6)}}return 'Выбран будущий наследник. При смерти владельца имущество перейдёт ему, если он жив и совершеннолетний.'});
  choice('Не обсуждать наследство',()=>{all(-3);return 'Разговор отложили.'});
 }else{
  text='Родственник признался, что скрывал долг в 15 000 ₽. Теперь семье нужно решить, как поступить.';
  choice('Погасить долг вместе · 15 000 ₽',()=>{all(9);eventFlags(r).secretDebtPaid=day;return 'Долг погашен. Родственники восстановили доверие.'},15000);
  choice('Договориться о самостоятельной выплате',()=>{all(2);eventFlags(r).secretDebtPlan=day;return 'Семья договорилась не оплачивать долг из общих денег.'});
  choice('Резко осудить родственника',()=>{all(-8);return 'Разговор превратился в семейную ссору.'});
 }
 const c=modal(dramaTitles[q.drama],text,'Для: '+people.map(([,p])=>personLabel(p)).join(', ')+' · '+(q.drama==='goal'||q.drama==='goalFollow'?'Амбиции':'Жизнь'));
 for(const o of opts){const b=buttonTo(c,o.label,()=>{if(result||!canPay(o.cost))return;const before=cash,oi=familyIncome(),oe=familyExpense();cash-=o.cost;const story=o.fn();
 if(q.token)moodState().queue=moodState().queue.filter(x=>x.token!==q.token);for(const [,p] of people)lifeLog(p,story);finish(c,b,cash-before,familyIncome()-oi,familyExpense()-oe,story)},o.cost>0&&cash<o.cost)}
 save()
}
const moodDispatch=dispatchEvent;dispatchEvent=function(q){return q.drama?renderDrama(q):moodDispatch(q)};
const moodShow=show;show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(family.pendingLife?.drama)return renderDrama(family.pendingLife);
 if(idx===undefined||idx===-100){const s=moodState();s.queue=s.queue.filter(q=>{
  const x=moodPerson(q.id);if(!x)return false;if(q.drama==='goalFollow'){const g=activeGoal(q.id,x[1]);return g.token===q.goal&&g.completed===null}
  if(q.drama==='coupleFollow'){const pair=moodPair(q.id,x[1]);return pair?.key===q.pairKey}return true});
  if(!family.pendingLife){const q=s.queue.filter(q=>q.due<=day).sort((a,b)=>a.due-b.due)[0];if(q){const x=moodPerson(q.id);return startEvent({q,key:'drama:'+q.drama,title:dramaTitles[q.drama]},q.id,x[1])}}
 }
 return moodShow(idx)
};

const originalHeirFor=heirFor;heirFor=function(id,r){const chosen=profile(r).preferredHeir,heir=moodPerson(chosen);return heir&&chosen!==id&&personAge(heir[1])>=18?chosen:originalHeirFor(id,r)};
