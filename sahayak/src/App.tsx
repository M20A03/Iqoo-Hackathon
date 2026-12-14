import { useState, useEffect, useCallback, useRef } from 'react';
import { LogOut, LogIn, User as UserIcon, X, Smartphone, Globe } from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';

// Firebase
import { auth, signOut } from './utils/firebase';

// Components
import { AuthComponent } from './components/AuthComponent';
import { ModeSelector, ControlMode } from './components/ModeSelector';
import { ScanComponent } from './components/ScanComponent';
import { FaceTracker } from './components/FaceTracker';
import { EyeTracking } from './components/EyeTracking';
import { SwitchControl } from './components/SwitchControl';
import { VoiceComponent } from './components/VoiceComponent';
import { AIResponse as AIResponseView } from './components/AIResponse';
import { UniversalAppLauncher } from './components/UniversalAppLauncher';
import { AccessibilityServiceDemo } from './components/AccessibilityServiceDemo';
import { SavedItems } from './components/SavedItems';
import { InstallButton } from './components/InstallButton';
import { HelpDesk } from './components/HelpDesk';
import { Logo } from './components/Logo';
import { DiagnosticsComponent } from './components/DiagnosticsComponent';
import { CaregiverDashboard } from './components/CaregiverDashboard';
import { HumanOnboardingWizard } from './components/HumanOnboardingWizard';
import { EmergencySosModal } from './components/EmergencySosModal';
import { IqooCommunityHub } from './components/IqooCommunityHub';
import { FamilyHealthVault } from './components/FamilyHealthVault';
import { SunoSahayakAssistant } from './components/SunoSahayakAssistant';
import { FeatureDiscoveryTour } from './components/FeatureDiscoveryTour';
import { SupportedLangCode } from './utils/languageDict';

// Hooks
import { useLocalAI } from './hooks/useLocalAI';
import { speakText } from './hooks/useSpeechRecognition';
import { useSilentSpeech } from './hooks/useSilentSpeech';

// Utils
import { AIResponse as LocalAIResponse } from './utils/localAI';
import { executeDeepLink } from './utils/deepLinks';
import { saveItem, getSetting, setSetting } from './utils/storage';

