import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RecoveryBoundary } from './components/RecoveryBoundary'
import App from './App.tsx'
import { Capacitor } from '@capacitor/core'

// Native builds use bundled assets, never a stale web service worker.
if(Capacitor.isNativePlatform() && 'serviceWorker' in navigator){
  void navigator.serviceWorker.getRegistrations().then(registrations=>Promise.all(registrations.map(registration=>registration.unregister()))).catch(()=>{});
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RecoveryBoundary><App /></RecoveryBoundary>
  </StrictMode>,
)
