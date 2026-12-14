import { AppLauncher } from '@capacitor/app-launcher';
import { Capacitor } from '@capacitor/core';
import { Device,requestDialer,openEmptyDialer } from './deviceBridge';
import { NativeTools } from './nativeTools';
const apps:Record<string,{pkg:string,url:string}>={whatsapp:{pkg:'com.whatsapp',url:'https://www.whatsapp.com/'},youtube:{pkg:'com.google.android.youtube',url:'https://www.youtube.com/'},spotify:{pkg:'com.spotify.music',url:'https://open.spotify.com/'},maps:{pkg:'com.google.android.apps.maps',url:'https://maps.google.com/'},instagram:{pkg:'com.instagram.android',url:'https://www.instagram.com/'},gmail:{pkg:'com.google.android.gm',url:'https://mail.google.com/'},chrome:{pkg:'com.android.chrome',url:'https://www.google.com/'}};
async function openUrl(url:string):Promise<boolean>{if(Capacitor.isNativePlatform()){const r=await AppLauncher.openUrl({url});return r.completed;}const w=window.open(url,'_blank');if(w)w.opener=null;return !!w;}
export async function executeDeepLink(action:string,target?:string,text?:string):Promise<string>{
 const t=(target||'').toLowerCase().trim();
 try{
 if(action==='VOLUME_UP'||action==='VOLUME_DOWN'){if(!Capacitor.isNativePlatform())return 'Media volume control requires the installed Android app.';const result=await NativeTools.changeVolume({direction:action==='VOLUME_UP'?'up':'down'});return 'Android media volume: '+result.volume+'.';}
 if(action==='TIME')return new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
 if(action==='BACK'||action==='HOME'){window.scrollTo({top:0,behavior:'smooth'});return 'Returned to the top of this workspace.';}
 if(action==='SCROLL_DOWN'||action==='SCROLL_UP'){window.scrollBy({top:action==='SCROLL_DOWN'?400:-400,behavior:'smooth'});return 'Scrolled within PulseEdge.';}
 if(action==='CLICK_ELEMENT')return 'Direct button activation is unavailable. Use visible controls or switch scanning.';
 if(action==='OPEN_APP'&&['camera','settings','calculator','contacts','messages'].includes(t)){if(!Capacitor.isNativePlatform())return 'This system app requires Android.';return (await Device.openSystemApp({app:t})).opened?'Android '+t+' launch requested.':'No compatible '+t+' application available.';}
 if(action==='OPEN_APP'&&t==='phone')return openEmptyDialer();
 if(action==='CALL')return text?.trim()?requestDialer(text):'Enter a phone number or use Emergency options.';
 if(action==='SEARCH'||action==='OPEN_AND_SEARCH'){if(!text?.trim())return 'Enter a search term.';const q=encodeURIComponent(text);const url=t==='youtube'?'https://www.youtube.com/results?search_query='+q:t==='maps'?'https://www.google.com/maps/search/?api=1&query='+q:'https://www.google.com/search?q='+q;return await openUrl(url)?'Search opened.':'Could not open search. Check browser permissions.';}
 if(['OPEN_APP','OPEN_AND_SEND','OPEN_AND_DO'].includes(action)){const name=t==='google maps'?'maps':t;const app=Object.prototype.hasOwnProperty.call(apps,name)?apps[name]:undefined;if(!app)return 'This app is not supported by the current launcher.';let opened=false;if(Capacitor.isNativePlatform()){try{opened=(await AppLauncher.openUrl({url:app.pkg})).completed;}catch{/* fallback */}}if(opened)return 'Native launch requested for '+name+'.';opened=await openUrl(app.url);return opened?'Browser fallback opened for '+name+'.':'Could not confirm launch.';}
 return 'This action is not supported in the current workspace.';
 }catch{return 'Unable to perform this action. Try using manual controls.';}
}
