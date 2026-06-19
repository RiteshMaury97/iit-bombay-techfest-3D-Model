import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export default function CyberCursor() {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isText, setIsText] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Motion values to keep tracks of position
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for the outer ring
  const springConfig = { damping: 20, stiffness: 220, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeaveWindow = () => {
      setIsVisible(false);
    };

    const handleMouseEnterWindow = () => {
      setIsVisible(true);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      // Identify interactive elements
      const isInteractive = target.closest(
        'button, a, [role="button"], .cursor-pointer, input[type="button"], input[type="submit"]'
      ) || target.classList.contains('cursor-pointer');

      // Identify text input elements
      const isTextInput = target.closest(
        'input[type="text"], input[type="email"], input[type="password"], textarea'
      ) || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      if (isInteractive) {
        setIsHovered(true);
        setIsText(false);
      } else if (isTextInput) {
        setIsText(true);
        setIsHovered(false);
      } else {
        setIsHovered(false);
        setIsText(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeaveWindow, { passive: true });
    document.addEventListener('mouseenter', handleMouseEnterWindow, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeaveWindow);
      document.removeEventListener('mouseenter', handleMouseEnterWindow);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [mouseX, mouseY, isVisible]);

  // Don't render on mobile or touch-only environments
  const [hasMouse, setHasMouse] = useState(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setHasMouse(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setHasMouse(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  if (!hasMouse || !isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]">
      {/* 1. Fast main pointer dot (follows cursor exactly without spring lag) */}
      <motion.div
        className="fixed w-2 h-2 rounded-full transform -translate-x-1/2 -translate-y-1/2"
        style={{
          x: mouseX,
          y: mouseY,
          backgroundColor: isClicking 
            ? '#ec4899' // pink-500
            : isHovered 
              ? '#f43f5e' // rose-500
              : '#06b6d4', // cyan-500
          boxShadow: isHovered
            ? '0 0 10px #f43f5e, 0 0 20px #f43f5e'
            : '0 0 8px #06b6d4, 0 0 16px #06b6d4',
        }}
        animate={{
          scale: isClicking ? 0.6 : isHovered ? 1.4 : isText ? [1, 0.4, 1] : 1,
        }}
        transition={{ duration: 0.15 }}
      />

      {/* 2. Slow Orbiting Cyber-Ring (uses spring physics for premium fluid trailing) */}
      <motion.div
        className="fixed rounded-full border border-dashed transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
        style={{
          x: smoothX,
          y: smoothY,
          width: isHovered ? 40 : isText ? 14 : 26,
          height: isHovered ? 40 : isText ? 32 : 26,
          borderRadius: isText ? '4px' : '50%',
          borderColor: isClicking
            ? '#ec4899'
            : isHovered
              ? 'rgba(244, 63, 94, 0.8)'
              : 'rgba(6, 182, 212, 0.5)',
          boxShadow: isHovered ? '0 0 8px rgba(244, 63, 94, 0.3)' : 'none',
        }}
        animate={{
          rotate: isHovered ? 180 : 0,
          scale: isClicking ? 0.85 : 1,
        }}
        transition={{ type: 'spring', damping: 15, stiffness: 200 }}
      >
        {/* Orbiting Tech Reticle Crosshair elements on Hover */}
        {isHovered && (
          <div className="absolute inset-x-0 inset-y-0 border-current opacity-70 animate-spin" style={{ animationDuration: '4s' }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-rose-500 rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-rose-500 rounded-full" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-rose-500 rounded-full" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-rose-500 rounded-full" />
          </div>
        )}
      </motion.div>

      {/* 3. Floating telemetry coordinates display */}
      <motion.div
        className="fixed font-mono text-[8px] text-zinc-500 transform pointer-events-none"
        style={{
          x: smoothX,
          y: smoothY,
        }}
        animate={{
          x: isHovered ? smoothX.get() + 28 : smoothX.get() + 18,
          y: isHovered ? smoothY.get() + 14 : smoothY.get() + 12,
          opacity: isHovered ? 0.85 : 0.45,
        }}
      >
        <div className="bg-black/60 backdrop-blur-sm px-1 py-0.5 rounded border border-zinc-800/50">
          X: <span className="text-cyan-400">{Math.round(mouseX.get())}</span> Y:{' '}
          <span className="text-rose-400">{Math.round(mouseY.get())}</span>
        </div>
      </motion.div>
    </div>
  );
}
