import {useState,useEffect} from 'react';
import {Volume2,VolumeX,Plus,Trash2} from 'lucide-react';
import {getSetting,setSetting} from '../utils/storage';
import {playSpeech,stopAudio} from '../hooks/useSpeechRecognition';
import type {SupportedLangCode} from '../utils/languageDict';
function useLocalList<T>(key:string,defaults:T[]){
 const [items,setItems]=useState<T[]>(defaults),[ready,setReady]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{let active=true;void getSetting(key).then(v=>{if(active&&Array.isArray(v))setItems(v);}).catch(()=>{if(active)setNotice('Local storage unavailable. Changes may not survive restart.');}).finally(()=>{if(active)setReady(true);});return()=>{active=false};},[key]);
 useEffect(()=>{if(ready)void setSetting(key,items).catch(()=>setNotice('Could not save changes on this device.'));},[key,items,ready]);
 return {items,setItems,ready,notice};
}
export function CommunicationBoard({language}:{language:SupportedLangCode}){
 const {items,setItems,ready,notice}=useLocalList('communication-v1',['Yes','No','I need help','Please give me a moment','I would like some water']);
 const [phrase,setPhrase]=useState(''),[status,setStatus]=useState('');
 useEffect(()=>stopAudio,[]);
 const speak=async(text:string)=>setStatus(await playSpeech(text,language)?'Speech requested.':'Speech is unavailable. Check your device voice settings.');
 return <section className="pe-panel"><h2>Express yourself</h2><p>Tap a phrase to speak it. Phrases are stored locally, not shared with a server. Use non-sensitive text.</p><div className="pe-grid">{items.map((text,i)=><div key={i} className="pe-phrase"><button type="button" className="pe-secondary" onClick={()=>void speak(text)}><Volume2 size={18}/>{text}</button><button type="button" aria-label={'Remove phrase '+text} className="pe-icon" disabled={!ready} onClick={()=>setItems(v=>v.filter((_,j)=>j!==i))}><Trash2 size={18}/></button></div>)}</div><form className="pe-tool-form" onSubmit={e=>{e.preventDefault();const clean=phrase.trim();if(ready&&clean&&!items.includes(clean)&&items.length<50){setItems(v=>[...v,clean]);setPhrase('');}}}><label htmlFor="new-phrase">New phrase</label><input id="new-phrase" maxLength={160} value={phrase} onChange={e=>setPhrase(e.target.value)}/><button className="pe-primary" disabled={!ready||!phrase.trim()||items.includes(phrase.trim())||items.length>=50}><Plus size={18}/>Add phrase</button></form><button type="button" className="pe-secondary" onClick={()=>{stopAudio();setStatus('Audio stopped.');}}><VolumeX size={18}/>Stop audio</button><p role="status">{notice||status}</p></section>;
}
export function ReadingDesk({language}:{language:SupportedLangCode}){
 const [text,setText]=useState(''),[status,setStatus]=useState('');
 useEffect(()=>stopAudio,[]);
 return <section className="pe-panel"><h2>Read text aloud</h2><p>Paste or type text and edit it before listening. This text is not saved. For image recognition, use the medicine reference scanner.</p><label htmlFor="reading-text">Text to read</label><textarea id="reading-text" rows={9} maxLength={4000} className="pe-textarea" value={text} onChange={e=>setText(e.target.value)} placeholder="Paste text here"/><small>{text.length} / 4000 characters</small><button type="button" className="pe-primary" disabled={!text.trim()} onClick={()=>void playSpeech(text,language).then(ok=>setStatus(ok?'Speech requested.':'Speech unavailable on this device.'))}><Volume2 size={18}/>Read aloud</button><button type="button" className="pe-secondary" onClick={()=>{stopAudio();setStatus('Audio stopped.')}}><VolumeX size={18}/>Stop audio</button><p role="status">{status}</p></section>;
}
interface Task{ id:string; label:string; date:string; done:boolean }
export function DailyPlanner(){
 const {items,setItems,ready,notice}=useLocalList<Task>('planner-v1',[]);
 const [label,setLabel]=useState(''),[date,setDate]=useState('');
 return <section className="pe-panel"><h2>Your routine</h2><p>Save and track tasks locally. This planner does not schedule background alarms or notifications.</p><form className="pe-tool-form" onSubmit={e=>{e.preventDefault();if(!ready||!label.trim()||!date||items.length>=100)return;setItems(v=>[...v,{id:crypto.randomUUID(),label:label.trim(),date,done:false}]);setLabel('');setDate('');}}}><label htmlFor="task-label">Task</label><input id="task-label" maxLength={120} value={label} onChange={e=>setLabel(e.target.value)} required/><label htmlFor="task-date">Date</label><input id="task-date" type="date" value={date} onChange={e=>setDate(e.target.value)} required/><button className="pe-primary" disabled={!ready||!label.trim()||!date||items.length>=100}><Plus size={18}/>Add task</button></form>{items.length===0&&<p>No tasks yet.</p>}{[...items].sort((a,b)=>a.date.localeCompare(b.date)).map(task=><div key={task.id} className="pe-setting"><label className="pe-task"><input type="checkbox" checked={task.done} disabled={!ready} onChange={e=>setItems(v=>v.map(t=>t.id===task.id?{...t,done:e.target.checked}:t))}/><span><strong>{task.label}</strong><small>{task.date}</small></span></label><button type="button" className="pe-icon" aria-label={'Remove task '+task.label} disabled={!ready} onClick={()=>setItems(v=>v.filter(t=>t.id!==task.id))}><Trash2 size={18}/></button></div>)}{notice&&<p role="alert">{notice}</p>}</section>;
}
