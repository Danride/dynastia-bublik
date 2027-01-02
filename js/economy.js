/* A family-wide credit belongs to the dynasty and survives its founder. */
function canPay(price){return (globalThis.DynastiaBlood?.ready?!!DynastiaBlood.call('can_pay',cash,price):(!(price>0)||cash>=price))}
function creditState(){return systems().credit??={after:0,loan:null}}
function activeLoan(){const l=systems().credit?.loan;return l&&l.remaining>0?l:null}
function creditPayer(){const people=eventPeople();return people.find(([,r])=>personAge(r)>=18)||people[0]}
function loanMonthly(){
 const l=activeLoan();if(!l||!creditPayer())return 0;
 const date=gameDate(),days=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
 return (globalThis.DynastiaBlood?.ready?DynastiaBlood.call('credit_monthly',l.remaining,l.arrears,l.daily,days):(Math.min(l.remaining,l.arrears+l.daily*days)))
}
const debtExpenseRows=expenseRows;
expenseRows=function(r){
 const rows=debtExpenseRows(r),payer=activeLoan()&&creditPayer();
 if(payer&&payer[0]===personId(r))rows.push(['Кредит · платёж',loanMonthly()]);
 return rows
};
function loanTick(){
 const l=activeLoan();if(!l)return;
 // Repay only with real money. Unpaid instalments become overdue instead of
 // reducing the loan while driving cash further negative.
 if(globalThis.DynastiaBlood?.ready){[cash,l.remaining,l.arrears]=DynastiaBlood.vector('credit_tick',cash,l.remaining,l.arrears,l.daily)}else{const due=Math.min(l.remaining,l.arrears+l.daily);const paid=Math.min(due,Math.max(0,cash));cash-=paid;l.remaining=Math.max(0,l.remaining-paid);l.arrears=Math.max(0,due-paid)}
 if(l.remaining<1e-7){
  const who=creditPayer();if(who)lifeLog(who[1],'Семейный кредит полностью погашен.');
  const s=creditState();s.loan=null;s.after=day+90;
  familySignature=''
 }
}
function creditQuote(amount,months){
 const total=(globalThis.DynastiaBlood?.ready?DynastiaBlood.call('credit_total',amount,months):(Math.round(amount*(months===12?1.15:1.25))));
 return {amount,months,total,daily:total/(months*30)}
}
function creditDialog(q){
 active=-100;
 const r=eventPerson(q.id),s=creditState(),l=activeLoan();
 const restructure=q.credit==='restructure';
 const c=modal(restructure?'Просрочка по кредиту':'Семейный бюджет в минусе',restructure?'Выплаты по кредиту просрочены. Банк предлагает уменьшить нагрузку, продлив срок.':'На счету '+fmt(cash)+'. Семье предложили кредит. Деньги покроют дефицит, но появятся обязательные платежи.','Финансы · '+personLabel(r));
 if(result){buttonTo(c,result.choice,()=>{});return}
 function option(label,detail,fn){
  const b=buttonTo(c,label,()=>{
   if(result)return;const m=cash,i=familyIncome(),e=familyExpense();
   const story=fn();s.after=day+180;lifeLog(r,story);familySignature='';finish(c,b,cash-m,familyIncome()-i,familyExpense()-e,story)
  });
  const small=document.createElement('small');small.textContent=detail;b.append(small);b.classList.add('creditOption')
 }
 if(!restructure&&!l&&cash<0){
  const amount=q.amount;
  for(const months of [12,24]){
   const quote=creditQuote(amount,months);
   option('Взять '+fmt(amount)+' на '+months+' мес.','≈ '+fmt(quote.total/months)+'/мес. · Всего вернуть '+fmt(quote.total)+' · Баланс после выдачи '+fmt(cash+amount),()=>{
    if(activeLoan()||cash>=0)return 'Кредит уже не требуется.';
    cash+=amount;s.loan={principal:amount,total:quote.total,remaining:quote.total,arrears:0,daily:quote.daily,started:day,months,extended:false};
    return 'Получен кредит '+fmt(amount)+'. Общая сумма к возврату '+fmt(quote.total)+'.'
   })
  }
 }else if(restructure&&l&&!l.extended){
  const total=Math.ceil(l.remaining*1.05),days=Math.max(360,Math.ceil(l.remaining/l.daily)+360);
  option('Продлить срок кредита','Новый платёж ≈ '+fmt(total/days*30)+'/мес. · Остаток к выплате '+fmt(total),()=>{
   l.remaining=total;l.daily=total/days;l.arrears=0;l.extended=true;
   return 'Срок продлён примерно на 12 месяцев. К остатку добавлена комиссия 5%.'
  })
 }
 option('Отказаться','Семья продолжит жить на текущий бюджет.',()=> 'Предложение банка отклонено.');
 save()
}
const creditDispatch=dispatchEvent;
dispatchEvent=function(q){return q.credit?creditDialog(q):creditDispatch(q)};
function ensureBudgetChoice(){
 const c=document.querySelector('#eventStack .choices');if(!c||result)return;
 const buttons=[...c.querySelectorAll('button')];if(!buttons.length)return;
 if(buttons.some(b=>!b.disabled))return;
 buttonTo(c,'Отложить из-за нехватки денег',()=>{
  if(result)return;const q=family.pendingLife,r=eventPerson(q?.id||'root');
  if(q?.follow)eventBook().scheduled=eventBook().scheduled.filter(z=>!(z.id===q.id&&z.event===q.pack&&z.due===q.follow));
  if(q?.arc&&profile(r).arc)profile(r).arc.due=day+180;
  if(q?.legacy===specialStart+6){if(r)r.chain=null;else chain=null}
  const story='Семья не может позволить себе эти расходы. Решение отложено.';
  lifeLog(r,story);finish(c,{textContent:'Отложить из-за нехватки денег'},0,0,0,story)
 })
}
const creditShow=show;
show=function(idx){
 if(stage!=='play'||$('eventStack').children.length)return;
 if(family.pendingLife?.credit)return creditDialog(family.pendingLife);
 if(!family.pendingLife&&(idx===undefined||idx===-100)&&cash<0){
  const s=creditState(),l=activeLoan(),who=creditPayer();
  if(who&&personAge(who[1])>=18&&day>=s.after&&(!l||l.arrears>0&&!l.extended)){
   const [id,r]=who,q={id,credit:l?'restructure':'offer',amount:(globalThis.DynastiaBlood?.ready?DynastiaBlood.call('credit_amount',cash):(Math.min(300000,Math.max(20000,Math.ceil((-cash+10000)/1000)*1000))))};
   return startEvent({q,title:l?'Просрочка по кредиту':'Кредитное предложение',key:'credit:'+q.credit},id,r)
  }
 }
 const value=creditShow(idx);
 ensureBudgetChoice();
 if(cash<0&&!result){
  const c=document.querySelector('#eventStack .choices');
  if(c){const note=document.createElement('p');note.className='debtWarning';note.textContent='Баланс в минусе. Платные решения недоступны.';c.prepend(note)}
 }
 return value
};
