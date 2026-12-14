import {useEffect,useState} from 'react';
import {Phone,Volume2,VolumeX,X} from 'lucide-react';
import {SUPPORTED_INDIAN_LANGUAGES,type SupportedLangCode} from '../utils/languageDict';
import {requestDialer} from '../utils/deviceBridge';
import {playSpeech,stopAudio} from '../hooks/useSpeechRecognition';
export function EmergencySosModal({lang,onClose}:{lang:SupportedLangCode;onClose:()=>void}){
 const [status,setStatus]=useState('');
 const [speaking,setSpeaking]=useState(false);
 const stop=()=>{stopAudio();setSpeaking(false)};
 useEffect(()=>stopAudio,[]);
 useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[onClose]);
 const guidance='If there is a medical emergency, call emergency services now. Follow the dispatcher’s instructions.';
 const speak=async()=>{if(speaking){stop();return;}setSpeaking(true);const ok=await playSpeech(guidance,'en');if(!ok){setSpeaking(false);setStatus('Speech playback is not available on this device.');}};
 const dial=async(number:string)=>{stop();setStatus(await requestDialer(number));};
 return <div className="pe-dialog-backdrop"><section className="pe-dialog" role="dialog" aria-modal="true" aria-label="Emergency options"><div className="pe-dialog-head"><div><span className="pe-eyebrow">Emergency support · India</span><h2>Call for help</h2></div><button autoFocus type="button" className="pe-icon" aria-label="Close emergency options" onClick={()=>{stop();onClose()}}><X size={24}/></button></div><p>{guidance}</p><p className="pe-muted">No siren, call, location sharing or message is triggered automatically. Your phone dialer will ask you to place the call.</p><div className="pe-emergency-grid"><button type="button" className="pe-emergency" onClick={()=>void dial('112')}><Phone size={20}/> 112 · Emergency</button><button type="button" className="pe-secondary" onClick={()=>void dial('108')}><Phone size={20}/> 108 · Ambulance</button></div><button type="button" className="pe-secondary" onClick={speak}>{speaking?<VolumeX size={18}/>:<Volume2 size={18}/>} {speaking?'Stop guidance':'Play English guidance'}</button><small className="pe-muted">Selected language: {SUPPORTED_INDIAN_LANGUAGES[lang]?.nativeName||'English'}. Voice guidance is currently English only.</small>{status&&<p role="status">{status}</p>}<button type="button" className="pe-secondary" onClick={()=>{stop();onClose()}}>Close</button></section></div>;
}
