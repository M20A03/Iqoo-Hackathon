import {registerPlugin} from '@capacitor/core';
export type DeviceSettingsSection='wifi'|'bluetooth'|'display'|'sound'|'battery'|'keyboard'|'language'|'accessibility';
export type NativeDeviceState={battery:number;androidApi:number;volume:number;maxVolume:number;chargingKnown:boolean;charging:boolean;powerSaveKnown:boolean;powerSave:boolean};
export type HardwareCapabilities={accelerometer:boolean;gyroscope:boolean;proximity:boolean;frontCamera:boolean;camera:boolean;microphone:boolean;bluetooth:boolean;thermalStatus:number};
interface NativeTools {
 pastePlainText():Promise<{text:string}>;
 pickTextDocument():Promise<{selected:boolean;text?:string}>;
 pickPhoneContact():Promise<{selected:boolean;name?:string;number?:string}>;
 hardwareCapabilities():Promise<HardwareCapabilities>;
 openDeviceSettings(options:{section:DeviceSettingsSection}):Promise<{opened:boolean}>;
 shareText(options:{text:string;confirmed:boolean}):Promise<{opened:boolean}>;
 testHaptic():Promise<{performed:boolean}>;
 navigationStatus():Promise<{enabled:boolean}>;
 navigate(options:{action:'home'|'back'}):Promise<{performed:boolean}>;
 deviceState():Promise<NativeDeviceState>;
 changeVolume(options:{direction:'up'|'down'}):Promise<{volume:number}>;
 saveNote(options:{text:string}):Promise<{saved:boolean}>;
 readNote():Promise<{text:string}>;
 deleteNote():Promise<{deleted:boolean}>;
 scheduleReminder(options:{at:number}):Promise<{scheduled:boolean}>;
 cancelReminder():Promise<{cancelled:boolean}>;
}
export const NativeTools=registerPlugin<NativeTools>('PulseEdgeTools');
