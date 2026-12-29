/* Shared management panels: housing and education. Existing simulation data stays unchanged. */
Object.assign(UI_ICONS,{
 overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 catalog:'<path d="M4 5h16M4 12h16M4 19h16M7 3v4M16 10v4M10 17v4"/>',
 building:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M10 21v-3h4v3"/>',
 room:'<path d="M3 21h18M5 21V4h14v17M9 21V8h7v13M13 15h.1"/>',
 villa:'<path d="m2 11 10-8 10 8M4 10v11h16V10M8 21v-5h3v5M14 13h3v4h-3zM6 5V3h3"/>',
 key:'<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-4-4 3-3m-6 0 3-3"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v2"/>',
 school:'<path d="m3 10 9-7 9 7v11H3zM9 21v-6h6v6M12 7v3M7 11h1m8 0h1"/>',
 college:'<path d="m3 8 9-5 9 5M4 9h16M5 20h14M3 22h18M7 10v8M12 10v8M17 10v8"/>',
 course:'<rect x="4" y="3" width="16" height="15" rx="2"/><path d="M8 7h8M8 11h6M9 18l-1 4 4-2 4 2-1-4"/>',
 diploma:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 8h10M7 11h5m5 5v6l-3-2-3 2v-6"/><circle cx="14" cy="15" r="3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 book:'<path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2zM12 6v15"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 coffee:'<path d="M3 8h13v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM16 9h2a3 3 0 0 1 0 6h-2M2 22h19M7 2v3m5-3v3"/>',
 repair:'<path d="M14 6a5 5 0 0 0 6 6l-9 9a3 3 0 0 1-4-4l9-9a5 5 0 0 0-2-2zM3 3l5 5"/>',
 shop:'<path d="M3 9l2-6h14l2 6M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v9h14v-9M9 21v-6h6v6"/>',
 studio:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21h8M12 16v5m-5-10 3-3 3 3 4-4"/>',
 cafe:'<path d="M5 3v8m3-8v8M2 3v5a3 3 0 0 0 6 0M5 11v10M18 3c-3 3-4 6-4 10h4v8M18 3v10"/>',
 hotel:'<path d="M3 20V5m18 15v-8H3m0 5h18M8 12V8h9a4 4 0 0 1 4 4"/><circle cx="6" cy="9" r="2"/>',
 chart:'<path d="M3 3v18h18M7 16v-4m5 4V8m5 8V5"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>'
});
const propertyIcon=type=>({room:'room',flat:'building',flat2:'building',flat3:'building',house:'home',villa:'villa'}[type]||'home');
const programIcon=type=>({college:'college',university:'education',course:'course'}[type]||'book');
const firmIcon=type=>({kiosk:'coffee',repair:'repair',shop:'shop',studio:'studio',cafe:'cafe',hotel:'hotel'}[type]||'business');

