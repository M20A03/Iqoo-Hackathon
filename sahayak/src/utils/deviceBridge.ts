import {Capacitor,registerPlugin,type PluginListenerHandle} from '@capacitor/core';
export interface DeviceBridge{openSystemApp(options:{app:string}):Promise<{opened:boolean}>;dial(options:{number:string}):Promise<{opened:boolean}>;recognize(options:{language:string;offline?:boolean}):Promise<{transcript:string}>;cancelRecognition():Promise<void>;speechDiagnostics():Promise<{available:boolean;onDeviceAvailable:boolean;microphoneGranted:boolean;cameraGranted:boolean;lastError:number;lastDurationMs:number;ttsReady:boolean}>;addListener(event:'speechState',listener:(state:{state:string})=>void):Promise<PluginListenerHandle>;speak(options:{text:string;language:string}):Promise<{started:boolean}>;stopSpeech():Promise<void>;openAccessibilitySettings():Promise<{opened:boolean}>}
export const Device=registerPlugin<DeviceBridge>('PulseEdgeDevice');
export async function requestDialer(number:string):Promise<string>{
 const normalized=number.replace(/[\s()-]/g,'');
 if(!/^\+?\d{3,15}$/.test(normalized))return 'Enter a valid phone number.';
 try{if(Capacitor.isNativePlatform()){const r=await Device.dial({number:normalized});return r.opened?'Dialer opened. Press Call to continue.':'No phone dialer available.';}window.location.href='tel:'+normalized;return 'Dialer requested. If it does not open, dial '+normalized+' manually.';}catch{return 'Unable to open the dialer. Dial '+normalized+' manually.';}
}

export async function openEmptyDialer():Promise<string>{try{if(Capacitor.isNativePlatform()){const r=await Device.dial({number:''});return r.opened?'Dialer opened. Enter a number and press Call.':'No phone dialer available.';}return 'Opening an empty phone dialer requires the Android app. Use trusted contacts or enter a number manually.';}catch{return 'Unable to open the phone dialer.';}}
