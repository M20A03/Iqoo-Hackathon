import {useState,useEffect,useCallback,useRef,lazy,Suspense} from 'react';
import {Activity,Home,ScanFace,Eye,Mic,ToggleRight,Pill,FolderHeart,Bot,Settings,History,Grid,HeartPulse,Gamepad2,HelpCircle,MessageSquare,BookOpen,Calendar,Lock,Smartphone,WifiOff,Phone,ArrowLeft,VolumeX,ChevronRight,Menu,X,LogIn,LogOut} from 'lucide-react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {auth,signOut} from './utils/firebase';
import {AuthComponent} from './components/AuthComponent';
import type {ControlMode} from './types';
const FaceTracker=lazy(()=>import('./components/FaceTracker').then(m=>({default:m.FaceTracker})));
const EyeTracking=lazy(()=>import('./components/EyeTracking').then(m=>({default:m.EyeTracking})));
import {SwitchControl} from './components/SwitchControl';
import {VoiceComponent} from './components/VoiceComponent';
import {AIResponse as AIResponseView} from './components/AIResponse';
import {UniversalAppLauncher} from './components/UniversalAppLauncher';
import {SavedItems} from './components/SavedItems';
const HelpDesk=lazy(()=>import('./components/HelpDesk').then(m=>({default:m.HelpDesk})));
const DiagnosticsComponent=lazy(()=>import('./components/DiagnosticsComponent').then(m=>({default:m.DiagnosticsComponent})));
const CaregiverDashboard=lazy(()=>import('./components/CaregiverDashboard').then(m=>({default:m.CaregiverDashboard})));
import {EmergencySosModal} from './components/EmergencySosModal';
const IqooCommunityHub=lazy(()=>import('./components/IqooCommunityHub').then(m=>({default:m.IqooCommunityHub})));
const FamilyHealthVault=lazy(()=>import('./components/FamilyHealthVault').then(m=>({default:m.FamilyHealthVault})));
const SunoSahayakAssistant=lazy(()=>import('./components/SunoSahayakAssistant').then(m=>({default:m.SunoSahayakAssistant})));
import {HumanOnboardingWizard} from './components/HumanOnboardingWizard';
import {SUPPORTED_INDIAN_LANGUAGES,type SupportedLangCode} from './utils/languageDict';
import {processCommand} from './utils/localAI';
import {speakText,stopAudio} from './hooks/useSpeechRecognition';
import {useSilentSpeech} from './hooks/useSilentSpeech';
import type {AIResponse as LocalAIResponse} from './utils/localAI';
import {executeDeepLink} from './utils/deepLinks';
import {saveItem,getSetting,setSetting} from './utils/storage';
import SpeechPreferences from './components/SpeechPreferences';
import LanguageStudio from './components/LanguageStudio';
import {usePersonalLocale} from './hooks/usePersonalLocale';
import {resolvePersonalCommand,phraseLanguage} from './utils/personalLocale';
import {plannedLanguages,hasLocalePack} from './utils/localePacks';
import AccessibleKeyboard from './components/AccessibleKeyboard';
import AccessSession, {type AccessMode,type VoiceScanAction} from './components/AccessSession';
import {RecoveryBoundary} from './components/RecoveryBoundary';
import {CommunicationBoard,ReadingDesk,DailyPlanner} from './components/DailyTools';
import {Capacitor} from '@capacitor/core';
import {Device,requestDialer} from './utils/deviceBridge';
import {gestureKeys,gestureLabels,gestureActions,defaultGestures,validGestureMap,type GestureMap,type GestureKey,type GestureAction} from './utils/gesturePreferences';
import {DeviceTools,SecureNote,ReminderTool,TrustedContacts,OfflineCentre} from './components/DeviceTools';

