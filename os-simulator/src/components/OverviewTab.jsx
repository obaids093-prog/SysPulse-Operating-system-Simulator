import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Cpu, RotateCw } from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';
import HardwareBoard3D from './HardwareBoard3D';
import QuickProcessBar from './QuickProcessBar';
import LiveNarrator from './LiveNarrator';
import ProcessTableCard from './ProcessTableCard';
import LiveOutputConsole from './LiveOutputConsole';

export default function OverviewTab({
  state,
  metrics,
  fsState,
  theme,
  isPlaying,
  nextProcessId,
  onAddProcess,
  onTerminateProcess,
  onRemoveProcess,
  onRestorePreset,
  onClearAll,
  onOpenReport,
  onNavigateTab,
}) {
  const { processes, gantt, algorithm, readyQueue, readyHistory = [], quantum, quantumRemaining } = state;
  const totalSpan = gantt.length > 0 ? gantt[gantt.length - 1].end : 0;
  const tickPoints = gantt.length > 0 ? [0, ...gantt.map((b) => b.end)] : [];

  // Accurate queue grouping (NEW is "Not Arrived", separate from Memory Wait & Deadlock)
  const notArrived = processes.filter((p) => p.state === PROCESS_STATES.NEW);
  const waitRam = processes.filter((p) => p.state === PROCESS_STATES.WAITING_MEMORY);
  const blockedDeadlock = processes.filter((p) => p.state === PROCESS_STATES.BLOCKED_DEADLOCK);
  // Preserve exact FIFO readyQueue order so Round Robin rotations are visible live
  const readyProcs = (readyQueue || [])
    .map((id) => processes.find((p) => p.id === id))
    .filter(Boolean);
  const runningProc = processes.find((p) => p.state === PROCESS_STATES.RUNNING);
  const doneProcs = processes.filter((p) => p.state === PROCESS_STATES.TERMINATED);

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Live Explainer */}
      <LiveNarrator state={state} />

      {/* Single-Screen 2-Column Cockpit */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-start">
        {/* LEFT COLUMN (5 cols): Real 3D Hardware Motherboard + Quick Adder + 4 Telemetry Pills */}
        <div className="xl:col-span-5 flex flex-col gap-3">
          <HardwareBoard3D
            state={state}
            fsState={fsState}
            theme={theme}
            isPlaying={isPlaying}
          />

          {/* 4 Compact Telemetry Buttons */}
          <div className="grid grid-cols-4 gap-2">
            <StatMini
              label="Avg WT"
              value={metrics.avgWT === '—' ? '—' : `${metrics.avgWT}ms`}
              onClick={() => onNavigateTab('cpu')}
            />
            <StatMini
              label="Avg TAT"
              value={metrics.avgTAT === '—' ? '—' : `${metrics.avgTAT}ms`}
              onClick={() => onNavigateTab('cpu')}
            />
            <StatMini
              label="RAM"
              value={`${metrics.memUtil}%`}
              onClick={() => onNavigateTab('memory')}
            />
            <StatMini
              label="Deadlocks"
              value={
                blockedDeadlock.length > 0
                  ? `${blockedDeadlock.length} Stuck`
                  : `${metrics.deadlocksResolved} Fixed`
              }
              danger={blockedDeadlock.length > 0}
              onClick={() => onNavigateTab('deadlock')}
            />
          </div>

          <QuickProcessBar
            nextId={nextProcessId}
            onAddProcess={onAddProcess}
          />
        </div>

        {/* RIGHT COLUMN (7 cols): Queue Strip + Gantt + Process Table + Live Formula Output */}
        <div className="xl:col-span-7 flex flex-col gap-3">
          {/* Animated Live Ready Queue -> CPU Running Strip */}
          <section className="bg-clay-white border-2 border-clay-border rounded-xl px-4 py-3 clay-card flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded bg-light-surface-container border border-clay-border text-light-on-surface-variant">
                  Not Arrived: {notArrived.map((p) => p.id).join(', ') || '0'}
                </span>
                {waitRam.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-[#F59E0B] border border-navy-ink text-[#18181B]">
                    Wait RAM: {waitRam.map((p) => p.id).join(', ')}
                  </span>
                )}
                {blockedDeadlock.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-[#DC2626] border border-navy-ink text-white">
                    Deadlock: {blockedDeadlock.map((p) => p.id).join(', ')}
                  </span>
                )}
              </div>
              <span className="px-2 py-0.5 rounded bg-light-primary-container border border-[#10B981] text-light-on-primary-container">
                Done: {doneProcs.length}/{processes.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              {/* Ready Queue (Exact FIFO Order) */}
              <div className="md:col-span-7 rounded-lg border-2 border-clay-border bg-light-surface-container-low px-3 py-2 flex items-center gap-2 min-h-[46px] overflow-x-auto">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#B45309] shrink-0">
                  Ready Queue:
                </span>
                <div className="flex items-center gap-1.5">
                  <AnimatePresence mode="popLayout">
                    {readyProcs.length === 0 ? (
                      <motion.span
                        key="ready-empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="font-mono text-[11px] text-light-on-surface-variant italic"
                      >
                        Empty
                      </motion.span>
                    ) : (
                      readyProcs.map((p, idx) => (
                        <motion.div
                          key={p.id}
                          layout
                          initial={{ scale: 0.75, opacity: 0, x: 14 }}
                          animate={{ scale: 1, opacity: 1, x: 0 }}
                          exit={{ scale: 0.75, opacity: 0, x: -14 }}
                          transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-navy-ink font-mono text-[11px] font-bold shrink-0 shadow-sm"
                          style={{ backgroundColor: p.color.bar, color: '#18181B' }}
                          title={`${p.id}: Rem=${p.remainingTime}s, Arr=${p.arrivalTime}`}
                        >
                          {idx === 0 && (
                            <span className="text-[9px] uppercase bg-black/15 px-1 rounded">
                              Next
                            </span>
                          )}
                          <span>{p.id}</span>
                          <span className="text-[10px] opacity-80">({p.remainingTime}s)</span>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Arrow + Requeue Indicator */}
              <div className="hidden md:flex md:col-span-1 flex-col items-center justify-center text-light-on-surface-variant">
                <ArrowRight className="w-4 h-4 text-[#10B981]" />
                {algorithm === 'RR' && (
                  <RotateCw
                    className="w-3.5 h-3.5 text-[#F59E0B] mt-0.5"
                    title="Round Robin returns unfinished process to Ready Queue tail"
                  />
                )}
              </div>

              {/* CPU Running Slot */}
              <div className="md:col-span-4 rounded-lg border-2 border-navy-ink bg-light-primary-container px-3 py-2 flex items-center justify-between gap-2 min-h-[46px]">
                <div className="flex items-center gap-1.5 shrink-0">
                  <Cpu className="w-4 h-4 text-[#10B981]" />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-light-on-primary-container">
                    Running:
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  {runningProc ? (
                    <motion.div
                      key={runningProc.id}
                      initial={{ scale: 0.8, opacity: 0, x: -12 }}
                      animate={{ scale: 1, opacity: 1, x: 0 }}
                      exit={{ scale: 0.8, opacity: 0, x: 12 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-navy-ink font-mono text-xs font-bold shadow-sm"
                      style={{ backgroundColor: runningProc.color.bar, color: '#18181B' }}
                    >
                      <span>{runningProc.id}</span>
                      <span className="text-[10px] opacity-85">
                        rem {runningProc.remainingTime}s
                      </span>
                      {algorithm === 'RR' && (
                        <span className="px-1 py-0.2 rounded bg-[#18181B] text-[#F59E0B] text-[10px] tabular-nums">
                          q:{quantumRemaining}/{quantum}
                        </span>
                      )}
                    </motion.div>
                  ) : (
                    <motion.span
                      key="cpu-idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="font-mono text-xs font-bold text-light-on-surface-variant"
                    >
                      CPU Idle
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* Compact Register-Style Ready Queue + Running Queue (Gantt) */}
          <section className="bg-clay-white border-2 border-clay-border rounded-xl p-3.5 clay-card flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-headline text-sm font-bold text-navy-ink">
                Ready Queue & Running Queue ({algorithm})
              </span>
              <span className="font-mono text-[11px] font-bold text-light-on-surface-variant">
                Throughput: {metrics.throughput} p/ms
              </span>
            </div>

            {readyHistory.length > 0 && (
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Ready Queue (Step-by-Step Entry Order — crossed = dispatched)
                </span>
                <div className="w-full flex items-stretch gap-1 overflow-x-auto pb-1">
                  {readyHistory.map((entry) => (
                    <motion.div
                      key={entry.seq}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: entry.dispatched ? 0.62 : 1 }}
                      transition={{ duration: 0.16 }}
                      title={`${entry.id} entered Ready Queue at t=${entry.time} (${entry.reason})${
                        entry.dispatched ? ` -> dispatched at t=${entry.dispatchedAt}` : ' (waiting)'
                      }`}
                      className={`min-w-[44px] px-2 py-1 rounded-md border border-navy-ink flex flex-col items-center justify-center font-mono shrink-0 ${
                        entry.dispatched ? 'line-through decoration-2' : 'ring-1 ring-[#F59E0B]'
                      }`}
                      style={{
                        backgroundColor: entry.color?.bar || '#E5E7EB',
                        color: '#18181B',
                      }}
                    >
                      <span className="text-[11px] font-bold leading-tight">{entry.id}</span>
                      <span className="text-[9px] font-semibold opacity-80 leading-tight">
                        t={entry.time}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {gantt.length === 0 ? (
              <div className="h-10 rounded-lg border border-dashed border-clay-border bg-light-surface-container-low flex items-center justify-center font-mono text-xs text-light-on-surface-variant">
                Click Play, Step, or Run All to generate Ready & Running Queue blocks
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Running Queue (CPU Gantt Timeline)
                </span>
                <div className="w-full flex items-stretch gap-1 min-h-[38px]">
                  {gantt.map((slice, idx) => {
                    const dur = slice.end - slice.start;
                    const pct = totalSpan > 0 ? (dur / totalSpan) * 100 : 10;
                    const isIdle = slice.processId === 'IDLE';
                    return (
                      <motion.div
                        key={`${slice.processId}-${slice.start}-${idx}`}
                        initial={{ scaleX: 0.5, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        style={{ width: `${pct}%`, originX: 0 }}
                        className={`h-9 rounded-md border border-navy-ink toy-brick flex items-center justify-center font-mono text-xs font-bold tabular-nums ${
                          isIdle
                            ? 'bg-light-surface-container text-light-on-surface-variant'
                            : `${slice.color.solidBg} ${slice.color.solidText}`
                        }`}
                      >
                        {slice.processId}
                      </motion.div>
                    );
                  })}
                </div>

                <div className="w-full relative h-4 border-t border-clay-border pt-0.5">
                  {tickPoints.map((tp, idx) => {
                    const leftPct = totalSpan > 0 ? (tp / totalSpan) * 100 : 0;
                    let alignClass = '-translate-x-1/2';
                    if (idx === 0) alignClass = 'translate-x-0';
                    else if (idx === tickPoints.length - 1) alignClass = '-translate-x-full';
                    return (
                      <span
                        key={`${tp}-${idx}`}
                        style={{ left: `${leftPct}%` }}
                        className={`absolute ${alignClass} font-mono text-[10px] font-bold text-navy-ink tabular-nums`}
                      >
                        {tp}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Process Table + Kill Button */}
          <ProcessTableCard
            processes={processes}
            completedCount={metrics.completedCount}
            totalCount={metrics.totalCount}
            onTerminateProcess={onTerminateProcess}
            onRemoveProcess={onRemoveProcess}
            onRestorePreset={onRestorePreset}
            onClearAll={onClearAll}
          />

          {/* Live Formula Output Console */}
          <LiveOutputConsole
            module="cpu"
            state={state}
            metrics={metrics}
            onOpenReport={onOpenReport}
          />
        </div>
      </div>
    </div>
  );
}

function StatMini({ label, value, danger, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-lg border-2 p-2.5 clay-card cursor-pointer transition-colors ${
        danger
          ? 'bg-light-error-container border-[#DC2626] text-light-on-error-container'
          : 'bg-clay-white border-clay-border text-navy-ink hover:border-navy-ink'
      }`}
    >
      <div className="font-body text-[10px] font-bold uppercase opacity-75">{label}</div>
      <div className="font-mono text-sm font-bold tabular-nums mt-0.5">{value}</div>
    </button>
  );
}
