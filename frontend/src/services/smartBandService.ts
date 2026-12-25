/**
 * SmartBand Hardware Service Abstraction Layer
 * --------------------------------------------------------------------------
 * This module defines a clean TypeScript interface (`ISmartBandService`) so
 * a future real Bluetooth Low Energy (BLE) driver using `navigator.bluetooth`
 * (Heart Rate Service UUID 0x180D / Battery Service 0x180F) can replace
 * `SimulatedSmartBandService` with zero changes to UI components.
 *
 * IMPORTANT HONESTY NOTICE:
 * All readings produced by `SimulatedSmartBandService` are purely SIMULATED
 * frontend demo values — never real hardware biometric measurements.
 */

export type BandConnectionStatus =
  | 'disconnected'
  | 'scanning'
  | 'pairing'
  | 'connected';

export type ActivityLevel = 'Resting' | 'Light Warm-Up' | 'Moderate Training' | 'Active Stride' | 'Cool-Down';

export interface SmartBandReading {
  timestamp: string;
  heartRateBpm: number;
  activityLevel: ActivityLevel;
  cadenceSpm: number;
  movementIndex: number; // 0-100 simulated intensity index
  batteryPct: number;
  signalDbm: number;
  isSimulated: true;
}

export interface SmartBandDeviceInfo {
  id: string;
  name: string;
  firmware: string;
  hardwareMode: 'simulation' | 'ble';
  batteryPct: number;
  signalDbm: number;
}

export interface SmartBandState {
  status: BandConnectionStatus;
  demoMode: boolean;
  sessionActive: boolean;
  sessionSeconds: number;
  device: SmartBandDeviceInfo;
  latestReading: SmartBandReading | null;
  history: SmartBandReading[];
}

export interface ISmartBandService {
  getState(): SmartBandState;
  subscribe(listener: (state: SmartBandState) => void): () => void;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  toggleDemoMode(enabled: boolean): void;
  startSession(): void;
  stopSession(): void;
  clearHistory(): void;
}

const DEFAULT_DEVICE: SmartBandDeviceInfo = {
  id: 'SIM-BAND-AX01',
  name: 'ATHLETIX SmartBand S1 [SIMULATOR]',
  firmware: 'sim-v1.0.0',
  hardwareMode: 'simulation',
  batteryPct: 84,
  signalDbm: -56,
};

function makeSimulatedReading(prevBpm: number, sessionActive: boolean, batteryPct: number): SmartBandReading {
  const target = sessionActive ? 136 : 74;
  const drift = Math.round((Math.random() - 0.48) * (sessionActive ? 10 : 5));
  const pulled = prevBpm + Math.round((target - prevBpm) * 0.25) + drift;
  const bpm = Math.max(58, Math.min(sessionActive ? 168 : 96, pulled));

  let activityLevel: ActivityLevel = 'Resting';
  let cadenceSpm = 0;
  let movementIndex = 12;

  if (sessionActive) {
    if (bpm >= 145) {
      activityLevel = 'Active Stride';
      cadenceSpm = 158 + Math.round(Math.random() * 14);
      movementIndex = 78 + Math.round(Math.random() * 18);
    } else if (bpm >= 122) {
      activityLevel = 'Moderate Training';
      cadenceSpm = 118 + Math.round(Math.random() * 20);
      movementIndex = 56 + Math.round(Math.random() * 16);
    } else {
      activityLevel = 'Light Warm-Up';
      cadenceSpm = 72 + Math.round(Math.random() * 18);
      movementIndex = 34 + Math.round(Math.random() * 12);
    }
  } else if (bpm >= 82) {
    activityLevel = 'Cool-Down';
    cadenceSpm = 24 + Math.round(Math.random() * 16);
    movementIndex = 20 + Math.round(Math.random() * 10);
  }

  return {
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    heartRateBpm: bpm,
    activityLevel,
    cadenceSpm,
    movementIndex,
    batteryPct,
    signalDbm: -50 - Math.round(Math.random() * 14),
    isSimulated: true,
  };
}

class SimulatedSmartBandService implements ISmartBandService {
  private listeners = new Set<(state: SmartBandState) => void>();
  private tickTimer: number | null = null;
  private durationTimer: number | null = null;

  private state: SmartBandState = {
    status: 'disconnected',
    demoMode: false,
    sessionActive: false,
    sessionSeconds: 0,
    device: { ...DEFAULT_DEVICE },
    latestReading: null,
    history: [],
  };

  private emit() {
    const snapshot: SmartBandState = {
      ...this.state,
      device: { ...this.state.device },
      history: [...this.state.history],
    };
    this.listeners.forEach((cb) => cb(snapshot));
  }

  private startIntervals() {
    this.stopIntervals();
    const pushReading = () => {
      const prevBpm = this.state.latestReading?.heartRateBpm ?? (this.state.sessionActive ? 118 : 72);
      const nextBattery =
        this.state.history.length > 0 && this.state.history.length % 12 === 0
          ? Math.max(12, this.state.device.batteryPct - 1)
          : this.state.device.batteryPct;

      const reading = makeSimulatedReading(prevBpm, this.state.sessionActive, nextBattery);
      this.state.device.batteryPct = nextBattery;
      this.state.device.signalDbm = reading.signalDbm;
      this.state.latestReading = reading;
      this.state.history = [...this.state.history.slice(-29), reading];
      this.emit();
    };

    pushReading();
    this.tickTimer = window.setInterval(pushReading, 2000);
    this.durationTimer = window.setInterval(() => {
      if (this.state.sessionActive && (this.state.status === 'connected' || this.state.demoMode)) {
        this.state.sessionSeconds += 1;
        this.emit();
      }
    }, 1000);
  }

  private stopIntervals() {
    if (this.tickTimer !== null) {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    if (this.durationTimer !== null) {
      window.clearInterval(this.durationTimer);
      this.durationTimer = null;
    }
  }

  getState(): SmartBandState {
    return this.state;
  }

  subscribe(listener: (state: SmartBandState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  async connect(): Promise<void> {
    if (this.state.status === 'connected') return;
    this.state.status = 'scanning';
    this.emit();
    await new Promise((r) => setTimeout(r, 700));
    this.state.status = 'pairing';
    this.emit();
    await new Promise((r) => setTimeout(r, 700));
    this.state.status = 'connected';
    this.emit();
    if (this.state.demoMode) {
      this.startIntervals();
    }
  }

  async disconnect(): Promise<void> {
    this.stopIntervals();
    this.state.status = 'disconnected';
    this.state.sessionActive = false;
    this.state.demoMode = false;
    this.emit();
  }

  toggleDemoMode(enabled: boolean): void {
    this.state.demoMode = enabled;
    if (enabled) {
      if (this.state.status === 'disconnected') {
        this.state.status = 'connected';
      }
      this.startIntervals();
    } else {
      this.stopIntervals();
      this.state.sessionActive = false;
    }
    this.emit();
  }

  startSession(): void {
    if (!this.state.demoMode && this.state.status !== 'connected') {
      this.state.demoMode = true;
      this.state.status = 'connected';
    }
    this.state.sessionActive = true;
    this.state.sessionSeconds = 0;
    if (this.tickTimer === null) {
      this.startIntervals();
    }
    this.emit();
  }

  stopSession(): void {
    this.state.sessionActive = false;
    this.emit();
  }

  clearHistory(): void {
    this.state.history = [];
    this.state.latestReading = null;
    this.state.sessionSeconds = 0;
    this.emit();
  }
}

export const smartBandService: ISmartBandService = new SimulatedSmartBandService();
