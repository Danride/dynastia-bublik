/* Career paths. All state is stored in the existing per-person progress object. */
const careerTracks=[
 {id:'medicine',field:'Медицина',required:'university',group:'Медицина',roles:[['Врач',80000],['Врач-специалист',115000],['Заведующий отделением',165000],['Главврач',225000]],firms:['clinic'],aliases:['Терапевт','Хирург','Стоматолог'],task:'сложный клинический случай'},
 {id:'it',field:'IT',group:'IT',roles:[['Младший программист',60000],['Программист',100000],['Ведущий программист',160000],['IT-директор',230000]],firms:['itfirm'],aliases:['Ведущий разработчик','Тестировщик','Системный администратор','Аналитик','Разработчик игр'],task:'срочный релиз программы'},
 {id:'finance',field:'Экономика',group:'Офис',roles:[['Младший бухгалтер',52000],['Бухгалтер',80000],['Главный бухгалтер',125000],['Финансовый директор',195000]],firms:['consulting'],aliases:['Экономист'],old:['Офис'],task:'аудит финансовой отчётности'},
 {id:'law',field:'Юриспруденция',required:'university',group:'Офис',roles:[['Младший юрист',65000],['Юрист',100000],['Ведущий юрист',150000],['Главный юрист',210000]],firms:['legal'],task:'сложный договор'},
 {id:'teaching',field:'Образование',required:'university',group:'Образование',roles:[['Учитель',55000],['Старший преподаватель',78000],['Завуч',105000],['Директор школы',150000]],firms:['schoolfirm'],aliases:['Репетитор','Преподаватель','Профессор'],task:'новая учебная программа'},
 {id:'building',field:'Строительство',group:'Строительство',roles:[['Помощник инженера',55000],['Инженер',90000],['Ведущий инженер',135000],['Главный инженер',195000]],firms:['construction'],aliases:['Прораб'],task:'сдача строительного проекта'},
 {id:'design',field:'Дизайн',group:'Творчество',roles:[['Младший дизайнер',50000],['Дизайнер',80000],['Ведущий дизайнер',120000],['Арт-директор',175000]],firms:['studio'],old:['Творчество'],aliases:['Аниматор'],task:'конкурс на дизайн-проект'},
 {id:'food',field:'Кулинария',group:'Общепит',roles:[['Помощник повара',42000],['Повар',65000],['Су-шеф',95000],['Шеф-повар',140000]],firms:['cafe','kiosk'],old:['Общепит'],task:'разработка нового меню'},
 {id:'mechanic',field:'Автомеханика',group:'Услуги',roles:[['Ученик автомеханика',45000],['Автомеханик',75000],['Старший механик',110000],['Главный механик',150000]],firms:['repair'],old:['Транспорт','Услуги'],task:'необычная неисправность автомобиля'},
 {id:'management',field:'Менеджмент',group:'Офис',roles:[['Младший менеджер',50000],['Менеджер',85000],['Руководитель отдела',130000],['Генеральный директор',210000]],firms:['shop','hotel'],old:['Бизнес','Офис'],task:'переговоры с крупным клиентом'},
 {id:'electric',field:'Электротехника',group:'Производство',roles:[['Помощник электрика',45000],['Электрик',75000],['Старший электрик',110000],['Начальник участка',160000]],firms:['service'],old:['Производство','Строительство'],task:'модернизация оборудования'},
 {id:'agriculture',field:'Сельское хозяйство',group:'Сельское хозяйство',roles:[['Помощник агронома',45000],['Агроном',70000],['Главный агроном',110000],['Управляющий хозяйством',155000]],firms:['farm'],aliases:['Фермер'],task:'планирование нового сезона'}
];
const careerById=id=>careerTracks.find(t=>t.id===id);
const careerFields=careerTracks.map(t=>t.field);
for(const e of educationCatalog){for(const t of careerTracks)if(e[0]==='university'||!t.required)if(!e[4].includes(t.field))e[4].push(t.field)}
// Keep old diplomas and existing jobs. Aliases only refer to previous game titles.
function careerJob(name){for(const t of careerTracks){const rank=t.roles.findIndex(x=>x[0]===name);if(rank>=0)return {t,rank}}
 for(const t of careerTracks){const i=t.aliases?.indexOf(name)??-1;if(i>=0)return {t,rank:0,legacy:true};}return null}
