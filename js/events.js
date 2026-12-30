/* Three independent authored story arcs; decisions schedule later chapters. */
const arcs={
 art:[
 {title:'Первые рисунки',text:'Ребёнок увлёкся рисованием. Поддержать интерес?',choices:[['Купить материалы',-2500,1,'В семье поддержали увлечение рисованием.'],['Рисовать вместе',0,1,'Ребёнок начал рисовать вместе с родными.'],['Не развивать увлечение',0,0,'Увлечение осталось случайным.']]},
 {title:'Конкурс рисунков',text:'Прошло пять лет. Навыки рисования пригодились: школьный конкурс принимает работы.',choices:[['Отправить работу',0,2,'Работа отмечена жюри; появилась возможность учиться дизайну.'],['Оплатить подготовку',-3500,2,'Подготовка помогла выступить на конкурсе.'],['Пропустить конкурс',0,0,'Конкурс пропущен.']]},
 {title:'Путь дизайнера',text:'После школы опыт и портфолио открывают место на творческом направлении.',choices:[['Поступить в колледж',0,3,'Начато платное обучение дизайну.'],['Выбрать другую профессию',0,0,'Творческий путь оставлен как увлечение.']]}
 ],
 music:[
 {title:'Первые ноты',text:'Ребёнку стало интересно играть музыку.',choices:[['Купить инструмент',-7000,1,'Начались занятия музыкой.'],['Заниматься в школьном кружке',0,1,'Ребёнок записался в музыкальный кружок.'],['Не записывать',0,0,'Музыкальные занятия не начались.']]},
 {title:'Первое выступление',text:'После нескольких лет занятий пригласили выступить на городском празднике.',choices:[['Выступить',2000,2,'Первое выступление принесло гонорар.'],['Отказаться',0,0,'Выступление не состоялось.']]},
 {title:'Работа со звуком',text:'После школы знакомые предлагают оплачиваемую работу в студии.',choices:[['Принять работу',0,3,'Получена работа звукорежиссёра.'],['Отказаться',0,0,'Музыка осталась увлечением.']]}
 ],
 tech:[
 {title:'Любопытный конструктор',text:'Ребёнок пытается собрать устройство из деталей.',choices:[['Купить конструктор',-2500,1,'Началось увлечение техникой.'],['Собрать из старых деталей',0,1,'Ребёнок собрал первое устройство.'],['Не продолжать',0,0,'Проект остался незаконченным.']]},
 {title:'Школьное изобретение',text:'Спустя несколько лет появился шанс представить собственное устройство на выставке.',choices:[['Участвовать',3000,2,'Проект получил приз и рекомендацию.'],['Отказаться',0,0,'Проект остался дома.']]},
 {title:'Техническая специальность',text:'Рекомендация с выставки помогает поступить на специальность в IT.',choices:[['Поступить в колледж',0,3,'Начато платное обучение IT.'],['Выбрать другое направление',0,0,'Решено искать другой путь.']]}
 ]
};
contextScenes.push(
 ['trait:Амбициозный','Собеседование мечты','Появилась возможность пройти собеседование на более ответственную должность.',[['Подготовить портфолио',0,2,0,0,0,8],['Отказаться',0,0,0,0,0,0]]],
 ['trait:Ленивый','Удобная подработка','Знакомый предлагает несложную разовую работу на дому.',[['Выполнить заказ',4500,0,0,0,0,2],['Отказаться',0,0,0,0,0,0]]],
 ['trait:Щедрый','Сбор для соседей','Соседи собирают средства на ремонт общей площадки.',[['Внести 3000 ₽',-3000,0,0,0,0,0],['Помочь делом',0,0,0,0,0,2]]],
 ['trait:Жадный','Семейная распродажа','Дома скопились неиспользуемые вещи.',[['Продать ненужное',5000,0,0,0,0,0],['Оставить всё',0,0,0,0,0,0]]],
 ['trait:Трудолюбивый','Сложное поручение','Появился шанс выполнить дополнительный заказ.',[['Взяться за заказ',6000,0,0,0,0,5],['Отказаться',0,0,0,0,0,0]]],
 ['married','Годовщина свадьбы','Наступила памятная дата. Пара может устроить праздник.',[['Ужин вдвоём',-3500,0,0,0,0,0],['Домашний вечер',0,0,0,0,0,0]]],
 ['parent','Семейный выходной','Дети предложили вместе сходить на выставку.',[['Купить билеты',-2200,0,0,0,0,0],['Погулять вместе',0,0,0,0,0,0]]],
 ['property','Проверка квартиры','В принадлежащем семье доме пришло время проверить трубы и проводку.',[['Вызвать специалиста',-4200,0,0,0,0,0],['Осмотреть самостоятельно',0,0,0,0,0,2]]],
 ['school','Первый школьный день','Сегодня ребёнок впервые идёт в школу.',[['Проводить с родными',0,0,0,0,0,0],['Купить школьный набор',-1800,0,0,0,0,0]]],
 ['senior','Передача опыта','Младшие родственники интересуются семейными ремёслами.',[['Показать своё ремесло',0,0,0,0,0,2],['Рассказать семейную историю',0,0,0,0,0,0]]]
);
const permanentTitles=new Set(['Первое слово','Первый друг','Неожиданное наследство','Первый школьный день']);
const cooldownGlobal=730,cooldownPerson=1460;
function eventMemory(r){return profile(r).eventMemory??={}}
function availableEvent(r,key,title,once=false,personalOnly=false,period=cooldownPerson){
 const m=eventMemory(r),prev=m[key],global=systems().eventDates??={};
 return !(prev!==undefined&&(once||day-prev<period))&&(personalOnly||global[title]===undefined||day-global[title]>=cooldownGlobal)
}
function rememberEvent(r,key,title){eventMemory(r)[key]=day;(systems().eventDates??={})[title]=day}
function contextCandidates(id,r,age){
 const p=profile(r),s=systems(),emp=employed(id),firm=emp?.f||s.firms.find(f=>f.owner===id);
 let tags=age<3?['baby']:age<7?['child']:age<18?['school','hobby','interest:'+p.interest]:['hobby','interest:'+p.interest,'trait'];
 if(age>=65)tags.push('senior');
 if(age>=18){tags.push('trait:'+p.trait);const partner=r?(r.spouse||(r.inlaw?descendants().find(x=>x.spouse===r):null)):family.partner;if(partner&&(partner.status==='married'||r?.status==='married')||id==='p'&&r.status==='married')tags.push('married');if((r?r.children:family.children)?.length)tags.push('parent');if(s.properties.some(a=>a.owner===id))tags.push('property')}
 if(age>=18&&age<65){const w=workContext(r);if(w&&!emp)tags.push(w,w,w);if(p.study)tags.push('study','study');if(firm)tags.push('firm','firm');if(ownedHome(householdId(r))||s.housing[householdId(r)])tags.push('home')}
 return contextScenes.flatMap((e,i)=>{if(!tags.includes(e[0])||age<1&&e[1]==='Первое слово'||e[1]==='Первый школьный день'&&age!==7||e[1]==='Слишком тесно'&&householdPeople(householdId(r)).length<=housingInfo(householdId(r)).capacity||!availableEvent(r,'ctx:'+i,e[1],permanentTitles.has(e[1])))return [];return Array(tags.filter(t=>t===e[0]).length).fill({id,context:i,firm:firm?.id})})
}
function storyOffer(id,r){
 const p=profile(r),a=personAge(r),m=p.arc;
 if(m&&m.next>0&&m.next<3&&day>=m.due&&(m.next!==2||a>=18))return {id,arc:m.type,chapter:m.next};
 if(!m&&r&&a>=4&&a<=12){const type=p.interest==='Музыка'?'music':p.interest==='Техника'?'tech':'art';return {id,arc:type,chapter:0}}
 return null
}
function showArc(q){
 active=-100;const r=eventPerson(q.id),p=profile(r),e=arcs[q.arc][q.chapter],c=modal(e.title,e.text,'История · '+personLabel(r));
 for(const [label,m,next,story] of e.choices){
 const quote=q.chapter===2&&next===3&&q.arc!=='music'?educationProgram('college',q.arc==='art'?'Дизайн':'IT'):null;
 const costText=quote?' · '+fmt(quote.price)+' за программу · ≈ '+fmt(tuitionMonthly(quote))+'/мес.':'';
 const b=buttonTo(c,label+costText+(m?' · '+signedRub(m):''),()=>{
 if(result||!canPay(-m)||(quote&&cash<0))return;const oldExpenses=familyExpense();cash+=m;let di=0;
 if(q.chapter===0){p.interest={art:'Рисование',music:'Музыка',tech:'Техника'}[q.arc];p.arc={type:q.arc,next:next||3,due:day+1825}}
 else if(q.chapter===1){p.arc.next=next||3;p.arc.due=Math.max(day,r.born+18*365)}
 else{p.arc.next=3;if(next===3){if(q.arc==='music'){const before=salaryOf(r);setJob(r,'Звукорежиссёр',48000);di=48000-before}else if(!p.study){startEducation(r,'college',quote.field)}}}
 lifeLog(r,story);familySignature='';finish(c,b,m,di,familyExpense()-oldExpenses,story+(quote?' Полная стоимость — '+fmt(quote.price)+'.':''))
 },(!canPay(-m)||quote&&cash<0)||(q.chapter===2&&next===3&&q.arc!=='music'&&!!p.study))}
 save()
}
const previousExpenseUI=expenseRows;expenseRows=function(r){let rows=previousExpenseUI(r),p=profile(r);return p.study?.freeUntil>day?rows.filter(([name])=>name!=='Обучение'):rows};
const oldShow=show;
function dispatchNew(q,key,title,r){rememberEvent(r,key,title);family.pendingLife=q;return oldShow()}
show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(idx!==undefined&&idx!==-100)return oldShow(idx);
 if(family.pendingLife){const q=family.pendingLife;if(q.arc)return showArc(q);if(q.care&&!result){delete family.pendingLife}else return oldShow()}
 const people=personList();family.eventTurns??={};const known=people.filter(([id])=>family.eventTurns[id]!==undefined);const baseline=known.length?Math.min(...known.map(([id])=>family.eventTurns[id])):0;for(const [id] of people)family.eventTurns[id]??=baseline;
 const due=people.map(([id,r])=>({id,r,q:storyOffer(id,r)})).filter(x=>x.q&&x.q.chapter>0);
 if(due.length){const x=due.sort((a,b)=>profile(a.r).arc.due-profile(b.r).arc.due)[0];family.pendingLife=x.q;family.eventTurns[x.id]=(family.eventTurns[x.id]||0)+1;return showArc(x.q)}
 const min=Math.min(...people.map(([id])=>family.eventTurns[id]||0));
 const order=people.map(x=>({x,t:Math.random()})).sort((a,b)=>family.eventTurns[a.x[0]]-family.eventTurns[b.x[0]]||a.t-b.t).map(o=>o.x);
 for(const [id,r] of order){
  const age=personAge(r),p=profile(r),q=storyOffer(id,r);
  const mark=()=>{family.eventTurns[id]=Math.max(min,family.eventTurns[id]||0)+1};
  if(q&&q.chapter===0){mark();family.pendingLife=q;return showArc(q)}
  const ch=r?r.chain:chain;if(age>=7&&ch&&day>=ch.due){mark();return dispatchNew({id,legacy:specialStart+6},'legacy:'+ (specialStart+6),'Старая встреча',r)}
  // Family transitions have personal cooldowns, never suppressed by another branch.
  if(age>=18&&Math.random()<.30){
    if(id==='root'){const f=familyEvent();if(f!==undefined&&availableEvent(r,'family:'+f,familyTitles[f-familyStart],false,true,365)){mark();rememberEvent(r,'family:'+f,familyTitles[f-familyStart]);return legacyShow(f)}}
    else if(!r.inlaw&&id!=='p'){const offer=relativeOffer(id,r,1,age);if(offer&&availableEvent(r,'special:'+offer.kind,offer.title,false,true,365)){mark();return dispatchNew(offer,'special:'+offer.kind,offer.title,r)}}
  }
  if(age>=18&&age<65&&Math.random()<.12&&availableEvent(r,'career','Предложение работы',false,true,1095)&&!employed(id)){
    if(id==='root'&&eligibleJobs(r,age).some(j=>j.name!==job&&j.pay<=Math.max(45000,income*1.65))){mark();rememberEvent(r,'career','Предложение работы');return legacyShow(careerId)}
    if(r){const offer=relativeOffer(id,r,6,age);if(offer){mark();return dispatchNew(offer,'career',offer.title,r)}}
  }
  const ctx=contextCandidates(id,r,age);
  if(ctx.length&&(age<7||Math.random()<.58)){mark();const x=pick(ctx);return dispatchNew(x,'ctx:'+x.context,contextScenes[x.context][1],r)}
  const pool=lifeScenes.flatMap((e,i)=>age>=Math.max(7,e[1])&&!(e[2]==='Комфортное жильё'&&(ownedHome(householdId(r))||systems().housing[householdId(r)]))&&availableEvent(r,'life:'+i,e[2],permanentTitles.has(e[2]))?[i]:[]);
  if(age>=7&&Math.random()<.30){const cats=[0,1,2,3,4,6],i=sharedLegacyPick(id,r,age,pick(cats));if(i!==undefined&&(i<specialStart||i===specialStart+5)&&availableEvent(r,'legacy:'+i,events[i][1],permanentTitles.has(events[i][1])||i===specialStart+5)){mark();return dispatchNew({id,legacy:i},'legacy:'+i,events[i][1],r)}}
  if(pool.length){mark();const i=pick(pool);return dispatchNew({id,scene:i},'life:'+i,lifeScenes[i][2],r)}
  if(ctx.length){mark();const x=pick(ctx);return dispatchNew(x,'ctx:'+x.context,contextScenes[x.context][1],r)}
 }
 // No eligible event: do not violate cooldowns just to fill an empty window.
 save()
};

new MutationObserver(()=>{for(const b of document.querySelectorAll('#eventStack .choices button'))if(b.disabled&&/Реклама/.test(b.textContent))b.classList.add('adOption')}).observe($('eventStack'),{childList:true,subtree:true});
