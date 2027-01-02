/* Main menu; reuses the established save/reset callbacks. */
Object.assign(UI_ICONS,{
 save:'<path d="M4 3h13l4 4v14H3V3zM7 3v6h10V3M7 21v-7h10v7"/>',
 restart:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
 tools:'<path d="M5 4v16M12 4v16M19 4v16M3 8h4m3 7h4m3-5h4"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',
 cloud:'<path d="M5 17a4 4 0 0 1 0-8 7 7 0 0 1 13-1 5 5 0 0 1 0 10H5M10 15l2 2 4-4"/>'
});
function openMainMenu(){
 if(booting||resetting||stage!=='play'||$('eventStack').children.length)return;
 const u=managementPanel('Меню','menu',[],null,()=>{});
 const card=u.c.closest('.event');card.classList.add('mainMenuUI');card.querySelector('.buTabs')?.remove();
 u.heading('Главное меню');
 const hero=u.hero('Текущая династия',personName,'Семья: '+personList().length+' · '+$('date').textContent,'people');
 const heroButton=u.button('Продолжить игру',managementClose,{primary:true,icon:'play'});heroButton.classList.add('menuContinue');hero.append(heroButton);
 const section=document.createElement('div');section.className='mainMenuRows';u.c.append(section);
 function menuRow(icon,title,detail,fn,danger=false){
  const b=document.createElement('button');b.className='mainMenuRow'+(danger?' dangerRow':'');b.innerHTML='<span class="mainMenuIcon">'+iconUI(icon)+'</span><span class="mainMenuLabel"><b></b><small></small></span><span class="mainMenuArrow">'+iconUI('chevron')+'</span>';
  b.querySelector('b').textContent=title;b.querySelector('small').textContent=detail;b.onclick=fn;section.append(b);return b
 }
 const saveButton=menuRow('save','Сохранить игру',cloudStatus,async()=>{
  saveButton.disabled=true;
  const label=saveButton.querySelector('small');label.textContent='Сохранение…';
  try{await $('manualSave').onclick();label.textContent=cloudStatus}catch(e){label.textContent='Не удалось сохранить. Попробуйте ещё раз.'}
  finally{saveButton.disabled=false}
 });
 const observer=new MutationObserver(()=>{if(!card.isConnected){observer.disconnect();return}if(!saveButton.disabled)saveButton.querySelector('small').textContent=cloudStatus});
 observer.observe($('vkSaveStatus'),{childList:true,subtree:true,characterData:true});
 // Preserve original history and reset action; clear the modal before invoking reset guard.
 menuRow('history','История рода','События всех поколений',()=>{observer.disconnect();managementClose();archive.click()});
 menuRow('restart','Новая игра','Текущий прогресс будет удалён',()=>{observer.disconnect();managementClose();$('newGame').click();const modalCard=$('eventStack').querySelector('.event');if(modalCard){modalCard.classList.add('newGameConfirm');const cancel=[...modalCard.querySelectorAll('button')].find(x=>x.textContent==='Отмена');if(cancel)cancel.onclick=()=>{$('eventStack').replaceChildren();openMainMenu()}}},true);
 const ver=document.createElement('small');ver.className='mainMenuVersion';ver.textContent='Версия 2027.01.02 · '+ (globalThis.DynastiaBlood?.ready?'Blood / WebAssembly':'Режим совместимости')+'';u.c.append(ver);
 card.querySelector('.mgClose').addEventListener('click',()=>observer.disconnect());
}
summary.addEventListener('click',e=>{e.preventDefault();document.querySelector('header details').open=false;openMainMenu()});
