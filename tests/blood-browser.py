from playwright.sync_api import sync_playwright
from pathlib import Path
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
INDEX=Path(__file__).resolve().parents[1]/"index.html"
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(390,844),(1280,800)]:
  p=b.new_page(viewport={'width':w,'height':h});errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(INDEX.as_uri());p.wait_for_function('!booting')
  assert p.evaluate("DynastiaBlood.ready"),p.evaluate("DynastiaBlood.backend")
  p.get_by_role('button',name='Создать персонажа').click()
  p.get_by_role('button',name='Курьер',exact=False).first.click();p.get_by_role('button',name='Продолжить',exact=True).click()
  p.evaluate("paused=true;cash=-10000;show()")
  assert p.evaluate("family.pendingLife.credit==='offer'")
  p.locator('.choices button').first.click()
  assert p.evaluate("cash===10000&&activeLoan().remaining===23000")
  p.reload();p.wait_for_function('!booting')
  assert p.evaluate("cash===10000&&activeLoan().remaining===23000")
  p.locator('.outcome button').click()
  p.evaluate("cash=3000000;startEducation(null,'course','IT');advanceGameDays(180)")
  assert p.evaluate("profile(null).degrees.some(d=>d.field==='IT'&&d.type==='course')")
  p.evaluate("advanceGameDays(365)")
  assert p.evaluate("!activeLoan()")
  # Compare original and compiled rules without changing save contents; fixed random sequence.
  report=p.evaluate("""()=>{
    const initial=JSON.stringify(stateData());const random=Math.random;
    function run(on){applySave(JSON.parse(initial));DynastiaBlood.ready=on;let seed=123456;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      advanceGameDays(365*5);return [cash,day,job,income,profile(null).skill,profile(null).intellect,profile(null).experience,personAge(null),familyExpense()]}
    const wasm=run(true),js=run(false);DynastiaBlood.ready=true;Math.random=random;return {wasm,js,calls:DynastiaBlood.calls}
  }""")
  print(w,report,flush=True)
  assert all(abs(a-z)<1e-5 if isinstance(a,(float,int)) else a==z for a,z in zip(report['wasm'],report['js'])),report
  assert report['calls']>1000
  assert not errors,errors
  p.close()
 # Force no WebAssembly, ensure unchanged local save works.
 p=b.new_page();p.add_init_script("window.WebAssembly=undefined")
 p.goto(INDEX.as_uri());p.wait_for_function('!booting')
 assert p.evaluate("!DynastiaBlood.ready")
 p.get_by_role('button',name='Создать персонажа').click()
 p.get_by_role('button',name='Курьер',exact=False).first.click();p.get_by_role('button',name='Продолжить',exact=True).click()
 assert p.evaluate("stage==='play'")
 print('Fallback PASS')
 # Mock VK Bridge transport; clear local copy and restore exclusively from cloud.
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=INDEX.parent))
 Thread(target=server.serve_forever,daemon=True).start()
 store={}
 p=b.new_page()
 def sdk(route):
  source=(INDEX.parent/'js/vk.js').read_text()
  assert 'loadSDK(0);' in source
  source=source.replace('loadSDK(0);','window.vkBridge={subscribe(){},send(method,args){return window.mockVK(method,args)}};connect();')
  route.fulfill(content_type='application/javascript',body=source)
 def bridge(method,args=None):
  if method=='VKWebAppStorageGet':return {'keys':[{'key':k,'value':store.get(k,'')} for k in args['keys']]}
  if method=='VKWebAppStorageSet':store[args['key']]=args['value']
  return {'result':True}
 p.expose_function('mockVK',bridge)
 p.route('**/js/vk.js?*',sdk)
 p.on('pageerror',lambda e: print('VK page error',e,flush=True))
 url=f'http://127.0.0.1:{server.server_port}/?vk_user_id=123&vk_app_id=456'
 p.goto(url);p.wait_for_function('!booting&&cloudAllowed')
 p.get_by_role('button',name='Создать персонажа').click()
 p.get_by_role('button',name='Курьер',exact=False).first.click();p.get_by_role('button',name='Продолжить',exact=True).click()
 p.evaluate('async()=>{paused=true;cash=123456;save();if(cloudTask)await cloudTask;await flushCloud()}')
 assert 'dynastia_save_v1' in store
 p.evaluate('localStorage.clear()');p.reload()
 p.wait_for_function('!booting&&cloudAllowed')
 assert p.evaluate('cash===123456&&stage==="play"&&DynastiaBlood.ready')
 assert p.evaluate("JSON.stringify(DynastiaBlood.vectorN(4,'pack_effect',10000,5000,95,115,-500,-3500,20,20,1,1))==='[9500,3000,100,120]'")
 print('Mock VK cloud restore and Blood event effects PASS')
 server.shutdown()
 b.close()
