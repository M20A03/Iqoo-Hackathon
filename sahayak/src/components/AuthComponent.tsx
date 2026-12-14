import {useState} from 'react';
import {Capacitor} from '@capacitor/core';
import {auth,provider,signInWithPopup} from '../utils/firebase';
export function AuthComponent(){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const native=Capacitor.isNativePlatform();
 const login=async()=>{if(native){setError('Google sign-in requires a native OAuth integration, which is not configured. Continue as guest.');return;}try{setBusy(true);setError('');await signInWithPopup(auth,provider);}catch{setError('Sign-in unavailable. Check your connection or continue as guest.');}finally{setBusy(false);}};
 return <section className="pe-auth"><img src="/icons/icon-192.png" alt="PulseEdge" width={56} height={56}/><h2>Welcome to PulseEdge</h2><p>Account access is optional. Your accessibility tools work in guest mode.</p><button type="button" className="pe-primary" disabled={busy} onClick={()=>void login()}>{busy?'Signing in…':native?'Check account availability':'Continue with Google'}</button>{error&&<p role="alert">{error}</p>}</section>;
}