type Page='home'|ControlMode|'shortcuts'|'history'|'caregiver'|'settings'|'help'|'communication'|'reading'|'planner'|'device'|'secure-note'|'reminder'|'contacts'|'offline'|'keyboard';
const pages=[
 {id:'home',title:'Overview',description:'Your workspace',icon:Home},
 {id:'voice',title:'Voice control',description:'Speak or type commands',icon:Mic},
 {id:'face',title:'Face gestures',description:'Calibrated hands-free input',icon:ScanFace},
 {id:'eye',title:'Blink control',description:'Intentional blink input',icon:Eye},
 {id:'switch',title:'Switch control',description:'Adaptive keyboard scanning',icon:ToggleRight},
 {id:'hybrid',title:'Combined controls',description:'Choose a camera mode and input',icon:Grid},
 {id:'shortcuts',title:'App shortcuts',description:'Open supported apps',icon:Grid},
 {id:'diagnostics',title:'Health demonstrations',description:'Educational sensor scenarios',icon:Activity},
 {id:'pharma',title:'Medicine label reader',description:'Extract text; no medication recommendations',icon:Pill},
 {id:'vault',title:'Family records',description:'Fictional session-only records',icon:FolderHeart},
 {id:'assistant',title:'Sahayak assistant',description:'Offline smartphone and accessibility guide',icon:Bot},
 {id:'caregiver',title:'Caregiver workspace',description:'Local prototype dashboard',icon:HeartPulse},
 {id:'iqoo',title:'iQOO lab',description:'Experimental use cases',icon:Gamepad2},
 {id:'history',title:'Activity history',description:'Local saved command types',icon:History},
 {id:'help',title:'Help',description:'Support and community',icon:HelpCircle},
 {id:'settings',title:'Settings',description:'Language, privacy and access',icon:Settings},
 {id:'communication',title:'Communication board',description:'Speak prepared or custom phrases',icon:MessageSquare},
 {id:'reading',title:'Reading desk',description:'Paste, edit and read text aloud',icon:BookOpen},
 {id:'planner',title:'Daily planner',description:'Local routines and tasks',icon:Calendar},
 {id:'device',title:'Android controls',description:'Optional navigation and device status',icon:Smartphone},
 {id:'secure-note',title:'Encrypted note',description:'Android Keystore-protected storage',icon:Lock},
 {id:'reminder',title:'Silent reminder',description:'One approximate Android notification',icon:Calendar},
 {id:'contacts',title:'Trusted contacts',description:'Local contacts and confirmed dialer',icon:Phone},
 {id:'keyboard',title:'Compose a message',description:'Native-script character groups and regional phrases',icon:MessageSquare},
 {id:'offline',title:'Offline centre',description:'Local capabilities and storage checks',icon:WifiOff}
] as const;
function readPage():Page{const p=window.location.hash.slice(1);return pages.some(x=>x.id===p)?p as Page:'home';}
const stopSpeech=stopAudio;
function App(){
 const [page,setPage]=useState<Page>(readPage);
 const [voiceSession,setVoiceSession]=useState(false),[voiceScan,setVoiceScan]=useState(false);
 const voiceActions=useRef<((action:VoiceScanAction)=>boolean)|null>(null);
 const voiceEmergency=useRef(false),emergencyActions=useRef<((command:string)=>boolean)|null>(null);
 const [pendingDialer,setPendingDialer]=useState<{name:string;number:string}|null>(null);const dialerRef=useRef<{name:string;number:string}|null>(null);
 const clearDialer=useCallback(()=>{dialerRef.current=null;setPendingDialer(null);},[]);
 const [setupProfile,setSetupProfile]=useState<{mode:AccessMode;speed:number;revision:number}|null>(null);
 const [accessActive,setAccessActive]=useState(false),[moreTools,setMoreTools]=useState(false);
 const activateAccess=useCallback((v:boolean,mode?:AccessMode)=>{setAccessActive(v);setVoiceScan(v&&mode==='voice');if(v){setVoiceSession(false);setCameraEnabled(false);setBreath(false);stopSpeech();}},[]);
 const [menuOpen,setMenuOpen]=useState(false),[showSOS,setShowSOS]=useState(false),[showGuide,setShowGuide]=useState(false),[showAuth,setShowAuth]=useState(false);
 const [user,setUser]=useState<User|null>(null),[online,setOnline]=useState(navigator.onLine);
 const [language,setLanguage]=useState<SupportedLangCode>('en'),[large,setLarge]=useState(false),[history,setHistory]=useState(false),[ready,setReady]=useState(false);
 const {custom:personalLocale,pack:local}=usePersonalLocale(language);
 const [theme,setTheme]=useState<'light'|'dark'|'contrast'>('light');
 const [nativeStatus,setNativeStatus]=useState('');
 const [mapping,setMapping]=useState<GestureMap>(defaultGestures);
 const [sensitivity,setSensitivity]=useState(0.07);
 const [breath,setBreath]=useState(false),[camera,setCamera]=useState<'face'|'eye'>('face'),[cameraEnabled,setCameraEnabled]=useState(false);
 const [refresh,setRefresh]=useState(0),[latest,setLatest]=useState<LocalAIResponse|null>(null),[ocr,setOcr]=useState('');
 const last=useRef({text:'',at:0});
 const session=useRef(0);
 const blocked=useRef(false);
 blocked.current=showSOS||showGuide||showAuth;
 useEffect(()=>{if(showSOS||showGuide||showAuth){if(!showSOS||!voiceEmergency.current)setVoiceSession(false);session.current++;stopSpeech();setCameraEnabled(false);setBreath(false);}},[showSOS,showGuide,showAuth]);
 const routeStack=useRef<Page[]>([]),currentRoute=useRef<Page>(readPage());
 
 const navigate=useCallback((next:Page,back=false)=>{dialerRef.current=null;setPendingDialer(null);if(['face','eye','switch','hybrid','diagnostics','pharma','vault','caregiver','iqoo'].includes(next))setVoiceSession(false);session.current++;stopSpeech();setCameraEnabled(false);setBreath(false);setLatest(null);setOcr('');setMenuOpen(false);if(currentRoute.current!==next){if(!back){routeStack.current.push(currentRoute.current);if(routeStack.current.length>80)routeStack.current.shift();}currentRoute.current=next;if(back)window.history.replaceState(null,'','#'+next);else window.history.pushState(null,'','#'+next);}setPage(next);window.scrollTo({top:0,left:0,behavior:'instant' as ScrollBehavior});},[]);
 const goBack=useCallback(()=>{const next=routeStack.current.pop()||'home';navigate(next,true);},[navigate]);
 useEffect(()=>{const change=()=>{const next=readPage();if(next===currentRoute.current)return;const i=routeStack.current.lastIndexOf(next);if(i>=0)routeStack.current=routeStack.current.slice(0,i);else routeStack.current=[];currentRoute.current=next;clearDialer();setVoiceSession(false);session.current++;stopSpeech();setCameraEnabled(false);setBreath(false);setLatest(null);setOcr('');setMenuOpen(false);setPage(readPage());window.scrollTo({top:0,left:0,behavior:'instant' as ScrollBehavior})};window.addEventListener('hashchange',change);window.addEventListener('popstate',change);return()=>{window.removeEventListener('hashchange',change);window.removeEventListener('popstate',change);};},[clearDialer]);
 useEffect(()=>{const change=()=>setOnline(navigator.onLine);window.addEventListener('online',change);window.addEventListener('offline',change);const hide=()=>{if(document.hidden){voiceEmergency.current=false;dialerRef.current=null;setPendingDialer(null);setVoiceSession(false);session.current++;stopSpeech();setCameraEnabled(false);setBreath(false);}};document.addEventListener('visibilitychange',hide);return()=>{window.removeEventListener('online',change);window.removeEventListener('offline',change);document.removeEventListener('visibilitychange',hide);};},[]);
 useEffect(()=>{try{return onAuthStateChanged(auth,u=>{setUser(u);if(u)setShowAuth(false)},()=>setUser(null));}catch{return undefined;}},[]);
 useEffect(()=>{let live=true;void getSetting('workspace-preferences-v3').then(v=>{if(live&&v){if(Object.keys(SUPPORTED_INDIAN_LANGUAGES).includes(v.language))setLanguage(v.language);setLarge(v.largeControls===true);setHistory(v.rememberHistory===true);if(['light','dark','contrast'].includes(v.theme))setTheme(v.theme);setMapping(validGestureMap(v.gestures));if(typeof v.sensitivity==='number'&&v.sensitivity>=0.04&&v.sensitivity<=0.12)setSensitivity(v.sensitivity);}}).catch(()=>{}).finally(()=>{if(live)setReady(true)});return()=>{live=false};},[]);
 useEffect(()=>{if(ready)void setSetting('workspace-preferences-v3',{language,largeControls:large,rememberHistory:history,theme,gestures:mapping,sensitivity}).catch(()=>{});},[ready,language,large,history,theme,mapping,sensitivity]);
 useEffect(()=>{document.documentElement.dataset.peTheme=theme;return()=>{delete document.documentElement.dataset.peTheme}},[theme]);
 useEffect(()=>{document.body.classList.toggle('large-controls',large);return()=>document.body.classList.remove('large-controls');},[large]);
 const openEmergency=useCallback(()=>{voiceEmergency.current=false;dialerRef.current=null;setPendingDialer(null);setVoiceSession(false);session.current++;blocked.current=true;stopSpeech();setCameraEnabled(false);setBreath(false);setShowSOS(true)},[]);
 const handleCommand=useCallback(async(input:string)=>{const text=resolvePersonalCommand(input,personalLocale).trim();if(!text||document.hidden)return;if(blocked.current){if(showSOS&&voiceEmergency.current){emergencyActions.current?.(text.toLowerCase().replace(/[.!?]+$/,'').trim());}return;}if(text.length>1000){setLatest({type:'ERROR',response:'Command is too long. Enter a shorter command.',command:{action:'ERROR',confidence:0},logs:[]});return;}const activeSession=session.current;const now=Date.now();if(last.current.text===text.toLowerCase()&&now-last.current.at<1100)return;last.current={text:text.toLowerCase(),at:now};
 const simple=text.normalize('NFKC').toLowerCase().replace(/^please\s+/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
 if(dialerRef.current){const pending=dialerRef.current;if(simple==='confirm dialer'){clearDialer();const response=await requestDialer(pending.number);if(!document.hidden)setLatest({type:'INFO',response,command:{action:'INFO',confidence:1},logs:[]});return;}if(simple==='cancel dialer'){clearDialer();return;}setLatest({type:'INFO',response:'Say confirm dialer or cancel dialer first.',command:{action:'INFO',confidence:1},logs:[]});return;}
 if(/^call\s+/i.test(simple)){const target=text.replace(/^please\s+/i,'').replace(/^call\s+/i,'').trim().replace(/[.!?]+$/,'');let number=target.replace(/[\s()-]/g,''),name=target;
 if(!/^\+?\d{3,15}$/.test(number)){try{const saved=await getSetting('trusted-contacts-v1');const matches=Array.isArray(saved)?saved.filter(c=>typeof c?.name==='string'&&typeof c?.number==='string'&&c.name.trim().toLowerCase()===target.toLowerCase()&&/^\+?\d{3,15}$/.test(c.number)):[];if(matches.length!==1){setLatest({type:'INFO',response:'No unique trusted contact found. Use a saved contact or phone number.',command:{action:'INFO',confidence:1},logs:[]});return;}number=matches[0].number;name=matches[0].name;}catch{return;}}
 if(activeSession!==session.current||blocked.current||document.hidden)return;const pending={name,number};dialerRef.current=pending;setPendingDialer(pending);return;}
 const scanCommand:Record<string,VoiceScanAction>={'next control':'next','previous control':'previous','select highlighted control':'select','stop controls':'stop'};if(Object.prototype.hasOwnProperty.call(scanCommand,simple)){const performed=voiceActions.current?.(scanCommand[simple]);if(!performed)setLatest({type:'INFO',response:'Start voice navigation in My controls first, or wait for a registered selection.',command:{action:'INFO',confidence:1},logs:[]});return;}
 if(simple==='stop listening'||simple==='end voice session'){setVoiceSession(false);return;}
 if(simple==='click focused'){setLatest({type:'INFO',response:'Voice activation of arbitrary focused buttons is disabled. Use visible controls or switch scanning.',command:{action:'INFO',confidence:1},logs:[]});return;}
 const targets:Record<string,Page>={'open medicine scanner':'pharma','open pulseedge settings':'settings','open accessibility settings':'settings','show my reminders':'planner','open planner':'planner','open my planner':'planner','open voice control':'voice','open face control':'face','open blink control':'eye','open switch control':'switch','open app shortcuts':'shortcuts','open help':'help','open communication board':'communication','open keyboard':'keyboard','compose a message':'keyboard','find my saved records':'history','open reading desk':'reading','open device controls':'device','open trusted contacts':'contacts','open reminders':'reminder','open offline centre':'offline','open assistant':'assistant','open everyday guide':'assistant'};
 if(Object.prototype.hasOwnProperty.call(targets,simple)){navigate(targets[simple]);return;}
 const phraseMatch=simple.match(/^speak phrase (\d{1,2})$/);if(phraseMatch){const phrase=local.phrases[Number(phraseMatch[1])];if(phrase){speakText(phrase,phraseLanguage(language,Number(phraseMatch[1]),personalLocale));setLatest({type:'INFO',response:phrase,command:{action:'INFO',confidence:1},logs:[]});}return;}
 if(simple==='open assistance options'){openEmergency();if(voiceSession){voiceEmergency.current=true;setVoiceSession(true);}return;}
 if(simple==='stop audio'){stopAudio();setLatest({type:'INFO',response:'Audio stopped.',command:{action:'INFO',confidence:1},logs:[]});return;}
 if(simple==='increase text size'||simple==='large text'){setLarge(true);setLatest({type:'SETTINGS',response:'Large controls enabled.',command:{action:'SETTINGS',confidence:1},logs:[]});return;}
 try{const result=processCommand(text);if(activeSession!==session.current||blocked.current||document.hidden)return;let response:string;
 if(result.type==='EMERGENCY'){openEmergency();if(voiceSession){voiceEmergency.current=true;setVoiceSession(true);}return;}
 if(result.type==='HOME'||result.type==='BACK'){if(result.type==='BACK')goBack();else navigate('home');return;}
 if(result.type==='READ_SCREEN'){response=ocr||document.querySelector('#workspace-main')?.textContent?.trim().slice(0,1200)||'No readable text';speakText(response,language);}
 else if(result.type==='UNKNOWN')response=result.response;
 else response=await executeDeepLink(result.type,result.command?.target,result.command?.text??result.command?.contact);
 if(activeSession!==session.current||blocked.current)return;
 setLatest({...result,response,logs:[response]});
 if(history){try{await saveItem({type:'command',content:'Command: '+result.type,timestamp:Date.now()});setRefresh(v=>v+1)}catch{/* history optional */}}
 }catch{if(activeSession!==session.current)return;setLatest({type:'ERROR',response:'This action could not be completed. Please try a manual control.',command:{action:'ERROR',confidence:0},logs:['Action unavailable']});}},[ocr,language,history,navigate,openEmergency,personalLocale,local,showSOS,voiceSession,goBack]);
 useSilentSpeech(breath&&page==='switch'&&!showSOS&&!showGuide&&!showAuth,()=>void handleCommand('read screen'));
 const gesture=useCallback((g:string)=>{if(!gestureKeys.includes(g as GestureKey))return;const action=mapping[g as GestureKey];if(action!=='none')void handleCommand(action);},[handleCommand,mapping]);
 const active=pages.find(p=>p.id===page)||pages[0];
 const cameraPage=page==='face'||page==='eye'||page==='hybrid';
 const card=(id:Page,title?:string)=>{const item=pages.find(p=>p.id===id)!;const Icon=item.icon;return <button type="button" key={id} className="pe-card" aria-label={title||item.title} data-testid={'go-'+id} data-access-action={'navigate-'+id} onClick={()=>navigate(id)}><span className="pe-card-icon"><Icon size={22}/></span><span><strong>{title||item.title}</strong>{(!title||language==='en')&&<small>{item.description}</small>}</span><ChevronRight size={18} className="pe-chevron"/></button>};
 const navItem=(item:typeof pages[number])=>{const Icon=item.icon;return <button key={item.id} type="button" className={'pe-nav-item '+(page===item.id?'selected':'')} aria-current={page===item.id?'page':undefined} data-route={item.id} onClick={()=>navigate(item.id)}><Icon size={19}/><span>{item.title}</span></button>};
 return <div className="pe-shell app-container" lang={language} dir={['ur','ks','sd'].includes(language)?'rtl':'ltr'}>
 <a href="#workspace-main" onClick={e=>{e.preventDefault();document.getElementById('workspace-main')?.focus()}} className="pe-skip">Skip to content</a>
 <aside id="workspace-navigation" className={'pe-sidebar '+(menuOpen?'open':'')} aria-label="Workspace navigation">
 <button type="button" className="pe-brand" onClick={()=>navigate('home')}><img src="/icons/icon-192.png" alt=""/><span><strong>PulseEdge</strong><small>Sahayak / 6.0</small></span></button>
 <div className="pe-nav-scroll"><p className="pe-section-label">Workspace</p>{pages.slice(0,7).map(navItem)}<p className="pe-section-label">Health lab</p>{pages.slice(7,13).map(navItem)}<p className="pe-section-label">Support</p>{pages.slice(13).map(navItem)}</div>
 <button type="button" className="pe-emergency" onClick={openEmergency}><Phone size={18}/> Emergency options</button>
 </aside>
 {menuOpen&&<button type="button" className="pe-scrim" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/>}
 <div className="pe-content">
 <header className="pe-header"><div className="pe-header-left"><button type="button" className="pe-icon pe-mobile" aria-label="Open menu" aria-expanded={menuOpen} aria-controls="workspace-navigation" onClick={()=>setMenuOpen(v=>!v)}><Menu size={22}/></button>{page!=='home'&&<button type="button" className="pe-icon" aria-label="Back to overview" onClick={()=>navigate('home')}><ArrowLeft size={21}/></button>}<div><span className="pe-eyebrow">PulseEdge OS</span><h1>{({home:local.home[0],communication:local.home[1],contacts:local.home[2],shortcuts:local.home[3],planner:local.home[4],reading:local.home[5],device:local.home[6],settings:local.home[8],keyboard:local.home[9]} as Partial<Record<Page,string>>)[page]||active.title}</h1></div></div><div className="pe-header-actions"><span className="pe-status"><i className={online?'':'offline'}/>{online?'Online':'Offline'}</span><button type="button" className="pe-icon" aria-label="Stop audio" title="Stop audio" onClick={stopSpeech}><VolumeX size={21}/></button><button type="button" className="pe-sos" aria-label="Emergency options" onClick={openEmergency}><Phone size={20}/></button></div></header>
 <main id="workspace-main" tabIndex={-1} className="pe-main" data-page={page}>
 <AccessSession profile={setupProfile} page={page} onActive={activateAccess} onHome={()=>navigate('home')} onBack={goBack} blocked={showGuide||showAuth} language={language} voiceActions={voiceActions}/>

 {(page==='voice'||page==='hybrid'||voiceSession||voiceScan)&&(!accessActive||voiceScan||voiceEmergency.current)&&(!showSOS||voiceEmergency.current)&&!showGuide&&!showAuth&&<VoiceComponent compact={page!=='voice'&&page!=='hybrid'} page={page} onCommandParsed={handleCommand} language={language} onLanguageChange={setLanguage} onSessionChange={setVoiceSession} resolveCommand={input=>resolvePersonalCommand(input,personalLocale)}/>}

 {page==='home'&&<><section className="pe-hero"><div><span className="pe-eyebrow">Sahayak · Independence beyond touch</span><h2>{local.home[0]}</h2><p>Choose a daily activity, or open My controls for alternative input.</p></div></section><div className="pe-grid">{card('communication',local.home[1])}{card('contacts',local.home[2])}{card('shortcuts',local.home[3])}{card('planner',local.home[4])}{card('reading',local.home[5])}{card('device',local.home[6])}<button className="pe-card" data-access-action="assistance" onClick={openEmergency}><Phone size={22}/><strong>{local.home[7]}</strong></button>{card('settings',local.home[8])}{card('keyboard',local.home[9])}{card('voice')}{card('assistant')}</div><button className="pe-secondary" data-access-action="setup" onClick={()=>setShowGuide(true)}>Set up my access</button><section className="pe-panel"><button className="pe-secondary" type="button" aria-expanded={moreTools} data-access-action="more-tools" onClick={()=>setMoreTools(v=>!v)}>More controls and research tools</button>{moreTools&&<><div className="pe-grid">{(['face','eye','switch','hybrid','secure-note','reminder','offline','diagnostics','pharma','vault','caregiver','iqoo'] as Page[]).map(id=>card(id))}</div><button type="button" className="pe-secondary" data-access-action="setup-guide" onClick={()=>setShowGuide(true)}>Open setup guide</button></>}</section></>}
 {pendingDialer&&<section className="pe-panel" data-access-scope="confirm"><h2>Open dialer for {pendingDialer.name}?</h2><p>Say confirm dialer or cancel dialer, or select a button. PulseEdge does not place a call.</p><button type="button" className="pe-secondary" data-access-action="cancel-dialer" onClick={clearDialer}>Cancel dialer</button><button type="button" className="pe-primary" data-access-action="confirm-dialer" onClick={()=>void handleCommand('confirm dialer')}>Confirm dialer</button></section>}
 {page!=='home'&&<div className="pe-page-intro"><p>{active.description}</p>{['diagnostics','vault','caregiver','iqoo'].includes(page)&&<span>Educational prototype — not clinical measurements</span>}</div>}
 <RecoveryBoundary key={page}><Suspense fallback={<section className="pe-panel" role="status">Loading workspace…</section>}>
 {cameraPage&&!accessActive&&<section className="pe-panel pe-camera-panel"><div><h2>Camera controls</h2><p>Enable camera access only when ready. Turning it off releases the camera.</p></div>{page==='hybrid'&&<div className="pe-toggle-row"><button type="button" aria-pressed={camera==='face'} className="pe-secondary" onClick={()=>{setCameraEnabled(false);setCamera('face')}}>Face</button><button type="button" aria-pressed={camera==='eye'} className="pe-secondary" onClick={()=>{setCameraEnabled(false);setCamera('eye')}}>Blink</button></div>}<button type="button" data-testid="camera-toggle" className={cameraEnabled?'pe-secondary':'pe-primary'} onClick={()=>setCameraEnabled(v=>!v)}>{cameraEnabled?'Turn camera off':'Enable camera'}</button></section>}
 {cameraPage&&!accessActive&&cameraEnabled&&!showSOS&&!showGuide&&!showAuth&&((page==='eye'||(page==='hybrid'&&camera==='eye'))?<EyeTracking key="eye" isActive onCommand={handleCommand}/>:<FaceTracker key="face" isActive onGesture={gesture} onCommand={handleCommand} mapping={mapping} sensitivity={sensitivity}/>)}
 {page==='switch'&&!accessActive&&<section className="pe-panel"><label className="pe-setting"><span><strong>Experimental breath input</strong><small>Optional microphone control</small></span><input type="checkbox" checked={breath} onChange={e=>setBreath(e.target.checked)}/></label></section>}
 {(page==='switch'||page==='hybrid')&&!accessActive&&!showSOS&&!showGuide&&!showAuth&&<SwitchControl isActive onCommand={handleCommand}/>}
 {page==='diagnostics'&&<DiagnosticsComponent/>}{page==='pharma'&&<><p className="pe-panel">Read a medicine label as text. OCR can make errors and cannot identify a safe dose, substitute, or treatment. Check the original label with a pharmacist.</p><ReadingDesk language={language}/></>}
 {page==='vault'&&<FamilyHealthVault/>}{page==='assistant'&&!showSOS&&!showGuide&&!showAuth&&<SunoSahayakAssistant currentLang={language} onLanguageChange={setLanguage} onNavigate={handleCommand} allowMic={!voiceSession&&!accessActive&&!voiceScan}/>}
 {page==='caregiver'&&<CaregiverDashboard/>}{page==='iqoo'&&<IqooCommunityHub/>}
 {page==='shortcuts'&&<UniversalAppLauncher onOpenCamera={()=>navigate('pharma')}/>}
 {page==='communication'&&<CommunicationBoard language={language}/>}
 {page==='keyboard'&&<AccessibleKeyboard language={language}/>}
 {page==='reading'&&<ReadingDesk language={language}/>}
 {page==='planner'&&<DailyPlanner/>}
 {page==='device'&&<DeviceTools/>}{page==='secure-note'&&<SecureNote/>}{page==='reminder'&&<ReminderTool/>}{page==='contacts'&&<TrustedContacts/>}{page==='offline'&&<OfflineCentre language={language}/>}
 {page==='history'&&<SavedItems refreshTrigger={refresh}/>}
 {page==='help'&&<><section className="pe-panel"><h2>Getting started</h2><p>Use the overview to select a control mode. Grant device permissions only when asked. Voice availability depends on the device; typed commands are always available.</p><button type="button" className="pe-secondary" onClick={()=>setShowGuide(true)}>Setup guide</button></section><HelpDesk user={user} onSignIn={()=>setShowAuth(true)}/></>}
 {page==='settings'&&<section className="pe-panel"><h2>Accessibility &amp; privacy</h2><div className="pe-panel"><h2>Language for daily tasks</h2><p>All 23 language preferences are listed. Fifteen have draft core home and AAC translations; the other eight use English fallback and custom phrases. Speech engines depend on your phone. Other screens may remain English.</p><div className="pe-grid">{Object.entries(SUPPORTED_INDIAN_LANGUAGES).map(([code,v])=><button type="button" className="pe-secondary" key={code} data-access-action={'language-'+code} aria-pressed={language===code} onClick={()=>setLanguage(code)}>{v.nativeName}{!hasLocalePack(code)&&' · custom / fallback'}</button>)}</div><details><summary>Planned language packs ({plannedLanguages.length})</summary><p>{plannedLanguages.map(v=>v[1]).join(', ')}. Not yet implemented.</p></details></div><SpeechPreferences language={language}/><LanguageStudio language={language}/><div className="pe-panel"><h2>Face gesture assignments</h2><p>Assign safe in-app actions, or disable gestures. Head movement sensitivity is adjustable.</p>{gestureKeys.map(key=><label className="pe-setting" key={key}><span><strong>{gestureLabels[key]}</strong></span><select aria-label={gestureLabels[key]} value={mapping[key]} onChange={e=>setMapping(v=>({...v,[key]:e.target.value as GestureAction}))}>{gestureActions.map(action=><option key={action} value={action}>{action==='none'?'Disabled':action}</option>)}</select></label>)}<label className="pe-setting"><span><strong>Head movement sensitivity</strong><small>Lower threshold detects smaller movements</small></span><input aria-label="Head movement sensitivity" type="range" min={0.04} max={0.12} step={0.01} value={sensitivity} onChange={e=>setSensitivity(Number(e.target.value))}/></label><button type="button" className="pe-secondary" onClick={()=>{setMapping({...defaultGestures});setSensitivity(0.07)}}>Reset gesture preferences</button></div><label className="pe-setting"><span><strong>Workspace theme</strong><small>Choose light, dark or high contrast</small></span><select aria-label="Workspace theme" value={theme} onChange={e=>setTheme(e.target.value as typeof theme)}><option value="light">Light</option><option value="dark">Dark</option><option value="contrast">High contrast</option></select></label>{Capacitor.isNativePlatform()&&<><button type="button" className="pe-secondary" onClick={()=>void Device.openAccessibilitySettings().then(r=>setNativeStatus(r.opened?'Android settings opened.':'Settings unavailable.')).catch(()=>setNativeStatus('Settings unavailable.'))}>Open Android accessibility settings</button>{nativeStatus&&<p role="status">{nativeStatus}</p>}</>}<label className="pe-setting"><span><strong>Large controls</strong><small>Increase text and touch target size</small></span><input type="checkbox" checked={large} onChange={e=>setLarge(e.target.checked)}/></label><label className="pe-setting"><span><strong>Save command history</strong><small>Only command types are stored, not transcripts</small></span><input type="checkbox" checked={history} onChange={e=>setHistory(e.target.checked)}/></label><label className="pe-setting"><span><strong>Assistant language</strong><small>Speech support depends on your device</small></span><select aria-label="Assistant language" value={language} onChange={e=>setLanguage(e.target.value as SupportedLangCode)}>{Object.entries(SUPPORTED_INDIAN_LANGUAGES).map(([code,v])=><option key={code} value={code}>{v.nativeName}</option>)}</select></label><div className="pe-setting"><span><strong>Account</strong><small>{user?'Signed in':'Guest mode — no account required'}</small></span><button type="button" className="pe-secondary" onClick={()=>user?void signOut(auth).catch(()=>{}):setShowAuth(true)}>{user?<LogOut size={18}/>:<LogIn size={18}/>} {user?'Sign out':'Sign in'}</button></div></section>}
 {latest&&<section aria-live="polite" data-testid="command-feedback"><AIResponseView message={latest.response} action={latest.type}/></section>}
 </Suspense></RecoveryBoundary>
 <footer className="pe-footer">PulseEdge OS 6.0 alpha · Assistive technology research</footer>
 </main></div>
 <nav className="pe-bottom" aria-label="Quick navigation">{(['home','voice','shortcuts','settings'] as Page[]).map(id=>{const p=pages.find(x=>x.id===id)!;const Icon=p.icon;return <button key={id} type="button" aria-current={page===id?'page':undefined} data-route={id} onClick={()=>navigate(id)}><Icon size={22}/><span>{id==='home'?'Home':id==='shortcuts'?'Apps':p.title}</span></button>})}</nav>
 {showSOS&&<EmergencySosModal lang={language} voiceActions={emergencyActions} voiceEnabled={voiceEmergency.current} onClose={()=>{voiceEmergency.current=false;stopSpeech();setShowSOS(false)}}/>}
 {showGuide&&<HumanOnboardingWizard onComplete={({lang,mode,speed,largeControls,contrast})=>{setLanguage(lang);setLarge(largeControls);if(contrast)setTheme('contrast');setSetupProfile({mode,speed,revision:Date.now()});setShowGuide(false);navigate(mode==='voice'?'voice':'home')}} onClose={()=>setShowGuide(false)}/>}
 {showAuth&&<div className="pe-dialog-backdrop"><section className="pe-dialog" role="dialog" aria-modal="true" aria-label="Sign in"><button type="button" className="pe-icon" aria-label="Close sign in" onClick={()=>setShowAuth(false)}><X size={22}/></button><AuthComponent/><button type="button" className="pe-secondary" onClick={()=>setShowAuth(false)}>Continue as guest</button></section></div>}
 </div>;
}
export default App;
