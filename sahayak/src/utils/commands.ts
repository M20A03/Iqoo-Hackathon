import {canonicalCommand} from './localePacks.ts';
/** Deterministic parser for explicitly supported actions. No external NLP runtime. */
export interface Command {
 action:string;
 target?:string;
 text?:string;
 contact?:string;
 number?:number;
 confidence:number;
}
const APP_ALIASES:Record<string,string>={whatsapp:'whatsapp',youtube:'youtube',spotify:'spotify',music:'spotify',maps:'maps','google maps':'maps',instagram:'instagram',gmail:'gmail',chrome:'chrome',phone:'phone','phone dialer':'phone',email:'gmail',camera:'camera',settings:'settings','device settings':'settings',calculator:'calculator',contacts:'contacts',messages:'messages',sms:'messages','google chrome':'chrome','you tube':'youtube','whats app':'whatsapp'};
function appName(value:string){const raw=value.toLowerCase().trim();const key=Object.prototype.hasOwnProperty.call(APP_ALIASES,raw)?raw:raw.replace(/\s+app$/,'');return Object.prototype.hasOwnProperty.call(APP_ALIASES,key)?APP_ALIASES[key]:undefined;}
const OPEN_WHATSAPP=['व्हाट्सएप खोलो','ವಾಟ್ಸಾಪ್ ತೆರೆಯಿರಿ','வாட்ஸ்அப்பைத் திற','వాట్సాప్ తెరవండి','হোয়াটসঅ্যাপ খুলুন','व्हॉट्सअॅप उघडा','વોટ્સએપ ખોલો','വാട്ട്‌സ്ആപ്പ് തുറക്കുക','ਵਟਸਐਪ ਖੋਲ੍ਹੋ'];
const READ=['स्क्रीन पढ़ो','ಸ್ಕ್ರೀನ್ ಓದಿ','திரையைப் படிக்கவும்','స్క్రీన్ చదవండి','পর্দা পড়ুন','स्क्रीन वाचा','સ્ક્રીન વાંચો','സ്ക്രീൻ വായിക്കുക','ਸਕ੍ਰੀਨ ਪੜ੍ਹੋ'];
const unknown=():Command=>({action:'UNKNOWN',confidence:0});
export function parseCommand(transcript:string):Command{
 if(typeof transcript!=='string'||!transcript.trim()||transcript.length>1000)return unknown();
 const text=canonicalCommand(transcript).normalize('NFKC').trim().replace(/^please\s+/i,'').replace(/[.!?।؟]+$/,'').trim();
 const lower=text.toLowerCase().replace(/\s+/g,' ');
 if(OPEN_WHATSAPP.includes(lower))return {action:'OPEN_APP',target:'whatsapp',confidence:1};
 if(READ.includes(lower))return {action:'READ_SCREEN',confidence:1};
 const phrase=lower.match(/^speak phrase (\\d{1,2})$/);if(phrase&&Number(phrase[1])<12)return {action:'SPEAK_PHRASE',target:phrase[1],confidence:1};
 const exact:Record<string,string>={
  'back':'BACK','go back':'BACK','go home':'HOME','home screen':'HOME',
  'scroll down':'SCROLL_DOWN','scroll up':'SCROLL_UP','read screen':'READ_SCREEN','read text':'READ_SCREEN','read this':'READ_SCREEN','read aloud':'READ_SCREEN','read everything':'READ_SCREEN',
  'help':'EMERGENCY','help me':'EMERGENCY','emergency':'EMERGENCY','emergency help':'EMERGENCY','sos':'EMERGENCY',
  'what time is it':'TIME','time now':'TIME','volume up':'VOLUME_UP','volume down':'VOLUME_DOWN','increase volume':'VOLUME_UP','decrease volume':'VOLUME_DOWN'
 };
 if(Object.prototype.hasOwnProperty.call(exact,lower))return {action:exact[lower],confidence:1};
 const call=text.match(/^call\s+(\+?[0-9][0-9\s()-]{1,22}[0-9])(?:\s+on\s+phone)?$/i);
 if(call){const number=call[1].replace(/[\s()-]/g,'');return /^\+?\d{3,15}$/.test(number)?{action:'CALL',target:'phone',contact:number,confidence:1}:unknown();}
 if(/^call\b/i.test(text))return {action:'CALL',target:'phone',confidence:1};
 const openSearch=text.match(/^(?:open|launch|start|go to)\s+(.+?)\s+and\s+(?:search|look|find)(?:\s+for)?\s+(.+)$/i);
 if(openSearch){const target=appName(openSearch[1]);return target&&['youtube','maps','chrome'].includes(target)?{action:'OPEN_AND_SEARCH',target,text:openSearch[2].trim(),confidence:1}:unknown();}
 const open=text.match(/^(?:open|launch|start|go to)\s+(.+)$/i);
 if(open){const target=appName(open[1]);return target?{action:'OPEN_APP',target,confidence:1}:unknown();}
 const search=text.match(/^(?:search|look up|find|google)(?:\s+for)?\s+(.+)$/i);
 if(search)return {action:'SEARCH',text:search[1].trim(),confidence:1};
 if(/^(?:click|tap|press|select|hit)\b/i.test(text))return {action:'CLICK_ELEMENT',confidence:1};
 return unknown();
}
