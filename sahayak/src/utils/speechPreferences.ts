export type SpeechPreferencesValue={rate:number;pitch:number;localOnly:boolean};
export const defaultSpeechPreferences:SpeechPreferencesValue={rate:.9,pitch:1,localOnly:false};
const key='pulseedge-speech-preferences-v1';
export function validateSpeechPreferences(value:unknown):SpeechPreferencesValue{const x=value&&typeof value==='object'?value as Record<string,unknown>:{};return {rate:typeof x.rate==='number'&&Number.isFinite(x.rate)&&x.rate>=.5&&x.rate<=1.5?x.rate:.9,pitch:typeof x.pitch==='number'&&Number.isFinite(x.pitch)&&x.pitch>=.7&&x.pitch<=1.3?x.pitch:1,localOnly:x.localOnly===true};}
export function readSpeechPreferences(){try{return validateSpeechPreferences(JSON.parse(localStorage.getItem(key)||'null'));}catch{return {...defaultSpeechPreferences};}}
export function saveSpeechPreferences(value:SpeechPreferencesValue){try{localStorage.setItem(key,JSON.stringify(validateSpeechPreferences(value)));return true;}catch{return false;}}
