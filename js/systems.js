/* V31: семейные активы, образование, характер и контекст. */
const propertyCatalog=[
 ['room','Комната',650000,2,2500,10000,8500],
 ['flat','Однокомнатная квартира',1450000,3,4500,21000,17000],
 ['flat2','Двухкомнатная квартира',2350000,5,6500,30000,25000],
 ['flat3','Трёхкомнатная квартира',3600000,7,8500,39000,33000],
 ['house','Частный дом',5200000,9,13000,50000,42000],
 ['villa','Большой семейный дом',9500000,14,23000,80000,68000]
];
const firmCatalog=[
 ['kiosk','Кофейный киоск',190000,26000,115000,['Управляющий','Бариста']],
 ['repair','Мастерская',320000,37000,145000,['Управляющий','Мастер']],
 ['shop','Магазин у дома',550000,68000,240000,['Управляющий','Продавец','Кассир']],
 ['studio','Дизайн-студия',750000,65000,260000,['Руководитель','Дизайнер','Менеджер']],
 ['cafe','Семейное кафе',1250000,115000,340000,['Управляющий','Повар','Официант']],
 ['hotel','Мини-отель',3200000,200000,620000,['Управляющий','Администратор','Работник отеля']]
];
const educationCatalog=[
 ['college','Колледж',720,6500,['Торговля','Общепит','Строительство','Производство','Транспорт','Услуги','Творчество','IT','Медицина']],
 ['university','Университет',1440,14500,['IT','Медицина','Образование','Офис','Творчество','Строительство','Бизнес','Транспорт','Сельское хозяйство']],
 ['course','Профессиональные курсы',180,4500,['Торговля','Общепит','Строительство','Производство','Транспорт','Услуги','IT','Творчество','Интернет','Офис','Сельское хозяйство','Бизнес']]
];
/* Recurring tariffs are increased once at load time. Saved base amounts remain intact. */
for(const d of propertyCatalog){d[4]=monthlyCost(d[4]);d[5]=monthlyCost(d[5])}
for(const d of educationCatalog)d[3]=monthlyCost(d[3]);
for(const d of firmCatalog)d[3]=monthlyCost(d[3]);
const traitList=['Амбициозный','Ленивый','Щедрый','Жадный','Трудолюбивый','Творческий','Спокойный','Экономный','Добрый'];
const traitRules={'Амбициозный':{cost:1.04,exp:1.35},'Ленивый':{cost:1,exp:.65},'Щедрый':{cost:1.15,exp:1},'Жадный':{cost:.82,exp:1},'Трудолюбивый':{cost:1,exp:1.3},'Творческий':{cost:1.08,exp:1.1},'Спокойный':{cost:.95,exp:1},'Экономный':{cost:.86,exp:1},'Добрый':{cost:1.06,exp:1}};
function systems(){return family.systems??={serial:0,properties:[],housing:{},firms:[],root:{},recent:[]}}
function personId(r){return !r?'root':r===family.partner?'p':initRelative(r).uid}
function personList(){return [['root',null],...(family.partner?[['p',family.partner]]:[]),...descendants().map(r=>[initRelative(r).uid,r])]}
function personAge(r){return r?ageOf(r):baseAge+Math.floor(day/365)}
function personLabel(r){return r?r.name:personName}
function jobOf(r){return r?r.job:job}
function salaryOf(r){return r?(r.pay||0):income}
function setJob(r,j,pay){if(r){r.job=j;r.pay=pay}else{job=j;income=pay}}
function clampStat(n){return Math.max(0,Math.min(100,n))}
function profile(r){let s=systems(),p=r?(r.progress??={}):s.root;p.trait??=r?.trait||pick(traitList);if(!traitRules[p.trait])p.trait=pick(traitList);if(r)r.trait=p.trait;p.interest??=pick(['Рисование','Спорт','Музыка','Техника','Чтение','Кулинария','Садоводство']);p.intellect??=35+Math.floor(Math.random()*31);p.skill??=0;p.degrees??=[];p.experience??=0;p.lastJob??=jobOf(r)||'';return p}
function householdId(r){if(r&&personAge(r)<18){let parent=descendants().find(x=>x.children?.includes(r));return parent?householdId(parent):'root'}return personId(householdOwner(r))}
function householdPeople(id){return personList().filter(([k,r])=>householdId(r)===id).map(([k,r])=>r)}
function ownedHome(id){return systems().properties.find(a=>a.use==='home'&&a.owner===id)}
function housingInfo(id){let a=ownedHome(id),rent=systems().housing[id];if(a){let d=propertyCatalog.find(x=>x[0]===a.type);return {label:d[1]+' · своё жильё',capacity:d[3],cost:d[4]}}if(rent){let d=propertyCatalog.find(x=>x[0]===rent);if(d)return {label:d[1]+' · аренда',capacity:d[3],cost:d[5]}}let r=eventPerson(id),age=personAge(r),l=housingLedger(r),old=l.housing||0;return old===5000?{label:'Собственная квартира (старое сохранение)',capacity:4,cost:monthlyCost(5000)}:old>=20000||age>=25?{label:'Арендованная квартира',capacity:3,cost:monthlyCost(old>=20000?Math.min(40000,old):20000)}:{label:'У родителей',capacity:2,cost:0}}
// Monthly spending is deterministic within a calendar month, including after reload.
// One persisted seed per person keeps relatives' shopping habits independent.
const variableExpenseRates={'Еда':.15,'Одежда':.40,'Проезд':.20,'Развлечения':.35,'Уход за собой':.25};
function gameDate(d=day){return new Date(Date.UTC(2027,0,1+d))}
function expenseMonth(d=day){const date=gameDate(d);return date.getUTCFullYear()*12+date.getUTCMonth()}
function monthlyExpenseFactor(p,label,month=expenseMonth()){
 const variation=variableExpenseRates[label];if(!variation)return 1;
 p.expenseSeed??=Math.floor(Math.random()*4294967296);
 let x=(p.expenseSeed^Math.imul(month,0x9e3779b1)^Math.imul(Object.keys(variableExpenseRates).indexOf(label)+1,0x85ebca6b))>>>0;
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);x=(x^(x>>>16))>>>0;
 return 1+variation*(x/4294967295*2-1);
}
const previousRows=expenseRows;
expenseRows=function(r){let id=personId(r),h=householdId(r),p=profile(r),rows=previousRows(r).filter(([n])=>!['Коммунальные услуги','Аренда','У родителей (временно)','Жильё (оплачивает супруг)'].includes(n));let rules=traitRules[p.trait];rows=rows.map(([n,v])=>[n,['Еда','Одежда','Развлечения','Уход за собой'].includes(n)?Math.round(v*rules.cost):v]);const month=expenseMonth();rows=rows.map(([n,v])=>[n,Math.round(monthlyCost(v)*monthlyExpenseFactor(p,n,month))]);if(id===h){let hi=housingInfo(h);rows.push([hi.label,hi.cost]);}else if(personAge(r)>=18)rows.push(['Жильё (общий бюджет)',0]);if(p.study)rows.push(['Обучение',educationCatalog.find(e=>e[0]===p.study.type)[3]]);else if(personAge(r)>=7&&personAge(r)<18)rows.push(['Школа',monthlyCost(personAge(r)<12?2200:3500)]);for(let a of systems().properties)if(a.owner===id&&a.use!=='home'){let d=propertyCatalog.find(x=>x[0]===a.type);rows.push(['Содержание: '+d[1],d[4]])}for(let f of systems().firms)if(f.owner===id){let b=firmNumbers(f);rows.push(['Расходы: '+firmType(f)[1],b.cost+b.wages])}return rows};
function firmType(f){return firmCatalog.find(d=>d[0]===f.type)}
function firmRolePay(f,i){return Math.round((i===0?30000:24000)*(1+.12*(f.level-1)))}
function externalWorker(f,id){return f.externalStaff?.[id]||null}
function firmNumbers(f){
 let d=firmType(f),slots=d[5].length+(f.level-1),quality=0,wages=0,count=0;
 for(let [i,id] of Object.entries(f.staff||{})){
  let hire=externalWorker(f,id);
  if(hire){quality+=hire.quality||1.08;wages+=firmRolePay(f,+i);count++;continue}
  let r=eventPerson(id);if(id!=='root'&&!r)continue;
  let p=profile(r);quality+=(.7+p.skill/200+p.intellect/350)*statMultiplier(r);wages+=firmRolePay(f,+i);count++;
 }
 let rate=count?Math.min(1.25,quality/slots):0,gross=Math.round(d[4]*(1+.65*(f.level-1))*rate*(f.reputation/100)),cost=Math.round(d[3]*(1+.30*(f.level-1)));
 return {gross,cost,wages,net:gross-cost-wages,count,slots};
}
function validFirmSlot(f,slot){return Number.isInteger(+slot)&&+slot>=0&&+slot<firmType(f)[5].length+f.level-1&&!f.staff[slot]}
function hireExternal(f,slot){
 if(!validFirmSlot(f,slot))return false;
 const names=['Артём','Анна','Дмитрий','Мария','Илья','Софья','Михаил','Полина','Максим','Елена','Никита','Дарья','Роман','Алина','Олег','Виктория','Иван','Юлия'];
 const id='external-'+(++systems().serial);
 const name=names[Math.floor(Math.random()*names.length)];
 (f.externalStaff??={})[id]={name,quality:1.08};
 f.staff[slot]=id;
 return true;
}
function assetsIncome(r){let id=personId(r);return systems().properties.filter(a=>a.owner===id&&a.use==='rent').reduce((n,a)=>n+propertyCatalog.find(d=>d[0]===a.type)[6],0)+systems().firms.filter(f=>f.owner===id).reduce((n,f)=>n+firmNumbers(f).gross,0)}
const originalFamilyIncome=familyIncome;
familyIncome=function(){return originalFamilyIncome()+personList().filter(([id,r])=>id==='root'||id!=='p'||r.status==='married').reduce((n,[id,r])=>n+assetsIncome(r),0)};
function employed(id){for(let f of systems().firms)for(let [slot,worker] of Object.entries(f.staff))if(worker===id)return {f,slot:+slot};return null}
function assignEmployee(f,slot,id){if(!validFirmSlot(f,slot)||employed(id))return false;let r=eventPerson(id);if(id!=='root'&&!r)return false;if(!adultChoices().some(([pid,person])=>pid===id&&personAge(person)<65))return false;let p=profile(r);p.beforeFirm={job:jobOf(r),pay:salaryOf(r)};f.staff[slot]=id;setJob(r,firmType(f)[5][slot]||'Помощник',firmRolePay(f,slot));return true}
function releaseEmployee(f,slot){let id=f.staff[slot];if(!id)return;if(externalWorker(f,id)){delete f.externalStaff[id];delete f.staff[slot];return}let r=eventPerson(id);if(id==='root'||r){let p=profile(r),old=p.beforeFirm;setJob(r,old?.job||'Безработный',old?.pay??3000);delete p.beforeFirm}delete f.staff[slot]}
function educationName(r){let p=profile(r),age=personAge(r);if(age<3)return 'Раннее детство';if(age<7)return 'Дошкольник';if(age<18)return 'Школа · '+Math.min(11,age-6)+' класс';return p.degrees.length?p.degrees.map(d=>educationCatalog.find(e=>e[0]===d.type)[1]+' ('+d.field+')').join(', '):'Среднее образование'}
function eligibleJobs(r,age){let p=profile(r);return careerPool(age).filter(j=>{if(j.group==='Бизнес')return false;if(j.group==='Медицина'&&j.rank>=3||j.group==='Образование'&&j.rank>=1||j.name==='Юрист'||j.name==='Пилот')return p.degrees.some(d=>d.type==='university'&&d.field===j.group);if(j.rank>=2&&['IT','Медицина','Строительство','Офис','Производство','Транспорт'].includes(j.group))return p.degrees.some(d=>d.field===j.group)||p.experience>=36;return true})}
function timelineStep(n){let s=systems();for(let a of s.properties){let r=eventPerson(a.owner);if(a.owner!=='root'&&!r){a.owner='root';if(a.use==='home')a.use='empty'}else if(a.use==='home'&&householdId(r)!==a.owner){let h=householdId(r);if(!ownedHome(h)){a.owner=h;delete s.housing[h]}else a.use='empty'}}let people=personList(),counts={};for(let [id,r] of people){let h=householdId(r);counts[h]=(counts[h]||0)+1}for(let [id,r] of people){let p=profile(r),a=personAge(r),v=r?ensureStats(r):stats,now=jobOf(r)||'';if(p.lastJob!==now){p.skill=Math.round(p.skill*.5);p.lastJob=now}if(a>=65&&!employed(id)&&jobOf(r)!=='Пенсионер')setJob(r,'Пенсионер',22000);if(a>=18&&a<65&&salaryOf(r)>3000&&now!=='Пенсионер'){let rate=traitRules[p.trait].exp;p.experience+=n/30;p.skill=Math.min(100,p.skill+n/60*rate)}if(a>=7&&a<18){p.intellect=Math.min(100,p.intellect+n/110);}if(p.study){p.intellect=Math.min(100,p.intellect+n/75);if(day>=p.study.end){let d=p.study;p.degrees.push({type:d.type,field:d.field});p.study=null;p.skill=Math.min(100,p.skill+12);v[2]=clampStat(v[2]+12);lifeLog(r,'Завершено обучение: '+educationCatalog.find(x=>x[0]===d.type)[1]+' · '+d.field)}}}
 for(let f of s.firms){for(let [slot,id] of Object.entries(f.staff)){if(externalWorker(f,id))continue;let r=eventPerson(id);if((id!=='root'&&!r)||personAge(r)>=65){releaseEmployee(f,slot);if(id==='root'||r)setJob(r,'Пенсионер',22000);}else setJob(r,firmType(f)[5][slot]||'Помощник',firmRolePay(f,+slot))}}}
