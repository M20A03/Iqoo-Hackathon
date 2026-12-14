import { AppLauncher } from '@capacitor/app-launcher';
import { Capacitor } from '@capacitor/core';
const apps:Record<string,{pkg:string,url:string}>={whatsapp:{pkg:'com.whatsapp',url:'https://www.whatsapp.com/'},youtube:{pkg:'com.google.android.youtube',url:'https://www.youtube.com/'},spotify:{pkg:'com.spotify.music',url:'https://open.spotify.com/'},maps:{pkg:'com.google.android.apps.maps',url:'https://maps.google.com/'},instagram:{pkg:'com.instagram.android',url:'https://www.instagram.com/'},gmail:{pkg:'com.google.android.gm',url:'https://mail.google.com/'},chrome:{pkg:'com.android.chrome',url:'https://www.google.com/'}};
async function openUrl(url:string):Promise<boolean>{if(Capacitor.isNativePlatform()){const r=await AppLauncher.openUrl({url});return r.completed;}const w=window.open(url,'_blank');if(w)w.opener=null;return !!w;}
export async function executeDeepLink(action:string,target?:string,text?:string):Promise<string>{
 const t=(target||'').toLowerCase().trim();
 try{
 if(action==='TIME')return new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
 if(action==='BACK'||action==='HOME'){window.scrollTo({top:0,behavior:'smooth'});return 'Returned to the top of this workspace.';}
 if(action==='SCROLL_DOWN'||action==='SCROLL_UP'){window.scrollBy({top:action==='SCROLL_DOWN'?400:-400,behavior:'smooth'});return 'Scrolled within PulseEdge.';}
 if(action==='CLICK_ELEMENT'&&text==='focused'){const el=document.activeElement;if(el instanceof HTMLButtonElement&&!el.disabled&&!/emergency|sos|delete|remove|sign out|logout|call|send|share/i.test((el.textContent||'')+' '+(el.getAttribute('aria-label')||''))){el.click();return 'Activated the focused in-app button.';}return 'Focus a non-destructive button first.';}
 if(action==='CALL'||(action==='OPEN_APP'&&t==='phone')){const number=(text||'').replace(/[\s()-]/g,'');if(!/^\+?\d{3,15}$/.test(number))return 'Enter a phone number using the voice command “call 1234567890” or open your phone dialer manually.';window.location.href='tel:'+number;return 'Dialer requested. Confirm the call on your device.';}
 if(action==='SEARCH'||action==='OPEN_AND_SEARCH'){if(!text?.trim())return 'Enter a search term.';const q=encodeURIComponent(text);const url=t==='youtube'?'https://www.youtube.com/results?search_query='+q:t==='maps'?'https://www.google.com/maps/search/?api=1&query='+q:'https://www.google.com/search?q='+q;return await openUrl(url)?'Search opened.':'Could not open search. Check browser permissions.';}
 if(['OPEN_APP','OPEN_AND_SEND','OPEN_AND_DO'].includes(action)){const name=t==='google maps'?'maps':t;const app=apps[name];if(!app)return 'This app is not supported by the current launcher.';let opened=false;if(Capacitor.isNativePlatform()){try{opened=(await AppLauncher.openUrl({url:app.pkg})).completed;}catch{/* fallback */}}if(!opened)opened=await openUrl(app.url);if(!opened)return 'Could not confirm launch.';return action==='OPEN_APP'?'Launch requested for '+name+'.':'App opened/requested. Complete the requested action manually; no message was sent.';}
 return 'This action is not supported in the current workspace.';
 }catch{return 'Unable to perform this action. Try using manual controls.';}
}
