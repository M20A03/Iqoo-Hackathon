import {localePack,canonicalCommand,normalise,hasLocalePack} from './localePacks.ts';
export type PersonalLocale={home:string[];phrases:string[];cmd:string[]};
export const localeSizes={home:10,phrases:12,cmd:4} as const;
export function blankLocale():PersonalLocale{return {home:Array(10).fill(''),phrases:Array(12).fill(''),cmd:Array(4).fill('')};}
export function validatePersonalLocale(input:unknown):PersonalLocale|null{
 if(!input||typeof input!=='object')return null;
 const source=input as Record<string,unknown>;const out=blankLocale();
 for(const key of Object.keys(localeSizes) as (keyof PersonalLocale)[]){
  const v=source[key];if(!Array.isArray(v)||v.length!==localeSizes[key]||v.some(x=>typeof x!=='string'||x.length>180||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(x)))return null;
  out[key]=v.map(x=>x.trim());
 }
 const commandKeys=out.cmd.filter(Boolean).map(normalise);if(new Set(commandKeys).size!==commandKeys.length)return null;
 // Existing exact commands, sensitive actions and arbitrary English action verbs cannot be redefined.
 if(commandKeys.some(x=>/^(open|launch|start|go|call|confirm|cancel|stop|end|click|tap|press|select|send|delete|read|search|find|volume|help|sos|emergency|back|home|speak)\b/i.test(x)||canonicalCommand(x)!==x))return null;
 return out;
}
export function mergeLocale(language:string,custom:PersonalLocale|null){
 const base=localePack(language);return {home:base.home.map((v,i)=>custom?.home[i]||v),phrases:base.phrases.map((v,i)=>custom?.phrases[i]||v),cmd:base.cmd.map((v,i)=>custom?.cmd[i]||v)};
}
export function phraseLanguage(language:string,index:number,custom:PersonalLocale|null){return custom?.phrases[index]||hasLocalePack(language)?language:'en';}
export function resolvePersonalCommand(text:string,custom:PersonalLocale|null){
 if(typeof text!=='string'||text.length>1000)return text;
 const canonical=canonicalCommand(text);if(canonical!==text)return canonical;
 const n=normalise(text);if(custom&&n){
  const i=custom.cmd.findIndex(x=>!!x&&normalise(x)===n);if(i>=0)return ['go home','open communication board','open whatsapp','stop audio'][i];
  const p=custom.phrases.findIndex(x=>!!x&&normalise(x)===n);if(p>=0&&!/^(open|call|confirm|cancel|stop|go|delete|help|emergency|sos)\b/i.test(n))return 'speak phrase '+p;
 }
 return text;
}