function lifeLog(r,t){if(r)logLife(r,t);else{family.history??=[];family.history.push({day,text:personName+': '+t})}}
function managementClose(){ $('eventStack').replaceChildren();syncPause();save();familySignature='';draw() }
function menu(title,description,kind='Семья'){return modal(title,description,kind)}
function buttonTo(c,label,fn,disabled=false){let b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;c.append(b);return b}
function noteTo(c,text){let el=document.createElement('p');el.className='systemNote';el.textContent=text;c.append(el)}
function sectionTo(c,title){let el=document.createElement('h3');el.className='systemSection';el.textContent=title;c.append(el)}
function selectTo(c,options,value){let s=document.createElement('select');for(let [id,label] of options)s.add(new Option(label,id));s.value=value??options[0]?.[0];c.append(s);return s}
function adultChoices(){return personList().filter(([id,r])=>personAge(r)>=18&&(id!=='p'||r.status==='married')&&!(r?.inlaw&&r.status!=='married'))}
function householdChoices(){return adultChoices().filter(([id,r])=>householdId(r)===id)}
function canSpend(n){return cash>=n}
function transact(n,fn){if(!canSpend(n))return;cash-=n;fn();familySignature='';save();draw()}
function assetsMenu(){let c=menu('Управление семьёй','Баланс: '+fmt(cash));buttonTo(c,'Недвижимость',()=>housingMenu());buttonTo(c,'Семейный бизнес',()=>businessMenu());buttonTo(c,'Образование',()=>educationMenu());buttonTo(c,'Закрыть',managementClose)}
function housingMenu(id='root'){let c=menu('Недвижимость','Баланс: '+fmt(cash)+' · выбирайте жильё для каждой ветви.');let opts=householdChoices();if(!opts.some(x=>x[0]===id))id=opts[0]?.[0]||'root';let select=selectTo(c,opts.map(([i,r])=>[i,personLabel(r)]),id);select.onchange=()=>housingMenu(select.value);let s=systems(),hi=housingInfo(id),occupants=householdPeople(id).length;noteTo(c,hi.label+' · '+occupants+'/'+hi.capacity+' чел. · '+fmt(hi.cost)+'/мес.'+(occupants>hi.capacity?' · Мало места.':''));sectionTo(c,'Ваше имущество');let list=s.properties.filter(a=>a.owner===id);if(!list.length)noteTo(c,'Пока нет купленных объектов.');for(let a of list){let d=propertyCatalog.find(x=>x[0]===a.type);noteTo(c,d[1]+' · '+({home:'семья живёт',rent:'сдаётся',empty:'пустует'})[a.use]+' · содержание '+fmt(d[4])+'/мес.'+(a.use==='rent'?' · доход '+fmt(d[6])+'/мес.':''));if(a.use!=='home')buttonTo(c,'Заселиться',()=>{let prev=ownedHome(id);if(prev)prev.use='empty';a.use='home';delete s.housing[id];save();draw();housingMenu(id)});if(a.use!=='rent')buttonTo(c,'Сдать за '+fmt(d[6])+'/мес.',()=>{a.use='rent';save();draw();housingMenu(id)},a.use==='home');if(a.use==='rent')buttonTo(c,'Прекратить сдачу',()=>{a.use='empty';save();draw();housingMenu(id)});buttonTo(c,'Продать за '+fmt(d[2]*.8),()=>{if(confirm('Продать '+d[1]+'?')){cash+=Math.round(d[2]*.8);s.properties=s.properties.filter(x=>x!==a);save();draw();housingMenu(id)}})}
 sectionTo(c,'Рынок жилья');for(let d of propertyCatalog){noteTo(c,d[1]+' · '+d[3]+' мест · содержание '+fmt(d[4])+'/мес.');buttonTo(c,'Купить · '+fmt(d[2]),()=>{transact(d[2],()=>{s.properties.push({id:++s.serial,type:d[0],owner:id,use:'empty'});lifeLog(eventPerson(id),'Куплена недвижимость: '+d[1])});housingMenu(id)},!canSpend(d[2]));buttonTo(c,'Снять · '+fmt(d[5])+'/мес. (залог '+fmt(d[5])+')',()=>{transact(d[5],()=>{let prev=ownedHome(id);if(prev)prev.use='empty';s.housing[id]=d[0]});housingMenu(id)},!canSpend(d[5])||s.housing[id]===d[0])}buttonTo(c,'Назад',assetsMenu)}
