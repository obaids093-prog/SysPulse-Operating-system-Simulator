import {
  Play,
  Pause,
  SkipForward,
  FastForward,
  RotateCcw,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  FileText,
} from 'lucide-react';
import { SCHEDULING_ALGORITHMS } from '../engine/simulator';
import { PRESET_SCENARIOS } from '../engine/process';

export default function ControlBar({
  time,
  isPlaying,
  isFinished,
  isDeadlockHalted,
  speed,
  algorithm,
  quantum,
  activePreset,
  theme,
  soundOn,
  onToggleTheme,
  onToggleSound,
  onOpenReport,
  onPlay,
  onPause,
  onStep,
  onInstantRun,
  onReset,
  onSpeedChange,
  onAlgorithmChange,
  onQuantumChange,
  onPresetChange,
}) {
  let playLabel = 'Play';
  let ledColor = 'bg-[#71717A]';
  if (isDeadlockHalted) {
    playLabel = 'Halted';
    ledColor = 'bg-[#EF4444] animate-pulse';
  } else if (isFinished) {
    playLabel = 'Done';
    ledColor = 'bg-[#10B981]';
  } else if (isPlaying) {
    ledColor = 'bg-[#10B981] animate-ping';
  } else if (time > 0) {
    ledColor = 'bg-[#F59E0B]';
  }

  return (
    <header className="bg-clay-white border-2 border-clay-border rounded-xl px-3.5 py-2 clay-card flex flex-wrap items-center justify-between gap-2 transition-colors">
      {/* Left: Brand + LED Clock */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[#18181B] border border-navy-ink flex items-center justify-center text-[#10B981]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="2.5" stroke="currentColor" strokeWidth="2" />
            <path
              d="M7 14.5H9.5L11 10.5L13 16.5L14.5 13H17"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span className="font-headline text-base font-bold text-navy-ink tracking-tight">
          SysPulse
        </span>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#18181B] font-mono text-[11px] font-bold text-[#10B981] tabular-nums">
          <span className={`w-1.5 h-1.5 rounded-full ${ledColor}`} />
          <span>T={String(time).padStart(3, '0')}</span>
        </div>
      </div>

      {/* Center: Compact Transport Switches */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onPlay}
          disabled={isPlaying || isFinished || isDeadlockHalted}
          className="clay-pill inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#10B981] border border-navy-ink font-body text-xs font-bold text-[#18181B] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>{playLabel}</span>
        </button>

        <button
          type="button"
          onClick={onPause}
          disabled={!isPlaying}
          className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-surface-container-low border border-navy-ink font-body text-xs font-bold text-navy-ink cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Pause className="w-3 h-3" />
          <span>Pause</span>
        </button>

        <button
          type="button"
          onClick={onStep}
          disabled={isPlaying || isFinished || isDeadlockHalted}
          title="Advance 1 clock tick"
          className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F59E0B] border border-navy-ink font-body text-xs font-bold text-[#18181B] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <SkipForward className="w-3 h-3" />
          <span>Step</span>
        </button>

        <button
          type="button"
          onClick={onInstantRun}
          disabled={isPlaying || isFinished || isDeadlockHalted}
          title="Complete simulation immediately"
          className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-clay-white border border-navy-ink font-body text-xs font-bold text-navy-ink cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <FastForward className="w-3 h-3 text-light-primary" />
          <span>Run All</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-error-container border border-navy-ink font-body text-xs font-bold text-light-on-error-container cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>

        <div
          className="inline-flex items-center rounded-md bg-light-surface-container-low border border-clay-border p-0.5"
          role="group"
          aria-label="Simulation speed"
        >
          {[
            { label: '1x', ms: 850 },
            { label: '2x', ms: 420 },
            { label: '4x', ms: 200 },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSpeedChange(item.ms)}
              className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold cursor-pointer ${
                speed === item.ms
                  ? 'bg-[#18181B] text-[#10B981]'
                  : 'text-light-on-surface-variant hover:text-navy-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Selectors + Output Report + Sound + Theme */}
      <div className="flex flex-wrap items-center gap-1.5">
        <select
          aria-label="Scenario Preset"
          value={activePreset}
          onChange={(e) => onPresetChange(e.target.value)}
          className="max-w-[185px] truncate px-2 py-1 rounded-md bg-light-surface-container-low border border-clay-border font-body text-[11px] font-bold text-navy-ink focus:border-navy-ink focus:outline-none cursor-pointer"
        >
          {Object.entries(PRESET_SCENARIOS).map(([key, preset]) => (
            <option key={key} value={key} className="bg-clay-white text-navy-ink">
              {preset.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Scheduling Algorithm"
          value={algorithm}
          onChange={(e) => onAlgorithmChange(e.target.value)}
          className="max-w-[165px] truncate px-2 py-1 rounded-md bg-light-surface-container-low border border-navy-ink font-body text-[11px] font-bold text-navy-ink focus:outline-none cursor-pointer"
        >
          {SCHEDULING_ALGORITHMS.map((alg) => (
            <option key={alg.id} value={alg.id} className="bg-clay-white text-navy-ink">
              {alg.id === 'RR' ? `RR (q=${quantum})` : alg.label}
            </option>
          ))}
        </select>

        {algorithm === 'RR' && (
          <label className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#F59E0B] border border-navy-ink text-[11px] font-mono font-bold text-[#18181B]">
            <span>q=</span>
            <input
              type="number"
              min="1"
              max="10"
              value={quantum}
              onChange={(e) => onQuantumChange(Math.max(1, Number(e.target.value) || 1))}
              className="w-7 rounded bg-clay-white px-1 text-center text-navy-ink focus:outline-none"
            />
          </label>
        )}

        <button
          type="button"
          onClick={onOpenReport}
          title="Generate Assignment-Style Output Report"
          className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#18181B] border border-navy-ink font-body text-[11px] font-bold text-[#F4F1EA] cursor-pointer"
        >
          <FileText className="w-3 h-3 text-[#10B981]" />
          <span>Report</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label="Toggle sound effects"
          title={soundOn ? 'Sound ON' : 'Sound OFF'}
          className="clay-pill w-7 h-7 rounded-md bg-clay-white border border-navy-ink flex items-center justify-center text-navy-ink cursor-pointer"
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle light or dark theme"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="clay-pill w-7 h-7 rounded-md bg-[#F59E0B] border border-navy-ink flex items-center justify-center text-[#18181B] cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>
    </header>
  );
}
