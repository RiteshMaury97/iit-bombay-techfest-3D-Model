import { useState, useRef, useEffect } from 'react';
import { ChatMessage, NexaAction } from '../types';
import { setGlobalNexaAction } from '../hooks/useCharacter/useCharacterState';
import { Send, Terminal, Volume2, VolumeX, Sparkles, User, RefreshCw, Layers } from 'lucide-react';

interface ChatPanelProps {
  activeSection: string;
}

// Synthesize custom futuristic cyber sounds procedurally
export function playSyntheticBeep(type: 'click' | 'hover' | 'success' | 'typing') {
  try {
    if (typeof window === 'undefined') return;
    const hasInteracted = (window as any).__userInteracted || navigator?.userActivation?.hasBeenActive;
    if (!hasInteracted) return; // Prevent console warnings when AudioContext stands un-interacted
    
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else if (type === 'hover') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(850, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    } else if (type === 'typing') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Math.random() * 300 + 400, ctx.currentTime);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    }
  } catch (e) {
    // Audio restriction on first load
  }
}

export default function ChatPanel({ activeSection }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg',
      sender: 'nexa',
      text: "Konnichiwa! I am NEXA, your AI companion for IIT Bombay Techfest 2026. Scroll through our cyber island or ask me anything about speakers, competitions, or workshops!",
      timestamp: new Date(),
      action: 'wave'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest dialogs
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    // Make Nexa perform corresponding stance
    const latestNexa = [...messages].reverse().find(m => m.sender === 'nexa');
    if (latestNexa && latestNexa.action) {
      setGlobalNexaAction(latestNexa.action);
    }
  }, [messages]);

  // Contextual triggers when section changes
  useEffect(() => {
    let text = '';
    let act: NexaAction = 'point';

    switch (activeSection) {
      case 'landing':
        text = "Welcome to the celestial gateway of IIT Bombay Techfest. Initiating warp transition sequence!";
        act = 'wave';
        break;
      case 'hub':
        text = "This is our Navigation Hub Campus! Hover over the core modules and click to zoom into specific technology zones. Where should we head first?";
        act = 'point';
        break;
      case 'speakers':
        text = "Behold the Speaker Galaxy! Keynotes are orbiting as quantum celestial planets. Hover or press them to load details!";
        act = 'point';
        break;
      case 'competitions':
        text = "Welcome to the esports Competition Arena! Tap into Robowars or Drone GP. Are you ready to combat?";
        act = 'scan';
        break;
      case 'workshops':
        text = "This is our Workshop AI Lab. Dive into Generative AI, LLMs, or Quantum Systems with real Industry Pioneers.";
        act = 'think';
        break;
      case 'timeline':
        text = "Our neon Timeline Tunnel schedules every combat battle and keynote hour-by-hour. Check your schedule!";
        act = 'point';
        break;
      case 'registration':
        text = "Step inside the Activation Chamber! Input your credentials to materialize your custom Techfest Digital NFC Access Badge.";
        act = 'point';
        break;
    }

    if (text) {
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'nexa',
          text,
          timestamp: new Date(),
          action: act
        }
      ]);
    }
  }, [activeSection]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    if (!isMuted) playSyntheticBeep('click');

    const userText = inputValue;
    setInputValue('');

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    setGlobalNexaAction('think');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          previousMessages: messages.map(m => ({
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text
          }))
        })
      });

      const data = await response.json();
      setIsTyping(false);

      if (!isMuted) playSyntheticBeep('success');

      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'nexa',
          text: data.reply || "Acknowledge! System matrix alignment complete.",
          timestamp: new Date(),
          action: data.action || 'idle'
        }
      ]);

    } catch (err) {
      console.error(err);
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'nexa',
          text: "My transceiver met with minor quantum interference. Let's try sending that prompt again!",
          timestamp: new Date(),
          action: 'think'
        }
      ]);
    }
  };

  const clearChat = () => {
    if (!isMuted) playSyntheticBeep('click');
    setMessages([
      {
        id: 'reset-msg',
        sender: 'nexa',
        text: "Quantum buffers flushed! Ask me anything about IIT Bombay Techfest, cyber companion active.",
        timestamp: new Date(),
        action: 'wave'
      }
    ]);
  };

  return (
    <div className="flex flex-col bg-neutral-950/70 backdrop-blur-md rounded-2xl border border-white/10 w-full h-full p-4 text-white shadow-[0_0_30px_rgba(3,105,161,0.2)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="relative">
            <span className="flex h-2.5 w-2.5 rounded-full bg-cyan-400 absolute bottom-0 right-0 animate-ping"></span>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-rose-500 flex items-center justify-center font-bold text-xs">
              NX
            </div>
          </div>
          <div>
            <h3 className="font-mono text-sm tracking-widest text-cyan-400 font-bold uppercase">NEXA // HOST AI</h3>
            <p className="text-[10px] text-zinc-400 font-mono">v3.5 Core Engine Active</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-md hover:bg-white/15 text-zinc-400 hover:text-white transition"
            title="Toggle Sound Effects"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={clearChat}
            className="p-1.5 rounded-md hover:bg-white/15 text-zinc-400 hover:text-white transition"
            title="Reset Chat Matrix"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages body */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 py-1 max-h-[310px] md:max-h-[350px] scrollbar-thin scrollbar-thumb-white/15">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-[9px] font-bold shrink-0 ${
              m.sender === 'user' ? 'bg-pink-600 text-white' : 'bg-cyan-950 text-cyan-400 border border-cyan-800'
            }`}>
              {m.sender === 'user' ? <User className="w-3.5 h-3.5" /> : 'A'}
            </div>
            <div className={`max-w-[82%] rounded-xl px-3 py-2 text-xs leading-relaxed font-sans ${
              m.sender === 'user'
                ? 'bg-gradient-to-r from-pink-600 to-rose-700 text-white rounded-tr-none'
                : 'bg-neutral-900 border border-neutral-800 text-zinc-100 rounded-tl-none relative before:content-[""] before:absolute before:top-0 before:-left-1 before:w-2 before:h-2 before:bg-neutral-900'
            }`}>
              <p className="whitespace-pre-line">{m.text}</p>
              {m.action && m.sender === 'nexa' && (
                <div className="mt-1.5 pt-1.5 border-t border-white/5 flex items-center gap-1">
                  <span className="inline-block px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-mono text-[8px] uppercase tracking-wider font-extrabold">
                     Action: {m.action}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-start gap-2.5">
            <div className="w-6 h-6 rounded-md bg-cyan-955 text-cyan-400 border border-cyan-800 flex items-center justify-center font-mono text-[9px] shrink-0 font-extrabold animate-pulse">
              NX
            </div>
            <div className="bg-neutral-900 border border-neutral-800 text-zinc-400 rounded-xl rounded-tl-none px-3 py-2.5 text-xs">
              <div className="flex items-center gap-1 p-1">
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="mt-3 relative">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (!isMuted && Math.random() > 0.6) playSyntheticBeep('typing');
          }}
          placeholder="Ask NEXA (e.g. Speakers, Robowars...)"
          className="w-full bg-neutral-900/90 border border-zinc-800 rounded-xl py-2.5 pl-3 pr-10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 font-sans transition-all"
        />
        <button
          type="submit"
          className="absolute right-1 top-1 bottom-1 w-8 rounded-lg bg-gradient-to-r from-cyan-500 to-rose-500 text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
