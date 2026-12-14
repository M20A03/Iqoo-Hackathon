import {useState,useCallback,useRef,useEffect} from 'react';
import {Capacitor} from '@capacitor/core';
import {SUPPORTED_INDIAN_LANGUAGES, type SupportedLangCode} from '../utils/languageDict';
import {readSpeechPreferences} from '../utils/speechPreferences';
import {Device} from '../utils/deviceBridge';

export async function isSpeechPlaying(){try{if(Capacitor.isNativePlatform())return (await Device.speechOutputStatus()).speaking;return 'speechSynthesis' in window&&window.speechSynthesis.speaking;}catch{return false;}}
export function stopAudio(){if('speechSynthesis' in window)window.speechSynthesis.cancel();if(Capacitor.isNativePlatform())void Device.stopSpeech().catch(()=>{});}
export async function playSpeech(text:string,langCode:SupportedLangCode='en'):Promise<boolean>{
 const clean=text.trim().slice(0,4000);if(!clean||document.hidden)return false;
 const language=SUPPORTED_INDIAN_LANGUAGES[langCode]?.speechCode||'en-IN';
 const prefs=readSpeechPreferences();
 try{if(Capacitor.isNativePlatform())return (await Device.speak({text:clean,language,...prefs})).started;
 if(!('speechSynthesis' in window))return false;
 const u=new SpeechSynthesisUtterance(clean);u.lang=language;u.rate=prefs.rate;u.pitch=prefs.pitch;
 if(prefs.localOnly){const voice=window.speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.split('-')[0].toLowerCase()===language.split('-')[0].toLowerCase()).sort((a,b)=>Number(b.lang.toLowerCase()===language.toLowerCase())-Number(a.lang.toLowerCase()===language.toLowerCase()))[0];if(!voice)return false;u.voice=voice;}
 window.speechSynthesis.cancel();window.speechSynthesis.speak(u);return true;
 }catch{return false;}
}
export function speakText(text:string,langCode:SupportedLangCode='en'){void playSpeech(text,langCode);}
export function useSpeechRecognition(langCode:SupportedLangCode='en'){
 const [isListening,setIsListening]=useState(false),[transcript,setTranscript]=useState(''),[error,setError]=useState<string|null>(null);
 const [phase,setPhase]=useState('Idle');
 const [offline,setOffline]=useState(false),[timeoutMs,setTimeoutMs]=useState(35000),[silenceMs,setSilenceMs]=useState(2500);
 const ref=useRef<any>(null),nativeActive=useRef(false),generation=useRef(0);
 const cancel=useCallback(()=>{generation.current++;const r=ref.current;ref.current=null;if(r){r.onresult=null;r.onend=null;r.onerror=null;r.onstart=null;try{r.abort()}catch{/* stopped */}}if(nativeActive.current){nativeActive.current=false;void Device.cancelRecognition().catch(()=>{});}},[]);
 const stopListening=useCallback(()=>{cancel();setTranscript('');setIsListening(false);setPhase('Idle');},[cancel]);
 useEffect(()=>{setIsListening(false);setTranscript('');setError(null);return cancel;},[langCode,cancel]);
 useEffect(()=>{const hide=()=>{if(document.hidden&&!Capacitor.isNativePlatform())stopListening();};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[stopListening]);
 useEffect(()=>{if(!Capacitor.isNativePlatform())return;let alive=true;const handle=Device.addListener('speechState',e=>{if(alive&&nativeActive.current)setPhase(e.state==='listening'?'Listening':e.state==='processing'?'Processing':e.state==='preparing'?'Preparing microphone':'Idle');});return()=>{alive=false;void handle.then(h=>h.remove()).catch(()=>{});};},[]);
 const startListening=useCallback(()=>{
  if(ref.current||nativeActive.current||document.hidden)return;
  setTranscript('');setError(null);setPhase('Preparing microphone');
  const language=SUPPORTED_INDIAN_LANGUAGES[langCode]?.speechCode||'en-IN';
  if(Capacitor.isNativePlatform()){
   const token=++generation.current;nativeActive.current=true;setIsListening(true);
   void Device.recognize({language,offline,timeoutMs,silenceMs}).then(r=>{if(token===generation.current&&!document.hidden)setTranscript(r.transcript||'');}).catch(e=>{if(token===generation.current)setError(e?.message||'Native speech unavailable. Use typed commands.');}).finally(()=>{if(token===generation.current){nativeActive.current=false;setIsListening(false);setPhase('Idle');}});
   return;
  }
  if(offline){setError('Strict offline speech is available only on supported Android devices. Use typed commands.');setPhase('Idle');return;}
  const API=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!API){setError('Speech recognition is unavailable on this device. Use typed commands.');setPhase('Idle');return;}
  stopAudio();const r=new API();ref.current=r;r.continuous=false;r.interimResults=false;r.lang=language;
  r.onstart=()=>{if(ref.current===r){setIsListening(true);setPhase('Listening')}};
  r.onresult=(e:any)=>{if(ref.current===r)setTranscript(e.results[e.resultIndex]?.[0]?.transcript||'')};
  r.onerror=(e:any)=>{if(ref.current===r){setError(e.error||'Microphone unavailable');setTranscript('');setIsListening(false);setPhase('Idle');ref.current=null}};
  r.onend=()=>{if(ref.current===r){ref.current=null;setIsListening(false);setPhase('Idle')}};
  try{r.start();setIsListening(true)}catch{ref.current=null;setIsListening(false);setPhase('Idle');setError('Could not start microphone. Try typed commands.')}
 },[langCode,offline,timeoutMs,silenceMs]);
 const resetTranscript=useCallback(()=>setTranscript(''),[]);
 return {isListening,transcript,error,startListening,stopListening,resetTranscript,phase,offline,setOffline,timeoutMs,setTimeoutMs,silenceMs,setSilenceMs};
}
