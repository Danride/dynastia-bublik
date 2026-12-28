/* VK Mini Apps integration; standalone browser play remains available. */
(function(){
  const params=new URLSearchParams(location.search);
  const hashParams=new URLSearchParams(location.hash.slice(1));
  const read=(k)=>params.get(k)||hashParams.get(k)||'';
  const uid=read('vk_user_id'), appId=read('vk_app_id');
  const launched=/^\d+$/.test(uid)&&/^\d+$/.test(appId);
  const native=!!(window.AndroidBridge || window.webkit?.messageHandlers?.VKWebAppInit);
  const vk={launched:launched||native,ready:false,hidden:false,bridge:null,
    storageKey:launched?'family_legacy_v8_vk_'+appId+'_'+uid:'family_legacy_v8'};
  window.familyVK=vk;
  const dispatch=(name,detail={})=>window.dispatchEvent(new CustomEvent(name,{detail}));
  function connect(){
    const b=window.vkBridge;
    if(!b||typeof b.send!=='function')return;
    if(!vk.launched&&!(b.isWebView&&b.isWebView()))return;
    vk.bridge=b;
    b.subscribe(e=>{
      const {type,data}=e.detail||{};
      if(type==='VKWebAppViewHide'){vk.hidden=true;dispatch('family-vk-hide')}
      if(type==='VKWebAppViewRestore'){vk.hidden=false;dispatch('family-vk-restore')}
      if(type==='VKWebAppUpdateConfig'&&data?.insets){
        for(const side of ['top','right','bottom','left']){
          const n=Number(data.insets[side]);
          if(Number.isFinite(n))document.documentElement.style.setProperty('--vk-inset-'+side,Math.max(0,Math.min(500,n))+'px');
        }
      }
    });
    Promise.resolve(b.send('VKWebAppInit')).then(res=>{
      if(res?.result===false)return;
      vk.ready=true;dispatch('family-vk-ready');
    }).catch(()=>{vk.ready=false});
  }
  if(vk.launched){
    const urls=['https://unpkg.com/@vkontakte/vk-bridge@2.15.0/dist/browser.min.js','https://cdn.jsdelivr.net/npm/@vkontakte/vk-bridge@2.15.0/dist/browser.min.js'];
    const loadSDK=i=>{if(i>=urls.length){vk.ready=false;return}const sdk=document.createElement('script');sdk.src=urls[i];sdk.async=true;sdk.onload=connect;sdk.onerror=()=>loadSDK(i+1);document.head.append(sdk)};
    loadSDK(0);
  }
})();
