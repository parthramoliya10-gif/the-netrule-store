import React, { useState } from 'react';
import { RotateCcw, Route, SlidersHorizontal, Sparkles, Wind, X } from 'lucide-react';
import { BEE_TRAJECTORY_PRESETS } from '../../assets/animations/beePaths';
import { useBeeMotion } from '../../context/BeeMotionContext';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';

/**
 * Compact floating corner control widget allowing visitors to switch
 * flight trajectory presets and tune honeybee flight speed & golden pollen in real time.
 */
export const BeeControlWidget: React.FC = () => {
  const {
    flightSpeed,
    pollenIntensity,
    trajectoryPreset,
    setFlightSpeed,
    setPollenIntensity,
    setTrajectoryPreset,
    resetBeeSettings,
  } = useBeeMotion();
  const reducedMotion = useReducedMotionPreference();
  const [open, setOpen] = useState(false);

  if (reducedMotion) return null;

  const isModified =
    flightSpeed !== 1 || pollenIntensity !== 1 || trajectoryPreset !== 'meadow-drift';
  const activePresetMeta =
    BEE_TRAJECTORY_PRESETS.find((p) => p.id === trajectoryPreset) ?? BEE_TRAJECTORY_PRESETS[0];

  return (
    <div className="fixed bottom-5 right-5 z-40 no-print flex flex-col items-end gap-2.5">
      {open && (
        <section
          aria-label="Honeybee animation controls"
          className="w-[min(22.5rem,calc(100vw-2.5rem))] rounded-2xl bg-white/95 dark:bg-[#142211]/95 backdrop-blur-md border border-[#2E5126]/15 dark:border-[#EEF4E9]/16 shadow-xl p-4 sm:p-5 text-[#2E5126] dark:text-[#EEF4E9] transition-colors"
        >
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
            <div>
              <h2 className="font-display text-xl font-semibold leading-tight">
                Bee Flight Controls
              </h2>
              <p className="text-[11px] text-[#52664D] dark:text-[#A8BC9F]">
                Choose a flight path &amp; tune speed or pollen live
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close bee flight controls"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#52664D] dark:text-[#A8BC9F] hover:bg-[#2E5126]/8 dark:hover:bg-[#EEF4E9]/10 hover:text-[#2E5126] dark:hover:text-[#EEF4E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A783D] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Trajectory Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span
                  id="bee-trajectory-label"
                  className="inline-flex items-center gap-1.5 font-medium"
                >
                  <Route className="w-3.5 h-3.5 text-[#4A783D] dark:text-[#8EC37D]" />
                  <span>Flight Trajectory</span>
                </span>
                <span className="text-[11px] font-medium text-[#4A783D] dark:text-[#8EC37D]">
                  {activePresetMeta.label}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-labelledby="bee-trajectory-label"
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F2F6EE] dark:bg-[#0D160B] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12"
              >
                {BEE_TRAJECTORY_PRESETS.map((preset) => {
                  const active = trajectoryPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTrajectoryPreset(preset.id)}
                      className={`px-2 py-2 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#4A783D] ${
                        active
                          ? 'bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] shadow-sm'
                          : 'text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] hover:bg-white/70 dark:hover:bg-[#1C2F18]/70'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] leading-snug text-[#52664D] dark:text-[#A8BC9F]">
                {activePresetMeta.description}
              </p>
            </div>

            {/* Flight Speed Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="bee-speed-slider"
                  className="inline-flex items-center gap-1.5 font-medium"
                >
                  <Wind className="w-3.5 h-3.5 text-[#4A783D] dark:text-[#8EC37D]" />
                  <span>Flight Speed</span>
                </label>
                <span className="font-mono-tabular text-[#4A783D] dark:text-[#8EC37D] font-semibold">
                  {flightSpeed.toFixed(1)}x
                </span>
              </div>
              <input
                id="bee-speed-slider"
                type="range"
                min={0.4}
                max={2.0}
                step={0.1}
                value={flightSpeed}
                onChange={(e) => setFlightSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-[#EAF0E4] dark:bg-[#1C2F18] accent-[#2E5126] dark:accent-[#8EC37D]"
              />
              <div className="flex justify-between text-[10px] text-[#52664D] dark:text-[#A8BC9F]">
                <span>Gentle</span>
                <span>Natural</span>
                <span>Swift</span>
              </div>
            </div>

            {/* Pollen Trail Intensity Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="bee-pollen-slider"
                  className="inline-flex items-center gap-1.5 font-medium"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D9A226] dark:text-[#F6C84C]" />
                  <span>Pollen Trail</span>
                </label>
                <span className="font-mono-tabular text-[#C58917] dark:text-[#F6C84C] font-semibold">
                  {Math.round(pollenIntensity * 100)}%
                </span>
              </div>
              <input
                id="bee-pollen-slider"
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={pollenIntensity}
                onChange={(e) => setPollenIntensity(parseFloat(e.target.value))}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-[#EAF0E4] dark:bg-[#1C2F18] accent-[#D9A226] dark:accent-[#F6C84C]"
              />
              <div className="flex justify-between text-[10px] text-[#52664D] dark:text-[#A8BC9F]">
                <span>Off</span>
                <span>Balanced</span>
                <span>Radiant</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/12 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={resetBeeSettings}
                disabled={!isModified}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#2E5126]/18 dark:border-[#EEF4E9]/18 text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#F6F8F3] dark:hover:bg-[#1C2F18] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap shrink-0"
              >
                Done
              </button>
            </div>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          open ? 'Hide honeybee flight controls' : 'Customize honeybee flight and pollen trail'
        }
        className="h-11 px-4 rounded-xl inline-flex items-center gap-2 text-xs font-medium bg-white/95 dark:bg-[#142211]/95 backdrop-blur-md border border-[#2E5126]/18 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] shadow-lg hover:border-[#4A783D] dark:hover:border-[#8EC37D] transition-colors whitespace-nowrap shrink-0"
      >
        <SlidersHorizontal className="w-4 h-4 text-[#D9A226] dark:text-[#F6C84C] shrink-0" />
        <span>Flight &amp; Pollen</span>
      </button>
    </div>
  );
};
