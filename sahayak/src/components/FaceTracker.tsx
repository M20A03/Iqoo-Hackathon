import {useEffect,useRef,useState} from 'react';
import {useFaceTracking,type FaceGestures} from '../hooks/useFaceTracking';
import {gestureKeys,gestureLabels,type GestureKey,type GestureMap} from '../utils/gesturePreferences';
interface FaceTrackerProps{onGesture:(gesture:string)=>void;isActive:boolean;mapping:GestureMap;sensitivity:number}
const keys:Record<GestureKey,keyof FaceGestures>={HEAD_NOD_DOWN:'headNodDown',HEAD_TILT_UP:'headTiltUp',BLINK_LEFT:'winkLeft',BLINK_RIGHT:'winkRight',SMILE:'smile'};
export function FaceTracker({onGesture,isActive,mapping,sensitivity}:FaceTrackerProps){
 const {status,gestures,videoRef,isMockMode}=useFaceTracking(isActive,sensitivity);
 const last=useRef(0),armed=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [feedback,setFeedback]=useState('');
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 const report=(key:GestureKey,simulated=false)=>{setFeedback((simulated?'Manual demonstration: ':'Detected: ')+gestureLabels[key]+(mapping[key]==='none'?' — no action assigned':' — '+mapping[key]+' requested'));if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>setFeedback(''),2200);if(mapping[key]!=='none')onGesture(key);};
 const detected=gestureKeys.find(key=>gestures[keys[key]]);
 useEffect(()=>{if(!isActive||isMockMode||status!=='Camera ready — calibrated'){armed.current=false;return;}if(!detected){armed.current=true;return;}if(!armed.current||Date.now()-last.current<1200)return;armed.current=false;last.current=Date.now();report(detected);},[detected,isActive,isMockMode,status,onGesture,mapping]);
 return <section className="pe-panel"><h2>Face gesture control</h2><p>Hold a neutral face during calibration, then return to neutral between intentional gestures. Only assigned in-app actions are requested.</p><p role="status">{status}</p>{!isMockMode?<video ref={videoRef} autoPlay playsInline muted className="w-full max-w-sm aspect-video object-cover rounded-xl bg-slate-100" style={{transform:'scaleX(-1)'}}/>:<div className="pe-panel"><p>Camera unavailable. These buttons manually demonstrate gesture mappings; they are not camera recognition.</p><div className="pe-grid">{gestureKeys.map(key=><button type="button" className="pe-secondary" key={key} onClick={()=>report(key,true)}>{gestureLabels[key]}</button>)}</div></div>}<p aria-live="polite">{feedback}</p><h2>Assigned actions</h2>{gestureKeys.map(key=><div key={key} className="pe-setting"><strong>{gestureLabels[key]}</strong><span>{mapping[key]==='none'?'Disabled':mapping[key]}</span></div>)}<p>Change assignments and sensitivity in Settings. Turn the camera off above to pause detection.</p></section>;
}
