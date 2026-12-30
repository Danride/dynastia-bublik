const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const read=n=>fs.readFileSync(require('path').join(__dirname,'../js/'+n+'.js'),'utf8');
const systemsSrc=read('systems');
const tuition=systemsSrc.slice(systemsSrc.indexOf('const educationCatalog='),systemsSrc.indexOf('const traitList='));
const expense=systemsSrc.split('\n').find(l=>l.startsWith('expenseRows=function'));
const dialog=read('initiative').slice(read('initiative').indexOf('function intentDialog(q)'),read('initiative').indexOf('const intentDispatch'));
const arc=read('events').slice(read('events').indexOf('const arcs='),read('events').indexOf('contextScenes.push'))+read('events').slice(read('events').indexOf('function showArc(q)'),read('events').indexOf('const previousExpenseUI'));
const ctx=vm.createContext({console,assert,Date,Math});
vm.runInContext(`
const canPay=price=>!(price>0)||cash>=price;
let day=0,cash=1000000,active, result=null,gender='m',id='root',p={degrees:[],trait:'Спокойный',interest:'Техника'},familySignature='';
const propertyCatalog=[],firmCatalog=[],monthlyCost=x=>x*1.5,profile=()=>p,gameDate=(d=day)=>new Date(Date.UTC(2027,0,1+d)),fmt=n=>Math.round(n)+' ₽',signedRub=fmt;
const careerById=id=>({field:id==='medicine'?'Медицина':'IT',required:id==='medicine'?'university':null}),careerLevel=()=>0,personAge=()=>18,personId=()=>id,householdId=()=>id;
const expenseMonth=()=>0,monthlyExpenseFactor=()=>1,traitRules={'Спокойный':{cost:1}},previousRows=()=>[['Еда',10000]],housingInfo=()=>({label:'Жильё',cost:0}),systems=()=>({properties:[],firms:[]});
let expenseRows,ea=0;const familyIncome=()=>30000,familyExpense=()=>expenseRows(null).reduce((a,x)=>a+x[1],0);
const intentOf=()=>p.initiative??={},eventPerson=()=>null,personLabel=()=>'Алекс',agePortrait=()=>'',moodChange=()=>{},lifeLog=()=>{},save=()=>{},salaryOf=()=>30000,setJob=()=>{};
let controls=[];const document={createElement:()=>({append(){},classList:{add(){}}})},modal=()=>{controls=[];return {before(){}}},buttonTo=(c,label,fn,disabled)=>{const b={label,textContent:label,fn,disabled,append(x){this.detail=x.textContent},classList:{add(){}}};controls.push(b);return b},finish=(c,b,m,i,e,story)=>{result={m,i,e,story}};
`+tuition+expense+'\n'+dialog+'\n'+arc,ctx);
vm.runInContext(`
for(const [field,prices] of Object.entries(tuitionByField)){
 for(const [i,type] of ['course','college','university'].entries()){
  if(prices[i]===null)continue;
  const quote=educationProgram(type,field);
  assert.equal(quote.price,prices[i]);
  day=25;startEducation(null,type,field);let paid=0;
  const baseline=15000;
  for(let d=0;d<quote.duration;d++,day++){
   const date=gameDate();const days=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
   paid+=(familyExpense()-baseline)/days;
  }
  assert.ok(Math.abs(paid-quote.price)<0.00001);
  assert.equal(studyMonthly(p.study),0);
  assert.equal(tuitionRemaining(p.study),0);
 }
}
day=0;p.study=null;intentDialog({id:'root',intent:'study',track:'it'});
assert.equal(controls.length,4);assert.match(controls[0].detail,/30000 ₽ за программу/);assert.match(controls[1].detail,/80000 ₽ за программу/);assert.match(controls[2].detail,/190000 ₽ за программу/);
controls[0].fn();assert.equal(p.study.price,30000);assert.equal(cash,1000000);assert.ok(result.e>0);assert.equal(tuitionRemaining(p.study),30000);
day=30;assert.equal(tuitionRemaining(JSON.parse(JSON.stringify(p.study))),25000);
result=null;p.study=null;intentDialog({id:'root',intent:'study',track:'medicine'});assert.equal(controls.length,2);
day=600;p.study={type:'college',field:'Творчество',end:720,freeUntil:365};assert.equal(tuitionRemaining(p.study),70000/6);
day=200;assert.equal(studyMonthly({...p.study,freeUntil:365}),0);
day=1000;p.study=null;p.arc={next:2};result=null;
showArc({id:'root',arc:'art',chapter:2});assert.match(controls[0].label,/70000 ₽/);controls[0].fn();assert.equal(p.study.field,'Дизайн');assert.equal(p.study.price,70000);assert.equal(p.study.freeUntil,undefined);assert.ok(result.e>0);
console.log('PASS: all available program totals, expenses over calendar months, admission choices, legacy saves and story arc');
`,ctx);
