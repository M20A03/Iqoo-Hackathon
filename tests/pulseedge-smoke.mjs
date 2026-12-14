import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  const context=await browser.newContext({viewport});
  const page=await context.newPage();
  await page.addInitScript(()=>{window.__speechCalls=0;if(window.speechSynthesis){window.speechSynthesis.speak=()=>{window.__speechCalls++};}});
  const fatal=[];page.on('pageerror',e=>fatal.push(e.message));
  try {
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.getByTestId('go-voice').waitFor();
  for(const id of ['voice','face','eye','switch','hybrid','shortcuts','diagnostics','pharma','vault','assistant','caregiver','iqoo']){
   await page.getByTestId('go-'+id).click();
   await page.waitForFunction(id=>location.hash==='#'+id,id);
   assert.equal(await page.getByText('PulseEdge could not open this screen',{exact:true}).count(),0,id+' crashed');
   if(id==='voice'){
    await page.locator('#typed-command').fill('scroll down');
    await page.getByRole('button',{name:'Run command',exact:true}).click();
    await page.getByTestId('command-feedback').waitFor();
    assert.match(await page.getByTestId('command-feedback').innerText(),/Scrolled within PulseEdge/);
   }
   if(['face','eye','hybrid'].includes(id))assert.equal(await page.getByTestId('camera-toggle').innerText(),'Enable camera');
   if(id==='switch'){
    await page.getByRole('button',{name:'Start Auto-Scan'}).click();
    await page.getByRole('button',{name:'Stop Scanning'}).click();
   }
   if(id==='diagnostics')assert.equal(await page.getByText('Synthesize Breath Sound',{exact:true}).count(),0);
   await page.getByRole('button',{name:'Back to overview'}).click();
   await page.getByTestId('go-voice').waitFor();
  }
  await page.locator('.pe-header').getByRole('button',{name:'Emergency options'}).click();
  const dialog=page.getByRole('dialog',{name:'Emergency options'});
  await dialog.waitFor();assert.equal(await page.evaluate(()=>window.__speechCalls),0);
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
  assert.equal(await dialog.count(),0);
  await page.goto('http://127.0.0.1:4173/#settings');
  await page.getByRole('checkbox',{name:/Large controls/i}).check();
  await page.waitForTimeout(400);
  await page.reload();
  await page.waitForFunction(()=>document.body.classList.contains('large-controls'));
  await page.getByRole('checkbox',{name:/Large controls/i}).uncheck();
  await page.getByRole('button',{name:'Back to overview'}).click();
  await page.getByTestId('go-voice').waitFor();
  assert.deepEqual(fatal,[],'Unhandled browser errors');
  }catch(e){await page.screenshot({path:'test-results/failure-'+viewport.width+'.png',fullPage:true}).catch(()=>{});throw e;}
  finally{await context.close();}
 }
 console.log('Desktop and mobile navigation, command, switch and silent SOS checks passed');
}finally{await browser.close()}
