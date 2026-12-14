import {useEffect,useState} from 'react';
import {getSetting,setSetting} from '../utils/storage';
import {validatePersonalLocale,mergeLocale,type PersonalLocale} from '../utils/personalLocale';
const event='pulseedge-locale-change';
export async function savePersonalLocale(language:string,value:PersonalLocale){
 const valid=validatePersonalLocale(value);if(!valid)throw Error('Invalid language pack or conflicting command alias.');
 await setSetting('personal-locale-v1-'+language,valid);window.dispatchEvent(new CustomEvent(event,{detail:language}));
}
export function usePersonalLocale(language:string){
 const [state,setState]=useState<{language:string;value:PersonalLocale|null}>({language,value:null});
 useEffect(()=>{let alive=true,seq=0;const load=()=>{const id=++seq;void getSetting('personal-locale-v1-'+language).then(v=>{if(alive&&id===seq)setState({language,value:validatePersonalLocale(v)});}).catch(()=>{if(alive&&id===seq)setState({language,value:null});});};load();const change=(e:Event)=>{if((e as CustomEvent).detail===language)load();};window.addEventListener(event,change);return()=>{alive=false;window.removeEventListener(event,change);};},[language]);
 const custom=state.language===language?state.value:null;
 return {custom,pack:mergeLocale(language,custom)};
}