function careerDegrees(r,t){return profile(r).degrees.filter(d=>d.field===t.field||t.old?.includes(d.field))}
function careerQualified(r,t){return careerDegrees(r,t).some(d=>!t.required||d.type===t.required)}
function careerStatus(r){
 const p=profile(r);if(!p.career){const j=careerJob(jobOf(r));p.career={days:{},handled:{},retry:{},credits:{}};if(j&&!employed(personId(r)))p.career.days[j.t.id]=Math.min(730,Math.max(0,(p.experience||0)*30))}
 const c=p.career;c.days??={};c.handled??={};c.retry??={};c.credits??={};return c
}
function careerDays(r,t){return Math.floor((careerStatus(r).days[t.id]||0)+(careerStatus(r).credits[t.id]||0))}
function careerRealDays(r,t){return Math.floor(careerStatus(r).days[t.id]||0)}
function careerTime(days){const m=Math.max(0,Math.floor(days/30));return (m>=12?Math.floor(m/12)+' г. ':'')+(m%12)+' мес.'}
function careerLevel(r,t){const ds=careerDegrees(r,t);return ds.some(d=>d.type==='university')?3:ds.some(d=>d.type==='college')?2:ds.some(d=>d.type==='course')?1:0}
function careerPay(r,t,rank){return Math.round(t.roles[rank][1]*[.75,.85,.92,1][careerLevel(r,t)]/1000)*1000}
function careerNeed(r,t,rank){return [[0,1460,2920,5110],[0,1095,2555,4380],[0,913,2190,4015],[0,730,1825,3650]][careerLevel(r,t)][rank]}
function careerAllowed(r,t,rank){return personAge(r)>=18&&personAge(r)<65&&(!t.required||careerQualified(r,t))&&careerDays(r,t)>=careerNeed(r,t,rank)}
function careerChance(r,t,rank){return happinessChance(r,rank===0?[.68,.75,.80,.85][careerLevel(r,t)]:[.65,.68,.70,.72][careerLevel(r,t)])}
function careerCurrent(r){return employed(personId(r))?null:careerJob(jobOf(r))}
function careerTarget(r,t){const j=careerCurrent(r);if(j?.t===t&&!j.legacy)return j.rank<3?j.rank+1:null;return 0}
function careerCanApply(r,t,rank){return !employed(personId(r))&&careerAllowed(r,t,rank)&&careerTarget(r,t)===rank&&day>=(careerStatus(r).retry[t.id]||0)}
function careerDegreeKey(d){return d.type+':'+d.field}
function careerGraduate(r){
 const c=careerStatus(r);for(const d of profile(r).degrees){const key=careerDegreeKey(d);if(c.handled[key])continue;
 const ts=careerTracks.filter(t=>careerQualified(r,t)&&(d.field===t.field||t.old?.includes(d.field)));
 if(!ts.length){c.handled[key]=true;continue}
  return {key,tracks:ts.map(t=>t.id)}
 }return null
}
// One daily update per active professional, not per rendering. Specialisation is preserved after changing jobs.
const careerTimeline=timelineStep;timelineStep=function(n){
 careerTimeline(n);
 for(const [id,r] of personList()){
  if(personAge(r)<18||personAge(r)>=65)continue;
  const c=careerStatus(r),j=careerCurrent(r),staff=employed(id);const track=j?.t||(staff&&careerStaffTrack(staff.f,staff.slot));if(track&&salaryOf(r)>3000)c.days[track.id]=(c.days[track.id]||0)+n;
 }
};
// Ordinary job offers no longer bypass professional requirements.
const careerEligibleBase=eligibleJobs;eligibleJobs=function(r,a){if(a>=65||careerCurrent(r))return [];return careerEligibleBase(r,a).filter(j=>!careerJob(j.name))};
const careerWorkContext=workContext;workContext=function(r){const j=careerCurrent(r);return j?({medicine:'care',it:'tech',finance:'office',law:'office',teaching:'care',building:'manual',design:'creative',food:'food',mechanic:'manual',management:'office',electric:'manual',agriculture:'manual'}[j.t.id]):careerWorkContext(r)};
// Graduate events and promotions share the same persisted scheduler.
function careerOpportunity(id,r){
 if(personAge(r)<18||personAge(r)>=65||employed(id))return null;
 const j=careerCurrent(r);if(j){const rank=careerTarget(r,j.t);
 if(rank!==null&&careerCanApply(r,j.t,rank)&&eventEligible(r,'career:promotion:'+j.t.id+':'+rank,'Карьерный рост',false,365*2,'person',true))return {q:{id,careerAction:'apply',track:j.t.id,rank},key:'career:promotion:'+j.t.id+':'+rank,title:'Карьерный рост',weight:5};
 if(eventEligible(r,'career:project:'+j.t.id,'Профессиональный вызов',false,365*5,'person',true))return {q:{id,careerAction:'project',track:j.t.id},key:'career:project:'+j.t.id,title:'Профессиональный вызов',weight:3};
 if(eventEligible(r,'career:competition:'+j.t.id,'Предложение конкурентов',false,365*5,'person',true))return {q:{id,careerAction:'competition',track:j.t.id},key:'career:competition:'+j.t.id,title:'Предложение конкурентов',weight:2};
 }return null
}
const careerEventPick=eventPick;eventPick=function(id,r){
 const o=careerOpportunity(id,r);if(o&&Math.random()<(o.q.careerAction==='apply'?.22:.13))return o;
 return careerEventPick(id,r)||o
};
function careerStart(q,title){const r=eventPerson(q.id);return startEvent({q,key:'career:'+q.careerAction+':'+(q.track||q.degree||'basic'),title},q.id,r)}
function careerEvent(q){
 active=-100;const r=eventPerson(q.id),cstate=careerStatus(r),t=careerById(q.track),name=personLabel(r),actor='Для: '+name+' · Карьера';
 let c,options=[];
 const add=(label,fn)=>options.push([label,fn]);
 const hire=(track,rank)=>{if(!careerCanApply(r,track,rank))return 'Вакансия больше недоступна.';cstate.retry[track.id]=day+90;
  if(Math.random()>=careerChance(r,track,rank)){moodChange(r,-4);return 'Собеседование не пройдено. Повторить попытку можно через 3 месяца.'}
  const role=track.roles[rank],pay=careerPay(r,track,rank),old=careerCurrent(r);setJob(r,role[0],old?.t===track?Math.max(pay,salaryOf(r)):pay);moodChange(r,10);
  return 'Новая должность: '+role[0]+'. '+fmt(salaryOf(r))+'/мес.';
 };
 const apply=(track,rank)=>add(track.roles[rank][0]+' · '+fmt(careerPay(r,track,rank))+'/мес. · '+Math.round(careerChance(r,track,rank)*100)+'%',()=>hire(track,rank));
 if(q.careerAction==='graduate'){
  c=modal('Диплом получен',name+' завершил(а) обучение. Теперь доступны профильные вакансии.','Для: '+name+' · Образование');
  for(const key of q.tracks||[]){const track=careerById(key),j=careerCurrent(r);if(!track)continue;if(j?.t===track&&!j.legacy){const pay=careerPay(r,track,j.rank);if(pay>salaryOf(r))add('Подтвердить квалификацию · '+fmt(pay)+'/мес.',()=>{setJob(r,jobOf(r),pay);moodChange(r,5);return 'Диплом учтён работодателем. Зарплата: '+fmt(pay)+'/мес.'})}else if(careerCanApply(r,track,0))apply(track,0)}
  add('Сохранить текущую работу',()=> 'Диплом сохранён. Профильную работу можно найти в разделе «Карьера».');
 }else if(q.careerAction==='apply'&&t){
  c=modal(q.rank?'Карьерный рост':'Собеседование',name+' претендует на должность в сфере «'+t.field+'». Стаж: '+careerTime(careerRealDays(r,t))+'.',actor);
  if(careerCanApply(r,t,q.rank))apply(t,q.rank);
  add('Отложить',()=>{cstate.retry[t.id]=day+90;return 'Решение отложено. Вакансию можно попробовать снова через 3 месяца.'});
 }else if(q.careerAction==='basic'){
  c=modal('Поиск работы',name+' рассматривает обычную вакансию.',actor);
  const j=careerBasicJobs.find(z=>z.name===q.job);if(j&&personAge(r)>=18&&personAge(r)<65&&!employed(q.id))add(j.name+' · '+fmt(j.pay)+'/мес.',()=>{setJob(r,j.name,j.pay);moodChange(r,3);return 'Новая работа: '+j.name});
  add('Отказаться',()=> 'Работа не изменена.');
 }else if(q.careerAction==='project'&&t){
  const chance=happinessChance(r,.72);c=modal('Профессиональный вызов',name+': '+t.task+'. Руководство предлагает взять ответственность за результат.',actor);
  add('Возглавить работу · '+Math.round(chance*100)+'%',()=>{if(careerCurrent(r)?.t!==t)return 'Проект больше недоступен.';if(Math.random()<chance){const bonus=Math.round(salaryOf(r)*.2);cash+=bonus;cstate.credits[t.id]=(cstate.credits[t.id]||0)+90;moodChange(r,8);return 'Проект успешен. Премия '+fmt(bonus)+' и преимущество к квалификации (3 месяца).'}moodChange(r,-6);return 'Проект не удался. Зарплата сохранена.'});
  add('Помочь коллегам',()=>{moodChange(r,3);return 'Команда справилась своими силами.'});
  add('Отказаться',()=> 'Руководство передало задачу другому сотруднику.');
 }else if(q.careerAction==='competition'&&t){
  const chance=happinessChance(r,.65);c=modal('Предложение конкурентов',name+' получил(а) предложение от другой компании в той же отрасли.',actor);
  add('Обсудить зарплату · '+Math.round(chance*100)+'%',()=>{if(careerCurrent(r)?.t!==t)return 'Предложение больше недоступно.';if(Math.random()<chance){const j=careerCurrent(r),old=salaryOf(r),cap=Math.max(old,Math.round(careerPay(r,t,j.rank)*1.25));const next=Math.min(cap,Math.round(old*1.12));setJob(r,jobOf(r),next);moodChange(r,6);return next>old?'Зарплата увеличена до '+fmt(next)+'/мес. Стаж сохранён.':'Условия уже на верхней границе должности. Стаж сохранён.'}moodChange(r,-3);return 'Переговоры не удались.'});
  add('Остаться',()=> 'Текущая работа сохранена.');
 }else{c=modal('Карьера','Предложение больше недоступно.',actor);add('Продолжить',()=> 'Без изменений.')}
 // Resolved events must reconstruct even when their job/degree has already changed.
 if(result){buttonTo(c,result.choice,()=>{});return}
 for(const [label,fn] of options)buttonTo(c,label,()=>{if(result)return;const money=cash,i=familyIncome(),e=familyExpense();const story=fn();if(q.degree)cstate.handled[q.degree]=true;lifeLog(r,story);familySignature='';finish(c,{textContent:label},cash-money,familyIncome()-i,familyExpense()-e,story)});
 save()
}
const careerDispatch=dispatchEvent;dispatchEvent=function(q){return q.careerAction?careerEvent(q):careerDispatch(q)};
const careerShow=show;show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(family.pendingLife?.careerAction)return careerEvent(family.pendingLife);
 if((idx===undefined||idx===-100)&&!family.pendingLife){
  for(const [id,r] of eventPeople()){if(personAge(r)<18||personAge(r)>=65||employed(id))continue;const g=careerGraduate(r);if(g)return careerStart({id,careerAction:'graduate',degree:g.key,tracks:g.tracks},'Диплом получен')}
 }
 return careerShow(idx)
};
const careerBasicJobs=[{name:'Сборщик заказов',pay:32000},{name:'Курьер',pay:30000},{name:'Кассир',pay:34000},{name:'Колл центр',pay:36000},{name:'Разнорабочий',pay:40000},{name:'Продавец',pay:38000},{name:'Бариста',pay:40000},{name:'Слесарь',pay:55000}];
educationTabs.push(['career','Карьера','business']);
const careerEduMenu=educationMenu;educationMenu=function(id='root',tab='overview'){
 if(tab!=='career'){careerEduMenu(id,tab);if(tab==='overview'){const c=document.querySelector('.managementUI .choices');const choices=personList();const actual=choices.find(x=>x[0]===id)||choices[0];if(c&&actual&&personAge(actual[1])>=18)c.append(buttonTo(document.createDocumentFragment(),'Карьера и вакансии',()=>educationMenu(actual[0],'career')))}return}
 careerMenu(id)
};
function careerMenu(id='root',selected){
 const people=personList();const person=people.find(x=>x[0]===id)||people[0];const u=managementPanel('Образование','education',educationTabs,'career',tab=>educationMenu(person?.[0],tab));
 u.heading('Карьера');if(!person){u.note('Нет живых персонажей.');return}id=person[0];const r=person[1],j=careerCurrent(r),age=personAge(r),assigned=employed(id);
 u.select('Персонаж',people.map(([i,x])=>[i,personLabel(x)+' · '+personAge(x)+' лет']),id,i=>careerMenu(i));
 u.hero('Текущая работа',jobOf(r)||'Нет работы',fmt(salaryOf(r))+'/мес.'+(j?' · стаж '+careerTime(careerRealDays(r,j.t)):''),'business');
 if(age<18||age>=65){u.note(age<18?'Поиск работы с 18 лет.':'Персонаж на пенсии.');return}
 if(assigned){u.note('Персонаж работает в семейном предприятии. Чтобы искать другую работу, сначала освободите его должность.');return}
 const t=careerById(selected)||j?.t||careerTracks.find(t=>careerQualified(r,t))||careerTracks[0];
 u.select('Профессиональное направление',careerTracks.map(t=>[t.id,t.field+(careerQualified(r,t)?' · диплом':'')]),t.id,k=>careerMenu(id,k));
 const qualification=careerQualified(r,t),required=t.required&&!qualification;
 const ent=u.item('diploma',qualification?'Профильное образование':'Без профильного диплома',required?'Требуется университет':qualification?['','Курсы: ускоряют продвижение','Колледж: ускоряет продвижение','Университет: самый быстрый рост'][careerLevel(r,t)]:'Можно начать без диплома, но продвижение займёт дольше');
 u.row(ent,'Оплата от полной ставки',[75,85,92,100][careerLevel(r,t)]+'%');
 if(!qualification)u.actions(ent,[u.button('Выбрать обучение',()=>educationMenu(id,'programs'),{icon:'education'})]);
 const target=careerTarget(r,t),state=careerStatus(r);
 for(let rank=0;rank<t.roles.length;rank++){
  const name=t.roles[rank][0],pay=careerPay(r,t,rank),owned=j?.t===t&&!j.legacy&&j.rank===rank,need=careerNeed(r,t,rank),wait=Math.max(0,need-careerDays(r,t)),cool=Math.max(0,(state.retry[t.id]||0)-day);
  const e=u.item('business',name,fmt(pay)+'/мес.',owned?'Текущая':rank===target?'Следующая':'');
  if(rank>0){u.row(e,'Требуемый стаж',careerTime(need));if(state.credits[t.id])u.row(e,'Зачёт за проекты',careerTime(state.credits[t.id]));}
  if(owned)continue;
  if(rank===target){if(required)u.row(e,'Условие','Высшее образование');else if(wait)u.meter(e,100*careerDays(r,t)/need,'Осталось '+careerTime(wait));else if(cool)u.row(e,'Повторная попытка',Math.ceil(cool/30)+' мес.');else if(careerCanApply(r,t,rank))u.actions(e,[u.button((rank?'Просить повышение':'Откликнуться')+' · '+Math.round(careerChance(r,t,rank)*100)+'%',()=>careerStart({id,careerAction:'apply',track:t.id,rank},rank?'Карьерный рост':'Собеседование'),{primary:true})])}
 }
 u.section('Смена работы без образования');
 const basic=u.item('search','Обычные вакансии','Подработка и рабочие профессии');const sel=document.createElement('select');sel.className='mgField';sel.setAttribute('aria-label','Обычные вакансии');for(const j of careerBasicJobs.filter(z=>z.name!==jobOf(r)))sel.add(new Option(j.name+' · '+fmt(j.pay)+'/мес.',j.name));basic.append(sel);u.actions(basic,[u.button('Откликнуться',()=>careerStart({id,careerAction:'basic',job:sel.value},'Поиск работы'),{disabled:!sel.options.length})]);
 const firm=u.item('business','Семейный бизнес',t.firms.map(k=>firmCatalog.find(f=>f[0]===k)?.[1]).filter(Boolean).join(', '));u.actions(firm,[u.button('К предприятиям',()=>businessMenu('businesses'))]);
}
const careerProfileDraw=drawStats;drawStats=function(){careerProfileDraw();const panel=$('statsPanel'),r=relativeRecord();if(panel.hidden||personAge(r)<18)return;const b=document.createElement('button');b.className='profileAction';b.innerHTML=iconUI('business')+' Карьера';b.onclick=()=>educationMenu(personId(r),'career');panel.querySelector('.profileAction')?.after(b)};
// Business catalog expands with paths for each educational direction.
const careerFirms=[
 ['clinic','Частная клиника',3600000,200000,670000,['Управляющий','Врач','Администратор']],
 ['itfirm','IT-компания',1800000,100000,480000,['Руководитель','Программист','Программист']],
 ['consulting','Консалтинг',1100000,65000,285000,['Управляющий','Бухгалтер','Аналитик']],
 ['legal','Юридическая фирма',1450000,85000,340000,['Управляющий','Юрист','Помощник']],
 ['schoolfirm','Частная школа',2600000,145000,500000,['Директор','Учитель','Учитель']],
 ['construction','Строительная компания',2800000,135000,530000,['Управляющий','Инженер','Мастер']],
 ['service','Электросервис',950000,55000,265000,['Управляющий','Электрик','Мастер']],
 ['farm','Фермерское хозяйство',1950000,105000,405000,['Управляющий','Агроном','Работник']]
];
for(const d of careerFirms){d[3]=monthlyCost(d[3]);firmCatalog.push(d)}
function careerBusinessBonus(f){
 let output=0,saving=0;for(const [slot,id] of Object.entries(f.staff||{})){if(externalWorker(f,id))continue;const r=eventPerson(id);if(id==='root'?family.founderDead:!r||r.dead)continue;
 if(careerTracks.some(t=>t.firms.includes(f.type)&&careerQualified(r,t)))output+=.10;
 if(careerQualified(r,careerById('finance'))||(+slot===0&&careerQualified(r,careerById('management'))))saving+=.10;
 }return {output:Math.min(.25,output),saving:Math.min(.10,saving)}
}
const careerFirmNumbers=firmNumbers;firmNumbers=function(f){const n=careerFirmNumbers(f),b=careerBusinessBonus(f);const gross=Math.round(n.gross*(1+b.output)),cost=Math.round(n.cost*(1-b.saving));return {...n,gross,cost,net:gross-cost-n.wages,educationBonus:b}}

