/* Dynasty & business systems expansion */
const _personListBase=personList;
personList=function(){
 const rows=_personListBase().filter(([id,r])=>id==='root'?!family.founderDead:!r?.dead);
 return rows;
};
const _familyIncomeBase=familyIncome,_familyExpenseBase=familyExpense;
familyIncome=function(){return personList().reduce((n,[id,r])=>n+effectiveSalary(r)+assetsIncome(r),0)};
familyExpense=function(){return personList().reduce((n,[id,r])=>n+livingCost(r),0)};
const _effectiveSalaryBase=effectiveSalary;
effectiveSalary=function(r){if(!r&&family.founderDead)return 0;if(r?.dead)return 0;return _effectiveSalaryBase(r)};
function heirFor(id,r){
 const spouse=r?.spouse&&!r.spouse.dead?r.spouse:(id==='root'&&family.partner&&!family.partner.dead&&family.partner.status==='married'?family.partner:null);
 if(spouse)return personId(spouse);
 const kids=(r?.children||family.children||[]).filter(x=>!x.dead&&ageOf(x)>=18).sort((a,b)=>a.born-b.born);
 return kids[0]?personId(kids[0]):(personList().find(([pid,pr])=>pid!=='root'&&personAge(pr)>=18)?.[0]||'root');
}
function inheritAssets(from,to){
 const sys=systems();
 for(const a of sys.properties)if(a.owner===from)a.owner=to;
 for(const f of sys.firms)if(f.owner===from)f.owner=to;
 for(const f of sys.firms)for(const [slot,worker] of Object.entries(f.staff))if(worker===from)delete f.staff[slot];
 if(sys.housing[from]&&!sys.housing[to])sys.housing[to]=sys.housing[from];
 if(from==='root')sys.root.inheritedBy=to;
}
function recordDeath(r,id){
 if(r.dead)return;
 const heir=heirFor(id,r);r.dead=true;r.died=day;r.heir=heir;
 if(r.job!=='Покойный')r.lastOccupation=r.job;
 r.job='Покойный';r.pay=0;
 inheritAssets(id,heir);
 logLife(r,'Умер(ла) в возрасте '+ageOf(r)+' лет. Имущество перешло наследнику.');
 family.history??=[];family.history.push({day,text:r.name+' умер(ла). Наследник: '+(eventPerson(heir)?.name||personName)+'.'});
}
function recordFounderDeath(){
 if(family.founderDead)return;
 const heir=heirFor('root',null);family.founderDead=true;family.founderDied=day;family.heir=heir;
 const oldJob=job;job='Покойный';income=0;
 inheritAssets('root',heir);
 for(const f of systems().firms)for(const [slot,id] of Object.entries(f.staff))if(id==='root')releaseEmployee(f,slot);
 family.history??=[];family.history.push({day,text:personName+' умер(ла) в возрасте '+(baseAge+Math.floor(day/365))+' лет. Династия продолжилась. Наследник: '+(eventPerson(heir)?.name||'родственник')+'.'});
 save();
}
const _dynastyStepBase=dynastyStep;
dynastyStep=function(){
 if(day>=(family.nextCheck||0)){
  family.nextCheck=day+30;
  if(!family.founderDead){
   const a=personAge(null);
   if(a>=65&&job!=='Пенсионер'){job='Пенсионер';income=22000;family.history??=[];family.history.push({day,text:personName+' вышел(ла) на пенсию.'})}
   if(a>=80){const chance=a>=105?1:Math.min(.18,.0015*Math.pow(1.48,a-80));if(Math.random()<chance)recordFounderDeath()}
  }
  for(const r of descendants()){
   if(r.dead)continue;
   initRelative(r);
   const a=ageOf(r);
   if(a>=65&&r.job!=='Пенсионер'){r.job='Пенсионер';r.pay=22000;logLife(r,'Выход на пенсию');}
   if(a>=80){const chance=a>=105?1:Math.min(.18,.0015*Math.pow(1.48,a-80));if(Math.random()<chance)recordDeath(r,personId(r))}
  }
  if(family.partner&&!family.partner.dead){
   const r=family.partner,a=ageOf(r);
   if(a>=65&&r.job!=='Пенсионер'){r.job='Пенсионер';r.pay=22000;logLife(r,'Выход на пенсию')}
   if(a>=80){const chance=a>=105?1:Math.min(.18,.0015*Math.pow(1.48,a-80));if(Math.random()<chance)recordDeath(r,'p')}
   if(r.dead){r.status='widowed';family.widowed=true}
  }
 }
};
const _drawLifeBase=draw;
draw=function(){_drawLifeBase();if(family.founderDead){$('job').textContent='Покойный · династия продолжается';$('age').textContent='Умер(ла) · наследник: '+(eventPerson(family.heir)?.name||'родственник')}};
const _businessMenuBase=businessMenu;
businessMenu=function(){
 const s=systems(),c=menu('Бизнес','Предприятия семьи и их ежемесячная прибыль.');
 const owned=s.firms,totals=owned.reduce((a,f)=>{const n=firmNumbers(f);a.gross+=n.gross;a.cost+=n.cost+n.wages;a.net+=n.net;return a},{gross:0,cost:0,net:0});
 sectionTo(c,'Сводка');
 noteTo(c,'Предприятий: '+owned.length+' · Выручка: '+fmt(totals.gross)+' ₽/мес. · Расходы: '+fmt(totals.cost)+' ₽/мес.');
 const sum=document.createElement('div');sum.className='businessSummary';sum.innerHTML='<b>Чистая прибыль</b><strong>'+signedRub(totals.net)+' ₽/мес.</strong>';c.append(sum);
 sectionTo(c,'Мои предприятия');
 if(!owned.length)noteTo(c,'Пока нет бизнеса. Выберите предприятие ниже.');
 for(const f of owned){const d=firmType(f),n=firmNumbers(f),card=document.createElement('div');card.className='businessCard';const title=document.createElement('b');title.textContent=d[1]+' · уровень '+f.level;const info=document.createElement('small');info.textContent='Выручка '+fmt(n.gross)+' · расходы '+fmt(n.cost+n.wages);const profit=document.createElement('strong');profit.textContent=signedRub(n.net)+' ₽/мес.';card.append(title,info,profit);c.append(card);buttonTo(c,'Управлять',()=>firmMenu(f.id))}
 sectionTo(c,'Купить бизнес');
 for(const d of firmCatalog){const card=document.createElement('div');card.className='businessCard';const title=document.createElement('b');title.textContent=d[1];const info=document.createElement('small');info.textContent='Покупка '+fmt(d[2])+' ₽ · содержание '+fmt(d[3])+' ₽/мес. · выручка до '+fmt(d[4])+' ₽/мес.';const staff=document.createElement('small');staff.textContent='Рабочих мест: '+d[5].length;card.append(title,info,staff);c.append(card);buttonTo(c,'Купить · '+fmt(d[2])+' ₽',()=>{if(!canSpend(d[2]))return;transact(d[2],()=>s.firms.push({id:++s.serial,type:d[0],owner:family.founderDead?(family.heir||'root'):'root',level:1,reputation:85,staff:{}}));save();businessMenu()},!canSpend(d[2]))}
 buttonTo(c,'Назад',assetsMenu);
};
const _showLifeBase=show;
function familyWideEvent(){
 const alive=personList().filter(([id,r])=>id!=='root'||!family.founderDead);
 if(alive.length<2)return false;
 const pool=[
  {title:'Семейный праздник',text:'Родственники предлагают собраться всем вместе.',opts:[['Устроить праздник · 8 000 ₽',-8000,'Семья собралась за одним столом.'],['Скромный вечер',-1500,'Провели спокойный вечер дома.'],['Отложить',0,'Встречу перенесли.']]},
  {title:'Помощь старшему поколению',text:'Пожилому родственнику нужна помощь с бытовыми делами.',opts:[['Нанять помощника · 5 000 ₽',-5000,'Родственнику организовали помощь.'],['Помочь своими силами',-1000,'Семья распределила заботы.'],['Не вмешиваться',0,'Родственник справляется самостоятельно.']]},
  {title:'Семейное решение о переезде',text:'Семья выросла, и нынешнего жилья становится мало.',opts:[['Начать копить',-2000,'Семья создала отдельный накопительный план.'],['Пока остаться',0,'Переезд отложен.']]},
  {title:'Успех младшего поколения',text:'Один из детей или внуков добился важного результата. Родные хотят отметить это.',opts:[['Подарить памятный подарок · 3 000 ₽',-3000,'Успех отметили семейным подарком.'],['Поздравить дома',0,'Родные поддержали друг друга.']]}
 ];
 const e=pool[Math.floor(Math.random()*pool.length)],c=modal(e.title,e.text,'Событие всей семьи');
 for(const [label,delta,story] of e.opts)buttonTo(c,label,()=>{cash+=delta;family.history??=[];family.history.push({day,text:story});$('eventStack').replaceChildren();syncPause();draw();save()},delta<0&&cash< -delta);
 return true;
}
show=function(idx){
 if(idx===undefined&&stage==='play'&&!$('eventStack').children.length){
  family.nextWideEvent??=day+365+Math.floor(Math.random()*365);
  if(day>=family.nextWideEvent){family.nextWideEvent=day+365+Math.floor(Math.random()*365);if(Math.random()<.72&&familyWideEvent())return}
 }
 return _showLifeBase(idx);
};
