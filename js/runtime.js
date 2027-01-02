// Accrue the displayed monthly amounts over the actual calendar month's days.
function advanceGameDays(n){
 for(let k=0;k<n;k++){
  const date=gameDate(),days=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
  cash=(globalThis.DynastiaBlood?.ready?DynastiaBlood.call('cash_day',cash,familyIncome(),familyExpense(),loanMonthly(),days):(cash+(familyIncome()-familyExpense()+loanMonthly())/days));
  loanTick();
  day++;daily();dailyRelatives();timelineStep(1);
 }
 expense=livingCost(null);
}
void startup();
let prev=performance.now(),saveElapsed=0;setInterval(()=>{let now=performance.now(),dt=Math.min(1,(now-prev)/1000);prev=now;if(booting||resetting||document.hidden||window.familyVK.hidden||paused||document.querySelector('details').open||$('eventStack').children.length)return;elapsed+=dt;dayPart+=dt*6;let n=Math.floor(dayPart);if(n){dayPart-=n;advanceGameDays(n)}dynastyStep();if(elapsed>=interval){elapsed=0;interval=newEventInterval();show()}draw();saveElapsed+=dt;if(saveElapsed>=1){saveElapsed=0;save()}},100);function persistNow(){if(booting||resetting)return;save();if(cloudAllowed){if(cloudTask)void cloudTask.then(ok=>{if(ok&&!resetting&&latestSave?.savedAt>syncedStamp)void flushCloud()});else void flushCloud()}}
setInterval(()=>{if(!booting&&!resetting&&cloudAllowed&&latestSave&&latestSave.savedAt>syncedStamp&&Date.now()-lastCloudAttempt>=4000)void flushCloud()},1000);
addEventListener('pagehide',persistNow);addEventListener('family-vk-hide',()=>{persistNow();syncPause()});addEventListener('family-vk-restore',()=>{prev=performance.now();syncPause();draw()});document.addEventListener('visibilitychange',()=>{prev=performance.now();if(document.hidden)persistNow()});document.addEventListener('keydown',e=>{if(e.key==='Escape')$('statsPanel').hidden=true});

(()=>{const scene=$('treeScene'),main=document.querySelector('main'),out=$('zoomOut'),inc=$('zoomIn'),reset=$('zoomReset');let z=1,x=0,y=0,gesture=null,suppressUntil=0;const points=new Map();
 function paint(){scene.style.transform=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${z})`;reset.textContent=Math.round(z*100)+'%';out.disabled=z<=.35;inc.disabled=z>=2.5}
 scene.addEventListener('family-tree-layout',e=>{x-=e.detail.dx*z;y-=e.detail.dy*z;paint()});
 function setZoom(v,anchor){let next=Math.max(.35,Math.min(2.5,v));if(anchor){let rect=main.getBoundingClientRect(),ax=anchor.x-rect.left-rect.width/2,ay=anchor.y-rect.top-rect.height/2,ratio=next/z;x=ax+(x-ax)*ratio;y=ay+(y-ay)*ratio}z=next;paint()}
 function begin(){let a=[...points.values()];if(a.length===1){gesture={mode:1,x:a[0].x,y:a[0].y,ox:x,oy:y,moved:false}}else if(a.length>=2){let mid={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};gesture={mode:2,mid,dist:Math.max(1,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)),z,ox:x,oy:y,moved:true};main.classList.add('dragging')}}
 out.onclick=()=>setZoom(z-.1);inc.onclick=()=>setZoom(z+.1);reset.onclick=()=>{x=0;y=0;z=1;paint()};
 main.addEventListener('wheel',e=>{e.preventDefault();setZoom(z*Math.exp(-e.deltaY*.0015),{x:e.clientX,y:e.clientY})},{passive:false});
 main.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(!points.size)suppressUntil=0;points.set(e.pointerId,{x:e.clientX,y:e.clientY});begin();if(points.size>=2){for(const id of points.keys())try{main.setPointerCapture(id)}catch{}}});
 main.addEventListener('pointermove',e=>{if(!points.has(e.pointerId)||!gesture)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});let a=[...points.values()];if(gesture.mode===1&&a.length===1){let dx=a[0].x-gesture.x,dy=a[0].y-gesture.y;if(!gesture.moved&&Math.hypot(dx,dy)<6)return;gesture.moved=true;main.classList.add('dragging');try{main.setPointerCapture(e.pointerId)}catch{}x=gesture.ox+dx;y=gesture.oy+dy;paint()}else if(a.length>=2&&gesture.mode===2){let mid={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};let rect=main.getBoundingClientRect(),ax=gesture.mid.x-rect.left-rect.width/2,ay=gesture.mid.y-rect.top-rect.height/2;z=Math.max(.35,Math.min(2.5,gesture.z*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/gesture.dist));x=ax+(gesture.ox-ax)*z/gesture.z+mid.x-gesture.mid.x;y=ay+(gesture.oy-ay)*z/gesture.z+mid.y-gesture.mid.y;paint()}});
 function end(e){if(!points.has(e.pointerId))return;if(gesture?.moved)suppressUntil=performance.now()+350;points.delete(e.pointerId);if(points.size)begin();else{gesture=null;main.classList.remove('dragging')}}
 window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end); main.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);paint();
})();
