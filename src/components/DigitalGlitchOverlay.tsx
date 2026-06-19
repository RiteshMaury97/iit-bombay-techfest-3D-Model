import { useEffect, useState } from 'react';

interface GlitchSlice {
  id: number;
  top: number; // percentage (0 - 100)
  height: number; // percentage (1 - 15)
  left: number; // displacement direction/offset (e.g., -10 to 10 px)
  color: 'cyan' | 'rose' | 'purple' | 'white';
}

export default function DigitalGlitchOverlay() {
  const [glitching, setGlitching] = useState(false);
  const [slices, setSlices] = useState<GlitchSlice[]>([]);
  const [noiseBlock, setNoiseBlock] = useState<{ top: number; left: number; text: string } | null>(null);

  useEffect(() => {
    let timeoutId: number;

    const triggerGlitch = () => {
      setGlitching(true);

      // Generate randomized slice lines for horizontal displacement
      const sliceCount = 3 + Math.floor(Math.random() * 5);
      const generatedSlices: GlitchSlice[] = Array.from({ length: sliceCount }).map((_, i) => ({
        id: i,
        top: Math.random() * 90,
        height: 2 + Math.random() * 12,
        left: (Math.random() - 0.5) * 40, // offset in pixels
        color: ['cyan', 'rose', 'purple', 'white'][Math.floor(Math.random() * 4)] as any,
      }));
      setSlices(generatedSlices);

      // 40% chance of generating a floating binary telemetry noise code glitch block
      if (Math.random() < 0.4) {
        setNoiseBlock({
          top: 15 + Math.random() * 70,
          left: 10 + Math.random() * 60,
          text: `SYS_WARN_CORRUPT::0x${Math.floor(Math.random() * 65536).toString(16).toUpperCase()}_CRITICAL_FAIL`,
        });
      }

      // Glitch duration is brief: 150ms to 320ms to make it feel sharp and real
      const glitchDuration = 120 + Math.random() * 200;
      timeoutId = window.setTimeout(() => {
        setGlitching(false);
        setSlices([]);
        setNoiseBlock(null);

        // Schedule next randomized glitch event (between 3 to 10 seconds)
        const nextInterval = 3000 + Math.random() * 7000;
        timeoutId = window.setTimeout(triggerGlitch, nextInterval);
      }, glitchDuration);
    };

    // First glitch after 4 seconds
    const firstIntervalId = window.setTimeout(triggerGlitch, 4000);

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(firstIntervalId);
    };
  }, []);

  if (!glitching) return null;

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-50 overflow-hidden mix-blend-screen select-none">
      {/* Subtle screen shake tint */}
      <div 
        className="absolute inset-0 bg-cyan-500/5 opacity-40 animate-pulse" 
        style={{
          transform: `translate(${(Math.random() - 0.5) * 6}px, ${(Math.random() - 0.5) * 6}px)`
        }}
      />
      <div 
        className="absolute inset-0 bg-rose-500/5 opacity-40" 
        style={{
          transform: `translate(${(Math.random() - 0.5) * -6}px, ${(Math.random() - 0.5) * -6}px)`
        }}
      />

      {/* Cyber glitch slices sliced-screen cuts */}
      {slices.map((slice) => {
        const colorMap = {
          cyan: 'border-cyan-500/50 bg-cyan-500/10 shadow-[0_0_12px_rgba(6,182,212,0.5)]',
          rose: 'border-rose-500/50 bg-rose-500/10 shadow-[0_0_12px_rgba(244,63,94,0.5)]',
          purple: 'border-purple-500/50 bg-purple-500/10 shadow-[0_0_12px_rgba(168,85,247,0.5)]',
          white: 'border-white/40 bg-white/5 shadow-[0_0_12px_rgba(255,255,255,0.4)]',
        };

        return (
          <div
            key={slice.id}
            className={`absolute w-[120%] border-y h-[1px] md:h-auto ${colorMap[slice.color]}`}
            style={{
              top: `${slice.top}%`,
              height: `${slice.height}px`,
              left: `${-10 + slice.left}px`,
            }}
          />
        );
      })}

      {/* Faint binary telemetry warning block */}
      {noiseBlock && (
        <div 
          className="absolute p-2 bg-neutral-950/90 border border-rose-500/40 rounded shadow-2xl font-mono text-[7px] md:text-[9px] text-rose-400 font-bold bg-neutral-950 animate-bounce tracking-widest flex items-center gap-2"
          style={{
            top: `${noiseBlock.top}%`,
            left: `${noiseBlock.left}%`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
          <span>{noiseBlock.text}</span>
        </div>
      )}

      {/* Extreme horizontal static scanline line tracking aberration look */}
      <div 
        className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-95"
        style={{
          top: `${Math.random() * 100}%`,
          boxShadow: '0 0 10px rgba(6,182,212,0.8)'
        }}
      />
      <div 
        className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-rose-500 to-transparent opacity-95"
        style={{
          top: `${Math.random() * 100}%`,
          boxShadow: '0 0 10px rgba(244,63,94,0.8)'
        }}
      />
    </div>
  );
}