function careerStaffTrack(f,slot){
 const role=firmType(f)[5][slot]||'Помощник';
 if(+slot===0)return careerById('management');
 if(role==='Бухгалтер'||role==='Аналитик'&&f.type==='consulting')return careerById('finance');
 return careerTracks.find(t=>t.firms.includes(f.type)&&(
 t.roles.some(x=>x[0]===role)||({clinic:'Врач',itfirm:'Программист',legal:'Юрист',schoolfirm:'Учитель',construction:'Инженер',service:'Электрик',farm:'Агроном',repair:'Мастер'}[f.type]===role)));
}
function careerFirmEligible(f,slot,r){
 const t=careerStaffTrack(f,slot);return !t?.required||careerQualified(r,t);
}
const careerAssign=assignEmployee;assignEmployee=function(f,slot,id){const r=eventPerson(id);if(id!=='root'&&!r||!careerFirmEligible(f,slot,r))return false;careerStatus(r);return careerAssign(f,slot,id)};

// Randomly generated adults in regulated occupations have their matching credential.
const careerCandidate=makeCandidate;makeCandidate=function(g,a){
 const r=careerCandidate(g,a),j=careerJob(r.job);
 if(j?.t.required){r.progress??={};r.progress.degrees=[{type:j.t.required,field:j.t.field}]}
 return r
};
