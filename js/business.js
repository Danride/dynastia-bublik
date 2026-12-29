const _timelineForFinance=timelineStep;
timelineStep=function(n){
 _timelineForFinance(n);
 const s=systems(),month=Math.floor(day/30);
 s.financeHistory??=[];
 if(!s.financeHistory.length||s.financeHistory[s.financeHistory.length-1].month!==month){
  const gross=s.firms.reduce((v,f)=>v+firmNumbers(f).gross,0);
  const costs=s.firms.reduce((v,f)=>{const x=firmNumbers(f);return v+x.cost+x.wages},0);
  s.financeHistory.push({month,gross,costs,net:gross-costs});
  if(s.financeHistory.length>12)s.financeHistory.shift();
 }
};
businessMenu=function(tab='overview',filter=''){
 if(!['overview','catalog','businesses','finance'].includes(tab))tab='overview';
 const sys=systems(),firms=sys.firms,nums=firms.map(f=>({f,d:firmType(f),n:firmNumbers(f)}));
 const totals=nums.reduce((a,x)=>({gross:a.gross+x.n.gross,cost:a.cost+x.n.cost+x.n.wages,net:a.net+x.n.net,staff:a.staff+x.n.count}),{gross:0,cost:0,net:0,staff:0});
 const c=menu('BUREAU / BUSINESS','','Бизнес'),card=c.closest('.event');
 if(!card)throw new Error('Business dialog container not found');
 card.classList.add('businessUI');c.classList.add('businessBody');c.replaceChildren();
 const head=document.createElement('div');head.className='buHead';head.innerHTML='<span class="buBrand">БИЗНЕС</span><button aria-label="Закрыть">'+iconUI('close')+'</button>';head.querySelector('button').onclick=managementClose;c.append(head);
 const titles={overview:['Обзор','Главное о ваших активах и результатах'],catalog:['Каталог','Предприятия разных масштабов и направлений'],businesses:['Предприятия','Ваши активы и операционное состояние'],finance:['Финансы','Доходы, расходы и финансовая динамика']};
 const [title,sub]=titles[tab];const h=document.createElement('div');h.className='buTitle';h.textContent=title;c.append(h);const p=document.createElement('div');p.className='buSub';p.textContent=sub;c.append(p);
 const hero=(label,value,detail)=>{const e=document.createElement('div');e.className='buHero';e.innerHTML='<small></small><strong></strong><small></small>';e.children[0].textContent=label;e.children[1].textContent=value;e.children[2].textContent=detail;c.append(e)};
 const section=t=>{let e=document.createElement('div');e.className='buSection';e.textContent=t;c.append(e)};
 const metric=(label,value,detail)=>{let e=document.createElement('div');e.className='buMetric';let a=document.createElement('small');a.textContent=label;let b=document.createElement('b');b.textContent=value;e.append(a,b);if(detail){let d=document.createElement('small');d.textContent=detail;e.append(d)}return e};
 const item=(icon,name,desc,value,action,actionLabel='Открыть')=>{let e=document.createElement('div');e.className='buCard';let i=document.createElement('div');i.className='buIcon';i.innerHTML=iconUI(icon);let m=document.createElement('div');m.className='buCardMain';let b=document.createElement('b');b.textContent=name;let d=document.createElement('small');d.textContent=desc;m.append(b,d);if(action){let bt=document.createElement('button');bt.textContent=actionLabel;bt.onclick=action;m.append(bt)}let v=document.createElement('strong');v.textContent=value;e.append(i,m,v);c.append(e)};
 if(tab==='overview'){
  const valuation=firms.reduce((v,f)=>v+Math.round(firmType(f)[2]*(.7+.3*(f.level-1))),0);
  hero('СОВОКУПНАЯ СТОИМОСТЬ БИЗНЕСА',fmt(valuation)+'',firms.length+' предприятий в собственности');
  section('Ключевые показатели');let grid=document.createElement('div');grid.className='buGrid';grid.append(metric('Чистая прибыль',signedRub(totals.net)+'','в месяц'),metric('Выручка',fmt(totals.gross)+'','в месяц'),metric('Сотрудники',String(totals.staff),'в семейном бизнесе'),metric('Предприятий',String(firms.length),'в собственности'));c.append(grid);
  section('Последние события');let events=(family.history||[]).filter(x=>/бизнес|предприяти|сотрудник|магазин|кафе|мастерск/i.test(x.text)).slice(-3).reverse();if(!events.length){let d=document.createElement('small');d.textContent='События бизнеса появятся здесь по мере развития.';c.append(d)}for(const e of events)item('history',e.text,new Date().toLocaleDateString('ru-RU'),'',null);
  if(firms.length){section('Ваши предприятия');for(const x of nums.slice(0,3))item(firmIcon(x.f.type),x.d[1],'Уровень '+x.f.level,signedRub(x.n.net)+'/мес.',()=>firmMenu(x.f.id))}
 }else if(tab==='catalog'){
  const search=document.createElement('input');search.className='buSearch';search.placeholder='Найти предприятие';search.value=filter;search.oninput=()=>{const caret=search.selectionStart;businessMenu('catalog',search.value);const next=document.querySelector('.buSearch');next.focus();next.setSelectionRange(caret,caret)};c.append(search);
  section('Масштаб бизнеса');
  const tiers=[['Микробизнес',0,200000],['Малый бизнес',200000,850000],['Средний бизнес',850000,3000000],['Крупный бизнес',3000000,10000000],['Корпоративный',10000000,Infinity]];
  for(const [name,lo,hi] of tiers){let ds=firmCatalog.filter(d=>d[2]>=lo&&d[2]<hi&&(!filter||d[1].toLowerCase().includes(filter.toLowerCase())));if(!ds.length)continue;section(name);for(const d of ds)item(firmIcon(d[0]),d[1],'Рабочих мест: '+d[5].length,'От '+fmt(d[2])+'',()=>{let desc=firmType({type:d[0]});const m=menu(d[1],'Покупка предприятия','Бизнес');noteTo(m,'Цена: '+fmt(d[2])+' · Содержание: '+fmt(d[3])+'/мес. · Потенциальная выручка: '+fmt(d[4])+'/мес.');buttonTo(m,'Купить',()=>{if(!canSpend(d[2]))return;transact(d[2],()=>sys.firms.push({id:++sys.serial,type:d[0],owner:family.founderDead?(family.heir||'root'):'root',level:1,reputation:85,staff:{}}));businessMenu('businesses')},!canSpend(d[2]));buttonTo(m,'Назад',()=>businessMenu('catalog',filter))},'Смотреть →')}
 }else if(tab==='businesses'){
  hero('АКТИВНЫХ ПРЕДПРИЯТИЙ',String(firms.length),firms.length?'Все ваши предприятия':'Пока нет предприятий');
  section('Мои предприятия');
  if(!nums.length){let d=document.createElement('p');d.className='buSub';d.textContent='У вас пока нет бизнеса. Откройте каталог, чтобы выбрать первое предприятие.';c.append(d);let b=document.createElement('button');b.className='buPrimary';b.textContent='Открыть каталог';b.onclick=()=>businessMenu('catalog');c.append(b)}
  for(const x of nums){const staff=x.n.count,slots=x.d[5].length+x.f.level-1;item(firmIcon(x.f.type),x.d[1],'Уровень '+x.f.level+' · '+staff+'/'+slots+' сотрудников',signedRub(x.n.net)+'/мес.',()=>firmMenu(x.f.id));let status=document.createElement('small');status.style.cssText='display:block;color:#777;margin:-3px 0 10px 55px';status.textContent=staff<slots?'Нужен персонал':'Работает';c.append(status)}
 }else{
  hero('ЧИСТАЯ ПРИБЫЛЬ В МЕСЯЦ',signedRub(totals.net)+'','Выручка минус зарплаты и содержание');
  section('Денежный поток');let chart=document.createElement('div');chart.className='buChart';const hist=sys.financeHistory||[];const points=hist.slice(-6);if(points.length>1){let max=Math.max(1,...points.flatMap(x=>[x.gross,x.costs]));for(const x of points){let bar=document.createElement('div');bar.className='buBar';let a=document.createElement('i'),b=document.createElement('i');a.style.height=(x.gross/max*100)+'%';b.style.height=(x.costs/max*100)+'%';bar.append(a,b);chart.append(bar)}}else{let msg=document.createElement('small');msg.style.color='#777';msg.textContent='История денежного потока начнёт собираться по мере прохождения игры.';chart.append(msg)}c.append(chart);
  section('Структура финансов');
  const rows=[['Выручка',totals.gross],['Зарплаты',-nums.reduce((v,x)=>v+x.n.wages,0)],['Аренда и содержание',-nums.reduce((v,x)=>v+x.n.cost,0)],['Чистая прибыль',totals.net]];
  for(const [name,val] of rows){let r=document.createElement('div');r.className='buRow';let a=document.createElement('b');a.textContent=name;let b=document.createElement('strong');b.textContent=signedRub(val)+'';r.append(a,b);c.append(r)}
 }
 const tabs=document.createElement('nav');tabs.className='buTabs';for(const [id,label,ico] of [['overview','Обзор','overview'],['catalog','Каталог','catalog'],['businesses','Предприятия','business'],['finance','Финансы','chart']]){let b=document.createElement('button');b.className=id===tab?'active':'';b.innerHTML=iconUI(ico)+'<span>'+label+'</span>';b.onclick=()=>businessMenu(id);tabs.append(b)}card.append(tabs);
};

