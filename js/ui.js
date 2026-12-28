/* UI/UX and persistent life-event memory. Legacy stat arrays remain save-compatible,
   but do not govern income, daily decay, event selection or visible results. */
wellbeing=function(){};
statMultiplier=function(){return 1};
careOffer=function(){return null};
const UI_ICONS={
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="m8 5 12 7-12 7z"/>',
 home:'<path d="m3 11 9-8 9 8v9H3zM9 20v-6h6v6"/>',business:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18M10 13v2h4v-2"/>',
 education:'<path d="m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7"/>',history:'<path d="M4 4h13a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3zM4 16h16M8 8h8M8 12h6"/>',
 up:'<path d="m4 16 6-6 4 4 6-8M14 6h6v6"/>',down:'<path d="m4 8 6 6 4-4 6 8M14 18h6v-6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',wallet:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M16 12h5"/>',back:'<path d="m14 5-7 7 7 7"/>'
};
function iconUI(k){return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+UI_ICONS[k]+'</svg>'}
const summary=document.querySelector('header summary');summary.innerHTML=iconUI('menu');summary.setAttribute('aria-label','Меню');
wallet.querySelector('span').innerHTML=iconUI('wallet')+' Баланс';
const syncUI=syncPause;syncPause=function(){syncUI();$('pause').innerHTML=iconUI(paused?'play':'pause');$('pause').setAttribute('aria-label',paused?'Возобновить время':'Пауза');$('pauseState').textContent='Ⅱ Пауза'};
const quickNav=document.createElement('nav');quickNav.id='quickNav';quickNav.setAttribute('aria-label','Управление семьёй');
for(const [k,label,fn] of [['home','Жильё',()=>housingMenu()],['business','Бизнес',()=>businessMenu()],['education','Учёба',()=>educationMenu()],['history','История',()=>archive.click()]]){
 const b=document.createElement('button');b.innerHTML=iconUI(k)+'<span>'+label+'</span>';b.onclick=()=>{if(stage==='play'&&!$('eventStack').children.length)fn()};quickNav.append(b)
}
$('gameFrame').append(quickNav);
const oldModalUI=modal;
modal=function(title,description,kind){
 const c=oldModalUI(title,description,kind.replace(/^(Событие|Предложение) для:/,'Для:')),card=c.parentElement;
 if(kind==='Семья'||kind==='Архив'){const b=document.createElement('button');b.className='modalClose';b.innerHTML=iconUI('close');b.setAttribute('aria-label','Закрыть');b.onclick=managementClose;card.append(b)}
 return c
};
const oldMenuUI=menu;menu=function(title,description,kind='Семья'){return oldMenuUI(title,description.split(' · ')[0],kind)};
const oldDrawUI=draw;
draw=function(){oldDrawUI();for(const box of document.querySelectorAll('#treeScene .rates>div')){if(!box.querySelector('.ui-icon')){for(const t of [...box.childNodes])if(t.nodeType===3)t.remove();box.insertAdjacentHTML('afterbegin',iconUI(box.classList.contains('green')?'up':'down'));box.title=box.classList.contains('green')?'Доход в месяц':'Расход в месяц'}}};
portrait.setAttribute('aria-label','Открыть персонажа');
drawStats=function(){
 const panel=$('statsPanel'),r=relativeRecord();if(statsTarget!==null&&!r){panel.hidden=true;return}
 const p=profile(r),scroll=panel.scrollTop,age=personAge(r),inc=effectiveSalary(r)+assetsIncome(r),out=livingCost(r);
 panel.innerHTML='<button class="modalClose" aria-label="Закрыть">'+iconUI('close')+'</button><div class="profileHeading"><svg viewBox="0 0 128 128">'+agePortrait(r?r.gender:gender,age)+'</svg><div><strong></strong><small></small></div></div><div class="profileMoney"><div>Доход / мес.<b class="green">'+fmt(inc)+'</b></div><div>Расход / мес.<b class="red">'+fmt(out)+'</b></div></div><div class="profileDetails"><div></div><div></div></div><button class="profileAction">'+iconUI('education')+' Образование</button><button class="profileAction expenseToggle">'+iconUI('wallet')+' Расходы подробно</button><div class="expenseDetail" hidden></div>';
 panel.querySelector('strong').textContent=personLabel(r);panel.querySelector('small').textContent=age+' лет · '+(r?occupation(r,age,personId(r)):job);
 const details=panel.querySelector('.profileDetails');details.children[0].textContent=p.trait+' · '+p.interest;details.children[1].textContent=educationName(r);
 panel.querySelector('.modalClose').onclick=()=>panel.hidden=true;panel.querySelector('.profileAction').onclick=()=>educationMenu(personId(r));
 const detail=panel.querySelector('.expenseDetail');detail.hidden=!panel.dataset.expanded;const period=document.createElement('div');period.className='muted';period.style.padding='6px 0';period.textContent='Расходы на '+gameDate().toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'});detail.append(period);for(const [name,value] of expenseRows(r)){const row=document.createElement('div');row.className='statline';const a=document.createElement('span'),b=document.createElement('b');a.textContent=name;b.textContent=fmt(value);row.append(a,b);detail.append(row)}
 panel.querySelector('.expenseToggle').onclick=()=>{detail.hidden=!detail.hidden;if(detail.hidden)delete panel.dataset.expanded;else panel.dataset.expanded='1'};panel.scrollTop=scroll
};
const baseOpenProfile=openStats;openStats=function(id){if(id!==statsTarget)delete $('statsPanel').dataset.expanded;baseOpenProfile(id)};
