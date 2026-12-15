import { useState } from 'react';
import {
  Smartphone,
  MessageCircle,
  Video,
  PhoneCall,
  Navigation,
  Music,
  Camera,
  Play,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { executeDeepLink } from '../utils/deepLinks';

interface AppAction {
  id: string;
  name: string;
  category: string;
  icon: any;
  color: string;
  bgLight: string;
  borderColor: string;
  sampleCommand: string;
  action: string;
  target: string;
  param?: string;
}

const APPS_ECOSYSTEM: AppAction[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Communication',
    icon: MessageCircle,
    color: 'text-emerald-600',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    sampleCommand: '"Open WhatsApp"',
    action: 'OPEN_APP',
    target: 'whatsapp',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Entertainment',
    icon: Video,
    color: 'text-rose-600',
    bgLight: 'bg-rose-50',
    borderColor: 'border-rose-200',
    sampleCommand: '"Open YouTube"',
    action: 'OPEN_APP',
    target: 'youtube',
  },
  {
    id: 'phone',
    name: 'Phone Dialer',
    category: 'Emergency & Speed Dial',
    icon: PhoneCall,
    color: 'text-blue-600',
    bgLight: 'bg-blue-50',
    borderColor: 'border-blue-200',
    sampleCommand: '"Open Phone"',
    action: 'OPEN_APP',
    target: 'phone',
    param: '',
  },
  {
    id: 'maps',
    name: 'Google Maps',
    category: 'Navigation',
    icon: Navigation,
    color: 'text-amber-600',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-200',
    sampleCommand: '"Open Maps"',
    action: 'OPEN_APP',
    target: 'maps',
  },
  {
    id: 'media',
    name: 'Universal Music & Audio',
    category: 'Media Players',
    icon: Music,
    color: 'text-teal-600',
    bgLight: 'bg-teal-50',
    borderColor: 'border-teal-200',
    sampleCommand: '"Open Spotify"',
    action: 'OPEN_APP',
    target: 'spotify',
  },
  ...[['instagram','Instagram','Communication'],['chrome','Chrome','Browser'],['gmail','Gmail','Communication'],['calculator','Calculator','Utility'],['contacts','Contacts','Communication'],['messages','Messages','Communication'],['settings','Android Settings','Utility']].map(([target,name,category])=>({id:target,name,category,icon:Smartphone,color:'text-blue-600',bgLight:'bg-blue-50',borderColor:'border-blue-200',sampleCommand:'Open '+name,action:'OPEN_APP',target})),
  {
    id: 'camera',
    name: 'Camera',
    category: 'Device camera',
    icon: Camera,
    color: 'text-purple-600',
    bgLight: 'bg-purple-50',
    borderColor: 'border-purple-200',
    sampleCommand: '"Open Camera"',
    action: 'OPEN_APP',
    target: 'camera',
  },
];

export function UniversalAppLauncher({onOpenCamera}:{onOpenCamera:()=>void}) {
  const [lastLaunched, setLastLaunched] = useState<string | null>(null);
  const [launchStatus, setLaunchStatus] = useState('');
  const [busy,setBusy]=useState(false);

  const handleLaunch = async (app: AppAction) => {
    if(busy)return;setBusy(true);setLastLaunched(null);setLaunchStatus('');
    try{const result=await executeDeepLink(app.action,app.target,app.param);setLaunchStatus(result);if(result.startsWith('Native launch requested')||result.startsWith('Browser fallback opened')||result.startsWith('Dialer opened'))setLastLaunched(app.name);}catch{setLaunchStatus('Unable to request this app. Check availability and try again.');}finally{setBusy(false);}
  };

  return (
    <div className="flex flex-col gap-4 w-full bg-white/90 border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm backdrop-blur-xl animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 bg-sky-50 text-sky-600 rounded-2xl border border-sky-100 shrink-0">
            <Smartphone size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-slate-900 font-display truncate">
              Universal App Control
            </h2>
            <p className="text-[11px] text-slate-500 font-medium truncate">
              Supported app shortcuts and web fallbacks
            </p>
          </div>
        </div>

        <span className="shrink-0 text-[10px] font-black uppercase tracking-wider text-sky-800 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
          App shortcuts
        </span>
      </div>

      <button type="button" className="pe-secondary" data-access-action="open-label-reader" onClick={onOpenCamera}>Open in-app label reader (OCR)</button>
      {launchStatus && <p role="status" className="text-sm rounded-xl bg-slate-100 p-3">{launchStatus}</p>}
      {/* Stack of Universal App Triggers */}
      <div className="flex flex-col gap-2.5 w-full">
        {APPS_ECOSYSTEM.map((app) => {
          const Icon = app.icon;
          const isCurrent = lastLaunched === app.name;

          return (
            <div
              key={app.id}
              className={`p-3 rounded-2xl border transition-all flex flex-col gap-2 shadow-xs w-full min-w-0 ${
                isCurrent 
                  ? 'bg-sky-50 border-sky-300 ring-2 ring-sky-200' 
                  : 'bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full min-w-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className={`p-2 rounded-xl ${app.bgLight} ${app.color} shrink-0`}>
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 break-words">{app.name}</h3>
                    <span className="text-xs text-slate-600 font-medium block break-words">{app.category}</span>
                  </div>
                </div>

                <button
                  type="button" disabled={busy} data-access-action="launch-app" aria-label={'Launch '+app.name} onClick={() => handleLaunch(app)}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border text-sm font-bold transition-all flex items-center gap-1.5 shrink-0 shadow-xs active:scale-95 ${
                    isCurrent
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                  title={`Launch ${app.name}`}
                >
                  {isCurrent ? <CheckCircle2 size={13} className="shrink-0" /> : <Play size={13} className="shrink-0" />}
                  <span className="text-xs font-bold">{isCurrent ? 'Requested' : 'Launch'}</span>
                </button>
              </div>

              <div className="bg-white/90 px-2.5 py-1 rounded-xl border border-slate-200/80 text-[10.5px] text-slate-600 font-medium italic truncate">
                {app.sampleCommand}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
        <span className="flex items-center gap-1 min-w-0 truncate">
          <ExternalLink size={12} className="text-sky-600 shrink-0" />
          <span className="truncate">Device launcher &amp; browser links</span>
        </span>
        <span className="font-mono font-bold text-slate-700 shrink-0 ml-2">Device dependent</span>
      </div>
    </div>
  );
}