function managementPanel(name,icon,tabs,active,onTab){
 const c=menu(name,'',name),card=c.closest('.event');
 card.classList.add('businessUI','managementUI');card.setAttribute('aria-label',name);
 c.classList.add('businessBody');
 const make=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e};
 const head=make('div','buHead'),brand=make('span','mgBrand');brand.innerHTML=iconUI(icon);brand.append(name);
 const close=make('button','mgClose');close.setAttribute('aria-label','Закрыть');close.innerHTML=iconUI('close');close.onclick=managementClose;
 head.append(brand,close);c.append(head);
 const nav=make('nav','buTabs');nav.setAttribute('aria-label',name+' — разделы');nav.style.setProperty('--mg-columns',tabs.length);
 for(const [id,label,ico] of tabs){const b=make('button',id===active?'active':'');b.innerHTML=iconUI(ico);b.append(make('span','',label));b.setAttribute('aria-current',id===active?'page':'false');b.onclick=()=>onTab(id);nav.append(b)}card.append(nav);
 const heading=t=>c.append(make('h2','buTitle',t));
 const section=t=>c.append(make('h3','buSection',t));
 const note=t=>c.append(make('div','mgNote',t));
 const button=(label,fn,opts={})=>{const b=make('button',opts.primary?'buPrimary':'');if(opts.icon)b.innerHTML=iconUI(opts.icon);b.append(document.createTextNode(label));b.onclick=fn;b.disabled=!!opts.disabled;return b};
 const hero=(label,value,detail,ico)=>{const e=make('div','buHero');const top=make('div','mgHeroLabel');top.append(make('small','',label));if(ico)top.insertAdjacentHTML('beforeend',iconUI(ico));e.append(top,make('strong','',value),make('small','',detail));c.append(e);return e};
 const metrics=items=>{const grid=make('div','buGrid');for(const [label,value,detail,ico] of items){const e=make('div','buMetric'),row=make('div','mgMetricLabel');row.append(make('small','',label));if(ico)row.insertAdjacentHTML('beforeend',iconUI(ico));e.append(row,make('b','',value));if(detail)e.append(make('small','',detail));grid.append(e)}c.append(grid)};
 const select=(label,choices,value,fn)=>{const wrap=make('label','mgSelect'),caption=make('span','',label),field=make('select');for(const [id,t] of choices)field.add(new Option(t,id));field.value=value;field.onchange=()=>fn(field.value);wrap.append(caption,field);c.append(wrap)};
 const item=(ico,title,detail,tag)=>{const e=make('article','mgCard'),top=make('div','mgCardTop'),pic=make('div','buIcon');pic.innerHTML=iconUI(ico);const main=make('div','buCardMain');main.append(make('b','',title),make('small','',detail));top.append(pic,main);if(tag)top.append(make('span','mgTag',tag));e.append(top);c.append(e);return e};
 const actions=(e,buttons)=>{const a=make('div','mgActions');a.append(...buttons);e.append(a)};
 const row=(e,label,value)=>{const r=make('div','mgRow');r.append(make('span','',label),make('b','',value));e.append(r)};
 const meter=(e,percent,label)=>{const bar=make('div','mgMeter'),fill=make('i');fill.style.width=Math.max(0,Math.min(100,percent))+'%';bar.append(fill);e.append(bar,make('small','mgMeterLabel',label))};
 return {c,heading,section,note,button,hero,metrics,select,item,actions,row,meter};
}
const housingTabs=[['overview','Обзор','overview'],['market','Каталог','catalog'],['owned','Объекты','building']];
housingMenu=function(id='root',tab='overview'){
 const choices=householdChoices();if(!choices.some(x=>x[0]===id))id=choices[0]?.[0];
 const u=managementPanel('Жильё','home',housingTabs,tab,t=>housingMenu(id,t));
 u.heading({overview:'Обзор жилья',market:'Каталог жилья',owned:'Недвижимость'}[tab]);
 if(id===undefined){u.note('В семье пока нет взрослого, который может управлять жильём.');return}
 const s=systems(),hi=housingInfo(id),occupants=householdPeople(id).length,list=s.properties.filter(a=>a.owner===id);
 const reopen=(t=tab)=>housingMenu(id,t);
 const refresh=()=>{familySignature='';save();draw();reopen()};
 u.select('Семья / владелец',choices.map(([i,r])=>[i,personLabel(r)]),id,i=>housingMenu(i,tab));
 if(tab==='overview'){
  const e=u.hero('Текущее жильё',hi.label,fmt(hi.cost)+' / мес.','home');
  u.meter(e,100*occupants/Math.max(1,hi.capacity),occupants+' из '+hi.capacity+' мест'+(occupants>hi.capacity?' · не хватает места':''));
  const props=list.filter(a=>propertyCatalog.some(d=>d[0]===a.type));
  const rent=props.filter(a=>a.use==='rent').reduce((n,a)=>n+propertyCatalog.find(d=>d[0]===a.type)[6],0);
  const upkeep=props.filter(a=>a.use!=='home').reduce((n,a)=>n+propertyCatalog.find(d=>d[0]===a.type)[4],0);
  u.metrics([['Баланс',fmt(cash),'семейный','wallet'],['Объекты',String(props.length),'в собственности','building'],['Доход от аренды',fmt(rent),'/ мес.','up'],['Расходы на жильё',fmt(hi.cost+upkeep),'/ мес.','down']]);
  const e2=u.item('key','Найти жильё','Покупка или аренда');u.actions(e2,[u.button('Открыть каталог',()=>reopen('market'),{primary:true})]);
 }else if(tab==='market'){
  u.note('Баланс: '+fmt(cash));
  for(const d of propertyCatalog){
   const e=u.item(propertyIcon(d[0]),d[1],d[3]+' мест · содержание '+fmt(d[4])+'/мес.');
   u.row(e,'Покупка',fmt(d[2]));u.row(e,'Аренда / мес.',fmt(d[5]));u.row(e,'Доход от сдачи / мес.',fmt(d[6]));
   const buy=()=>{if(!canSpend(d[2]))return;transact(d[2],()=>{s.properties.push({id:++s.serial,type:d[0],owner:id,use:'empty'});lifeLog(eventPerson(id),'Куплена недвижимость: '+d[1])});reopen('owned')};
   const rent=()=>{if(!canSpend(d[5])||s.housing[id]===d[0])return;transact(d[5],()=>{let prev=ownedHome(id);if(prev)prev.use='empty';s.housing[id]=d[0]});reopen('overview')};
   u.actions(e,[u.button('Купить',buy,{primary:true,icon:'wallet',disabled:!canSpend(d[2])}),u.button('Снять',rent,{icon:'key',disabled:!canSpend(d[5])||s.housing[id]===d[0]})]);
   e.append(Object.assign(document.createElement('small'),{className:'mgMeterLabel',textContent:'Залог при аренде: '+fmt(d[5])}));
  }
 }else{
  if(!list.length){u.note('Нет купленной недвижимости.');u.c.append(u.button('Открыть каталог',()=>reopen('market'),{primary:true,icon:'catalog'}))}
  for(const a of list){
   const d=propertyCatalog.find(x=>x[0]===a.type);if(!d)continue;
   const e=u.item(propertyIcon(a.type),d[1],d[3]+' мест',({home:'Своё жильё',rent:'Сдаётся',empty:'Свободно'})[a.use]);
   u.row(e,'Содержание / мес.',fmt(d[4]));if(a.use==='rent')u.row(e,'Доход / мес.',fmt(d[6]));
   const buttons=[];
   if(a.use!=='home')buttons.push(u.button('Заселиться',()=>{let prev=ownedHome(id);if(prev)prev.use='empty';a.use='home';delete s.housing[id];refresh()},{primary:true,icon:'home'}));
   if(a.use==='empty')buttons.push(u.button('Сдать · '+fmt(d[6]),()=>{a.use='rent';refresh()},{icon:'key'}));
   if(a.use==='rent')buttons.push(u.button('Прекратить сдачу',()=>{a.use='empty';refresh()}));
   buttons.push(u.button('Продать · '+fmt(d[2]*.8),()=>{if(confirm('Продать '+d[1]+'?')){cash+=Math.round(d[2]*.8);s.properties=s.properties.filter(x=>x!==a);refresh()}},{icon:'wallet'}));
   u.actions(e,buttons);
  }
 }
};
const educationTabs=[['overview','Обзор','overview'],['programs','Программы','book'],['degrees','Дипломы','diploma']];
educationMenu=function(id='root',tab='overview'){
 const choices=personList();if(!choices.some(x=>x[0]===id))id=choices[0]?.[0];
 const u=managementPanel('Образование','education',educationTabs,tab,t=>educationMenu(id,t));
 u.heading({overview:'Обзор обучения',programs:'Программы',degrees:'Дипломы'}[tab]);
 if(id===undefined){u.note('Нет живых персонажей.');return}
 const r=choices.find(x=>x[0]===id)[1],p=profile(r),age=personAge(r),eligible=age>=18&&age<65;
 const reopen=(t=tab)=>educationMenu(id,t);
 u.select('Персонаж',choices.map(([i,x])=>[i,personLabel(x)+' · '+personAge(x)+' лет']),id,i=>educationMenu(i,tab));
 const current=()=>{
  if(p.study){const s=p.study,d=educationCatalog.find(x=>x[0]===s.type);if(!d)return;
   const remaining=Math.max(0,Math.ceil((s.end-day)/30)),fee=s.freeUntil>day?0:d[3],e=u.hero('Текущее обучение',d[1],s.field+' · '+remaining+' мес. осталось',programIcon(s.type));
   u.meter(e,100*(1-Math.max(0,s.end-day)/d[2]),'Прогресс обучения');
   const ce=u.item('clock','Учебный план',fee?fmt(fee)+' / мес.':'Бесплатно по стипендии');
   u.actions(ce,[u.button('Прекратить обучение',()=>{if(confirm('Прекратить текущее обучение?')){p.study=null;save();draw();reopen()}},{icon:'close'})]);
  }else{u.hero('Уровень образования',educationName(r),age>=7&&age<18?'Школьное обучение идёт автоматически':age<7?'До начала школы':eligible?'Выберите программу обучения':'Профессиональное обучение завершено',age<18?'school':'education')}
 };
 if(tab==='overview'){
  current();u.metrics([['Возраст',age+' лет','','people'],['Дипломы',String(p.degrees.length),'получено','diploma']]);
  if(eligible&&!p.study){const e=u.item('book','Продолжить обучение','Колледж, университет или курсы');u.actions(e,[u.button('Выбрать программу',()=>reopen('programs'),{primary:true})])}
 }else if(tab==='programs'){
  if(!eligible){u.note(age<18?'Профессиональные программы доступны с 18 лет.':'Профессиональное обучение доступно до 65 лет.');return}
  if(p.study)u.note('Сначала завершите текущее обучение.');
  for(const d of educationCatalog){
   const fields=d[4].filter(f=>!p.degrees.some(x=>x.type===d[0]&&x.field===f));
   const e=u.item(programIcon(d[0]),d[1],Math.round(d[2]/30)+' мес. · '+fmt(d[3])+'/мес.');
   u.row(e,'Стоимость обучения ≈',fmt(d[3]*Math.round(d[2]/30)));
   if(!p.study){const deficit=d[3]-(familyIncome()-familyExpense());if(deficit>0)u.row(e,'Ожидаемый дефицит / мес.',fmt(deficit));}
   if(!fields.length){e.append(Object.assign(document.createElement('small'),{textContent:'Все направления освоены.'}));continue}
   const field=document.createElement('select');field.className='mgField';field.setAttribute('aria-label','Направление — '+d[1]);for(const f of fields)field.add(new Option(f,f));field.disabled=!!p.study;e.append(field);
   u.actions(e,[u.button('Поступить',()=>{if(p.study)return;p.study={type:d[0],field:field.value,end:day+d[2]};lifeLog(r,'Начато обучение: '+d[1]+' · '+field.value);save();draw();reopen('overview')},{primary:true,icon:'education',disabled:!!p.study})]);
  }
 }else{
  if(!p.degrees.length)u.note('Пока нет полученных дипломов.');
  for(const d of p.degrees){const e=educationCatalog.find(x=>x[0]===d.type);if(e)u.item('diploma',e[1],d.field,'Получен')}
 }
};
