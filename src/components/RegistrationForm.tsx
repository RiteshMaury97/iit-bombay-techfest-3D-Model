import { useState } from 'react';
import { setGlobalNexaAction } from '../hooks/useCharacter/useCharacterState';
import { playSyntheticBeep } from './ChatPanel';
import { Sparkles, CheckCircle2, Ticket, QrCode, Cpu, User, Landmark, ShieldCheck, Download } from 'lucide-react';

export default function RegistrationForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    college: 'IIT Bombay',
    dept: 'Artificial Intelligence',
    cyberKey: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [badgeId, setBadgeId] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = "Commander name is required.";
    if (!formData.email.trim()) {
      errs.email = "Quantum frequency (email) is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = "Invalid frequency format.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      if (!validate()) return;
      playSyntheticBeep('click');
      setGlobalNexaAction('scan');
      setStep(2);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSyntheticBeep('success');
    
    // Generate random unique cybernetic activation badge key
    const randomHex = Math.floor(100000 + Math.random() * 900000).toString(16).toUpperCase();
    const id = `TF-26-${randomHex}`;
    
    setBadgeId(id);
    setGlobalNexaAction('celebrate');
    setStep(3);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      college: 'IIT Bombay',
      dept: 'Artificial Intelligence',
      cyberKey: ''
    });
    setStep(1);
    setDownloadSuccess(false);
    setGlobalNexaAction('idle');
  };

  return (
    <div className="bg-[#030309]/92 backdrop-blur-xl rounded-2xl border border-rose-500/35 p-6 shadow-[0_0_50px_rgba(244,63,94,0.18)] text-white w-full max-w-md mx-auto relative z-10">
      {/* Title & Progress */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <Cpu className="w-5 h-5 text-rose-500 animate-pulse" />
          <h3 className="font-mono text-sm tracking-widest font-bold text-rose-400 uppercase">ACTIVATION CHAMBER // MULTIPASS</h3>
        </div>
        
        {/* Progress bar state indicator */}
        <div className="flex items-center gap-1.5 mt-3">
          <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-neutral-800'}`}></div>
          <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-neutral-800'}`}></div>
          <div className={`h-1.5 flex-1 rounded-full ${step >= 3 ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-neutral-800'}`}></div>
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <p className="text-zinc-300 text-xs font-medium leading-relaxed">Assemble your digital telemetry details to activate physical clearance for Dec 25-27, 2026.</p>
          
          <div>
            <label className="block text-[11px] uppercase font-mono tracking-widest text-rose-300 font-bold mb-1.5">Full Identity Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-450" />
              <input
                type="text"
                placeholder="Tony Stark"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-[#090912] border border-zinc-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/35 rounded-xl py-3 pl-10 pr-4 text-xs text-white focus:outline-none transition-all duration-300"
              />
            </div>
            {errors.name && <p className="text-rose-500 text-[10px] font-mono mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-[11px] uppercase font-mono tracking-widest text-rose-300 font-bold mb-1.5">Quantum Frequency (Email)</label>
            <input
              type="email"
              placeholder="frequency@iitb.ac.in"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full bg-[#090912] border border-zinc-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/35 rounded-xl py-3 px-4 text-xs text-white focus:outline-none transition-all duration-300"
            />
            {errors.email && <p className="text-rose-500 text-[10px] font-mono mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-[11px] uppercase font-mono tracking-widest text-rose-300 font-bold mb-1.5">Institution Command Center</label>
            <div className="relative">
              <Landmark className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-450" />
              <input
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({...formData, college: e.target.value})}
                className="w-full bg-[#090912] border border-zinc-800 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/35 rounded-xl py-3 pl-10 pr-4 text-xs text-white focus:outline-none transition-all duration-300"
              />
            </div>
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 py-3 rounded-xl font-mono text-xs tracking-widest font-bold transition-all shadow-[0_4px_15px_rgba(244,63,94,0.3)] active:scale-95"
          >
            VERIFY MATRIX FREQUENCY
          </button>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-zinc-400 text-xs text-center">Identity confirmed! Select your primary technological specialty category node below:</p>
 
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-rose-300 mb-1.5">Specialty Department</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Artificial Intelligence',
                'Hyper-Robotics',
                'Web3 & Smart Contracts',
                'Quantum Engineering',
                'Autonomous Flight',
                'Bio-Cybernetics'
              ].map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => {
                    playSyntheticBeep('click');
                    setFormData({...formData, dept: opt});
                  }}
                  className={`p-2 py-2.5 rounded-xl text-left text-[11px] sm:text-xs transition border ${
                    formData.dept === opt
                      ? 'bg-rose-950/40 border-rose-500 text-rose-200 font-bold shadow-[inset_0_0_8px_rgba(244,63,94,0.2)]'
                      : 'bg-neutral-900/60 border-neutral-800 text-zinc-400 hover:border-neutral-700'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5 mb-1 text-rose-400 inline-block mr-1.5" />
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl py-3 font-mono text-xs tracking-widest font-bold transition shadow-[0_4px_15px_rgba(244,63,94,0.3)] active:scale-95 flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" />
            MATERIALIZE ACCESS PASS
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="space-y-5 text-center">
          <div className="flex flex-col items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce mb-2" />
            <h4 className="text-lg font-mono font-bold text-emerald-400 tracking-wide uppercase">PORTAL PASS MATRICULATED!</h4>
            <p className="text-zinc-500 text-[10px] font-mono uppercase mt-1">Status: SECURE CYBER-ACCESS DEPLOYED</p>
          </div>

          {/* Fully Stylised Holographic Techfest Access Pass Badge Card */}
          <div className="relative bg-transparent border-2 border-emerald-500/40 rounded-2xl p-5 shadow-[0_0_20px_rgba(16,185,129,0.15)] text-left overflow-hidden select-none">
            {/* Background scanner line overlay */}
            <div className="absolute top-0 left-0 w-full h-0.5 bg-emerald-500/50 shadow-[0_0_8px_#10b981] animate-bounce"></div>
            
            {/* Corner aesthetic brackets */}
            <div className="absolute top-1.5 left-1.5 text-emerald-400 font-mono text-[8px] font-extrabold">[SECURE_CORE]</div>
            <div className="absolute bottom-1.5 right-1.5 text-zinc-600 font-mono text-[8px]">TF_SYS_VERIFICATION=OK</div>

            {/* Logo */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3.5">
              <div className="flex items-center gap-1.5">
                <Ticket className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-[10px] tracking-wider font-extrabold text-white">IITB TECHFEST multipass</span>
              </div>
              <div className="bg-emerald-500/10 px-1.5 py-0.5 rounded text-[8px] text-emerald-400 font-mono border border-emerald-500/20 font-bold uppercase">
                Active NFC
              </div>
            </div>

            {/* Holder details */}
            <div className="space-y-2.5">
              <div>
                <span className="block text-[8px] uppercase tracking-widest text-zinc-500 font-mono">AUTHORIZED HOLDER</span>
                <span className="text-sm font-bold tracking-wide text-white">{formData.name}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="block text-[8px] uppercase tracking-widest text-zinc-500 font-mono">TECHNOLOGY NODE</span>
                  <span className="text-xs font-semibold text-emerald-300 font-mono">{formData.dept}</span>
                </div>
                <div>
                  <span className="block text-[8px] uppercase tracking-widest text-zinc-500 font-mono">SECTOR COMMAND</span>
                  <span className="text-xs font-semibold text-white font-mono">{formData.college}</span>
                </div>
              </div>

              {/* QR and digital ID segment */}
              <div className="flex items-center justify-between border-t border-white/5 pt-3.5 mt-2">
                <div>
                  <span className="block text-[8px] uppercase tracking-widest text-zinc-500 font-mono">TELEMETRY ID</span>
                  <span className="text-xs font-bold text-white font-mono tracking-widest">{badgeId}</span>
                </div>
                <div className="p-1 bg-white rounded-md flex items-center justify-center shadow-lg">
                  <QrCode className="w-10 h-10 text-neutral-900" />
                </div>
              </div>
            </div>
          </div>

          {downloadSuccess && (
            <div className="p-3 bg-semibold bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-left text-xs text-emerald-400 font-mono tracking-wide animate-pulse">
              <span className="font-extrabold block">✓ PASSPORT MATERIALIZED</span>
              Telepacket downloaded! Claim code {badgeId} is successfully active for IIT Bombay gate access dec 25-27. Take a screenshot or capture your profile info.
            </div>
          )}

          <div className="flex gap-2.5">
            <button
              onClick={() => {
                playSyntheticBeep('click');
                setDownloadSuccess(true);
              }}
              className="flex-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-zinc-200 rounded-xl py-2 text-xs font-mono font-bold transition flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              DOWNLOAD BADGE
            </button>
            <button
              onClick={resetForm}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl py-2 text-xs font-mono font-bold transition"
            >
              RESET TERMINAL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
