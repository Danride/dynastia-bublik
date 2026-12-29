// Personal plans live with the character. Only consequential choices interrupt time.
const intentOf=r=>profile(r).initiative??={};
const intentFields={'Техника':['it','mechanic','electric'],'Рисование':['design','building'],'Музыка':['design','management'],'Садоводство':['agriculture','building'],'Чтение':['finance','it'],'Спорт':['management','mechanic'],'Кулинария':['food','management']};
function aspiration(r){
 const p=profile(r),s=intentOf(r);
 if(!s.track){
  const pool=intentFields[p.interest]||['it','management'];
  s.track=careerCurrent(r)?.t.id||pick(pool);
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
  const a=personAge(r);if(a<18||a>=65||employed(id))continue;
  const p=profile(r),s=intentOf(r),j=careerCurrent(r),state=careerStatus(r);
  if(!p.study&&!p.degrees.length&&!s.wish&&day>=(s.nextStudy||0)&&(a<=22||s.nextStudy||a<50&&Math.random()<(p.trait==='Амбициозный'?.05:.012))){
   aspiration(r);s.wish='study';s.since=day
  }
  if(!s.wish&&a>=23&&householdId(r)===id&&!ownedHome(id)&&!systems().housing[id]&&day>=(s.moveAfter||0)){
   const net=familyIncome()-familyExpense()+housingInfo(id).cost;
   const homes=propertyCatalog.filter(d=>d[3]>=householdPeople(id).length&&d[5]<=net&&cash>=d[5]*3&&d[5]!==housingInfo(id).cost);
   if(homes.length&&(a<25||householdPeople(id).length>housingInfo(id).capacity)){s.wish='move';s.home=homes[0][0];s.since=day}
  }
  if(day<(s.searchAfter||0))continue;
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
  const b=buttonTo(c,label,()=>{if(result)return;const before=cash,oi=familyIncome(),oe=familyExpense();const story=fn();delete s.wish;s.last=story;s.lastDay=day;lifeLog(r,story);finish(c,b,cash-before,familyIncome()-oi,familyExpense()-oe,story)},disabled);
  const x=document.createElement('small');x.textContent=detail;b.append(x);b.classList.add('intentOption')
 }
 if(study){
  for(const type of ['course','college','university']){
   const e=educationCatalog.find(x=>x[0]===type);if(!e[4].includes(t.field))continue;
   option(type==='course'?'Курсы':e[1],e[2]/30+' мес. · '+fmt(e[3])+'/мес. · остаток '+signedRub(net-e[3]),()=>{p.study={type,field:t.field,end:day+e[2]};delete s.nextStudy;moodChange(r,type==='university'?10:6);return 'Начало обучения — '+t.field+'. После выпуска появится предложение о работе.'})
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
   if(personAge(r)>=65||personAge(r)<18||(s.wish==='study'?(profile(r).study||profile(r).degrees.length):(householdId(r)!==id||ownedHome(id)||systems().housing[id]||cash<propertyCatalog.find(h=>h[0]===s.home)[5]))){delete s.wish;return false}return true
  }).sort((a,b)=>intentOf(a[1]).since-intentOf(b[1]).since);
  if(pending.length){const [id,r]=pending[0],s=intentOf(r);systems().nextIntent=day+150;return startEvent({q:{id,intent:s.wish,track:s.track,home:s.home},key:'initiative:'+s.wish,title:s.wish==='study'?'Планы на учёбу':'Время переехать'},id,r)}
 }
 return intentShow(idx)
};
const intentStats=drawStats;drawStats=function(){intentStats();const panel=$('statsPanel');if(panel.hidden)return;const r=relativeRecord(),s=intentOf(r),p=profile(r);
 const line=p.study?'Учится · '+p.study.field:s.wish==='study'?'Планирует учёбу · '+aspiration(r).field:s.wish==='move'?'Подбирает жильё':personAge(r)>=18&&personAge(r)<65&&salaryOf(r)<=3000?'Ищет работу':s.last&&day-s.lastDay<365?s.last:'';
 if(line){const el=document.createElement('div');el.className='intentLine';el.textContent=line;panel.querySelector('.profileHeading')?.after(el)}
};