function businessMenu(){let c=menu('Семейный бизнес','Баланс: '+fmt(cash)+' · пустующие предприятия несут расходы.');let s=systems();sectionTo(c,'Ваши предприятия');if(!s.firms.length)noteTo(c,'Пока нет предприятий.');for(let f of s.firms){let d=firmType(f),n=firmNumbers(f);buttonTo(c,d[1]+' · ур. '+f.level+' · '+signedRub(n.net)+'/мес.',()=>firmMenu(f.id))}sectionTo(c,'Открыть предприятие');for(let d of firmCatalog){noteTo(c,d[1]+' · '+d[5].length+' рабочих места · потенциальная выручка '+fmt(d[4])+'/мес.');buttonTo(c,'Купить · '+fmt(d[2]),()=>{transact(d[2],()=>s.firms.push({id:++s.serial,type:d[0],owner:family.founderDead?(family.heir||'root'):'root',level:1,reputation:85,staff:{}}));businessMenu()},!canSpend(d[2]))}buttonTo(c,'Назад',assetsMenu)}
function firmMenu(id){let f=systems().firms.find(o=>o.id===id);if(!f)return businessMenu();let d=firmType(f),n=firmNumbers(f),c=menu(d[1],'Уровень '+f.level+' · репутация '+f.reputation+'%');noteTo(c,'Выручка '+fmt(n.gross)+' · содержание '+fmt(n.cost)+' · зарплаты '+fmt(n.wages)+' · прибыль '+signedRub(n.net)+'/мес.');for(let i=0;i<d[5].length+f.level-1;i++){let title=d[5][i]||'Помощник',worker=f.staff[i];sectionTo(c,title+' · '+fmt(firmRolePay(f,i))+'/мес.');if(worker){noteTo(c,personLabel(eventPerson(worker)));buttonTo(c,'Снять с должности',()=>{releaseEmployee(f,i);save();draw();firmMenu(id)})}else{let opts=adultChoices().filter(([pid,r])=>personAge(r)<65&&!employed(pid));if(opts.length){let sel=selectTo(c,opts.map(([pid,r])=>[pid,personLabel(r)+' · '+jobOf(r)]));buttonTo(c,'Назначить',()=>{assignEmployee(f,i,sel.value);save();draw();firmMenu(id)})}else noteTo(c,'Нет свободных взрослых родственников.')}}let cost=Math.round(d[2]*.65*f.level);if(f.level<4)buttonTo(c,'Улучшить до '+(f.level+1)+' · '+fmt(cost),()=>{transact(cost,()=>{f.level++});firmMenu(id)},!canSpend(cost));buttonTo(c,'Продать · '+fmt(d[2]*(.7+.3*(f.level-1))),()=>{if(confirm('Продать предприятие? Сотрудники вернутся к прежним занятиям.')){for(let k of Object.keys(f.staff))releaseEmployee(f,k);cash+=Math.round(d[2]*(.7+.3*(f.level-1)));systems().firms=systems().firms.filter(x=>x!==f);save();draw();businessMenu()}});buttonTo(c,'Назад',businessMenu)}
function educationMenu(id='root'){let c=menu('Образование','Выберите направление обучения.');let opts=personList();if(!opts.some(x=>x[0]===id))id='root';let sel=selectTo(c,opts.map(([i,r])=>[i,personLabel(r)+' · '+personAge(r)+' лет']),id);sel.onchange=()=>educationMenu(sel.value);let r=eventPerson(id),p=profile(r);noteTo(c,educationName(r)+' · '+p.interest);if(p.study){let e=educationCatalog.find(x=>x[0]===p.study.type);noteTo(c,e[1]+' · '+p.study.field+' · осталось '+Math.max(0,Math.ceil((p.study.end-day)/30))+' мес. · '+(p.study.freeUntil>day?'Стипендия: 0 ₽/мес. ещё '+Math.ceil((p.study.freeUntil-day)/30)+' мес.':fmt(e[3])+'/мес.'));buttonTo(c,'Прекратить обучение',()=>{p.study=null;save();draw();educationMenu(id)})}else if(personAge(r)>=18&&personAge(r)<65){for(let e of educationCatalog){sectionTo(c,e[1]+' · '+Math.round(e[2]/30)+' мес. · '+fmt(e[3])+'/мес.');let fields=e[4].filter(f=>!p.degrees.some(d=>d.type===e[0]&&d.field===f));if(!fields.length)continue;let field=selectTo(c,fields.map(f=>[f,f]));buttonTo(c,'Поступить',()=>{p.study={type:e[0],field:field.value,end:day+e[2]};lifeLog(r,'Начато обучение: '+e[1]+' · '+field.value);save();draw();educationMenu(id)})}}else noteTo(c,personAge(r)<18?'Школьное образование развивается автоматически с возраста 7 лет.':'Профессиональное обучение завершено.');buttonTo(c,'Назад',assetsMenu)}
const contextScenes=[
 ['trade','Нетерпеливый покупатель','Покупатель требует вернуть товар без чека.',[['Разобраться спокойно',0,0,-3,4,0,3],['Позвать управляющего',0,0,0,0,0,1],['Накричать',0,0,-2,-7,-5,0]]],
 ['trade','Инвентаризация','В конце смены обнаружилась недостача.',[['Пересчитать вручную',0,0,-12,4,3,7],['Сообщить начальнику',0,0,-3,0,5,3],['Скрыть ошибку',0,0,0,-5,-8,0]]],
 ['delivery','Потерянный адрес','Заказ оформлен на адрес, которого нет на карте.',[['Связаться с клиентом',0,0,-5,3,3,5],['Вернуть заказ',0,0,0,-3,0,1],['Искать весь район',0,0,-15,2,2,3]]],
 ['office','Сложный звонок','Клиент уже двадцать минут спорит из-за услуги.',[['Спокойно помочь',0,0,-9,4,3,6],['Передать коллеге',0,0,0,-2,0,1],['Попросить перерыв',0,0,7,1,0,0]]],
 ['manual','Нестандартная поломка','На работе сломался инструмент, сроки поджимают.',[['Освоить новый инструмент',0,0,-10,3,0,8],['Попросить помощь',0,0,-3,2,2,3],['Остановить работу',0,0,5,-4,0,0]]],
 ['manual','Сверхурочная смена','Бригада просит помочь закончить работу.',[['Остаться за премию',3500,0,-15,2,0,5],['Отказаться',0,0,5,-1,0,0],['Найти замену',0,0,-2,3,4,2]]],
 ['food','Необычный заказ','Посетитель просит приготовить блюдо, которого нет в меню.',[['Попробовать рецепт',0,0,-9,5,0,8],['Предложить замену',0,0,-2,2,2,3],['Отказать',0,0,0,-2,0,0]]],
 ['tech','Ошибка в проекте','Перед сдачей обнаружена серьёзная ошибка.',[['Исправить и написать тесты',0,0,-15,5,0,10],['Обсудить сроки',0,0,-3,1,2,3],['Сдать как есть',0,0,0,-8,-6,0]]],
 ['creative','Свобода творчества','Заказчик хочет необычный проект без готового примера.',[['Сделать эксперимент',2500,0,-8,8,0,7],['Подготовить варианты',0,0,-5,3,0,5],['Отказаться',0,0,0,-3,0,0]]],
 ['care','Трудный день','Подопечному нужна дополнительная поддержка.',[['Выслушать и помочь',0,0,-8,5,6,6],['Обратиться к коллегам',0,0,-3,2,2,3],['Взять паузу',0,0,7,-1,0,0]]],
 ['child','Башня из подушек','Ребёнок построил огромную башню в комнате.',[['Построить вместе',0,0,-3,10,2,2],['Попросить убрать',0,0,0,-4,0,1],['Устроить конкурс',0,0,-5,8,0,3]]],
 ['child','Первый друг','Ребёнок хочет пригласить нового друга домой.',[['Разрешить',0,0,-2,8,2,1],['Отложить встречу',0,0,0,-4,0,0],['Встретиться в парке',-500,0,-2,9,2,1]]],
 ['school','Контрольная','Приближается сложная контрольная работа.',[['Подготовиться',0,4,-10,3,0,2],['Попросить объяснить тему',0,3,-4,4,2,1],['Не готовиться',0,-2,0,-5,0,0]]],
 ['school','Школьный проект','Нужно сделать проект вместе с одноклассниками.',[['Возглавить команду',0,3,-9,6,2,3],['Помочь с частью задания',0,2,-4,3,3,2],['Отказаться участвовать',0,0,0,-5,-2,0]]],
 ['school','Конфликт в классе','Одноклассники поссорились из-за игры.',[['Помирить ребят',0,1,-3,5,7,0],['Обратиться к учителю',0,1,0,2,3,0],['Уйти',0,0,0,-2,0,0]]],
 ['study','Сессия','Скоро экзамены, а времени на подготовку мало.',[['Учиться системно',0,5,-12,4,0,5],['Попросить консультацию',0,3,-5,3,0,2],['Сделать перерыв',0,0,8,-2,0,0]]],
 ['study','Практика','Предлагают пройти практику по специальности.',[['Согласиться',2500,3,-8,5,0,9],['Выбрать короткую практику',0,2,-3,2,0,4],['Отложить',0,0,2,-3,0,0]]],
 ['hobby','Новый проект','Появилось желание заняться любимым увлечением.',[['Купить материалы',-4500,1,-4,14,0,3],['Использовать то, что есть',0,1,-5,7,0,2],['Отказаться',0,0,0,-6,0,0]]],
 ['hobby','Любительский фестиваль','В городе проходит встреча людей с похожими интересами.',[['Принять участие',-1800,0,-7,15,2,3],['Посетить бесплатно',0,0,-3,7,0,1],['Остаться дома',0,0,4,-4,0,0]]],
 ['senior','Время для семьи','Хочется провести больше времени с близкими.',[['Организовать встречу',-3000,0,-2,13,4,0],['Позвонить родственникам',0,0,0,7,2,0],['Отдохнуть в одиночестве',0,0,5,2,0,0]]],
 ['senior','Семейные воспоминания','Нашлась старая коробка с фотографиями.',[['Составить семейный альбом',-1000,1,-3,12,3,0],['Рассказать историю детям',0,0,-2,8,4,0],['Оставить коробку',0,0,0,0,0,0]]],
 ['home','Слишком тесно','В доме не хватает места, родственники спорят.',[['Переставить мебель',-3500,0,-6,5,1,0],['Обсудить личное пространство',0,0,-2,3,3,0],['Ничего не менять',0,0,0,-9,0,0]]],
 ['home','Ремонт жилья','В жилье потребовался небольшой ремонт.',[['Вызвать мастера',-12000,0,0,7,0,0],['Починить самостоятельно',-3500,0,-10,3,0,3],['Отложить',0,0,0,-7,0,0]]],
 ['trait','Непростой выбор','Знакомый просит помочь с общим проектом.',[['Помочь',-2500,0,-4,6,8,2],['Предложить время вместо денег',0,0,-8,4,5,2],['Отказать',0,0,3,-2,-2,0]]],
 ['firm','Плохие отзывы','У семейного предприятия возникли жалобы клиентов.',[['Улучшить обслуживание',-8000,0,-5,5,3,4,10],['Разобраться своими силами',0,0,-10,2,2,5,5],['Игнорировать',0,0,0,-5,-3,0,-12]]],
 ['firm','Местная ярмарка','Предприятию предлагают участвовать в городской ярмарке.',[['Вложиться в рекламу',-10000,0,-5,5,0,4,13],['Продвигать своими силами',0,0,-9,3,0,4,5],['Пропустить',0,0,0,0,0,0,-2]]],
 ['firm','Надо обновить оборудование','Старые инструменты замедляют работу предприятия.',[['Обновить',-18000,0,-3,5,0,3,12],['Обслужить старые',-4000,0,-6,2,0,3,4],['Отложить',0,0,0,-4,0,0,-10]]],
 ['firm','Семейный спор','Родственники не согласны с распределением обязанностей.',[['Обсудить график',0,0,-5,5,4,3,5],['Устроить общий выходной',-3500,0,12,10,2,0,-2],['Игнорировать жалобы',0,0,0,-8,-3,0,-8]]]
];
contextScenes.push(
 ['baby','Неспокойный сон','Малыш плохо спит. Семье нужно помочь с режимом.',[['Укачать и уложить',0,0,20,6,0,0],['Устроить спокойный вечер',0,0,12,8,0,0],['Позвать близких на помощь',0,0,15,4,0,0]]],
 ['baby','Первое слово','Малыш пытается повторять звуки за родными.',[['Поговорить и поиграть',0,3,2,12,0,0],['Почитать книжку',0,4,3,7,0,0],['Дать отдохнуть',0,0,8,3,0,0]]],
 ['baby','Любимая погремушка','Малыш заинтересовался новой игрушкой.',[['Поиграть вместе',0,2,0,12,0,0],['Купить погремушку',-350,1,0,15,0,0],['Дать любимую игрушку',0,0,5,7,0,0]]],
 ['baby','Прогулка с семьёй','Родные собираются погулять с малышом в коляске.',[['Погулять вместе',0,0,5,10,0,0],['Побыть дома и поиграть',0,1,7,7,0,0],['Отдохнуть',0,0,12,3,0,0]]],
 ['child','День в детском саду','Ребёнок волнуется перед походом в детский сад.',[['Проводить и успокоить',0,1,5,12,0,0],['Поиграть вместе дома',0,1,10,7,0,0],['Обсудить с воспитателем',0,1,2,8,0,0]]],
 ['child','Пластилиновый зверёк','Ребёнок хочет слепить смешного зверька.',[['Слепить вместе',0,2,0,12,0,0],['Купить набор',-350,2,0,15,0,0],['Порисовать вместо лепки',0,1,3,7,0,0]]],
 ['child','Жук в песочнице','Ребёнок увидел необычного жука на площадке.',[['Рассмотреть вместе с родными',0,3,0,10,0,0],['Отпустить в траву',0,1,2,8,1,0],['Поиграть в другом месте',0,0,4,4,0,0]]],
 ['child','Детский утренник','В детском саду готовят праздник.',[['Помочь выучить стих',0,2,-2,12,0,0],['Подготовить простой костюм',-500,1,0,15,0,0],['Прийти зрителем с родными',0,0,5,8,0,0]]],
 ['interest:Рисование','Выставка рисунков','В местном центре культуры принимают работы на выставку.',[['Подготовить рисунок',-900,0,-6,12,0,5],['Показать старую работу',0,0,-2,7,0,2],['Не участвовать',0,0,0,-3,0,0]]],
 ['interest:Спорт','Любительский турнир','Друзья собирают команду для соревнований.',[['Тренироваться с командой',0,0,-12,12,2,4],['Прийти поддержать',0,0,-2,7,3,0],['Пропустить',0,0,3,-4,0,0]]],
 ['interest:Музыка','Домашний концерт','Знакомые приглашают сыграть на небольшом концерте.',[['Подготовить выступление',-700,0,-8,14,0,5],['Помочь за сценой',0,0,-3,7,3,1],['Отказаться',0,0,0,-3,0,0]]],
 ['interest:Техника','Старый радиоприёмник','Нашёлся сломанный радиоприёмник, который можно восстановить.',[['Разобраться в устройстве',-500,3,-6,9,0,5],['Попросить помощи',0,2,-3,5,0,2],['Отнести в мастерскую',-1000,0,0,2,0,0]]],
 ['interest:Чтение','Книжный клуб','В библиотеке обсуждают любимую книгу.',[['Подготовить своё мнение',0,4,-4,9,1,1],['Прийти послушать',0,2,-2,5,0,0],['Остаться дома',0,0,2,0,0,0]]],
 ['interest:Кулинария','Семейный рецепт','Родные предлагают приготовить новое блюдо вместе.',[['Попробовать рецепт',-900,1,-6,12,2,4],['Приготовить из запасов',0,1,-5,7,0,2],['Заказать готовое',-1600,0,4,4,0,0]]],
 ['interest:Садоводство','Саженцы','Появилась возможность вырастить растения на подоконнике.',[['Купить семена',-450,1,-4,10,1,2],['Обменяться с соседями',0,1,-3,7,3,1],['Пропустить',0,0,0,-3,0,0]]]
);
function workContext(r){let j=jobOf(r)||'',group=careers.find(c=>c.name===j)?.group;if(['Кассир','Сборщик заказов'].includes(j)||group==='Торговля')return 'trade';if(j==='Курьер'||group==='Транспорт')return 'delivery';if(j==='Колл центр'||group==='Офис')return 'office';if(j==='Разнорабочий'||['Строительство','Производство','Сельское хозяйство','Услуги'].includes(group))return 'manual';if(group==='Общепит')return 'food';if(group==='IT')return 'tech';if(['Творчество','Интернет'].includes(group))return 'creative';if(['Медицина','Образование'].includes(group))return 'care';return null}
function contextOffer(id,r,age){let p=profile(r),s=systems(),employee=employed(id),firm=employee?.f||s.firms.find(f=>f.owner===id),tags=['hobby','trait'];if(age<3)tags=['baby'];else if(age<7)tags=['child'];else if(age<18)tags=['school','hobby'];else if(age>=65)tags.push('senior');
 if(age>=18){tags.push('trait:'+p.trait);const partner=r?(r.spouse||(r.inlaw?descendants().find(x=>x.spouse===r):null)):family.partner;if(partner&&(partner.status==='married'||r?.status==='married')||id==='p'&&r.status==='married')tags.push('married');if((r?r.children:family.children)?.length)tags.push('parent');if(s.properties.some(a=>a.owner===id))tags.push('property')}else{let work=workContext(r);if(work&&!employee)tags.push(work,work,work);if(p.study)tags.push('study','study');if(firm)tags.push('firm','firm','firm');if(householdPeople(householdId(r)).length>housingInfo(householdId(r)).capacity||ownedHome(householdId(r))||s.housing[householdId(r)])tags.push('home')};if(age>=7)tags.push('interest:'+p.interest,'interest:'+p.interest);let tag=pick(tags),pool=contextScenes.map((e,i)=>({e,i})).filter(x=>x.e[0]===tag&&(age>=1||x.e[1]!=='Первое слово')),recent=s.recent??=[];let fresh=pool.filter(x=>!recent.includes(x.i));let x=pick(fresh.length?fresh:pool);if(!x)return null;recent.push(x.i);if(recent.length>10)recent.shift();return {id,context:x.i,firm:firm?.id}}
