import { AppLauncher } from '@capacitor/app-launcher';
import { Capacitor } from '@capacitor/core';
const apps:Record<string,{pkg:string,url:string}>={whatsapp:{pkg:'com.whatsapp',url:'https://www.whatsapp.com/'},youtube:{pkg:'com.google.android.youtube',url:'https://www.youtube.com/'},spotify:{pkg:'com.spotify.music',url:'https://open.spotify.com/'},maps:{pkg:'com.google.android.apps.maps',url:'https://maps.google.com/'},instagram:{pkg:'com.instagram.android',url:'https://www.instagram.com/'},gmail:{pkg:'com.google.android.gm',url:'https://mail.google.com/'},chrome:{pkg:'com.android.chrome',url:'https://www.google.com/'}};
async function openUrl(url:string){if(Capacitor.isNativePlatform()){await AppLauncher.openUrl({url});}else{window.open(url,'_blank','noopener');}}
export async function executeDeepLink(action:string,target?:string,text?:string){
 const t=(target||'').toLowerCase().trim();
 if(action==='BACK'||action==='HOME'){window.scrollTo({top:0,behavior:'smooth'});return;}
 if(action==='SCROLL_DOWN'||action==='SCROLL_UP'){window.scrollBy({top:action==='SCROLL_DOWN'?400:-400,behavior:'smooth'});return;}
 if(action==='CLICK_ELEMENT'&&text==='focused'){const el=document.activeElement;if(el instanceof HTMLButtonElement&&!el.disabled&&!/emergency|sos|delete|remove|sign out|logout|call|send|share/i.test(el.textContent||''))el.click();return;}
 if(action==='CALL'){const number=(text||'').replace(/[\s()-]/g,'');if(/^\+?\d{3,15}$/.test(number))window.location.href='tel:'+number;return;}
 if(action==='SEARCH'||action==='OPEN_AND_SEARCH'){if(text?.trim())await openUrl(t==='youtube'?'https://www.youtube.com/results?search_query='+encodeURIComponent(text):'https://www.google.com/search?q='+encodeURIComponent(text));return;}
 if(['OPEN_APP','OPEN_AND_SEND','OPEN_AND_DO'].includes(action)){const app=apps[t==='google maps'?'maps':t];if(!app)return;if(Capacitor.isNativePlatform()){try{const r=await AppLauncher.openUrl({url:app.pkg});if(r.completed)return;}catch{/* web fallback */}}await openUrl(app.url);}
}
