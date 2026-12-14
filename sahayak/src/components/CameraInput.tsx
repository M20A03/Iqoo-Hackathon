import {useEffect,useRef,useState} from 'react';
import {useFaceTracking} from '../hooks/useFaceTracking';
export default function CameraInput({mode,onNext,onPrevious,onSelect,onReady,onHolding}:{mode:'blink'|'face';onNext:()=>void;onPrevious:()=>void;onSelect:()=>void;onReady:(ready:boolean)=>void;onHolding:(v:boolean)=>void}){
 const [threshold,setThreshold]=useState(.38),[hold,setHold]=useState(1000);
 const {status,gestures,videoRef,isMockMode,calibration,recalibrate}=useFaceTracking(true,.07,threshold);
 const action=useRef({onNext,onPrevious,onSelect,onHolding});action.current={onNext,onPrevious,onSelect,onHolding};
 const armed=useRef(false),start=useRef(0),last=useRef(0);
 const ready=!isMockMode&&status==='Camera ready — calibrated';
 useEffect(()=>{onReady(ready);if(!ready){armed.current=false;start.current=0;action.current.onHolding(false);}},[ready,onReady]);
 useEffect(()=>{if(!ready)return;const now=performance.now();
 if(mode==='blink'){if(gestures.blinkBoth){if(armed.current&&!start.current){start.current=now;action.current.onHolding(true);}return;}if(start.current&&now-start.current>=hold&&now-start.current<8000&&now-last.current>1200){last.current=now;action.current.onSelect();}start.current=0;action.current.onHolding(false);armed.current=true;return;}
 if(gestures.blinkBoth){armed.current=false;return;}
 const fn=gestures.winkLeft?'onPrevious':gestures.winkRight?'onNext':gestures.smile?'onSelect':null;
 if(!fn){armed.current=true;return;}if(!armed.current)return;
 const timer=setTimeout(()=>{if(!armed.current||performance.now()-last.current<1000)return;armed.current=false;last.current=performance.now();action.current[fn]();},350);return()=>clearTimeout(timer);
 },[mode,ready,gestures.blinkBoth,gestures.winkLeft,gestures.winkRight,gestures.smile,hold]);
 return <div className="pe-panel"><p role="status">{status}</p><progress aria-label="Camera calibration" max={100} value={calibration}/>{!isMockMode&&<video ref={videoRef} autoPlay playsInline muted className="pe-access-camera" style={{transform:'scaleX(-1)'}}/>}<label>Detection threshold <input type="range" min={.2} max={.65} step={.01} value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/></label>{mode==='blink'&&<label>Intentional blink duration: {hold} ms <input type="range" min={800} max={2500} step={100} value={hold} onChange={e=>setHold(Number(e.target.value))}/></label>}<button className="pe-secondary" onClick={()=>{armed.current=false;start.current=0;recalibrate();}}>Recalibrate</button><p>{mode==='face'?'Left wink: previous. Right wink: next. Smile: select.':'Close both eyes deliberately and reopen to select.'} Hardware accuracy requires individual testing.</p></div>;
}