function showContext(q){active=-100;let r=eventPerson(q.id),p=profile(r),e=contextScenes[q.context],v=r?ensureStats(r):stats,f=systems().firms.find(z=>z.id===q.firm),desc=e[2]+((e[0]==='hobby'||e[0].startsWith('interest:'))?' Увлечение: '+p.interest+'.':e[0]==='firm'&&f?' Предприятие: '+firmType(f)[1]+'.':'');let c=modal(e[1],desc,'Событие для: '+personLabel(r)+' · '+(e[0]==='firm'?'Бизнес':e[0]==='study'||e[0]==='school'?'Образование':(e[0]==='hobby'||e[0].startsWith('interest:'))?'Увлечение':'Жизнь'));let opts=e[3];opts.forEach((a,i)=>buttonTo(c,a[0]+(a[1]?' · '+signedRub(a[1]):''),()=>{if(result)return;let old=v.slice(),m=a[1],oldGross=f?firmNumbers(f).gross:0,oldI=p.intellect,oldSkill=p.skill,oldRep=f?.reputation;cash+=m;p.intellect=clampStat(p.intellect+a[2]);v[1]=clampStat(v[1]+a[3]);let happy=a[4];if(p.trait==='Щедрый'&&a[5]>0)happy+=3;if(p.trait==='Жадный'&&m<0)happy-=3;if(p.trait==='Ленивый'&&a[3]<0)happy-=2;if(p.trait==='Творческий'&&(e[0]==='hobby'||e[0].startsWith('interest:')))happy+=4;v[2]=clampStat(v[2]+happy);v[3]=clampStat(v[3]+a[5]);p.skill=clampStat(p.skill+a[6]*traitRules[p.trait].exp);if(f&&a[7])f.reputation=Math.max(30,Math.min(120,f.reputation+a[7]));let story=a[0]+'.'+(f&&oldRep!==f.reputation?' Репутация '+(f.reputation-oldRep>0?'+':'')+(f.reputation-oldRep)+'%.':'');lifeLog(r,story);finish(c,{textContent:a[0]+(m?' · '+signedRub(m):'')},m,f?firmNumbers(f).gross-oldGross:0,0,story,v.map((x,j)=>Math.round(x-old[j])))},a[1]<0&&cash<-a[1]));buttonTo(c,'▶ Реклама: особый вариант',()=>{},true);save()}
const oldStatsDraw=drawStats;
drawStats=function(){oldStatsDraw();if($('statsPanel').hidden)return;let r=relativeRecord(),p=profile(r),panel=$('statsPanel'),close=panel.querySelector('.closeStats');let info=document.createElement('div');info.className='systemNote';let v=r?ensureStats(r):stats;let loss=salaryOf(r)-effectiveSalary(r);info.textContent=(loss>0?'Сниженный доход: −'+fmt(loss)+'/мес. из-за низких характеристик.\n':'')+'Характеристики восстанавливаются при обычной жизни; критические состояния вызывают события.\nХарактер: '+p.trait+' · '+p.interest+'\nБытовые расходы: '+Math.round(traitRules[p.trait].cost*100)+'% · развитие навыка: '+Math.round(traitRules[p.trait].exp*100)+'%'+'\n'+educationName(r)+'\nИнтеллект: '+Math.round(p.intellect)+' · Опыт: '+Math.floor(p.experience)+' мес. · Навык: '+Math.round(p.skill)+'/100';panel.insertBefore(info,close);let b=document.createElement('button');b.textContent='Образование и развитие';b.style.width='100%';b.onclick=()=>educationMenu(personId(r));panel.insertBefore(b,close)};
const oldCreate=create;
create=function(){oldCreate();let c=document.querySelector('.choices'),sel=selectTo(c,traitList.map(t=>[t,t]),profile(null).trait);let label=document.createElement('label');label.textContent='Характер';label.append(sel);c.insertBefore(label,c.lastElementChild);sel.onchange=()=>{systems().root.trait=sel.value;save()}};
const oldOccupation=occupation;
occupation=function(r,age,id){if(profile(r).study)return oldOccupation(r,age,id)+' · учится';return oldOccupation(r,age,id)};
const nav=document.createElement('button');nav.id='familyManagement';nav.textContent='Семья';nav.title='Недвижимость, бизнес и образование';nav.onclick=()=>{if(stage==='play'&&!$('eventStack').children.length)assetsMenu()};$('gameFrame').append(nav);

