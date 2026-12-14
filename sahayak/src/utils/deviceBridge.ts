import {Capacitor,registerPlugin} from '@capacitor/core';
export interface DeviceBridge{dial(options:{number:string}):Promise<{opened:boolean}>;recognize(options:{language:string}):Promise<{transcript:string}>;cancelRecognition():Promise<void>;speak(options:{text:string;language:string}):Promise<{started:boolean}>;stopSpeech():Promise<void>;openAccessibilitySettings():Promise<{opened:boolean}>}
export const Device=registerPlugin<DeviceBridge>('PulseEdgeDevice');
export async function requestDialer(number:string):Promise<string>{
 const normalized=number.replace(/[\s()-]/g,'');
 if(!/^\+?\d{3,15}$/.test(normalized))return 'Enter a valid phone number.';
 try{if(Capacitor.isNativePlatform()){const r=await Device.dial({number:normalized});return r.opened?'Dialer opened. Press Call to continue.':'No phone dialer available.';}window.location.href='tel:'+normalized;return 'Dialer requested. If it does not open, dial '+normalized+' manually.';}catch{return 'Unable to open the dialer. Dial '+normalized+' manually.';}
}
