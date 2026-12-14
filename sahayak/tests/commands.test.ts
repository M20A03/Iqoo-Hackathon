import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseCommand} from '../src/utils/commands.ts';
test('supported deterministic commands',()=>{
 for(const [input,action] of [['scroll down','SCROLL_DOWN'],['Please read screen.','READ_SCREEN'],['go home','HOME'],['help','EMERGENCY'],['what time is it?','TIME'],['volume up','VOLUME_UP'],['Open WhatsApp','OPEN_APP'],['स्क्रीन पढ़ो','READ_SCREEN'],['வாட்ஸ்அப்பைத் திற','OPEN_APP']])assert.equal(parseCommand(input).action,action,input);
});
test('unsupported and negated instructions never become actions',()=>{
 for(const text of ['do not scroll down','do not call 112','the word emergency','open nonexistent app','open youtube and send hello','   ','x'.repeat(1001),'not help me','open mouth','constructor','open constructor','open __proto__'])assert.equal(parseCommand(text).action,'UNKNOWN',text);
});
test('search preserves user text and does not execute embedded words',()=>{
 const a=parseCommand('Search for Emergency Help');
 assert.equal(a.action,'SEARCH');assert.equal(a.text,'Emergency Help');
 const b=parseCommand('Open YouTube and search for Scroll Down');
 assert.equal(b.action,'OPEN_AND_SEARCH');assert.equal(b.target,'youtube');assert.equal(b.text,'Scroll Down');
});
test('phone action validates digits; direct calls are never implemented by parser',()=>{
 assert.equal(parseCommand('Call +91 1234567890').contact,'+911234567890');
 assert.equal(parseCommand('Call Doctor').contact,undefined);
 assert.equal(parseCommand('Call 123 on WhatsApp').contact,undefined);
 assert.equal(parseCommand('Click delete').action,'CLICK_ELEMENT');
});

test('system and common app aliases',()=>{for(const [cmd,target] of [['open calculator','calculator'],['open camera','camera'],['open device settings','settings'],['open messages','messages'],['open whats app','whatsapp'],['open you tube','youtube']])assert.equal(parseCommand(cmd).target,target,cmd);});

import {classifyFace,intentionalBlink,zeroScores} from '../src/utils/faceSignals.ts';
test('face signal mapping and natural blink rejection',()=>{assert.equal(classifyFace({...zeroScores,left:.8,right:.1},zeroScores,.07).winkLeft,true);assert.equal(classifyFace({...zeroScores,left:.1,right:.8},zeroScores,.07).winkRight,true);const b=classifyFace({...zeroScores,left:.8,right:.8},zeroScores,.07);assert.equal(b.blinkBoth,true);assert.equal(b.winkLeft,false);assert.equal(b.winkRight,false);assert.equal(classifyFace({...zeroScores,smile:.65},zeroScores,.07).smile,true);assert.equal(intentionalBlink(140,1000,true),false);assert.equal(intentionalBlink(1100,1000,true),true);assert.equal(intentionalBlink(1100,1000,false),false);});

import {localePacks,canonicalCommand,plannedLanguages} from '../src/utils/localePacks.ts';
test('draft locale packs use consistent phrase slots and coverage',()=>{assert.equal(Object.keys(localePacks).length,15);assert.equal(plannedLanguages.length,8);for(const pack of Object.values(localePacks)){assert.equal(pack.home.length,10);assert.equal(pack.phrases.length,12);assert.equal(parseCommand(pack.cmd[2]).target,'whatsapp');assert.equal(parseCommand(pack.phrases[2]).action,'SPEAK_PHRASE');assert.equal(canonicalCommand(pack.cmd[0]),'go home');}for(const c of ['WhatsApp kholo','WhatsApp open pannu','WhatsApp open maadi','WhatsApp chalu karo'])assert.equal(parseCommand(c).target,'whatsapp');assert.equal(parseCommand('do not whatsapp kholo').action,'UNKNOWN');});

import {characterGroups,scriptsFor,removeCharacter} from '../src/utils/scriptKeyboard.ts';
test('script groups cover every scheduled-language profile',()=>{for(const lang of ['en','hi','mr','ne','sa','brx','doi','kok','mai','as','bn','gu','pa','or','ta','te','kn','ml','ur','ks','sd','mni','sat'])assert.ok(characterGroups(scriptsFor(lang)[0]).length>0,lang);assert.equal(removeCharacter('a𑄃'),'a');assert.ok(characterGroups('Tamil').flat().includes('அ'));});

import {calibratedThreshold,signalRange} from '../src/utils/faceSignals.ts';
test('personal calibration rejects very small movement and uses measured range',()=>{assert.equal(calibratedThreshold('smile',.03),null);assert.equal(calibratedThreshold('smile',.6),.33);assert.ok(Math.abs(signalRange('winkLeft',{...zeroScores,left:.7},{...zeroScores,left:.2})-.5)<1e-6);const result=classifyFace({...zeroScores,smile:.18},zeroScores,.07,.38,{smile:.12});assert.equal(result.smile,true);});

import {blankLocale,validatePersonalLocale,mergeLocale,resolvePersonalCommand,phraseLanguage} from '../src/utils/personalLocale.ts';
test('personal locale is validated and cannot override reserved commands',()=>{const p=blankLocale();p.phrases[2]='ᱫᱟᱜ';p.cmd[0]='ᱚᱲᱟᱜ';assert.ok(validatePersonalLocale(p));assert.equal(mergeLocale('sat',p).phrases[2],'ᱫᱟᱜ');assert.equal(phraseLanguage('sat',2,p),'sat');assert.equal(phraseLanguage('sat',3,p),'en');assert.equal(resolvePersonalCommand(p.cmd[0],p),'go home');assert.equal(resolvePersonalCommand(p.phrases[2],p),'speak phrase 2');p.cmd[0]='confirm dialer';assert.equal(validatePersonalLocale(p),null);assert.equal(validatePersonalLocale({home:[]}),null);});

test('exact mixed-language app commands cover more than WhatsApp',()=>{assert.equal(parseCommand('youtube खोलो').target,'youtube');assert.equal(parseCommand('calculator திற').target,'calculator');assert.equal(parseCommand('gmail ತೆರೆಯಿರಿ').target,'gmail');assert.equal(parseCommand('chrome کھولیں').target,'chrome');assert.equal(parseCommand('do not youtube खोलो').action,'UNKNOWN');});

import {validateSpeechPreferences} from '../src/utils/speechPreferences.ts';
test('speech preference bounds and privacy flag',()=>{assert.deepEqual(validateSpeechPreferences({rate:0.6,pitch:1.2,localOnly:true}),{rate:0.6,pitch:1.2,localOnly:true});assert.deepEqual(validateSpeechPreferences({rate:99,pitch:NaN,localOnly:'yes'}),{rate:0.9,pitch:1,localOnly:false});});

import {editMessage,initialEditor} from '../src/utils/messageEditor.ts';
test('message composition supports unicode cursor editing and undo',()=>{let e=editMessage(initialEditor,{type:'insert',value:'aᱫb'});e=editMessage(e,{type:'left'});e=editMessage(e,{type:'backspace'});assert.equal(e.text,'ab');assert.equal(e.cursor,1);e=editMessage(e,{type:'undo'});assert.equal(e.text,'aᱫb');assert.equal(e.cursor,2);e=editMessage(e,{type:'insert',value:'க'});assert.equal(e.text,'aᱫகb');e=editMessage(e,{type:'clear'});assert.equal(e.text,'');assert.equal(editMessage(e,{type:'undo'}).text,'aᱫகb');});
