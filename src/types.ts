export type NexaAction = 'idle' | 'wave' | 'point' | 'celebrate' | 'think' | 'talk' | 'scan' | 'sleep' | 'hover';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'nexa';
  text: string;
  timestamp: Date;
  action?: NexaAction;
}

export type ActiveSection = 'landing' | 'hub' | 'speakers' | 'competitions' | 'workshops' | 'timeline' | 'registration';

export interface Speaker {
  id: string;
  name: string;
  role: string;
  topic: string;
  bio: string;
  color: string;
}

export interface Competition {
  id: string;
  title: string;
  prize: string;
  description: string;
  category: string;
  icon: string;
}

export interface Workshop {
  id: string;
  title: string;
  instructor: string;
  time: string;
  desc: string;
}

export interface EventSchedule {
  time: string;
  title: string;
  venue: string;
  tag: string;
}
