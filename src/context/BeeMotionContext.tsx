import React, { createContext, useContext, useEffect, useState } from 'react';
import type { BeeTrajectoryPreset } from '../assets/animations/beePaths';

interface BeeMotionContextValue {
  flightSpeed: number;
  pollenIntensity: number;
  trajectoryPreset: BeeTrajectoryPreset;
  setFlightSpeed: (speed: number) => void;
  setPollenIntensity: (intensity: number) => void;
  setTrajectoryPreset: (preset: BeeTrajectoryPreset) => void;
  resetBeeSettings: () => void;
}

const DEFAULT_FLIGHT_SPEED = 1.0;
const DEFAULT_POLLEN_INTENSITY = 1.0;
const DEFAULT_TRAJECTORY_PRESET: BeeTrajectoryPreset = 'meadow-drift';
const STORAGE_KEY = 'tns_bee_motion_v1';

const VALID_PRESETS: ReadonlySet<string> = new Set<BeeTrajectoryPreset>([
  'meadow-drift',
  'direct-forage',
  'lazy-hover',
]);

const BeeMotionContext = createContext<BeeMotionContextValue | undefined>(undefined);

function clampSpeed(val: number): number {
  return Math.max(0.4, Math.min(2.0, Number(val.toFixed(2))));
}

function clampPollen(val: number): number {
  return Math.max(0, Math.min(1.5, Number(val.toFixed(2))));
}

function parsePreset(val: unknown): BeeTrajectoryPreset {
  return typeof val === 'string' && VALID_PRESETS.has(val)
    ? (val as BeeTrajectoryPreset)
    : DEFAULT_TRAJECTORY_PRESET;
}

export const BeeMotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [flightSpeed, setFlightSpeedState] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_FLIGHT_SPEED;
      const parsed = JSON.parse(raw) as { flightSpeed?: number };
      return typeof parsed.flightSpeed === 'number'
        ? clampSpeed(parsed.flightSpeed)
        : DEFAULT_FLIGHT_SPEED;
    } catch {
      return DEFAULT_FLIGHT_SPEED;
    }
  });

  const [pollenIntensity, setPollenIntensityState] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_POLLEN_INTENSITY;
      const parsed = JSON.parse(raw) as { pollenIntensity?: number };
      return typeof parsed.pollenIntensity === 'number'
        ? clampPollen(parsed.pollenIntensity)
        : DEFAULT_POLLEN_INTENSITY;
    } catch {
      return DEFAULT_POLLEN_INTENSITY;
    }
  });

  const [trajectoryPreset, setTrajectoryPresetState] = useState<BeeTrajectoryPreset>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_TRAJECTORY_PRESET;
      const parsed = JSON.parse(raw) as { trajectoryPreset?: unknown };
      return parsePreset(parsed.trajectoryPreset);
    } catch {
      return DEFAULT_TRAJECTORY_PRESET;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--tns-wing-front-dur', `${(62 / flightSpeed).toFixed(1)}ms`);
    root.style.setProperty('--tns-wing-back-dur', `${(74 / flightSpeed).toFixed(1)}ms`);

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ flightSpeed, pollenIntensity, trajectoryPreset })
      );
    } catch {
      // ignore storage errors
    }
  }, [flightSpeed, pollenIntensity, trajectoryPreset]);

  const setFlightSpeed = (speed: number) => setFlightSpeedState(clampSpeed(speed));
  const setPollenIntensity = (intensity: number) =>
    setPollenIntensityState(clampPollen(intensity));
  const setTrajectoryPreset = (preset: BeeTrajectoryPreset) =>
    setTrajectoryPresetState(parsePreset(preset));

  const resetBeeSettings = () => {
    setFlightSpeedState(DEFAULT_FLIGHT_SPEED);
    setPollenIntensityState(DEFAULT_POLLEN_INTENSITY);
    setTrajectoryPresetState(DEFAULT_TRAJECTORY_PRESET);
  };

  return (
    <BeeMotionContext.Provider
      value={{
        flightSpeed,
        pollenIntensity,
        trajectoryPreset,
        setFlightSpeed,
        setPollenIntensity,
        setTrajectoryPreset,
        resetBeeSettings,
      }}
    >
      {children}
    </BeeMotionContext.Provider>
  );
};

export function useBeeMotion() {
  const ctx = useContext(BeeMotionContext);
  if (!ctx) {
    throw new Error('useBeeMotion must be used within BeeMotionProvider');
  }
  return ctx;
}