portrait.onclick=()=>openStats(null);portrait.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();portrait.click()}};document.addEventListener('click',e=>{if(!e.target.closest('.portrait,.stats,.relative,#zoomControls'))$('statsPanel').hidden=true});
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';syncPause();save()};$('spawn').onclick=()=>show();$('ageSlider').oninput=e=>{let age=Number(e.target.value);baseAge=age-Math.floor(day/365);$('testAge').textContent=age;draw();save()};const pristine=JSON.stringify(stateData());
$('testToggle').onclick=()=>{$('testTools').hidden=!$('testTools').hidden};
document.querySelector('details').addEventListener('toggle',syncPause);
$('manualSave').onclick=async()=>{save();if(!window.familyVK.launched){status(storageOK?'Сохранено на устройстве':'Локальное сохранение недоступно');return}if(!cloudAllowed){status('VK недоступен. Перезапустите игру для синхронизации.');return}if(cloudTask)await cloudTask;await flushCloud()};
$('newGame').onclick=()=>{
 if(booting||resetting||$('eventStack').children.length)return;
 let c=modal('Новая игра','Текущая династия и весь прогресс будут удалены. Начать заново?','Меню');
 const cancel=buttonTo(c,'Отмена',()=>{$('eventStack').replaceChildren();syncPause()});
 buttonTo(c,'Начать новую игру',()=>{
  if(resetting)return;
  // Reset the running simulation immediately; VK synchronization is background-only.
  const fresh=JSON.parse(pristine);
  fresh.savedAt=Math.max(Date.now(),lastStamp+1,syncedStamp+1);
  fresh.interval=newEventInterval();
  lastBody='';latestSave=null;lastCloudAttempt=0;
  $('statsPanel').hidden=true;statsTarget=null;selectedRelative=null;statsDrawDay=-1;wellbeingDay=-1;
  $('familyTree').replaceChildren();$('partnerSlot').replaceChildren();delete $('treeScene').dataset.treeReady; $('treeScene')._rootOffset=null;
  $('ageSlider').value=18;$('testAge').textContent=18;$('testTools').hidden=true;
  $('zoomReset').click();prev=performance.now();saveElapsed=0;
  enterGame(fresh);
  if(!cloudAllowed){status(storageOK?'Новая игра · сохранено на устройстве':'Новая игра · сохранение недоступно');return}
  // A prior write may still be running; never write to two VK slots concurrently.
  if(cloudTask)void cloudTask.then(()=>{if(latestSave?.savedAt>syncedStamp)void flushCloud()});
  else void flushCloud();
 });
};
let archive=document.createElement('button');archive.textContent='История рода';archive.onclick=()=>{let c=modal('История рода','Родственников: '+(1+!!family.partner+descendants().length),'Архив');for(let e of (family.history||[]).slice(-60).reverse()){let p=document.createElement('p');p.textContent=new Date(Date.UTC(2027,0,1+e.day)).getUTCFullYear()+' · '+e.text;c.append(p)}let b=document.createElement('button');b.textContent='Закрыть';b.onclick=()=>{$('eventStack').replaceChildren();syncPause()};c.append(b)};document.querySelector('details').append(archive);function enterGame(x){
 if(x)applySave(x);
 $('eventStack').replaceChildren();lastAge=-1;familySignature='';draw();
 if(stage==='create')create();else if(stage==='job')firstJob();else if(active!==null){show(active);if(result)renderResult(document.querySelector('.choices'))}else if(result){firstJob();renderResult(document.querySelector('.choices'))}
 booting=false;syncPause();save()
}
async function startup(){
 if(!booting)return;
 const local=localRead();
 if(!window.familyVK.launched){status('Локальное сохранение');enterGame(local);return}
 modal('Загрузка династии','Подключаемся к сохранениям ВКонтакте…','Сохранение');status('Загрузка из VK…');
 try{
  await waitBridge();const remote=await readCloud();cloudAllowed=true;
  const chosen=remote&&(!local||(remote.savedAt||0)>=(local.savedAt||0))?remote:local;
  status(remote?'Прогресс загружен из VK':'VK подключён · первое сохранение');
  enterGame(chosen);return;
 }catch(e){
  cloudAllowed=false;status('VK недоступен · облако не перезаписывается');
  let c=modal('Не удалось загрузить сохранение VK',local?'Локальная копия есть. Можно повторить запрос или продолжить без синхронизации.':'Чтобы не потерять прогресс, сначала попробуйте загрузить сохранение ещё раз.','Сохранение');
  buttonTo(c,'Повторить загрузку',()=>{void startup()});
  buttonTo(c,local?'Продолжить с локальной копией':'Играть только локально',()=>{status('Без синхронизации VK');enterGame(local)});
 }
}
