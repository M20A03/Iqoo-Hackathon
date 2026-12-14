import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export interface FaceGestures {
 smile:boolean; eyebrowsRaised:boolean; headNodDown:boolean; headTiltUp:boolean; mouthOpen:boolean; winkLeft:boolean; winkRight:boolean; blinkBoth:boolean; sustainedWinkLeft:boolean; doubleEyebrowRaise:boolean;
}
const neutral=():FaceGestures=>({smile:false,eyebrowsRaised:false,headNodDown:false,headTiltUp:false,mouthOpen:false,winkLeft:false,winkRight:false,blinkBoth:false,sustainedWinkLeft:false,doubleEyebrowRaise:false});
export function useFaceTracking(isActive:boolean,sensitivity=0.07){
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const [status,setStatus]=useState('Preparing camera');
 const [gestures,setGestures]=useState(neutral);
 const [isMockMode,setIsMockMode]=useState(false);
 useEffect(()=>{
  if(!isActive)return;
  const video=videoRef.current;if(!video)return;
  let cancelled=false,frame=0,lastTime=-1,lastFrame=0,samples=0,baseline=0,winkAt=0;
  let model:FaceLandmarker|null=null,stream:MediaStream|null=null;
  const stop=()=>{cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());if(video.srcObject===stream)video.srcObject=null;stream=null;model?.close();model=null;};
  const fail=()=>{stop();if(!cancelled){setGestures(neutral());setStatus('Camera or model unavailable — manual simulator');setIsMockMode(true);}};
  const publish=(next:FaceGestures)=>setGestures(prev=>Object.keys(next).every(k=>prev[k as keyof FaceGestures]===next[k as keyof FaceGestures])?prev:next);
  const tick=(now:number)=>{
   if(cancelled||!model)return;if(document.hidden){publish(neutral());stop();setStatus('Camera stopped — toggle camera to resume');return;}frame=requestAnimationFrame(tick);
   if(video.readyState<2||video.currentTime===lastTime||now-lastFrame<50)return;lastTime=video.currentTime;lastFrame=now;
   try{
    const result=model.detectForVideo(video,now);const lm=result.faceLandmarks[0],cat=result.faceBlendshapes[0]?.categories;
    if(!lm||!cat||lm.length<455){samples=0;baseline=0;winkAt=0;publish(neutral());setStatus('No face detected — position your face in view');return;}
    const score=(name:string)=>cat.find(c=>c.categoryName===name)?.score??0;
    const height=Math.hypot(lm[152].x-lm[10].x,lm[152].y-lm[10].y);
    if(height<0.02){samples=0;baseline=0;winkAt=0;publish(neutral());setStatus('Move closer to the camera');return;}
    const pitch=height>0?(lm[1].y-(lm[234].y+lm[454].y)/2)/height:0;
    if(samples<24){publish(neutral());baseline=(baseline*samples+pitch)/(samples+1);samples++;setStatus(samples===24?'Camera ready — calibrated':'Hold a neutral pose for calibration');return;}
    const l=score('eyeBlinkLeft'),r=score('eyeBlinkRight');const left=r>0.65&&l<0.25,right=l>0.65&&r<0.25;
    if(left){if(!winkAt)winkAt=now;}else winkAt=0;
    publish({...neutral(),smile:score('mouthSmileLeft')>0.55&&score('mouthSmileRight')>0.55,headNodDown:pitch-baseline>sensitivity,headTiltUp:pitch-baseline< -sensitivity,winkLeft:left,winkRight:right,blinkBoth:l>0.7&&r>0.7,sustainedWinkLeft:!!winkAt&&now-winkAt>800});
   }catch{fail();}
  };
  void(async()=>{try{
   setStatus('Loading local vision model');const root=new URL(import.meta.env.BASE_URL,window.location.origin);
   const files=await FilesetResolver.forVisionTasks(new URL('vision/wasm',root).href);if(cancelled)return;
   const create=(delegate:'GPU'|'CPU')=>FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('vision/face_landmarker.task',root).href,delegate},outputFaceBlendshapes:true,runningMode:'VIDEO',numFaces:1});
   let loaded:FaceLandmarker;try{loaded=await create('GPU');}catch{if(cancelled)return;loaded=await create('CPU');}
   if(cancelled){loaded.close();return;}model=loaded;setStatus('Waiting for camera permission');
   const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:360}},audio:false});
   if(cancelled){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{if(!cancelled)fail();},{once:true}));video.srcObject=stream;video.muted=true;video.playsInline=true;await video.play();if(!cancelled)frame=requestAnimationFrame(tick);
  }catch{if(!cancelled)fail();}})();
  return()=>{cancelled=true;stop();};
 },[isActive,sensitivity]);
 return {status,gestures,setGestures,videoRef,isMockMode};
}
