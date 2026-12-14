import { useState, useCallback, useRef, useEffect } from 'react';
import { SUPPORTED_INDIAN_LANGUAGES, SupportedLangCode } from '../utils/languageDict';
export function useSpeechRecognition(langCode:SupportedLangCode='en'){
 const [isListening,setIsListening]=useState(false),[transcript,setTranscript]=useState(''),[error,setError]=useState<string|null>(null);
 const ref=useRef<any>(null);
 const stopListening=useCallback(()=>{try{ref.current?.stop()}catch{setIsListening(false)}},[]);
 useEffect(()=>{setIsListening(false);return()=>{const r=ref.current;ref.current=null;if(r){r.onresult=null;r.onend=null;r.onerror=null;r.onstart=null;try{r.abort()}catch{/* already stopped */}}};},[langCode]);
 useEffect(()=>{const hide=()=>{if(document.hidden){const r=ref.current;ref.current=null;if(r){r.onresult=null;r.onend=null;r.onerror=null;r.onstart=null;try{r.abort()}catch{/* already stopped */}}setTranscript('');setIsListening(false);}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[]);
 const startListening=useCallback(()=>{
  if(ref.current||document.hidden)return;
  const API=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!API){setError('Speech recognition is unavailable on this device. Use typed commands.');return;}
  setTranscript('');setError(null);const r=new API();ref.current=r;r.continuous=false;r.interimResults=false;r.lang=SUPPORTED_INDIAN_LANGUAGES[langCode]?.speechCode||'en-IN';
  r.onstart=()=>{if(ref.current===r)setIsListening(true)};
  r.onresult=(e:any)=>{if(ref.current===r)setTranscript(e.results[e.resultIndex]?.[0]?.transcript||'')};
  r.onerror=(e:any)=>{if(ref.current===r){setError(e.error||'Microphone unavailable');setTranscript('');setIsListening(false);ref.current=null}};
  r.onend=()=>{if(ref.current===r){ref.current=null;setIsListening(false)}};
  try{r.start();setIsListening(true)}catch{ref.current=null;setIsListening(false);setError('Could not start microphone. Try typed commands.')}
 },[langCode]);
 const resetTranscript=useCallback(()=>setTranscript(''),[]);
 return {isListening,transcript,error,startListening,stopListening,resetTranscript};
}
export function speakText(text:string,langCode:SupportedLangCode='en'){
 if('speechSynthesis' in window&&text.trim()){window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang=SUPPORTED_INDIAN_LANGUAGES[langCode]?.speechCode||'en-IN';utterance.rate=0.9;window.speechSynthesis.speak(utterance);}
}
