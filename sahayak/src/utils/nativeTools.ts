import {registerPlugin} from '@capacitor/core';
interface NativeTools {
 navigationStatus():Promise<{enabled:boolean}>;
 navigate(options:{action:'home'|'back'}):Promise<{performed:boolean}>;
 deviceState():Promise<{battery:number;androidApi:number;volume:number;maxVolume:number}>;
 changeVolume(options:{direction:'up'|'down'}):Promise<{volume:number}>;
 saveNote(options:{text:string}):Promise<{saved:boolean}>;
 readNote():Promise<{text:string}>;
 deleteNote():Promise<{deleted:boolean}>;
 scheduleReminder(options:{at:number}):Promise<{scheduled:boolean}>;
 cancelReminder():Promise<{cancelled:boolean}>;
}
export const NativeTools=registerPlugin<NativeTools>('PulseEdgeTools');
