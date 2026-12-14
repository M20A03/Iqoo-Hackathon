import {useEffect,useRef,useState} from 'react';
import {FaceLandmarker,FilesetResolver} from '@mediapipe/tasks-vision';
import {classifyFace,zeroScores,type FaceScores,type PersonalThresholds} from '../utils/faceSignals';
export type FaceGestures=ReturnType<typeof classifyFace>;
const neutral=():FaceGestures=>({smile:false,headNodDown:false,headTiltUp:false,headLeft:false,headRight:false,winkLeft:false,winkRight:false,blinkBoth:false});
export function useFaceTracking(isActive:boolean,sensitivity=0.07,threshold=0.38,personal:PersonalThresholds={}){
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const [status,setStatus]=useState('Preparing camera'),[gestures,setGestures]=useState(neutral),[scores,setScores]=useState<FaceScores>(zeroScores),[isMockMode,setIsMockMode]=useState(false),[calibration,setCalibration]=useState(0);
 const [baseline,setBaseline]=useState<FaceScores>(zeroScores);
 const config=useRef({sensitivity,threshold,personal});config.current={sensitivity,threshold,personal};
 const reset=useRef(0);
 useEffect(()=>{
  if(!isActive)return;const video=videoRef.current;if(!video)return;
  let cancelled=false,frame=0,lastTime=-1,lastFrame=0,lastScores=0,samples=0,epoch=reset.current,base={...zeroScores};
  let model:FaceLandmarker|null=null,stream:MediaStream|null=null;
  const publish=(next:FaceGestures)=>setGestures(prev=>Object.keys(next).every(k=>prev[k as keyof FaceGestures]===next[k as keyof FaceGestures])?prev:next);
  const stop=()=>{cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;stream=null;try{model?.close()}catch{}model=null;};
  const invalidate=()=>{samples=0;base={...zeroScores};publish(neutral());setCalibration(0);};
  const fail=(message:string)=>{stop();if(!cancelled){invalidate();setStatus(message);setIsMockMode(true);}};
  const tick=(now:number)=>{
   if(cancelled||!model)return;if(document.hidden){invalidate();stop();setStatus('Camera stopped — toggle camera to resume');return;}
   frame=requestAnimationFrame(tick);
   if(video.readyState<2||video.currentTime===lastTime||now-lastFrame<75)return;
   lastTime=video.currentTime;lastFrame=now;
   try{
    const result=model.detectForVideo(video,now),lm=result.faceLandmarks[0],cat=result.faceBlendshapes[0]?.categories;
    if(!lm||!cat||lm.length<455){invalidate();setStatus('No face detected — face the camera');return;}
    const score=(name:string)=>cat.find(c=>c.categoryName===name)?.score??0;
    const height=Math.hypot(lm[152].x-lm[10].x,lm[152].y-lm[10].y);
    if(height<0.02){invalidate();setStatus('Move closer to the camera');return;}
    const current={left:score('eyeBlinkLeft'),right:score('eyeBlinkRight'),smile:(score('mouthSmileLeft')+score('mouthSmileRight'))/2,pitch:(lm[1].y-(lm[234].y+lm[454].y)/2)/height,yaw:(lm[1].x-(lm[234].x+lm[454].x)/2)/height};
    if(now-lastScores>200){lastScores=now;setScores(current);}
    if(epoch!==reset.current){epoch=reset.current;invalidate();}
    if(samples<24){publish(neutral());for(const k of Object.keys(base) as (keyof FaceScores)[])base[k]=(base[k]*samples+current[k])/(samples+1);samples++;if(samples===24)setBaseline({...base});setCalibration(Math.round(samples/24*100));setStatus(samples===24?'Camera ready — calibrated':'Hold a comfortable neutral pose');return;}
    publish(classifyFace(current,base,config.current.sensitivity,config.current.threshold,config.current.personal));
   }catch{fail('Camera inference failed. Turn camera off and retry.');}
  };
  void(async()=>{try{
   setStatus('Loading local vision model');const root=new URL(import.meta.env.BASE_URL,window.location.origin);
   const files=await FilesetResolver.forVisionTasks(new URL('vision/wasm',root).href);if(cancelled)return;
   const create=(delegate:'GPU'|'CPU')=>FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('vision/face_landmarker.task',root).href,delegate},outputFaceBlendshapes:true,runningMode:'VIDEO',numFaces:1});
   let loaded:FaceLandmarker;try{loaded=await create('GPU');}catch{if(cancelled)return;loaded=await create('CPU');}
   if(cancelled){loaded.close();return;}model=loaded;setStatus('Waiting for camera permission');
   const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:360}},audio:false});
   if(cancelled){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;
   stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{if(!cancelled)fail('Camera disconnected. Retry or use switch controls.');},{once:true}));
   video.srcObject=stream;video.muted=true;video.playsInline=true;await video.play();if(!cancelled)frame=requestAnimationFrame(tick);
  }catch(err){if(!cancelled)fail(err instanceof DOMException&&err.name==='NotAllowedError'?'Camera permission denied. Use manual or switch controls.':'Camera or local model unavailable. Retry or use switch controls.');}})();
  return()=>{cancelled=true;stop();};
 },[isActive]);
 return {status,gestures,videoRef,isMockMode,scores,baseline,calibration,recalibrate:()=>{reset.current++;}};
}
