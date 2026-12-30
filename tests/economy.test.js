const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../js/economy.js'),'utf8');
const runtime=fs.readFileSync(path.join(__dirname,'../js/runtime.js'),'utf8').split('void startup();')[0];
const ctx=vm.createContext({assert,Date,Math});
vm.runInContext(`
let cash=-15000,day=0,expense=0,family={},familySignature='',stage='play';
const systems=()=>family.systems??={},eventPeople=()=>[['root',null]],personAge=()=>18,personId=()=> 'root';
const gameDate=()=>new Date(Date.UTC(2027,0,1+day)),lifeLog=()=>{},daily=()=>{},dailyRelatives=()=>{},timelineStep=()=>{};
let expenseRows=()=>[['Еда',10000]],livingCost=r=>expenseRows(r).reduce((a,x)=>a+x[1],0),familyIncome=()=>30000,familyExpense=()=>livingCost(null);
let dispatchEvent=()=>{},show=()=>{};
`+src+'\n'+runtime+`
assert.equal(canPay(1),false);assert.equal(canPay(0),true);assert.equal(canPay(-100),true);
assert.equal(activeLoan(),null);
const q=creditQuote(30000,12);assert.equal(q.total,34500);
cash+=q.amount;creditState().loan={remaining:q.total,arrears:0,daily:q.daily};
assert.ok(loanMonthly()>0);
const before=activeLoan().remaining;
advanceGameDays(1);assert.ok(Math.abs(activeLoan().remaining-(before-q.daily))<1e-8);
assert.ok(Math.abs(cash-(15000+20000/31-q.daily))<1e-8);
cash=-1000;loanTick();assert.ok(activeLoan().arrears>0);const unpaid=activeLoan().remaining;
loanTick();assert.equal(activeLoan().remaining,unpaid);
cash=50000;const saved=JSON.parse(JSON.stringify(family));family=saved;loanTick();assert.equal(activeLoan().arrears,0);
for(let i=0;i<360;i++)loanTick();
assert.equal(activeLoan(),null);assert.equal(loanMonthly(),0);
assert.ok(Math.abs(cash-(50000-unpaid))<1e-7);
assert.equal(creditQuote(30000,24).total,37500);
`,ctx);
console.log('PASS: affordability, budget calculation, actual payments, arrears, persistence and full settlement');