/* Each vacancy can be filled by family or a paid employee outside the dynasty. */
firmMenu=function(id){
 const f=systems().firms.find(o=>o.id===id);if(!f)return businessMenu('businesses');
 const d=firmType(f),n=firmNumbers(f);
 const u=managementPanel(d[1],firmIcon(f.type),[['businesses','Предприятия','business']], 'businesses',()=>businessMenu('businesses'));
 const refresh=()=>{save();draw();firmMenu(id)};
 u.hero('ПРИБЫЛЬ В МЕСЯЦ',signedRub(n.net),'Уровень '+f.level+' · Репутация '+f.reputation+'%','chart');
 u.metrics([['Выручка',fmt(n.gross),'в месяц','chart'],['Расходы',fmt(n.cost+n.wages),'в месяц','business'],['Зарплаты',fmt(n.wages),'в месяц','people'],['Персонал',n.count+'/'+n.slots,'рабочих мест','people']]);
 if(n.educationBonus&&(n.educationBonus.output||n.educationBonus.saving))u.note('Профильное образование: выручка +'+Math.round(n.educationBonus.output*100)+'% · содержание −'+Math.round(n.educationBonus.saving*100)+'%');
 u.section('Сотрудники');
 for(let i=0;i<n.slots;i++){
  const role=d[5][i]||'Помощник',worker=f.staff[i],hire=externalWorker(f,worker),pay=fmt(firmRolePay(f,i))+'/мес.';
  const card=u.item('people',role,worker?(hire?hire.name:personLabel(eventPerson(worker)))+' · '+pay:pay,worker?(hire?'Наёмный':'Семья'):'Вакансия');
  if(worker){u.actions(card,[u.button(hire?'Уволить':'Снять с должности',()=>{releaseEmployee(f,i);refresh()})]);continue}
  u.actions(card,[u.button('Нанять сотрудника',()=>{if(hireExternal(f,i))refresh()},{primary:true})]);
  const opts=adultChoices().filter(([pid,r])=>personAge(r)<65&&!employed(pid)&&careerFirmEligible(f,i,r));
  if(careerStaffTrack(f,i)?.required)u.row(card,'Требование','Профильное высшее образование');
  if(opts.length){
   const wrap=document.createElement('label');wrap.className='mgSelect';
   const field=document.createElement('select');field.setAttribute('aria-label','Выбрать родственника на должность '+role);
   for(const [pid,r] of opts)field.add(new Option(personLabel(r)+' · '+jobOf(r),pid));
   wrap.append(field);card.append(wrap);
   u.actions(card,[u.button('Назначить родственника',()=>{if(assignEmployee(f,i,field.value))refresh()})]);
  }
 }
 u.section('Управление');
 const cost=Math.round(d[2]*.65*f.level);
 if(f.level<4)u.c.append(u.button('Улучшить до '+(f.level+1)+' · '+fmt(cost),()=>{transact(cost,()=>{f.level++});firmMenu(id)},{disabled:!canSpend(cost)}));
 u.c.append(u.button('Продать · '+fmt(Math.round(d[2]*(.7+.3*(f.level-1)))),()=>{if(confirm('Продать предприятие? Наёмные сотрудники будут уволены, родственники вернутся к прежним занятиям.')){for(const k of Object.keys(f.staff))releaseEmployee(f,k);cash+=Math.round(d[2]*(.7+.3*(f.level-1)));systems().firms=systems().firms.filter(x=>x!==f);save();draw();businessMenu('businesses')}}));
};
