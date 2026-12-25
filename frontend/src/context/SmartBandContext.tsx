import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  smartBandService,
  type SmartBandState,
} from '../services/smartBandService';

interface SmartBandContextValue {
  band: SmartBandState;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  startDemo: () => void;
  stopDemo: () => void;
  toggleDemoMode: (enabled: boolean) => void;
  startSession: () => void;
  stopSession: () => void;
  clearHistory: () => void;
}

const SmartBandContext = createContext<SmartBandContextValue | null>(null);

export const SmartBandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [band, setBand] = useState<SmartBandState>(smartBandService.getState());

  useEffect(() => {
    return smartBandService.subscribe(setBand);
  }, []);

  const connect = () => smartBandService.connect();
  const disconnect = () => smartBandService.disconnect();
  const startDemo = () => smartBandService.toggleDemoMode(true);
  const stopDemo = () => smartBandService.toggleDemoMode(false);
  const toggleDemoMode = (enabled: boolean) => smartBandService.toggleDemoMode(enabled);
  const startSession = () => smartBandService.startSession();
  const stopSession = () => smartBandService.stopSession();
  const clearHistory = () => smartBandService.clearHistory();

  return (
    <SmartBandContext.Provider
      value={{
        band,
        connect,
        disconnect,
        startDemo,
        stopDemo,
        toggleDemoMode,
        startSession,
        stopSession,
        clearHistory,
      }}
    >
      {children}
    </SmartBandContext.Provider>
  );
};

export function useSmartBand() {
  const ctx = useContext(SmartBandContext);
  if (!ctx) throw new Error('useSmartBand must be used inside SmartBandProvider');
  return ctx;
}
