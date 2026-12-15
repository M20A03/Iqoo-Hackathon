import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:320,height:640},{width:390,height:844},{width:844,height:390},{width:1440,height:900}]){
  const context=await browser.newContext({viewport});
  const page=await context.newPage();
  await page.addInitScript(()=>{window.__speechCalls=0;class TestRecognition{start(){this.onstart?.();window.__recognition=this;}abort(){this.onend?.();}}window.SpeechRecognition=TestRecognition;if(window.speechSynthesis){window.speechSynthesis.speak=()=>{window.__speechCalls++};}});
  const fatal=[];page.on('pageerror',e=>fatal.push(e.message));
  try {
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.getByTestId('go-communication').waitFor();
  const controls=page.locator('#access-session-bar');
  assert.equal(await page.locator('#access-session-details').isVisible(),false,'Shared controls must start collapsed');
  assert.ok((await controls.boundingBox()).height<=125,'Idle controls must not fill the viewport');
  if(viewport.width<=860&&viewport.height>=640){assert.ok(await page.getByTestId('go-communication').evaluate(el=>el.getBoundingClientRect().top<innerHeight-90),'Home primary action must start above bottom navigation');await page.locator('.pe-bottom').getByRole('button',{name:'Apps',exact:true}).click();await page.waitForFunction(()=>location.hash==='#shortcuts');assert.equal(await page.locator('#access-session-details').isVisible(),false);await page.locator('.pe-bottom').getByRole('button',{name:'Voice control',exact:true}).click();await page.waitForFunction(()=>location.hash==='#voice');assert.ok(await page.getByRole('button',{name:'Activate voice control'}).evaluate(el=>el.getBoundingClientRect().top<innerHeight-90),'Voice action must be visible without scrolling');await page.locator('.pe-bottom').getByRole('button',{name:'Settings',exact:true}).click();await page.waitForFunction(()=>location.hash==='#settings');assert.ok(await page.getByRole('heading',{name:'Accessibility & privacy',exact:true}).evaluate(el=>el.getBoundingClientRect().top<innerHeight-90),'Settings must be visible without scrolling');await page.locator('.pe-bottom').getByRole('button',{name:'Home',exact:true}).click();await page.getByTestId('go-communication').waitFor();}
  for(const id of ['voice','face','eye','switch','hybrid','shortcuts','diagnostics','pharma','vault','assistant','caregiver','iqoo','communication','reading','planner','device','secure-note','reminder','contacts','offline']){
   if(!await page.getByTestId('go-'+id).isVisible())await page.getByText('More controls and research tools',{exact:true}).click();
   await page.getByTestId('go-'+id).click();
   await page.waitForFunction(id=>location.hash==='#'+id,id);
   assert.equal(await page.getByText('PulseEdge could not open this screen',{exact:true}).count(),0,id+' crashed');
   if(id==='voice'){
    await page.getByRole('button',{name:'Activate voice control'}).click();await page.getByRole('button',{name:'Stop listening'}).waitFor();await page.evaluate(()=>{const r=window.__recognition;r.onresult({resultIndex:0,results:[[{transcript:'scroll down'}]]});r.onend();});await page.getByText('Last recognised speech: scroll down',{exact:true}).waitFor();await page.getByTestId('command-feedback').getByText(/Scrolled within PulseEdge/).waitFor();
    await page.waitForTimeout(1200);
    await page.locator('#typed-command').fill('scroll down');
    await page.getByRole('button',{name:'Run command',exact:true}).click();
    await page.getByTestId('command-feedback').waitFor();
    assert.match(await page.getByTestId('command-feedback').innerText(),/Scrolled within PulseEdge/);
    await page.locator('#typed-command').fill('click focused');await page.getByRole('button',{name:'Run command',exact:true}).click();await page.getByTestId('command-feedback').getByText(/Voice activation of arbitrary focused buttons is disabled/).waitFor();
    await page.locator('#typed-command').fill('call 9999999999');await page.getByRole('button',{name:'Run command',exact:true}).click();await page.getByRole('button',{name:'Cancel dialer',exact:true}).waitFor();await page.getByRole('button',{name:'Cancel dialer',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Confirm dialer',exact:true}).count(),0);
   }
   if(['face','eye','hybrid'].includes(id))assert.equal(await page.getByTestId('camera-toggle').innerText(),'Enable camera');
   if(id==='eye'){await page.getByTestId('camera-toggle').click();await page.getByTestId('blink-highlight').waitFor();await page.getByRole('button',{name:'Next action',exact:true}).click();await page.getByRole('button',{name:'Select highlighted action',exact:true}).click();await page.getByTestId('command-feedback').getByText(/Scrolled within PulseEdge/).waitFor();await page.getByTestId('camera-toggle').click();}
   if(id==='switch'){
    await page.getByRole('button',{name:'Start Auto-Scan'}).click();
    await page.getByRole('button',{name:'Stop Scanning'}).click();
   }
   if(id==='communication'){await page.locator('#new-phrase').fill('Test phrase');await page.getByRole('button',{name:'Add phrase'}).click();await page.getByRole('button',{name:'Remove phrase Test phrase'}).waitFor();await page.getByRole('button',{name:'Remove phrase Test phrase'}).click();}
   if(id==='reading'){await page.locator('#reading-text').fill('Testing text');assert.equal(await page.getByRole('button',{name:'Read aloud',exact:true}).isEnabled(),true);}
   if(id==='planner'){await page.locator('#task-label').fill('Test task');await page.locator('#task-date').fill('2026-12-20');await page.getByRole('button',{name:'Add task'}).click();await page.getByRole('button',{name:'Remove task Test task'}).waitFor();await page.getByRole('button',{name:'Remove task Test task'}).click();}
   if(id==='reading'){await page.locator('#reading-text').fill('Keep existing text');await page.getByLabel('Import plain text document',{exact:true}).setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('Sample text')});await page.getByRole('heading',{name:'Review imported text'}).waitFor();await page.getByRole('button',{name:'Cancel import',exact:true}).click();assert.equal(await page.locator('#reading-text').inputValue(),'Keep existing text');await page.getByLabel('Import plain text document',{exact:true}).setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('Sample text')});await page.getByRole('button',{name:'Use imported text',exact:true}).click();assert.equal(await page.locator('#reading-text').inputValue(),'Sample text');}
   if(id==='contacts'){await page.locator('#contact-name').fill('Test contact');await page.locator('#contact-number').fill('9999999999');await page.getByRole('button',{name:'Add contact'}).click();await page.getByRole('button',{name:'Remove contact Test contact'}).click();await page.getByRole('button',{name:'Cancel removal',exact:true}).click();await page.getByRole('button',{name:'Remove contact Test contact'}).waitFor();await page.getByRole('button',{name:'Remove contact Test contact'}).click();await page.getByRole('button',{name:'Confirm removal',exact:true}).click();await page.getByRole('button',{name:'Remove contact Test contact'}).waitFor({state:'detached'});}
   if(id==='secure-note')await page.getByText('Unavailable on web. No unencrypted browser fallback is provided.').waitFor();
   if(id==='offline'){await page.getByRole('button',{name:'Run offline capability checks'}).click();await page.getByText('Write/read/delete probe passed',{exact:true}).waitFor();await page.getByText('Typed command engine',{exact:true}).waitFor();}
   if(id==='assistant'){await page.getByRole('button',{name:'Use voice commands',exact:true}).click();await page.getByRole('button',{name:'Open related tool',exact:true}).waitFor();}
   if(id==='diagnostics')assert.equal(await page.getByText('Synthesize Breath Sound',{exact:true}).count(),0);
   await page.getByRole('button',{name:'Back to overview'}).click();
   await page.getByTestId('go-communication').waitFor();
  }
  await controls.getByRole('button',{name:/My controls/}).click();await page.locator('#access-mode').selectOption('two-switch');await page.getByTestId('access-start').click();await page.waitForFunction(()=>document.querySelector('[data-testid="access-highlight"]')?.textContent?.includes('Communicate'));await page.keyboard.press('Enter');await page.waitForFunction(()=>location.hash==='#communication');await page.getByTestId('access-highlight').waitFor();await page.waitForFunction(()=>document.querySelector('[data-testid="access-highlight"]')?.textContent?.includes('Yes'));await page.waitForTimeout(700);await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__speechCalls>0);await page.getByRole('button',{name:'Pause controls',exact:true}).click();await page.getByRole('button',{name:'Back to overview'}).click();
  await controls.getByRole('button',{name:/My controls/}).click();await page.locator('#access-mode').selectOption('voice');await page.getByTestId('access-start').click();await page.waitForFunction(()=>document.querySelector('[data-testid="access-highlight"]')?.textContent==='Communicate');await page.locator('.pe-voice-panel').getByRole('button',{name:/Voice access/}).click();await page.locator('#typed-command').fill('select highlighted control');await page.getByRole('button',{name:'Run command',exact:true}).click();await page.waitForFunction(()=>location.hash==='#communication');await page.waitForFunction(()=>document.querySelector('[data-testid="access-highlight"]')?.textContent?.includes('Yes'));await page.waitForTimeout(1150);assert.equal((await page.getByTestId('access-highlight').innerText()).trim(),'Yes','Voice scanner must not advance automatically after page change');assert.equal(await page.locator('#access-session-details').isVisible(),false);assert.equal(await page.locator('#voice-session-details').isVisible(),false);await page.locator('.pe-voice-panel').getByRole('button',{name:/Voice access/}).click();await page.locator('#typed-command').fill('select highlighted control');await page.getByRole('button',{name:'Run command',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.pe-message')?.textContent==='Yes');await page.getByRole('button',{name:'Pause controls',exact:true}).click();await page.getByRole('button',{name:'Back to overview'}).click();await page.evaluate(()=>window.__speechCalls=0);
  await page.locator('.pe-header').getByRole('button',{name:'Emergency options'}).click();
  const dialog=page.getByRole('dialog',{name:'Emergency options'});
  await dialog.waitFor();assert.equal(await page.evaluate(()=>window.__speechCalls),0);
  await dialog.getByRole('button',{name:'Close',exact:true}).focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')),'Close emergency options');
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
  assert.equal(await dialog.count(),0);
  await page.goto('http://127.0.0.1:4173/#keyboard');await page.getByRole('button',{name:'ABCDEF',exact:true}).click();await page.getByRole('button',{name:'A',exact:true}).click();await page.getByRole('button',{name:'Clear',exact:true}).click();await page.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(await page.locator('.pe-message').innerText(),'a');await page.getByRole('button',{name:'Move cursor left',exact:true}).click();await page.getByRole('button',{name:'ABCDEF',exact:true}).click();await page.getByRole('button',{name:'B',exact:true}).click();assert.equal(await page.locator('.pe-message').innerText(),'ba');await page.getByRole('button',{name:'Undo edit',exact:true}).click();assert.equal(await page.locator('.pe-message').innerText(),'a');await page.getByRole('button',{name:'Share message',exact:true}).click();await page.getByRole('heading',{name:'Review message before sharing',exact:true}).waitFor();assert.equal(await page.locator('[aria-label="Review message before sharing"] output').innerText(),'a');assert.equal(await page.getByRole('button',{name:'Open Android share sheet',exact:true}).isEnabled(),false);await page.getByRole('button',{name:'Cancel sharing',exact:true}).click();await page.getByText('Sharing cancelled.',{exact:true}).waitFor();await page.getByRole('button',{name:'Save as communication phrase',exact:true}).click();await page.getByText('Saved to communication board.',{exact:true}).waitFor();
  await page.goto('http://127.0.0.1:4173/#history');await page.getByText('No saved items.',{exact:false}).waitFor();
  await page.goto('http://127.0.0.1:4173/#settings');
  await page.getByRole('button',{name:'தமிழ்',exact:true}).click();await page.getByRole('button',{name:'Back to overview'}).click();await page.getByTestId('go-communication').click();await page.getByRole('button',{name:'எனக்கு தண்ணீர் வேண்டும்',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.pe-message')?.textContent==='எனக்கு தண்ணீர் வேண்டும்');await page.getByRole('button',{name:'Back to overview'}).click();await page.getByTestId('go-settings').click();await page.getByRole('button',{name:'English (India)',exact:true}).click();
  await page.getByRole('button',{name:'Personalise language pack',exact:true}).click();await page.getByRole('button',{name:'Export editable JSON',exact:true}).click();assert.match(await page.locator('#locale-json').inputValue(),/"phrases"/);await page.getByRole('button',{name:'Personalise language pack',exact:true}).click();
  await page.getByRole('button',{name:'Slower speech',exact:true}).click();assert.equal(await page.locator('#speech-rate').inputValue(),'0.8');await page.getByRole('button',{name:'Reset speech preferences',exact:true}).click();assert.equal(await page.locator('#speech-rate').inputValue(),'0.9');
  await page.getByRole('checkbox',{name:/Large controls/i}).check();
  await page.getByLabel('Workspace theme').selectOption('dark');
  await page.getByLabel('Smile',{exact:true}).selectOption('read screen');
  await page.waitForTimeout(400);
  await page.reload();
  await page.waitForFunction(()=>document.body.classList.contains('large-controls'));
  await page.waitForFunction(()=>document.documentElement.dataset.peTheme==='dark');
  assert.equal(await page.getByLabel('Smile',{exact:true}).inputValue(),'read screen');
  await page.getByRole('button',{name:'Reset gesture preferences'}).click();
  await page.getByLabel('Workspace theme').selectOption('light');
  await page.getByRole('checkbox',{name:/Large controls/i}).uncheck();
  await page.getByRole('button',{name:'Back to overview'}).click();
  await page.getByTestId('go-communication').waitFor();
  assert.deepEqual(fatal,[],'Unhandled browser errors');
  }catch(e){await page.screenshot({path:'test-results/failure-'+viewport.width+'.png',fullPage:true}).catch(()=>{});throw e;}
  finally{await context.close();}
 }
 console.log('Desktop and mobile navigation, command, switch and silent SOS checks passed');
}finally{await browser.close()}
