import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import NexaCanvas, { setGlobalActiveSection } from './components/character/NexaCanvas';
import ChatPanel, { playSyntheticBeep } from './components/ChatPanel';
import RegistrationForm from './components/RegistrationForm';
import CyberCursor from './components/CyberCursor';
import DigitalGlitchOverlay from './components/DigitalGlitchOverlay';
import WarpLoader from './components/WarpLoader';
import { ActiveSection, Speaker, Competition, Workshop, EventSchedule, NexaAction } from './types';
import { setGlobalNexaAction, subscribeToNexaAction } from './hooks/useCharacter/useCharacterState';
import { 
  Sparkles, Calendar, Timer, Trophy, Cpu, Clock, MapPin, 
  ChevronRight, CircleDot, Globe, HelpCircle, Layers, FileText,
  Ticket, Menu, X, Instagram, Facebook, Twitter, Youtube, Linkedin,
  Bot, Hand, Brain, MessageSquare, Eye, Moon, Camera, Image as ImageIcon,
  Trash2, Download
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const navigationItems = [
  { id: 'landing' as ActiveSection, label: 'Landing Environment', shortLabel: 'Landing', icon: Sparkles },
  { id: 'hub' as ActiveSection, label: 'Campus Hub Cores', shortLabel: 'Campus Hub', icon: Layers },
  { id: 'speakers' as ActiveSection, label: 'Speaker Galaxy Lectures', shortLabel: 'Speakers', icon: Globe },
  { id: 'competitions' as ActiveSection, label: 'Competition Challenge Arena', shortLabel: 'Competitions', icon: Trophy },
  { id: 'workshops' as ActiveSection, label: 'Workshop AI Robotech Lab', shortLabel: 'Workshops', icon: Cpu },
  { id: 'timeline' as ActiveSection, label: 'Cosmic Event Schedule', shortLabel: 'Timeline', icon: Clock },
  { id: 'registration' as ActiveSection, label: 'Activation Gate / Multipass', shortLabel: 'Claim multipass', icon: Ticket },
];

const nexaActionsList = [
  { action: 'idle' as NexaAction, label: 'Standard Idle', desc: 'Default cute floating posture', icon: Sparkles, color: 'text-cyan-400' },
  { action: 'wave' as NexaAction, label: 'Wave Greeting', desc: 'Rapid adorable friendly waving', icon: Hand, color: 'text-emerald-400' },
  { action: 'celebrate' as NexaAction, label: 'Victory Leap', desc: 'Energetic jump and arm raises', icon: Trophy, color: 'text-yellow-400' },
  { action: 'think' as NexaAction, label: 'Quantum Think', desc: 'Hand to chin deep thinking', icon: Brain, color: 'text-purple-400' },
  { action: 'talk' as NexaAction, label: 'Vocalize Matrix', desc: 'Speaking movements & cute gestures', icon: MessageSquare, color: 'text-pink-400' },
  { action: 'scan' as NexaAction, label: 'LIDAR Scanning', desc: 'Active head search sweeps', icon: Eye, color: 'text-rose-400' },
  { action: 'point' as NexaAction, label: 'Vector Pointer', desc: 'Laser pointer directional aiming', icon: Cpu, color: 'text-blue-400' },
  { action: 'sleep' as NexaAction, label: 'Stasis Sleep', desc: 'Slow respiration closed eyes', icon: Moon, color: 'text-indigo-400' },
  { action: 'hover' as NexaAction, label: 'Altimeter Elevate', desc: 'High floating responsive lift', icon: Layers, color: 'text-teal-400' },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<ActiveSection>('landing');
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [nexaDeckOpen, setNexaDeckOpen] = useState(false);
  const [nexaAction, setNexaAction] = useState<NexaAction>('idle');
  const [deckTab, setDeckTab] = useState<'poses' | 'gallery'>('poses');
  const [gallery, setGallery] = useState<{ id: string; url: string; pose: string; timestamp: string }[]>(() => {
    try {
      const saved = localStorage.getItem('nexa_gallery');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [takeFlash, setTakeFlash] = useState(false);
  const [previewAction, setPreviewAction] = useState<NexaAction | null>(null);
  const committedActionRef = useRef<NexaAction>('idle');
  const previewActionRef = useRef<NexaAction | null>(null);

  // Sync ref with current state for zero-latency subscription lookups
  useEffect(() => {
    previewActionRef.current = previewAction;
  }, [previewAction]);

  // Reactively bind local pose state to global virtual mascot action cycles
  useEffect(() => {
    return subscribeToNexaAction((act) => {
      setNexaAction(act);
      if (previewActionRef.current === null) {
        committedActionRef.current = act;
      }
    });
  }, []);

  // 0. Set up page-level interaction tracking to avoid silent/blocked AudioContext console errors
  useEffect(() => {
    const markInteracted = () => {
      (window as any).__userInteracted = true;
    };
    window.addEventListener('mousedown', markInteracted, { passive: true });
    window.addEventListener('touchstart', markInteracted, { passive: true });
    window.addEventListener('keydown', markInteracted, { passive: true });
    window.addEventListener('click', markInteracted, { passive: true });
    window.addEventListener('pointerdown', markInteracted, { passive: true });
    return () => {
      window.removeEventListener('mousedown', markInteracted);
      window.removeEventListener('touchstart', markInteracted);
      window.removeEventListener('keydown', markInteracted);
      window.removeEventListener('click', markInteracted);
      window.removeEventListener('pointerdown', markInteracted);
    };
  }, []);

  // 0. Toggle system cursor behavior on body based on loading state
  useEffect(() => {
    if (!loading) {
      document.body.classList.add('loaded');
    } else {
      document.body.classList.remove('loaded');
    }
  }, [loading]);

  // 1. GSAP ScrollTrigger Parallax Background & Cards Effect Hook
  useEffect(() => {
    // Select the scroll container 'main' element to synchronize ScrollTrigger offsets
    ScrollTrigger.defaults({
      scroller: 'main'
    });

    const ctx = gsap.context(() => {
      const sectIds = ['landing', 'hub', 'speakers', 'competitions', 'workshops', 'timeline', 'registration'];
      
      sectIds.forEach((sectId) => {
        const section = document.getElementById(sectId);
        if (!section) return;

        // Animate the core background shapes
        const parallaxBg = section.querySelector('.parallax-bg');
        if (parallaxBg) {
          gsap.fromTo(
            parallaxBg,
            { yPercent: -15, scale: 0.92, rotate: -3 },
            {
              yPercent: 12,
              scale: 1.08,
              rotate: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.0,
              }
            }
          );
        }

        // Animate background tech coordinates / binary labels at a highly accelerated negative speed
        const parallaxTechText = section.querySelector('.parallax-tech-text');
        if (parallaxTechText) {
          gsap.fromTo(
            parallaxTechText,
            { yPercent: 40, opacity: 0.1 },
            {
              yPercent: -40,
              opacity: 0.35,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              }
            }
          );
        }

        // Subtle interactive floating effect for cards
        const glassCards = section.querySelectorAll('.glass-scroll-lift');
        glassCards.forEach((card) => {
          gsap.fromTo(
            card,
            { y: 25 },
            {
              y: -25,
              ease: 'power1.out',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              }
            }
          );
        });
      });
    });

    return () => ctx.revert();
  }, []);

  // 2. Real-time Techfest Countdown Timer (Target: Dec 25, 2026)
  useEffect(() => {
    const targetDate = new Date('2026-12-25T00:00:00');
    
    const updateCountdown = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0 });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      setCountdown({ days, hours, mins, secs });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // 3. Global Mascot interaction with buttons and touch targets
  useEffect(() => {
    if (loading) return;

    let hoverRestoreTimer: any;
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const isButton = target.closest('button, a, [role="button"], .cursor-pointer, input[type="button"], input[type="submit"]');
      if (isButton) {
        clearTimeout(hoverRestoreTimer);
        setGlobalNexaAction('hover');
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const isButton = target.closest('button, a, [role="button"], .cursor-pointer, input[type="button"], input[type="submit"]');
      if (isButton) {
        clearTimeout(hoverRestoreTimer);
        hoverRestoreTimer = setTimeout(() => {
          setGlobalNexaAction('idle');
        }, 320);
      }
    };

    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('mouseout', handleMouseOut, { passive: true });

    return () => {
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mouseout', handleMouseOut);
      clearTimeout(hoverRestoreTimer);
    };
  }, [loading]);

  // 2. Snap Scroll Observer to change NEXA camera paths smoothly
  useEffect(() => {
    const scroller = document.querySelector('main');
    const observerOptions = {
      root: scroller || null,
      rootMargin: '-35% 0px -35% 0px', // Precise center-strip intersection (active when section is in the middle 30% of viewport)
      threshold: 0
    };

    const sections = ['landing', 'hub', 'speakers', 'competitions', 'workshops', 'timeline', 'registration'];
    
    let pointTimer: any;
    let prevSec = 'landing';
    const callback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const secId = entry.target.id as ActiveSection;
          setActiveSection(secId);
          setGlobalActiveSection(secId);
          
          if (secId !== prevSec) {
            prevSec = secId;
            clearTimeout(pointTimer);
            setGlobalNexaAction('point');
            pointTimer = setTimeout(() => {
              setGlobalNexaAction('idle');
            }, 1450);
          }
        }
      });
    };

    const observer = new IntersectionObserver(callback, observerOptions);
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Smooth scroll handler
  const scrollToSection = (id: ActiveSection) => {
    playSyntheticBeep('click');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Capture screenshot of the 3D canvas
  const handleCapturePose = () => {
    const canvas = document.getElementById('nexa-three-canvas') as HTMLCanvasElement;
    if (canvas) {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const activePoseObj = nexaActionsList.find(item => item.action === nexaAction);
        const poseLabel = activePoseObj ? activePoseObj.label : 'Active Pose';
        
        const newScreenshot = {
          id: Date.now().toString(),
          url: dataUrl,
          pose: poseLabel,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        };

        const updated = [newScreenshot, ...gallery];
        setGallery(updated);
        localStorage.setItem('nexa_gallery', JSON.stringify(updated));
        
        // Trigger quick flash effect
        setTakeFlash(true);
        playSyntheticBeep('success');
      } catch (err) {
        console.error('Failed to capture R3F canvas context', err);
      }
    }
  };

  const handleMouseEnterPose = (action: NexaAction) => {
    setPreviewAction(action);
    setGlobalNexaAction(action);
  };

  const handleMouseLeavePose = () => {
    setPreviewAction(null);
    setGlobalNexaAction(committedActionRef.current);
  };

  const handleSelectPose = (action: NexaAction) => {
    committedActionRef.current = action;
    setPreviewAction(null);
    setGlobalNexaAction(action);
    playSyntheticBeep('success');
  };

  // Speakers Static Listing mock data
  const speakersList: Speaker[] = [
    {
      id: 'sp1',
      name: 'Prof. Jack Dongarra',
      role: 'Turing Award Winner',
      topic: 'The Supercomputing Frontier',
      bio: 'Pioneered standard software libraries for high-performance linear algebra, serving as the backbone for top supercomputing networks globally.',
      color: 'from-cyan-500 to-blue-600'
    },
    {
      id: 'sp2',
      name: 'Sophia',
      role: 'First Humanoid Citizen',
      topic: 'Human-AI Symbiosis',
      bio: 'The globally renowned AI humanoid developed by Hanson Robotics, presenting a unique keynote on coexisting in a cybernetic age.',
      color: 'from-rose-500 to-purple-600'
    },
    {
      id: 'sp3',
      name: 'Dr. Mylswamy Annadurai',
      role: 'Isro Moon Mission Director',
      topic: 'Deep Space Horizons',
      bio: 'Focal lead coordinator behind Chandrayaan-1 and Mangalyaan, charting planetary vectors and India\'s deep stellar missions.',
      color: 'from-orange-500 to-amber-600'
    },
    {
      id: 'sp4',
      name: 'Sir Tim Berners-Lee',
      role: 'Inventor of World Wide Web',
      topic: 'Decentralizing the Future',
      bio: 'Formulated the standard HTTP guidelines and WWW structures, now championing solid-data models and open Web3 architectures.',
      color: 'from-emerald-500 to-teal-600'
    }
  ];

  const [activeSpeaker, setActiveSpeaker] = useState<Speaker>(speakersList[0]);

  // Competitions Listing
  const competitionsList: Competition[] = [
    {
      id: "comp1",
      title: "RoboWars",
      prize: "₹1,000,000 INR",
      description: "Heavyweight mechanized combat. Construct raw physical behemoths armored with tactical cutting blades and pneumatic rams.",
      category: "Mechanical Combat",
      icon: "⚔️"
    },
    {
      id: "comp2",
      title: "Meshmerize",
      prize: "₹250,000 INR",
      description: "Deploy lightning-fast autonomous micro-mouse robots designed to navigate a complex randomized matrix maze.",
      category: "Autonomous Robotics",
      icon: "🐭"
    },
    {
      id: "comp3",
      title: "CodeNexus Hackathon",
      prize: "₹400,000 INR",
      description: "A 24-hour high-pressure grind to deploy next-generation LLM microservices and Web3 smart contract modules.",
      category: "Computer Science",
      icon: "💻"
    },
    {
      id: "comp4",
      title: "Drone Grand Prix",
      prize: "₹500,000 INR",
      description: "High-octane obstacle racing. Speed-fly customized carbon drones through a series of glowing electromagnetic ring gates.",
      category: "Aviation Dynamics",
      icon: "🚁"
    }
  ];

  const [hoveredComp, setHoveredComp] = useState<string | null>(null);

  // Workshops Listing
  const workshopsList: Workshop[] = [
    {
      id: "ws1",
      title: "Generative AI & LLM Fine-Tuning",
      instructor: "Google DeepMind Engineers",
      time: "Dec 25 // 10:00 - 13:00",
      desc: "Architect and fine-tune adapters like LoRA server-side using PyTorch and latest Gemini embedding parameters."
    },
    {
      id: "ws2",
      title: "Quantum Computing Foundations",
      instructor: "IBM Systems Scientists",
      time: "Dec 26 // 14:00 - 17:00",
      desc: "Implement real qubit algorithmic superpositions directly on the IBM Quantum Experience cloud infrastructure."
    },
    {
      id: "ws3",
      title: "Humanoid Biorobotics Engineering",
      instructor: "IIT Bombay Faculty",
      time: "Dec 27 // 09:00 - 12:00",
      desc: "Assemble kinetic leg coordinates using advanced inverse kinematics servos and neural-motor models."
    }
  ];

  // Schedule Timeline
  const scheduleList: EventSchedule[] = [
    { time: "09:30 AM", title: "Celestial Gate Opening Ceremony", venue: "Grand Campus Dome", tag: "Main Ceremony" },
    { time: "11:00 AM", title: "Prof. Jack Dongarra Core Keynote", venue: "Speaker Galaxy Hall A", tag: "Keynote" },
    { time: "01:30 PM", title: "RoboWars Heavyweight Round 1", venue: "Esports Combat Ring", tag: "Competition" },
    { time: "03:00 PM", title: "Generative AI Lab Hands-on", venue: "AI Research Annex", tag: "Workshop" },
    { time: "05:30 PM", title: "Drone GP Night Flight Trials", venue: "Campus Fly Zone", tag: "Competition" }
  ];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#020208] text-white font-sans selection:bg-rose-500/30 select-none">
      
      {/* Subtle slowly moving horizontal scanline and raster grid overlay */}
      <div className="cyber-scanline-grid" />
      <div className="cyber-scanline-sweep" />

      {/* Warp Speed Loader Overlay */}
      {loading && (
        <WarpLoader
          onComplete={() => {
            setLoading(false);
            setGlobalNexaAction('celebrate');
            playSyntheticBeep('success');
            setTimeout(() => {
              setGlobalNexaAction('idle');
            }, 3000);
          }}
        />
      )}

      {/* 3D R3F Background Canvas Stage */}
      <div className={`absolute inset-0 w-full h-full z-0 transition-all duration-700 ease-in-out ${
        nexaDeckOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}>
        <NexaCanvas isSandbox={nexaDeckOpen} />
      </div>

      {/* ================= GLOBAL HUD PANEL LAYOUT ================= */}
      
      {!loading && (
        <>
          {/* Header Dashboard HUD */}
          <header className={`fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 bg-gradient-to-b from-[#020208]/90 to-transparent flex items-center justify-between transition-all duration-700 ease-in-out ${
            nexaDeckOpen ? 'opacity-0 pointer-events-none -translate-y-5' : 'opacity-100 pointer-events-auto translate-y-0'
          }`}>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-cyan-400 via-rose-500 to-purple-600 flex items-center justify-center font-display font-extrabold text-sm tracking-wider shadow-[0_0_15px_rgba(6,182,212,0.4)] cursor-pointer" onClick={() => scrollToSection('landing')}>
            TF
          </div>
          <div>
            <h1 className="font-display font-black tracking-widest text-sm text-white uppercase flex items-center gap-1.5">
              TECHFEST <span className="text-[10px] text-rose-500 font-mono scale-90 border border-rose-500/30 px-1 rounded">2026</span>
            </h1>
            <p className="text-[9px] uppercase tracking-wider text-cyan-400 font-mono">IIT Bombay Cyber-Gateway</p>
          </div>
        </div>

        {/* Desktop Interactive Nav Menu */}
        <nav className="hidden lg:flex items-center gap-1.5 bg-neutral-900/60 backdrop-blur-md rounded-xl p-1 border border-white/10 shrink-0 select-none">
          {navigationItems.map((item) => {
            const IconComp = item.icon;
            const isSelected = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                onMouseEnter={() => playSyntheticBeep('hover')}
                className={`group relative px-3 py-1.5 rounded-lg text-[10px] tracking-wider uppercase font-mono z-10 transition-all duration-300 select-none cursor-pointer flex items-center gap-1.5 focus:outline-none ${
                  isSelected
                    ? 'text-white font-extrabold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <IconComp className={`w-3 h-3 transition-colors duration-300 ${isSelected ? 'text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]' : 'text-zinc-500 group-hover:text-cyan-300'}`} />
                <span className="relative z-10">
                  {item.shortLabel}
                </span>

                {/* Cybernetic Hover Tooltip containing the full section name */}
                <div className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 scale-50 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-205 pointer-events-none z-50 origin-top">
                  <div className="bg-[#030309]/95 text-cyan-300 border border-cyan-400/35 text-[9px] font-mono tracking-widest px-3 py-1.5 rounded-lg shadow-[0_5px_15px_rgba(0,243,255,0.2)] whitespace-nowrap backdrop-blur-xl flex flex-col items-center gap-0.5 min-w-[120px]">
                    <span className="text-[7.5px] text-zinc-500 font-extrabold uppercase tracking-widest">Core Portal</span>
                    <span className="text-white text-[9.5px] font-bold tracking-wider">{item.label}</span>
                  </div>
                </div>

                {isSelected && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-rose-600 rounded-lg -z-10 shadow-[0_2px_10px_rgba(6,182,212,0.35)]"
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Global event dates / Mobile trigger readout */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-lg text-[10px] text-rose-400 font-mono uppercase tracking-widest">
            <Calendar className="w-3.5 h-3.5" />
            DEC 25-27, 2026
          </div>

          {/* Cybernetic Hamburger menu for mobile/tablet */}
          <button
            onClick={() => {
              playSyntheticBeep('click');
              setMenuOpen(!menuOpen);
            }}
            className="lg:hidden p-2 rounded-lg bg-neutral-900/80 border border-zinc-800 text-white hover:border-cyan-500 hover:text-cyan-400 transition-all cursor-pointer focus:outline-none"
            aria-label="Toggle Navigation Matrix"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile/Tablet Fullscreen Blended Nav Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 bg-[#020208]/95 backdrop-blur-xl z-40 flex flex-col justify-start items-center pt-24 pb-8 px-6 lg:hidden overflow-y-auto animate-fade-in">
          <div className="flex flex-col gap-3 w-full max-w-xs sm:max-w-sm">
            <div className="text-center mb-6">
              <h3 className="font-display font-black text-xl text-center bg-gradient-to-r from-cyan-400 to-rose-500 bg-clip-text text-transparent tracking-widest uppercase">
                NAV PORTAL CORES
              </h3>
              <p className="text-[9px] text-zinc-500 font-mono tracking-widest uppercase mt-1">
                CONNECTED SYSTEM STATIONS
              </p>
            </div>
            {(['landing', 'hub', 'speakers', 'competitions', 'workshops', 'timeline', 'registration'] as ActiveSection[]).map((sec) => (
              <button
                key={sec}
                onClick={() => {
                  scrollToSection(sec);
                  setMenuOpen(false);
                }}
                className={`w-full py-3 px-4 rounded-xl text-center text-xs tracking-widest uppercase font-mono transition-all border ${
                  activeSection === sec
                    ? 'bg-gradient-to-r from-cyan-500 to-rose-600 text-white font-bold border-transparent shadow-[0_0_15px_rgba(244,63,94,0.35)]'
                    : 'text-zinc-350 bg-neutral-900/50 hover:bg-neutral-900 border-zinc-850 hover:border-zinc-700'
                }`}
              >
                {sec === 'hub' ? 'Campus Hub' : sec === 'registration' ? 'Claim multipass' : sec}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ================= SCROLLABLE OVERLAY SECTIONS ================= */}
      <main className={`absolute inset-x-0 top-0 bottom-0 overflow-y-scroll snap-y snap-mandatory scroll-smooth z-10 select-none transition-all duration-1000 ease-in-out ${
        nexaDeckOpen ? 'opacity-0 pointer-events-none translate-y-20 scale-95' : 'opacity-100 pointer-events-auto translate-y-0 scale-100'
      }`}>
        
        {/* SECTION 1: LANDING ENVIRONMENT */}
        <section id="landing" className="w-full min-h-screen py-20 lg:py-0 lg:h-full snap-start flex flex-col justify-between p-6 relative overflow-hidden">
          {/* Subtle Parallax Background Layer */}
          <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
            <div className="parallax-bg absolute inset-0 opacity-[0.07] flex items-center justify-center">
              <div className="w-[500px] h-[500px] rounded-full border border-dashed border-cyan-500/40 animate-[spin_100s_linear_infinite]"></div>
              <div className="absolute w-[360px] h-[360px] rounded-full border border-rose-500/30 animate-[spin_55s_linear_infinite_reverse]"></div>
            </div>
            <div className="parallax-tech-text absolute right-8 top-12 font-mono text-[8px] text-zinc-650 tracking-widest whitespace-nowrap">
              PORTAL_SYS::DEC_25_ENTRY_VECTOR_ACTIVE
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center max-w-xl mx-auto text-center z-20 select-none my-auto">
            
            {/* Ambient cyber badge title */}
            <div className="inline-flex self-center items-center gap-1.5 px-4 py-1 rounded-full bg-neutral-950/90 border border-cyan-500/40 text-[10px] text-cyan-300 font-mono tracking-widest uppercase mb-4 shadow-[0_0_15px_rgba(6,182,212,0.3)] animate-pulse">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              CYBERNETIC RENAISSANCE MAIN PORTAL
            </div>

            {/* Event Name */}
            <h2 className="font-display font-black text-5xl sm:text-7xl tracking-tighter leading-none mb-3 select-none uppercase">
              <span className="text-white glow-text-cyan block">IIT BOMBAY</span>
              <span className="text-rose-450 glow-text-rose block">TECHFEST</span>
            </h2>
            
            <p className="text-white font-sans text-xs sm:text-sm max-w-md mx-auto mb-6 leading-relaxed font-semibold cyber-text-shadow">
              Step into an immersive virtual world guided by NEXA, our cyber-anime AI mascot. Explore advanced science keynotes, robotic wars, and high-tech workshops.
            </p>

            {/* Countdown timer layout with title */}
            <div className="max-w-xs sm:max-w-sm w-full mx-auto mb-8 font-mono bg-transparent border-0 shadow-none">
              <div className="text-[10px] text-rose-400 font-extrabold tracking-widest uppercase mb-3.5 text-center flex items-center justify-center gap-1.5 cyber-text-shadow">
                <Timer className="w-4 h-4 animate-pulse text-rose-500" />
                EVENT CORES SECURED & READY IN
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Minutes', value: countdown.mins },
                  { label: 'Seconds', value: countdown.secs }
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center bg-transparent border-0 shadow-none p-2">
                    <span className="text-3xl sm:text-4xl font-black text-white tracking-normal leading-none countdown-digital-glow">
                      {item.value.toString().padStart(2, '0')}
                    </span>
                    <span className="text-[8px] sm:text-[10px] text-cyan-300 font-black tracking-widest uppercase mt-2 cyber-text-shadow">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic CTA */}
            <button
              onClick={() => scrollToSection('hub')}
              onMouseEnter={() => {
                playSyntheticBeep('hover');
                setGlobalNexaAction('wave');
              }}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-pink-500 to-rose-600 font-display font-bold text-xs tracking-widest uppercase hover:scale-105 active:scale-95 duration-300 shadow-[0_0_25px_rgba(244,63,94,0.45)] w-fit mx-auto cursor-pointer flex items-center gap-2"
            >
              LAUNCH QUANTUM HUB
              <ChevronRight className="w-4 h-4 animate-ping" />
            </button>
          </div>

          <div className="text-center pb-4 text-[10px] text-zinc-500 font-mono tracking-widest uppercase animate-bounce">
            Scroll down to enter
          </div>
        </section>

        {/* SECTION 2: NAVIGATION HUB CAMPUS */}
        <section id="hub" className="w-full min-h-screen py-20 lg:py-0 lg:h-full snap-start flex items-center p-4 sm:p-6 relative overflow-hidden">
          {/* Subtle Parallax Background Layer */}
          <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
            <div className="parallax-bg absolute inset-0 opacity-[0.06] flex items-center justify-center">
              <svg className="w-[500px] h-[500px] text-cyan-500/40" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.08">
                <polygon points="50,15 90,38 90,82 50,95 10,82 10,38" />
                <polygon points="50,30 80,47 80,75 50,85 20,75 20,47" strokeDasharray="1,1" />
              </svg>
            </div>
            <div className="parallax-tech-text absolute left-12 bottom-12 font-mono text-[8px] text-zinc-650 tracking-wider">
              CORES_ACTIVE::MAP_MATRIX_LINK_STABLE
            </div>
          </div>

          <div className="max-w-3xl lg:max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center z-10">
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-cyan-400 font-mono text-xs uppercase tracking-widest cyber-text-shadow">
                <Layers className="w-4 h-4" />
                DIGITAL MAIN MAP MATRIX
              </div>
              <h2 className="font-display font-black text-2xl sm:text-4xl tracking-tight uppercase mb-4 leading-none cyber-text-shadow-strong">
                CAMPUS NAVIGATION CORES
              </h2>
              <p className="text-zinc-200 text-xs sm:text-sm mb-6 leading-relaxed cyber-text-shadow">
                NEXA stands at the heart of our floating campus map. Click any core sector button to direct her guidance and zoom the camera dynamically into that special event module:
              </p>
 
              {/* Grid of Interactive Hub Core Nodes */}
              <div className="grid grid-cols-2 gap-2.5 glass-scroll-lift">
                {[
                  { title: "Speaker Galaxy", sec: "speakers", glow: "hover:border-cyan-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]", icon: "🌐" },
                  { title: "Competition Arena", sec: "competitions", glow: "hover:border-rose-500 hover:shadow-[0_0_15px_rgba(244,63,94,0.2)]", icon: "⚔️" },
                  { title: "Workshop AI Lab", sec: "workshops", glow: "hover:border-yellow-500 hover:shadow-[0_0_15px_rgba(234,179,8,0.2)]", icon: "🤖" },
                  { title: "Timeline Tunnel", sec: "timeline", glow: "hover:border-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]", icon: "⏱️" },
                  { title: "Activation Gate", sec: "registration", glow: "hover:border-purple-500 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)]", icon: "🎟️" },
                  { title: "Landing Gate", sec: "landing", glow: "hover:border-zinc-500 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]", icon: "🌌" }
                ].map((item) => (
                  <button
                    key={item.sec}
                    onClick={() => scrollToSection(item.sec as ActiveSection)}
                    onMouseEnter={() => {
                      playSyntheticBeep('hover');
                      setGlobalNexaAction('point');
                    }}
                    className={`p-3 bg-neutral-900/80 border border-zinc-800 rounded-xl text-left text-xs transition duration-300 cursor-pointer ${item.glow}`}
                  >
                    <span className="text-lg mr-1 inline-block">{item.icon}</span>
                    <h4 className="font-mono font-bold text-white uppercase text-[10px] sm:text-xs">{item.title}</h4>
                    <span className="text-[8px] text-zinc-500 font-mono uppercase tracking-wider block mt-1">GOTO Core Sector</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Hidden spacing to make sure NEXA's Canvas model is fully exposed on the right side of design */}
            <div className="hidden lg:block"></div>
          </div>
        </section>
 
        {/* SECTION 3: SPEAKER GALAXY */}
        <section id="speakers" className="w-full min-h-screen py-20 lg:py-0 lg:h-full snap-start flex items-center p-4 sm:p-6 relative overflow-hidden">
          {/* Subtle Parallax Background Layer */}
          <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
            <div className="parallax-bg absolute inset-0 opacity-[0.05] flex items-center justify-center">
              <div className="w-[660px] h-[660px] border border-cyan-500/20 rounded-full flex items-center justify-center">
                <div className="w-[480px] h-[480px] border border-dashed border-rose-500/20 rounded-full flex items-center justify-center">
                  <div className="w-[300px] h-[300px] border border-dashed border-purple-500/10 rounded-full"></div>
                </div>
              </div>
            </div>
            <div className="parallax-tech-text absolute right-16 top-1/4 font-mono text-[8px] text-zinc-650 tracking-wider">
              SYS::NEBULA_CONSTELLATION_RENDERER
            </div>
          </div>
 
          <div className="max-w-3xl lg:max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center z-10">
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-cyan-400 font-mono text-xs uppercase tracking-widest cyber-text-shadow">
                <Globe className="w-4 h-4 text-cyan-400 animate-spin" />
                NEBULA LECTURE SERIES
              </div>
              <h2 className="font-display font-black text-2xl sm:text-4xl tracking-tight uppercase mb-4 leading-none cyber-text-shadow-strong">
                SPEAKER GALAXY
              </h2>
              <p className="text-zinc-200 text-xs sm:text-sm mb-6 leading-relaxed cyber-text-shadow">
                Behold the celestial panel. Hover or touch any planetary coordinator node to project their detailed scientific keynotes and backgrounds:
              </p>
 
              {/* Orbiting card triggers */}
              <div className="space-y-2 mb-6">
                {speakersList.map((sp) => (
                  <button
                    key={sp.id}
                    onClick={() => {
                      playSyntheticBeep('click');
                      setGlobalNexaAction('scan');
                      setActiveSpeaker(sp);
                    }}
                    className={`w-full p-2.5 rounded-xl text-left text-xs transition-all border ${
                      activeSpeaker.id === sp.id
                        ? 'bg-cyan-500/10 border-cyan-500 text-white font-semibold shadow-[0_0_8px_rgba(6,182,212,0.2)]'
                        : 'bg-transparent border-neutral-800/60 text-zinc-450 hover:text-white hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold tracking-wide uppercase text-[10px] sm:text-xs">{sp.name}</span>
                      <span className="text-[8px] text-cyan-400 font-mono tracking-widest uppercase">{sp.role}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Projected Detail Panel */}
            <div className="p-5 bg-neutral-950/75 backdrop-blur-md rounded-2xl border border-cyan-500/25 shadow-none relative overflow-hidden glass-scroll-lift">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-cyan-500/10 to-transparent blur-3xl rounded-full"></div>
              
              <span className="inline-block px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono text-[8px] uppercase font-bold mb-2">
                PROJECTED HUD LECTURE NODE
              </span>

              <h3 className="font-display font-black text-lg text-white mb-0.5">{activeSpeaker.name}</h3>
              <p className="text-[10px] text-zinc-400 font-mono uppercase mb-4 tracking-wider">{activeSpeaker.role}</p>

              <div className="p-3 bg-transparent border border-cyan-500/20 rounded-xl mb-4">
                <span className="block text-[8px] font-mono text-cyan-400 uppercase tracking-widest mb-1">KEYNOTE SYNTAX</span>
                <span className="text-xs font-semibold text-white text-[11px] font-sans leading-snug">{activeSpeaker.topic}</span>
              </div>

              <div className="text-[11px] leading-relaxed text-zinc-300">
                <span className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest mb-1">INTELLIGENCE LOG</span>
                {activeSpeaker.bio}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: COMPETITION ARENA */}
        <section id="competitions" className="w-full min-h-screen py-20 lg:py-0 lg:h-full snap-start flex items-center p-4 sm:p-6 relative overflow-hidden">
          {/* Subtle Parallax Background Layer */}
          <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
            <div className="parallax-bg absolute inset-0 opacity-[0.06] flex items-center justify-center">
              <svg className="w-[500px] h-[500px] text-rose-500/20" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.1">
                <path d="M10,10 L90,90 M90,10 L10,90" />
                <circle cx="50" cy="50" r="30" strokeDasharray="2,2" />
                <circle cx="50" cy="50" r="41" />
              </svg>
            </div>
            <div className="parallax-tech-text absolute left-8 top-12 font-mono text-[8px] text-zinc-650 tracking-wider">
              BOUNTY::ARENA_GRID_SECTOR_04_WARS
            </div>
          </div>

          <div className="max-w-3xl lg:max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center z-10">
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-rose-400 font-mono text-xs uppercase tracking-widest cyber-text-shadow">
                <Trophy className="w-4 h-4 text-rose-500" />
                CYBER CHALLENGES
              </div>
              <h2 className="font-display font-black text-2xl sm:text-4xl tracking-tight uppercase mb-4 leading-none cyber-text-shadow-strong">
                COMPETITION ARENA
              </h2>
              <p className="text-zinc-200 text-xs sm:text-sm mb-6 leading-relaxed cyber-text-shadow">
                Ready to compete in physical mechanics or clever calculations? Battle against thousands in highly competitive structures and win enormous bounty values. Hover or tap key indicators:
              </p>
 
              {/* List of competitions */}
              <div className="grid grid-cols-2 gap-3">
                {competitionsList.map((comp) => (
                  <div
                    key={comp.id}
                    onMouseEnter={() => {
                      setHoveredComp(comp.id);
                      setGlobalNexaAction('scan');
                      playSyntheticBeep('hover');
                    }}
                    onMouseLeave={() => setHoveredComp(null)}
                    onClick={() => {
                      setHoveredComp(comp.id);
                      setGlobalNexaAction('scan');
                      playSyntheticBeep('click');
                    }}
                    className={`p-3 bg-transparent border rounded-2xl transition duration-300 cursor-pointer ${
                      hoveredComp === comp.id ? 'border-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]' : 'border-neutral-800 hover:border-rose-500/40'
                    }`}
                  >
                    <div className="text-lg mb-1">{comp.icon}</div>
                    <h3 className="font-mono text-[10px] sm:text-xs font-bold text-white uppercase">{comp.title}</h3>
                    <p className="text-[9px] font-semibold text-rose-400 font-mono mt-0.5">{comp.prize}</p>
                    <span className="text-[8px] uppercase tracking-wider text-zinc-500 font-mono block mt-1">{comp.category}</span>
                  </div>
                ))}
              </div>
            </div>
 
            {/* Holographic detail of hover comp */}
            <div className="p-5 bg-neutral-950/75 backdrop-blur-md rounded-2xl border border-rose-500/20 shadow-none relative glass-scroll-lift">
              <span className="block text-[8px] font-mono text-rose-400 uppercase tracking-widest mb-1.5 cyber-text-shadow">SPECIAL LOG DATA</span>
              
              {hoveredComp ? (
                (() => {
                  const focused = competitionsList.find(c => c.id === hoveredComp)!;
                  return (
                    <div>
                      <h4 className="font-display font-black text-base text-white uppercase cyber-text-shadow">{focused.title}</h4>
                      <p className="text-[10px] text-zinc-400 font-mono uppercase mb-3.5 tracking-wider cyber-text-shadow">{focused.category} // BOUNTY {focused.prize}</p>
                      <p className="text-xs text-zinc-350 leading-relaxed font-sans">{focused.description}</p>
                    </div>
                  );
                })()
              ) : (
                <div className="text-center py-8 text-zinc-500 text-xs">
                  <Cpu className="w-8 h-8 text-zinc-650 mx-auto animate-spin mb-2" />
                  Hover or tap any competition gate on the left to analyze specifications...
                </div>
              )}
            </div>
          </div>
        </section>
 
        {/* SECTION 5: WORKSHOP LAB */}
        <section id="workshops" className="w-full min-h-screen py-20 lg:py-0 lg:h-full snap-start flex items-center p-4 sm:p-6 relative overflow-hidden">
          {/* Subtle Parallax Background Layer */}
          <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
            <div className="parallax-bg absolute inset-0 opacity-[0.05] flex items-center justify-center">
              <div className="w-[600px] h-[350px] border border-yellow-500/20 rounded-xl relative">
                <div className="absolute inset-4 border border-dashed border-yellow-500/10"></div>
                <div className="absolute top-2 left-2 text-[6px] font-mono text-yellow-500/30">MODULE_INCUBATION_CIRCUIT</div>
              </div>
            </div>
            <div className="parallax-tech-text absolute right-12 bottom-12 font-mono text-[8px] text-zinc-650 tracking-wider">
              CIRCUIT_STABLE::INTELLIGENCE_LINK
            </div>
          </div>
 
          <div className="max-w-3xl lg:max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center z-10">
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-yellow-400 font-mono text-xs uppercase tracking-widest cyber-text-shadow">
                <Cpu className="w-4 h-4 text-yellow-500" />
                CYBERNETIC INCUBATION NODES
              </div>
              <h2 className="font-display font-black text-2xl sm:text-4xl tracking-tight uppercase mb-4 leading-none cyber-text-shadow-strong">
                WORKSHOP LABS
              </h2>
              <p className="text-zinc-200 text-xs sm:text-sm mb-6 leading-relaxed cyber-text-shadow">
                Step into specialized AI and hardware engineering workshops. Acquire deep industrial understanding and gain specialized technological multipass credentials guided by market practitioners.
              </p>
 
              {/* Workshops columns */}
              <div className="space-y-3">
                {workshopsList.map((ws) => (
                  <div
                    key={ws.id}
                    onClick={() => {
                      playSyntheticBeep('click');
                      setGlobalNexaAction('think');
                    }}
                    className="p-3 bg-transparent border border-neutral-800 hover:border-yellow-500/40 rounded-xl transition duration-300 cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-mono text-[10px] sm:text-xs font-bold uppercase text-white">{ws.title}</h4>
                      <span className="text-[8px] text-yellow-500 font-mono tracking-wider uppercase border border-yellow-500/20 px-1 rounded">{ws.time}</span>
                    </div>
                    <p className="text-[9px] text-zinc-400 font-sans font-medium mb-1.5">Conducted by: <span className="text-zinc-300 font-mono font-bold">{ws.instructor}</span></p>
                    <p className="text-[10.5px] leading-relaxed text-zinc-455 font-sans">{ws.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Decentered graphical panel containing fake matrix lines */}
            <div className="hidden lg:block p-4 bg-neutral-950/75 backdrop-blur-md rounded-xl border border-white/10 font-mono text-[9px] text-zinc-400 space-y-1 select-none glass-scroll-lift">
              <span className="text-zinc-600 block border-b border-zinc-800 pb-1 mb-2">[$] QUANTUM CODES COMPILE RUN</span>
              <span>import torch</span>
              <span>import transformers</span>
              <span>from google.genai import GoogleGenAI</span>
              <span className="text-yellow-400"># Initializing pipeline fine-tunings...</span>
              <span>model = "gemini-3.5-flash"</span>
              <span>ai = GoogleGenAI(api_key=secret)</span>
              <span>print("Matrix system link: SUCCESSFUL")</span>
            </div>
          </div>
        </section>

        {/* SECTION 6: TIMELINE TUNNEL */}
        <section id="timeline" className="w-full min-h-screen py-20 lg:py-0 lg:h-full snap-start flex items-center p-4 sm:p-6 relative overflow-hidden">
          {/* Subtle Parallax Background Layer */}
          <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
            <div className="parallax-bg absolute inset-0 opacity-[0.06] flex items-center justify-center">
              <span className="text-[200px] font-black tracking-tighter text-cyan-500/5 select-none font-sans">12.25</span>
            </div>
            <div className="parallax-tech-text absolute left-8 top-16 font-mono text-[8px] text-zinc-650 tracking-wider">
              CHRONOS_RUN::TICK_COUNT_SEQUENCE_UNSTABLE
            </div>
          </div>

          <div className="max-w-3xl lg:max-w-4xl mx-auto w-full z-10">
            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-1.5 mb-1.5 text-cyan-400 font-mono text-xs uppercase tracking-widest cyber-text-shadow">
                <Clock className="w-4 h-4 text-cyan-400" />
                QUANTUM TICK CHRONOS
              </div>
              <h2 className="font-display font-black text-2xl sm:text-4xl tracking-tight uppercase leading-none mb-1 cyber-text-shadow-strong">
                TIMELINE TUNNEL
              </h2>
              <p className="text-zinc-200 text-xs max-w-md mx-auto cyber-text-shadow">
                Track full hourly schedules of peak core keynote presentations and tournament launches snappily.
              </p>
            </div>
 
            {/* Schedule listing cards */}
            <div className="max-h-[250px] sm:max-h-[380px] overflow-y-auto space-y-2 pr-1 scrollbar-thin glass-scroll-lift">
              {scheduleList.map((sch, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4 p-3 bg-transparent border-l-2 border-cyan-500 rounded-r-xl border-y border-r border-neutral-800/80 hover:border-cyan-500/50 transition animate-fade-in"
                >
                  <div className="shrink-0 font-mono text-xs text-cyan-300 font-bold">{sch.time}</div>
                  <div className="flex-1 text-left min-w-0">
                    <h4 className="font-mono text-[10.5px] sm:text-xs font-extrabold text-white uppercase truncate">{sch.title}</h4>
                    <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider">{sch.venue}</span>
                  </div>
                  <div className="shrink-0 bg-transparent text-[8px] text-zinc-400 font-mono uppercase tracking-wider px-2 py-0.5 rounded border border-neutral-800">
                    {sch.tag}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
 
        {/* SECTION 7: REGISTRATION PORTAL */}
        <section id="registration" className="w-full min-h-screen pt-20 pb-32 lg:py-0 lg:h-full snap-start flex items-center p-4 sm:p-6 relative overflow-hidden">
          {/* Subtle Parallax Background Layer */}
          <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
            <div className="parallax-bg absolute inset-0 opacity-[0.05] flex items-center justify-center">
              <svg className="w-[500px] h-[500px] text-purple-500/20 animate-[spin_120s_linear_infinite]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.1">
                <polygon points="50,15 90,38 90,82 50,95 10,82 10,38" />
                <line x1="50" y1="0" x2="50" y2="100" strokeDasharray="1,2" />
                <line x1="0" y1="50" x2="100" y2="50" strokeDasharray="1,2" />
              </svg>
            </div>
            <div className="parallax-tech-text absolute right-8 top-12 font-mono text-[8px] text-zinc-650 tracking-wider">
              TELEMETRY_LOG::MULTIPASS_AUTHORIZATION_COMPLETE
            </div>
          </div>
 
          <div className="max-w-3xl lg:max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center z-10">
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-rose-400 font-mono text-xs uppercase tracking-widest cyber-text-shadow">
                <Ticket className="w-4 h-4 text-rose-500" />
                GATEWAY CLEARANCE
              </div>
              <h2 className="font-display font-black text-2xl sm:text-4xl tracking-tight uppercase mb-4 leading-none cyber-text-shadow-strong">
                REGISTRATION PORTAL
              </h2>
              <p className="text-zinc-200 text-xs sm:text-sm mb-6 leading-relaxed cyber-text-shadow">
                Connect your telemetry coordinates in our Quantum Chamber to unlock your customized NFC Access Multipass Multipass Badge. Claim yours to secure on-campus access!
              </p>
              
              <div className="hidden lg:flex items-center gap-4 bg-rose-500/5 p-4 rounded-xl border border-rose-500/10 glass-scroll-lift">
                <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center font-bold text-lg text-rose-400">🛡️</div>
                <div className="text-left">
                  <h4 className="font-mono text-[10px] uppercase font-bold text-rose-300">Security Encrypted Matrix</h4>
                  <p className="text-[9px] text-zinc-500 font-mono">Telemetry signature logged automatically on Cloud run ledger node.</p>
                </div>
              </div>
            </div>

            {/* Multi-step Registration Component */}
            <div>
              <RegistrationForm />
            </div>
          </div>

          {/* Floating Social Media Footer */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 select-none pointer-events-auto w-full px-4 text-center">
            <span className="font-mono text-[8px] sm:text-[9px] text-zinc-400 tracking-[0.16em] uppercase font-bold">IIT BOMBAY TECHFEST // CONNECT DIRECT SIGNALS</span>
            <div className="flex items-center gap-3.5 px-4.5 py-2.5 bg-neutral-950/90 backdrop-blur-md rounded-full border border-neutral-800 shadow-[0_4px_30px_rgba(0,0,0,0.9)]">
              {[
                { icon: <Instagram className="w-4 h-4" />, url: 'https://www.instagram.com/techfest_iitbombay', label: 'Instagram', hoverColor: 'hover:text-rose-500 hover:border-rose-500/30 hover:scale-110 text-rose-400' },
                { icon: <Facebook className="w-4 h-4" />, url: 'https://www.facebook.com/iitbombaytechfest', label: 'Facebook', hoverColor: 'hover:text-blue-500 hover:border-blue-500/30 hover:scale-110 text-blue-400' },
                { icon: <Twitter className="w-4 h-4" />, url: 'https://twitter.com/Techfest_IITB', label: 'Twitter', hoverColor: 'hover:text-cyan-400 hover:border-cyan-400/30 hover:scale-110 text-cyan-400' },
                { icon: <Youtube className="w-4 h-4" />, url: 'https://www.youtube.com/user/techfestiitbombay', label: 'YouTube', hoverColor: 'hover:text-red-500 hover:border-red-500/30 hover:scale-110 text-red-500' },
                { icon: <Linkedin className="w-4 h-4" />, url: 'https://www.linkedin.com/company/techfest-iit-bombay', label: 'LinkedIn', hoverColor: 'hover:text-blue-600 hover:border-blue-600/30 hover:scale-110 text-blue-500' }
              ].map((item, idx) => (
                <a
                  key={idx}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2 rounded-full bg-neutral-900/80 border border-neutral-800 transition-all duration-300 ${item.hoverColor} flex items-center justify-center cursor-pointer`}
                  title={item.label}
                  onClick={() => playSyntheticBeep('click')}
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* Floating Holographic AI Chat Agent Guide */}
      {!loading && (
        <div className={`fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end gap-3 pointer-events-auto select-none transition-all duration-700 ease-in-out ${
          nexaDeckOpen || menuOpen ? 'opacity-0 scale-50 pointer-events-none translate-x-12' : 'opacity-100 scale-100 pointer-events-auto translate-x-0'
        }`}>
          {chatOpen && (
            <div className="w-[305px] sm:w-[360px] h-[450px] shadow-[0_12px_45px_rgba(0,243,255,0.22)] rounded-2xl border border-cyan-500/30 overflow-hidden animate-fade-in bg-black">
              <ChatPanel activeSection={activeSection} />
            </div>
          )}
          <button
            onClick={() => {
              playSyntheticBeep('click');
              setChatOpen(!chatOpen);
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(6,182,212,0.5)] border border-cyan-400/40 text-cyan-300 font-bold bg-[#020208]/90 hover:scale-110 active:scale-95 cursor-pointer ${
              chatOpen ? 'bg-gradient-to-tr from-rose-500 to-purple-600 border-rose-400/50 text-white' : 'hover:border-cyan-400'
            }`}
          >
            {chatOpen ? (
              <X className="w-5 h-5 font-bold" />
            ) : (
              <div className="relative flex items-center justify-center">
                <span className="flex h-2 w-2 rounded-full bg-[#00f3ff] absolute -top-1 -right-1 animate-ping"></span>
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
            )}
          </button>
        </div>
      )}

      {/* Mobile/Tablet Glassmorphism Floating Iconography HUD Dock */}
      {!loading && (
        <div className={`lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-4 w-full max-w-xs sm:max-w-md pointer-events-none select-none transition-all duration-700 ease-in-out ${
          nexaDeckOpen || menuOpen ? 'opacity-0 scale-50 pointer-events-none translate-y-12' : 'opacity-100 scale-100 pointer-events-auto translate-y-0'
        }`}>
          <div className="w-full bg-[#030309]/92 backdrop-blur-xl rounded-2xl border border-white/10 p-1 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.8)] pointer-events-auto">
            {navigationItems.map((item) => {
              const IconComp = item.icon;
              const isSelected = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  onMouseEnter={() => playSyntheticBeep('hover')}
                  className="relative group flex-1 py-2.5 rounded-xl transition-all duration-300 flex flex-col items-center justify-center cursor-pointer select-none focus:outline-none"
                >
                  <IconComp className={`w-4 h-4 transition-all duration-300 ${isSelected ? 'text-cyan-400 scale-115 drop-shadow-[0_0_8px_rgba(6,182,212,0.65)]' : 'text-zinc-500 hover:text-white'}`} />
                  
                  {isSelected && (
                    <motion.div
                      layoutId="activeNavTabMobile"
                      className="absolute inset-0 bg-white/[0.06] border border-white/10 rounded-xl"
                      transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                    />
                  )}

                  {/* High-contrast hover/touch tooltip */}
                  <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 group-focus:scale-100 group-active:scale-100 opacity-0 group-hover:opacity-100 group-focus:opacity-100 group-active:opacity-100 transition-all duration-200 pointer-events-none z-50 origin-bottom">
                    <div className="bg-[#030309]/95 text-cyan-300 border border-cyan-400/40 text-[9px] font-mono tracking-widest px-2.5 py-1.5 rounded-lg shadow-[0_4px_15px_rgba(0,243,255,0.25)] whitespace-nowrap backdrop-blur-xl">
                      {item.label}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating Holographic NEXA Directives Deck (Character Animation options) */}
      {!loading && (
        <div className={`fixed bottom-20 sm:bottom-6 left-4 sm:left-6 z-40 flex flex-col items-start gap-4 pointer-events-auto select-none transition-all duration-700 ease-in-out ${
          menuOpen ? 'opacity-0 scale-50 pointer-events-none -translate-x-12' : 'opacity-100 scale-100 pointer-events-auto translate-x-0'
        }`}>
          {nexaDeckOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ type: 'spring', stiffness: 350, damping: 26 }}
              className="w-[290px] sm:w-[340px] bg-[#030309]/95 backdrop-blur-xl border border-cyan-500/30 rounded-2xl overflow-hidden shadow-[0_12px_45px_rgba(0,243,255,0.18)] flex flex-col"
            >
              {/* Holographic Deck Header */}
              <div className="px-4 py-3 border-b border-white/5 bg-gradient-to-r from-cyan-950/40 via-[#030309] to-transparent flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <span className="flex h-1.5 w-1.5 rounded-full bg-[#00f3ff] absolute animate-ping"></span>
                    <span className="flex h-1.5 w-1.5 rounded-full bg-[#00f3ff] relative"></span>
                  </div>
                  <span className="text-[10px] font-mono tracking-widest text-cyan-300 uppercase font-extrabold">NEXA Directives</span>
                </div>
                <button
                  onClick={() => {
                    playSyntheticBeep('click');
                    setNexaDeckOpen(false);
                  }}
                  className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Tab Selector Buttons */}
              <div className="flex border-b border-white/5 bg-black/40 p-1">
                <button
                  onClick={() => {
                    playSyntheticBeep('click');
                    setDeckTab('poses');
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-mono font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer focus:outline-none ${
                    deckTab === 'poses'
                      ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" />
                  Poses
                </button>
                <button
                  onClick={() => {
                    playSyntheticBeep('click');
                    setDeckTab('gallery');
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-mono font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer focus:outline-none ${
                    deckTab === 'gallery'
                      ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Gallery ({gallery.length})
                </button>
              </div>

              {/* Deck Scrollable Body */}
              <div className="p-3 overflow-y-auto h-[320px] space-y-1.5 custom-scrollbar bg-gradient-to-b from-transparent to-black/30">
                {deckTab === 'poses' ? (
                  <>
                    {/* Snap Current Posture Live Action Trigger */}
                    <button
                      onClick={() => handleCapturePose()}
                      className="w-full mb-2.5 px-3 py-2.5 rounded-xl border border-dashed border-cyan-400/40 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/40 text-cyan-300 hover:text-white transition-all duration-305 flex items-center justify-center gap-2 cursor-pointer text-[9.5px] font-mono tracking-widest uppercase font-extrabold"
                    >
                      <Camera className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                      Snap Pose Frame
                    </button>

                    <p className="text-[8.5px] text-zinc-500 font-mono tracking-wider mb-2 leading-relaxed uppercase px-1">
                      Transmit realtime neural vectors to control the 3D host virtual posture:
                    </p>
                    {nexaActionsList.map((item) => {
                      const IconComp = item.icon;
                      const isCommitted = committedActionRef.current === item.action;
                      const isPreviewing = previewAction === item.action;
                      const isHighlighted = isPreviewing || (isCommitted && previewAction === null);
                      const isStaleCommitted = isCommitted && previewAction !== null;

                      return (
                        <button
                          key={item.action}
                          onMouseEnter={() => handleMouseEnterPose(item.action)}
                          onMouseLeave={handleMouseLeavePose}
                          onClick={() => handleSelectPose(item.action)}
                          className={`w-full px-3 py-2 rounded-xl border transition-all duration-300 flex items-center justify-between text-left cursor-pointer focus:outline-none ${
                            isHighlighted 
                              ? 'bg-cyan-500/10 border-cyan-400/55 shadow-[0_0_12px_rgba(6,182,212,0.15)] text-white scale-[1.01]' 
                              : isStaleCommitted
                                ? 'bg-cyan-950/20 border-cyan-500/30 text-zinc-300'
                                : 'bg-white/[0.01] hover:bg-white/[0.04] border-white/5 hover:border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className={`p-1.5 rounded-lg border bg-black/40 ${isHighlighted ? 'border-cyan-400/40' : 'border-white/5'}`}>
                              <IconComp className={`w-3.5 h-3.5 ${item.color} ${isPreviewing ? 'animate-pulse' : ''}`} />
                            </div>
                            <div>
                              <p className={`text-[10px] font-bold font-mono tracking-wide ${isHighlighted ? 'text-cyan-300' : 'text-zinc-300'}`}>
                                {item.label}
                              </p>
                              <p className="text-[8px] text-zinc-500 font-mono leading-none mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                          
                          {isPreviewing && (
                            <span className="text-[7.5px] font-mono font-extrabold uppercase bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded border border-pink-400/20 tracking-widest animate-pulse flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-pink-400 animate-ping"></span>
                              Preview
                            </span>
                          )}
                          {isCommitted && previewAction === null && (
                            <span className="text-[7.5px] font-mono font-extrabold uppercase bg-cyan-400/20 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-400/20 tracking-widest animate-pulse">
                              Active
                            </span>
                          )}
                          {isStaleCommitted && (
                            <span className="text-[7.5px] font-mono font-extrabold uppercase bg-cyan-950/45 text-cyan-500/60 px-1.5 py-0.5 rounded border border-cyan-500/20 tracking-widest">
                              Selected
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </>
                ) : (
                  <div className="space-y-3">
                    {gallery.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-white/5 rounded-2xl bg-black/30">
                        <ImageIcon className="w-8 h-8 text-zinc-600 mb-2.5" />
                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Gallery Empty</h4>
                        <p className="text-[8px] text-zinc-500 font-mono mt-1 leading-relaxed max-w-[200px]">
                          Take a holographic snapshot from the "Poses" tab to populate this space.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {gallery.map((img) => (
                          <div
                            key={img.id}
                            className="group/item relative bg-[#04040a] border border-white/10 rounded-xl overflow-hidden hover:border-cyan-400/40 transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex flex-col"
                          >
                            <div className="relative aspect-square overflow-hidden bg-black/60 flex items-center justify-center">
                              <img
                                src={img.url}
                                alt={img.pose}
                                className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-505"
                              />

                              {/* Action Overlays */}
                              <div className="absolute inset-0 bg-black/75 opacity-0 group-hover/item:opacity-100 transition-opacity duration-305 flex items-center justify-center gap-2">
                                <a
                                  href={img.url}
                                  download={`nexa_pose_${img.pose.toLowerCase().replace(/\s+/g, '_')}_${img.id}.png`}
                                  onClick={(e) => {
                                    playSyntheticBeep('click');
                                    e.stopPropagation();
                                  }}
                                  className="p-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/40 hover:text-white transition-all cursor-pointer"
                                  title="Download Image"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  onClick={(e) => {
                                    playSyntheticBeep('click');
                                    e.stopPropagation();
                                    const filtered = gallery.filter((item) => item.id !== img.id);
                                    setGallery(filtered);
                                    localStorage.setItem('nexa_gallery', JSON.stringify(filtered));
                                  }}
                                  className="p-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 hover:bg-rose-500/40 hover:text-white transition-all cursor-pointer"
                                  title="Delete Capture"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="p-1.5 border-t border-white/5 bg-black/40 flex flex-col">
                              <span className="text-[8px] font-mono font-bold text-white truncate">
                                {img.pose}
                              </span>
                              <span className="text-[6.5px] font-mono text-zinc-500 mt-0.5">
                                {img.timestamp}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Toggle Button */}
          <button
            onClick={() => {
              playSyntheticBeep('click');
              setNexaDeckOpen(!nexaDeckOpen);
            }}
            className={`px-4 py-2.5 rounded-xl flex items-center gap-2.5 transition-all duration-300 shadow-[0_0_20px_rgba(6,182,212,0.15)] border bg-[#020208]/90 hover:scale-105 active:scale-95 cursor-pointer ${
              nexaDeckOpen 
                ? 'border-cyan-400 text-white shadow-[0_0_25px_rgba(6,182,212,0.3)] bg-gradient-to-r from-cyan-950/50 to-neutral-900/50' 
                : 'border-white/10 hover:border-cyan-400/50 text-cyan-400 hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4 animate-pulse text-cyan-400" />
            <span className="text-[10px] font-mono tracking-widest uppercase font-extrabold">
              {nexaDeckOpen ? 'Close Directives' : 'Play Animations'}
            </span>
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </button>
        </div>
      )}

      {/* Dynamic Camera Snapshot Instant Lens Flash */}
      {takeFlash && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          onAnimationComplete={() => setTakeFlash(false)}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="fixed inset-0 bg-white/90 z-[9999] pointer-events-none"
        />
      )}

      {/* Subtle digital glitch animation overlay */}
      <DigitalGlitchOverlay />

        </>
      )}

      {/* Premium custom Cyber Cursor reticle */}
      <CyberCursor />

    </div>
  );
}
