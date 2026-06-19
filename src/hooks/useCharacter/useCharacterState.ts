import { useState, useEffect, useRef, useCallback } from 'react';
import { NexaAction, ChatMessage, ActiveSection } from '../../types';

export interface CharacterState {
  currentAction: NexaAction;
  setCurrentAction: (action: NexaAction) => void;
  activeSection: ActiveSection;
  setActiveSection: (sec: ActiveSection) => void;
  messages: ChatMessage[];
  isNexaThinking: boolean;
  nexaReply: string;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  badgeData: { name: string; dept: string; id: string } | null;
  setBadgeData: (data: { name: string; dept: string; id: string } | null) => void;
  sendMessage: (text: string) => Promise<void>;
  clearLogs: () => void;
}

// Global subscriptions for syncing 3D canvas and regular DOM
type Listener = (state: any) => void;
let actionListeners = new Set<Listener>();
let currentActionState: NexaAction = 'idle';

export const setGlobalNexaAction = (action: NexaAction) => {
  currentActionState = action;
  actionListeners.forEach(cb => cb(action));
};

export const subscribeToNexaAction = (cb: Listener) => {
  actionListeners.add(cb);
  cb(currentActionState);
  return () => {
    actionListeners.delete(cb);
  };
};
