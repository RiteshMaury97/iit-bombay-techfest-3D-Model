import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Cpu, ShieldAlert, Wifi, Zap, Volume2 } from 'lucide-react';

interface WarpLoaderProps {
  onComplete: () => void;
}

const STAGES = [
  { range: [0, 15], text: 'BOOTING NEXA CYBERNETIC SKELETON...' },
  { range: [16, 32], text: 'INITIALIZING CHIBI CORE GEOMETRIES...' },
  { range: [33, 48], text: 'STABILIZING AMBIENT CYAN-ROSE NEON PORTALS...' },
  { range: [49, 65], text: 'SYNCHRONIZING FLOATING COMPANION DRONE...' },
  { range: [66, 80], text: 'INJECTING COSMIC STELLARS & SPACE PARTICLES...' },
  { range: [81, 95], text: 'GENERATING MULTIPASS GATEWAY SECURITY KEY...' },
  { range: [96, 99], text: 'HARDENING PARALLAX PERSISTENCE LAYERS...' },
  { range: [100, 100], text: 'WARP CORES FULLY CHARGED & SECURED.' }
];

export default function WarpLoader({ onComplete }: WarpLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [currentText, setCurrentText] = useState('INITIATING POWER CORE...');
  const [isWarping, setIsWarping] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sound generator
  const playWarpSound = () => {
    try {
      const hasInteracted = (window as any).__userInteracted || navigator?.userActivation?.hasBeenActive;
      if (!hasInteracted) return;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gainNode = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(150, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 1.8);

      osc2.frequency.setValueAtTime(80, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 1.8);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(9000, ctx.currentTime + 1.8);

      gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.4);
      gainNode.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.2);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 1.8);
      osc2.stop(ctx.currentTime + 1.8);
    } catch (e) {
      console.warn('AudioContext blocked or not supported', e);
    }
  };

  const playClickSound = () => {
    try {
      const hasInteracted = (window as any).__userInteracted || navigator?.userActivation?.hasBeenActive;
      if (!hasInteracted) return;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  };

  // Loading Simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    const tick = () => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        
        // Dynamic step values to mimic real system loading variances
        const deviation = Math.random() < 0.2 ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 8) + 3;
        const next = Math.min(100, prev + deviation);
        
        // Find text description corresponding to current progress range
        const matchingStage = STAGES.find(s => next >= s.range[0] && next <= s.range[1]);
        if (matchingStage) {
          setCurrentText(matchingStage.text);
        }
        
        // Variable speed loading
        const delay = Math.random() < 0.15 ? 350 : 120;
        timer = setTimeout(tick, delay);
        return next;
      });
    };

    timer = setTimeout(tick, 100);
    return () => clearTimeout(timer);
  }, []);

  // Star Tunnel Animation code (HTML5 Canvas)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Speed line objects
    const stars: { x: number; y: number; z: number; color: string }[] = [];
    const numStars = 250;
    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * width,
        color: Math.random() < 0.5 ? '#00f3ff' : '#ff1133'
      });
    }

    let speed = 2; // base speed

    const animate = () => {
      ctx.fillStyle = 'rgba(2, 2, 8, 0.25)'; // slight trail effect
      ctx.fillRect(0, 0, width, height);

      // Accelerate speed if user clicked warp
      if (isWarping) {
        speed = Math.min(60, speed + 1.2);
      }

      for (let i = 0; i < numStars; i++) {
        const star = stars[i];
        star.z -= speed;

        if (star.z <= 0) {
          star.z = width;
          star.x = (Math.random() - 0.5) * width;
          star.y = (Math.random() - 0.5) * height;
        }

        // Map 3D points to 2D
        const px = (star.x / star.z) * width * 0.8 + width / 2;
        const py = (star.y / star.z) * height * 0.8 + height / 2;

        const size = (1 - star.z / width) * 4;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath();
          // Draw stretched lines during ultra-warp
          if (speed > 8) {
            const length = speed * 0.7;
            const angle = Math.atan2(py - height / 2, px - width / 2);
            ctx.moveTo(px, py);
            ctx.lineTo(px + Math.cos(angle) * length, py + Math.sin(angle) * length);
            ctx.strokeStyle = star.color;
            ctx.lineWidth = size * 0.8;
            ctx.stroke();
          } else {
            ctx.arc(px, py, size || 1, 0, Math.PI * 2);
            ctx.fillStyle = star.color;
            ctx.fill();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isWarping]);

  const handleLaunch = () => {
    playClickSound();
    playWarpSound();
    setIsWarping(true);

    // Trigger complete after 1.8 seconds warp flash
    setTimeout(() => {
      onComplete();
    }, 1800);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-100 flex flex-col justify-between p-4 sm:p-6 md:p-8 bg-[#020208] overflow-hidden select-none"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
      >
        {/* Background warp canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-85" />

        {/* Pulsing overlay mesh */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#020208]/80 to-[#020208] z-0 pointer-events-none" />

        {/* Ambient floating blur particles */}
        <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-cyan-500/10 blur-[130px] rounded-full animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-rose-500/10 blur-[130px] rounded-full animate-pulse pointer-events-none" />

        {/* HEADER READOUT */}
        <div className="relative z-10 w-full flex flex-row items-center justify-between gap-3 font-mono text-[9px] text-zinc-500 tracking-widest uppercase border-b border-white/5 pb-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 rotate-45 shrink-0" />
            <span className="text-left">
              IIT BOMBAY <span className="hidden xs:inline"> // SYSTEM GATEWAY PORTAL</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-cyan-400">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
            <span className="font-bold">WARP ENGINE ARMED</span>
          </div>
        </div>

        {/* CENTRAL HERO CORE: Grouped beautifully around a standard, premium vertical focal region */}
        <div className="relative z-10 flex flex-col items-center justify-start flex-1 max-w-lg mx-auto w-full text-center pt-10 sm:pt-14 md:pt-18 lg:pt-24 pb-4">
          {/* Futuristic hologram lens */}
          <div className="relative mb-4 sm:mb-6 flex items-center justify-center">
            <motion.div
              className="w-22 h-22 sm:w-28 sm:h-28 rounded-full border-2 border-dashed border-cyan-400/30 flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
            >
              <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-full border border-rose-500/20 flex items-center justify-center">
                <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full border-2 border-dashed border-cyan-300/40 flex items-center justify-center animate-[spin_8s_linear_infinite_reverse]" />
              </div>
            </motion.div>
            
            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-black/80 rounded-full border border-cyan-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            
            {/* Ambient surrounding rings */}
            <div className="absolute inset-x-[-12px] inset-y-[-12px] border border-white/5 rounded-full animate-ping pointer-events-none opacity-20" />
          </div>

          <h2 className="font-display font-black text-xl sm:text-3xl lg:text-4xl tracking-widest text-white mb-1.5 uppercase select-none">
            NEXA MATRIX CORES
          </h2>
          <p className="font-mono text-[7.5px] sm:text-[8px] md:text-[9px] tracking-widest text-[#00f3ff] mb-4 sm:mb-6 font-bold uppercase px-2">
            ESTABLISHING DECENTRALIZED 3D RENDERING NODE
          </p>

          {/* DYNAMIC PROGRESS BAR & STATUS READOUTS */}
          <div className="w-full space-y-3.5 px-2 sm:px-6">
            <div className="flex items-end justify-between font-mono text-[8px] sm:text-[9px] uppercase tracking-wider text-zinc-400">
              <span className="text-left font-bold text-white tracking-widest truncate max-w-[75%]">
                {currentText}
              </span>
              <span className="text-right text-[#00f3ff] font-extrabold text-[9.5px] sm:text-[10.5px] font-mono select-none pl-2">
                {progress}%
              </span>
            </div>

            {/* Futuristic Progress Track */}
            <div className="w-full h-1.5 bg-black/60 border border-neutral-800/80 rounded-full overflow-hidden p-[1px] shadow-inner relative">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-rose-500 to-cyan-400 shadow-[0_0_12px_#00f3ff]"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>

            {/* Simulated hardware state values */}
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-1.5 pt-1.5 text-[7.5px] sm:text-[8px] font-mono text-zinc-650 tracking-widest border-t border-white/5 uppercase select-none">
              <span>BUFF: CACHING</span>
              <span>GEOM: {Math.floor(progress * 424)} / 42400</span>
              <span className="hidden xs:inline">PING: 12MS</span>
              <span>FPS: 60.00</span>
            </div>
          </div>

          {/* INTUITIVE WARP SPEED LAUNCH BUTTON AT 100% */}
          <div className="h-14 sm:h-16 w-full mt-4 sm:mt-6 flex items-center justify-center">
            <AnimatePresence>
              {progress >= 100 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -12 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="w-full px-4 sm:px-0 flex justify-center"
                >
                  <button
                    onClick={handleLaunch}
                    disabled={isWarping}
                    className={`relative w-full sm:w-auto px-5 sm:px-8 py-2 md:py-2.5 bg-gradient-to-r ${
                      isWarping ? 'from-rose-500 to-cyan-500 scale-95 duration-700' : 'from-cyan-500 to-rose-600 hover:from-cyan-400 hover:to-rose-500'
                    } rounded-xl text-black font-display font-black text-[9.5px] sm:text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(6,182,212,0.4)] hover:shadow-[0_0_40px_rgba(244,63,94,0.6)] border border-white/20 transition-all duration-300 cursor-pointer overflow-hidden group`}
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black font-bold fill-black animate-bounce shrink-0" />
                      {isWarping ? 'LAUNCHING WARP CORES' : 'INITIATE WARP-SPEED JOURNEY'}
                    </span>
                    
                    {/* Glowing swipe flare effect */}
                    <div className="absolute inset-0 w-1/2 h-full bg-white/25 -skew-x-12 translate-x-[-100%] group-hover:translate-x-[250%] transition-transform duration-1000 ease-out z-0" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* BOTTOM HUD LEGAL & MATRIX DETAILS */}
        <div className="relative z-10 w-full flex flex-col md:flex-row items-center justify-between gap-2 text-center md:text-left font-mono text-[7.5px] sm:text-[8px] text-zinc-650 tracking-widest uppercase border-t border-white/5 pt-2.5 sm:pt-3">
          <div className="flex items-center gap-1.5 justify-center md:justify-start">
            <ShieldAlert className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <span>NEXA AI MATRIX ADVISORY: FLUID GEOMETRY SECURED</span>
          </div>
          <div>
            <span>[ © TECHFEST IIT BOMBAY ]</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
