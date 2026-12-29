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
function businessMenu(tab='overview'){
 const u=managementPanel('Бизнес','business',[['overview','Обзор','overview'],['firms','Команда','people'],['finance','Финансы','chart']],tab,t=>businessMenu(t));
 const s=systems(),firms=s.firms;
 const total=firms.reduce((t,f)=>{
  const n=firmNumbers(f);for(const k of Object.keys(t))t[k]+=n[k];return t
 },{net:0,gross:0,cost:0,wages:0,count:0,slots:0});
 if(tab==='finance'){
  u.heading('Последние 12 месяцев');
  if(!s.financeHistory?.length)u.note('Первый отчёт появится через месяц.');
  for(const [i,x] of [...(s.financeHistory||[])].reverse().entries()){
   const e=u.item('chart',i?'Месяц −'+i:'Последний отчёт',signedRub(x.net));
   u.row(e,'Выручка',fmt(x.gross));u.row(e,'Расходы',fmt(x.costs))
  }
  return
 }
 u.heading(tab==='overview'?'Семейное дело':'Сотрудники');
 if(tab==='overview'){
  u.hero('Прибыль в месяц',signedRub(total.net),'Предприятий в семье · '+firms.length,'business');
  u.metrics([['Выручка',fmt(total.gross),'/ мес.','up'],['Содержание',fmt(total.cost),'/ мес.','down'],['Зарплаты',fmt(total.wages),'/ мес.','wallet'],['Занято мест',total.count+' из '+total.slots,'в команде','people']])
 }
 if(!firms.length)u.note('Когда накопится стартовый капитал, кто-то из семьи предложит открыть своё дело.');
 for(const f of firms){
  const d=firmType(f),n=firmNumbers(f);
  const e=u.item(firmIcon(f.type),d[1],personLabel(eventPerson(f.owner))+' · Уровень '+f.level,signedRub(n.net)+'/мес.');
  if(tab==='overview'){
   u.row(e,'Репутация',f.reputation+'%');u.row(e,'Сотрудники',n.count+' из '+n.slots);
   u.row(e,'Выручка',fmt(n.gross));u.row(e,'Расходы с зарплатами',fmt(n.cost+n.wages))
  }else for(let i=0;i<n.slots;i++){
   const id=f.staff[i],worker=externalWorker(f,id);
   u.row(e,d[5][i]||'Помощник',id?(worker?.name||personLabel(eventPerson(id)))+' · '+fmt(firmRolePay(f,i)):'Вакансия')
  }
 }
}
