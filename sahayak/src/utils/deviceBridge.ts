import {Capacitor,registerPlugin} from '@capacitor/core';
interface DeviceBridge{dial(options:{number:string}):Promise<{opened:boolean}>}
const Device=registerPlugin<DeviceBridge>('PulseEdgeDevice');
export async function requestDialer(number:string):Promise<string>{
 const normalized=number.replace(/[\s()-]/g,'');
 if(!/^\+?\d{3,15}$/.test(normalized))return 'Enter a valid phone number.';
 try{if(Capacitor.isNativePlatform()){const r=await Device.dial({number:normalized});return r.opened?'Dialer opened. Press Call to continue.':'No phone dialer available.';}window.location.href='tel:'+normalized;return 'Dialer requested. If it does not open, dial '+normalized+' manually.';}catch{return 'Unable to open the dialer. Dial '+normalized+' manually.';}
}
