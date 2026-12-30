const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../js/management.js'),'utf8');
const code=src.slice(src.indexOf('const housingTabs='),src.indexOf('// A report only.'));
const ctx=vm.createContext({assert});
vm.runInContext(`
const propertyCatalog=[['room','Комната',650000,2,3750,15000,8500]];
let props=[],tabs,active,lines=[],next;
const householdChoices=()=>[['root',null]],personLabel=()=> 'Алекс',systems=()=>({properties:props});
const housingInfo=()=>({label:'У родителей',capacity:2,cost:0}),householdPeople=()=>[null],fmt=String,cash=0,propertyIcon=()=> 'room';
const managementPanel=(title,icon,t,a,cb)=>{
 tabs=t;active=a;next=cb;lines=[];
 return {heading:x=>lines.push(x),note:x=>lines.push(x),hero:(...a)=>lines.push(a),meter:()=>{},metrics:a=>lines.push(a),select:()=>{},item:(...a)=>lines.push(a),row:()=>{}}
};
`+code+`
housingMenu();assert.deepEqual(tabs.map(x=>x[0]),['overview','owned']);assert.equal(active,'overview');
housingMenu('root','market');assert.equal(active,'overview');
next('owned');assert.equal(active,'owned');assert.ok(lines.includes('Нет купленной недвижимости.'));
props=[{id:1,type:'room',owner:'root',use:'home'}];
housingMenu('root','owned');assert.ok(lines.some(x=>Array.isArray(x)&&x.includes('Комната')));
assert.equal(props.length,1);assert.equal(propertyCatalog.length,1);
`,ctx);
console.log('PASS: housing overview and owned property tabs, old tab fallback, no asset mutation');