function App() {
  const [currentMode, setCurrentMode] = useState<ControlMode>('diagnostics');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hybridCamera, setHybridCamera] = useState<'face' | 'eye'>('face');
  const [breathEnabled, setBreathEnabled] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showEmergencySos, setShowEmergencySos] = useState(false);
  const [showDiscoveryTour, setShowDiscoveryTour] = useState(false);
  const [appLanguage, setAppLanguage] = useState<SupportedLangCode>('en');
  const [online, setOnline] = useState(navigator.onLine);
  const [settingsReady, setSettingsReady] = useState(false);
  const [rememberHistory, setRememberHistory] = useState(false);
  const lastCommand = useRef({ text: '', at: 0 });
  const [seniorMode, setSeniorMode] = useState(false);
  
  // History refresh trigger
  const [refreshHistory, setRefreshHistory] = useState(0);

  // Command & AI Response State
  const { processVoiceCommand } = useLocalAI();
  const [latestCommand, setLatestCommand] = useState<LocalAIResponse | null>(null);
  const [ocrText, setOcrText] = useState('');

  // --- Process Voice / Switch / Eye Command ---
  const handleCommand = useCallback(async (transcript: string) => {
    const text = transcript.trim();
    if (!text) return;
    const now = Date.now();
    if (lastCommand.current.text === text.toLowerCase() && now - lastCommand.current.at < 1100) return;
    lastCommand.current = {text:text.toLowerCase(),at:now};
    try {
      const result = await processVoiceCommand(text, ocrText);
      if (result.type === 'EMERGENCY') { setShowEmergencySos(true); setLatestCommand(null); return; }
      let response: string;
      if (result.type === 'READ_SCREEN') {
        response = ocrText || document.querySelector('main')?.textContent?.trim().slice(0,1200) || 'No readable content available.';
        speakText(response, appLanguage);
      } else if (result.type === 'UNKNOWN' || result.type === 'NLP_PARSED') {
        response = result.response;
      } else {
        response = await executeDeepLink(result.type, result.command?.target, result.command?.text ?? result.command?.contact);
      }
      setLatestCommand({...result,response,logs:[response]});
      if(rememberHistory){
        try { await saveItem({type:'command',content:'Command: '+result.type,timestamp:Date.now()});setRefreshHistory(v=>v+1); }
        catch { console.warn('Local history unavailable'); }
      }
    } catch {
      setLatestCommand({type:'ERROR',response:'Action unavailable. Please try again or use a manual control.',command:{action:'ERROR',confidence:0},logs:['Action failed.']});
    }
  }, [ocrText, processVoiceCommand, appLanguage, rememberHistory]);

  // --- Silent Speech (Breath/Click) ---
  const handleSilentSpeech = useCallback((type: string) => {
    if (type === 'BREATH_CLICK') {
      handleCommand('read screen');
    }
  }, [handleCommand]);

  useSilentSpeech(breathEnabled && currentMode === 'switch', handleSilentSpeech);

  // --- Auth Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setIsAuthOpen(false); // Close modal on success
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    void getSetting('workspace-preferences-v3').then(value => {
      if (!active || !value) return;
      if (['en','hi','kn','ta','te','bn','mr','gu','ml','pa'].includes(value.language)) setAppLanguage(value.language);
      setSeniorMode(value.largeControls === true);
      setRememberHistory(value.rememberHistory === true);
    }).catch(()=>{}).finally(()=>{if(active)setSettingsReady(true)});
    return () => { active=false; };
  }, []);
  useEffect(() => { if(settingsReady) void setSetting('workspace-preferences-v3',{language:appLanguage,largeControls:seniorMode,rememberHistory}).catch(()=>{}); },[settingsReady,appLanguage,seniorMode,rememberHistory]);
  useEffect(() => { const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);}; },[]);
  useEffect(() => { document.body.classList.toggle('large-controls',seniorMode);return()=>document.body.classList.remove('large-controls'); },[seniorMode]);

  // --- Dynamic Body Classes based on mode ---
  useEffect(() => {
    document.body.classList.remove('mode-visual', 'mode-motor', 'mode-cognitive');
    if (currentMode === 'eye') {
      document.body.classList.add('mode-visual');
    } else if (currentMode === 'switch') {
      document.body.classList.add('mode-motor');
    } else if (currentMode === 'voice') {
      document.body.classList.add('mode-cognitive');
    }
  }, [currentMode]);

  // --- OCR Text Extracted ---
  const handleTextExtracted = useCallback((text: string) => {
    setOcrText(text);
  }, []);

  const handleFaceGesture = useCallback((gesture: string) => {
    if (gesture === 'BLINK_LEFT' || gesture === 'BLINK_RIGHT') {
      setCurrentMode('diagnostics');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const commands: Record<string, string> = { HEAD_NOD_DOWN: 'scroll down', HEAD_TILT_UP: 'scroll up', SMILE: 'click focused' };
    if (commands[gesture]) void handleCommand(commands[gesture]);
  }, [handleCommand]);

  return (
    <div className="app-container min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 text-slate-900 p-4 font-sans max-w-5xl mx-auto flex flex-col gap-6 antialiased overflow-x-hidden">
      {/* Top Telemetry HUD Pill & Human Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-white/90 bg-white/85 px-4 py-2.5 shadow-sm backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Logo showText={true} size={36} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Feature Discovery Tour */}
          <button
            onClick={() => setShowDiscoveryTour(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-full text-xs font-black border border-amber-200 transition-all shadow-sm"
          >
            <span>🧭</span>
            <span>Explore All</span>
          </button>

          {/* Emergency SOS Panic Button */}
          <button
            onClick={() => setShowEmergencySos(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-black uppercase tracking-wider shadow-md shadow-rose-600/30 active:scale-95 transition-all animate-pulse"
          >
            <span>🚨</span>
            <span>Emergency SOS</span>
          </button>

          {/* Setup / Guided Wizard */}
          <button
            onClick={() => setShowOnboarding(true)}
            className="flex items-center gap-1 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-full text-xs font-bold border border-sky-200"
          >
            <span>❓</span>
            <span>Guide</span>
          </button>

          {/* Senior / Tremor View Toggle */}
          <button
            onClick={() => setSeniorMode(!seniorMode)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
              seniorMode ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <span>👴</span>
            <span>{seniorMode ? 'Senior: ON' : 'Senior: OFF'}</span>
          </button>

          {/* Global Language Selector */}
          <div className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 text-xs font-bold shadow-xs">
            <span className="text-slate-500">🌐</span>
            <select
              value={appLanguage}
              onChange={(e) => setAppLanguage(e.target.value as SupportedLangCode)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="gu">ગુજરાતી (Gujarati)</option>
              <option value="ml">മലയാളം (Malayalam)</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
            </select>
          </div>

          {/* Profile / Auth Button */}
          {user ? (
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 pr-3 rounded-full border border-slate-200">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || 'User'} className="w-6 h-6 rounded-full" />
              ) : (
                <UserIcon size={16} className="text-slate-600 ml-1" />
              )}
              <span className="text-xs font-bold text-slate-700">{user.displayName ? user.displayName.split(' ')[0] : 'User'}</span>
              <button aria-label="Sign out" onClick={() => void signOut(auth).catch(()=>{})} className="text-slate-400 hover:text-rose-500 ml-1">
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="flex items-center gap-1.5 bg-slate-900 text-white px-3.5 py-1.5 rounded-full text-xs font-bold hover:bg-slate-800 transition-all shadow-sm"
            >
              <LogIn size={14} />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Auth Modal Overlay */}
      {isAuthOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-md">
            <button 
              onClick={() => setIsAuthOpen(false)}
              className="absolute -top-12 right-0 p-2.5 text-slate-600 hover:text-slate-900 bg-white rounded-full border shadow-md"
            >
              <X size={20} />
            </button>
            <div className="bg-white p-4 rounded-3xl shadow-xl border">
               <AuthComponent />
            </div>
          </div>
        </div>
      )}

      <section className="rounded-3xl bg-slate-950 text-white p-6 shadow-lg">
        <div className="flex flex-wrap justify-between gap-2"><span className="text-xs font-bold text-sky-300 uppercase tracking-widest">PulseEdge OS · Version 3</span><span role="status" className="text-xs font-medium text-slate-200">{online ? "Online · guest access" : "Offline · local features"}</span></div>
        <h1 className="text-2xl font-black mt-2">Your accessibility workspace</h1>
        <p className="text-sm text-slate-300 mt-2">Sign-in is optional. Choose a control mode below. Medical readings are educational simulations, not patient measurements.</p>
        <div className="flex flex-wrap gap-2 mt-4"><button className="rounded-xl bg-sky-500 text-slate-950 font-bold px-4 py-3" onClick={() => setCurrentMode('face')}>Face control</button><button className="rounded-xl border border-slate-600 px-4 py-3" onClick={() => setCurrentMode('voice')}>Voice control</button><button className="rounded-xl border border-slate-600 px-4 py-3" onClick={() => setCurrentMode('switch')}>Switch control</button></div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 p-3">
        <span className="text-xs text-slate-600">Privacy: command history is off by default. Only command types are saved when enabled.</span>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={rememberHistory} onChange={e=>setRememberHistory(e.target.checked)} /> Save command history</label>
      </div>
      {/* Control Mode Selection */}
      <ModeSelector currentMode={currentMode} onModeChange={setCurrentMode} />

      {/* Main Grid Layout */}
      {currentMode === 'hybrid' && <div className="flex flex-wrap gap-3"><span>Camera mode:</span><button aria-pressed={hybridCamera === 'face'} onClick={() => setHybridCamera('face')}>Face gestures</button><button aria-pressed={hybridCamera === 'eye'} onClick={() => setHybridCamera('eye')}>Eye control</button></div>}
      {currentMode === 'switch' && <label className="flex gap-3 items-center"><input type="checkbox" checked={breathEnabled} onChange={e => setBreathEnabled(e.target.checked)} /> Enable experimental breath-click microphone input</label>}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
        {/* Left Column: Primary Diagnostics / Input Engine (7/12) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Mode 0: iQOO Monster & Lifestyle Hub */}
          {currentMode === 'iqoo' && (
            <IqooCommunityHub />
          )}

          {/* Mode 1: Diagnostics Suite */}
          {currentMode === 'diagnostics' && (
            <DiagnosticsComponent />
          )}

          {/* Mode 2: Medicine Strip & 50+ NLEM Jan Aushadhi Scanner */}
          {(currentMode === 'pharma' || currentMode === 'hybrid') && (
            <div className="bg-white/80 rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
               <ScanComponent onTextExtracted={handleTextExtracted} />
            </div>
          )}

          {/* Mode 3: Family Health Vault */}
          {currentMode === 'vault' && (
            <FamilyHealthVault />
          )}

          {/* Mode 4: Suno Sahayak Multilingual Voice Assistant */}
          {currentMode === 'assistant' && (
            <SunoSahayakAssistant currentLang={appLanguage} onLanguageChange={setAppLanguage} />
          )}

          {/* Mode 5: Voice Command Input */}
          {(currentMode === 'voice' || currentMode === 'hybrid') && (
            <VoiceComponent onCommandParsed={handleCommand} />
          )}

          {/* Mode 4 & 5: Face & Eye Trackers */}
          {(currentMode === 'face' || currentMode === 'eye' || currentMode === 'hybrid') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(currentMode === 'face' || (currentMode === 'hybrid' && hybridCamera === 'face')) && (
                <FaceTracker
                  isActive={true}
                  onGesture={handleFaceGesture}
                />
              )}

              {(currentMode === 'eye' || (currentMode === 'hybrid' && hybridCamera === 'eye')) && (
                <EyeTracking
                  isActive={true}
                  onCommand={handleCommand}
                />
              )}
            </div>
          )}

          {/* Mode 6: Switch Control */}
          {(currentMode === 'switch' || currentMode === 'hybrid') && (
            <SwitchControl 
              isActive={true} 
              onCommand={handleCommand}
            />
          )}
        </div>

        {/* Right Column: AI Response, Telemetry & Status (5/12) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* AI Response Box */}
          {latestCommand && (
            <div className="animate-in zoom-in-95 duration-300">
               <AIResponseView
                 message={latestCommand.response}
                 action={latestCommand.type}
               />
            </div>
          )}

          {/* Accessibility Service Logs */}
          <AccessibilityServiceDemo 
            latestCommand={latestCommand} 
          />

          {/* Universal Android Hands-Free App Control Hub */}
          <UniversalAppLauncher onOpenCamera={() => setCurrentMode("pharma")} />

          {/* Q&A Help Desk */}
          <HelpDesk user={user} onSignIn={() => setIsAuthOpen(true)} />
          
          {/* Saved History */}
          <SavedItems refreshTrigger={refreshHistory} />

          {/* PulseEdge: Caregiver Dashboard */}
          {(isDemoMode || currentMode === 'hybrid') && (
            <CaregiverDashboard />
          )}
        </div>
      </main>

      {/* PWA Floating Install Button */}
      <InstallButton />

      {/* Footer */}
      <footer className="text-center mt-6 pb-8 flex flex-col items-center gap-3 border-t border-slate-200 pt-6">
        <div className="flex flex-wrap justify-center items-center gap-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> Local controls · optional network features
          </span>
          <span className="flex items-center gap-1 text-sky-700">
            <Smartphone size={12} /> OriginOS prototype
          </span>
          <span className="flex items-center gap-1 text-slate-600">
             <Globe size={12} /> Accessibility controls
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-medium italic">PulseEdge-OS &bull; Air-Gapped Medical Diagnostics &amp; Zero-Touch Neuro-Accessibility</p>
      </footer>

      {/* Admin/Judge Demo Floating Toggles */}
      <div className="flex flex-col gap-2 items-start">
         <button
           onClick={() => setIsDemoMode(!isDemoMode)}
           className={`px-3.5 py-2 rounded-2xl border font-black text-[10px] uppercase tracking-wider shadow-lg backdrop-blur-md transition-all ${
             isDemoMode ? 'bg-sky-500 border-sky-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
           }`}
         >
           {isDemoMode ? '📡 Doctor Station ON' : '📡 Doctor Station OFF'}
         </button>
      </div>

      {/* Interactive Feature Discovery Tour Modal */}
      {showDiscoveryTour && (
        <FeatureDiscoveryTour
          onSelectFeature={(mode) => {
            setCurrentMode(mode);
            setShowDiscoveryTour(false);
          }}
          onClose={() => setShowDiscoveryTour(false)}
        />
      )}

      {/* Human Onboarding Guided Wizard Modal */}
      {showOnboarding && (
        <HumanOnboardingWizard
          onComplete={({ lang, primaryMode, seniorMode: senior }) => {
            setAppLanguage(lang);
            setCurrentMode(primaryMode);
            setSeniorMode(senior);
            setShowOnboarding(false);
          }}
          onClose={() => setShowOnboarding(false)}
        />
      )}

      {/* Emergency SOS Distress Modal */}
      {showEmergencySos && (
        <EmergencySosModal
          lang={appLanguage}
          onClose={() => setShowEmergencySos(false)}
        />
      )}
    </div>
  );
}

export default App;
