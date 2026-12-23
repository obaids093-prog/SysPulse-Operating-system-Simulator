import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, GitCompare } from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';
import LiveNarrator from './LiveNarrator';
import LiveOutputConsole from './LiveOutputConsole';
import ProcessTableCard from './ProcessTableCard';

export default function CpuSchedulingTab({
  state,
  metrics,
  onTerminateProcess,
  onRemoveProcess,
  onRestorePreset,
  onClearAll,
  onOpenCompare,
  onOpenReport,
}) {
  const { processes, gantt, time, algorithm, quantumRemaining } = state;
  const totalSpan = gantt.length > 0 ? gantt[gantt.length - 1].end : 0;

  const notArrivedList = processes.filter((p) => p.state === PROCESS_STATES.NEW);
  const waitingList = processes.filter(
    (p) =>
      p.state === PROCESS_STATES.WAITING_MEMORY ||
      p.state === PROCESS_STATES.BLOCKED_DEADLOCK
  );
  const readyList = processes.filter((p) => p.state === PROCESS_STATES.READY);
  const runningList = processes.filter((p) => p.state === PROCESS_STATES.RUNNING);
  const completedList = processes.filter((p) => p.state === PROCESS_STATES.TERMINATED);

  const tickPoints = gantt.length > 0 ? [0, ...gantt.map((b) => b.end)] : [];

  return (
    <div className="flex flex-col gap-4 stage-3d">
      <LiveNarrator state={state} />

      {/* Card 1: Hardware Process Lifecycle Rack */}
      <section className="bg-clay-white border-2 border-clay-border rounded-xl p-5 clay-card flex flex-col gap-4">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[18px] font-bold text-navy-ink">
              Process Hardware Lifecycle
            </h2>
            <p className="text-xs font-medium text-light-on-surface-variant">
              Not Arrived, Waiting/Blocked, Ready Queue, CPU Core, and Terminated
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-[#10B981] bg-[#18181B] border border-navy-ink px-3 py-1 rounded tabular-nums">
            T = {time}
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 items-stretch">
          <LifecycleColumn
            title="Not Arrived"
            dotClass="bg-[#71717A]"
            containerClass="bg-light-surface-container-low"
            items={notArrivedList}
            variant="new"
          />
          <LifecycleColumn
            title="Waiting / Blocked"
            dotClass="bg-[#F59E0B]"
            containerClass="bg-light-surface-container-low"
            items={waitingList}
            variant="waiting"
          />
          <LifecycleColumn
            title="Ready Queue"
            dotClass="bg-[#71717A]"
            containerClass="bg-light-surface-container-low"
            items={readyList}
            variant="ready"
          />
          <LifecycleColumn
            title="CPU Core"
            dotClass="bg-[#10B981]"
            containerClass="bg-light-primary-container"
            titleClass="text-light-on-primary-container"
            items={runningList}
            variant="running"
            algorithm={algorithm}
            quantumRemaining={quantumRemaining}
          />
          <LifecycleColumn
            title="Terminated"
            icon={<CheckCircle2 className="w-4 h-4 text-light-primary" />}
            containerClass="bg-light-surface-container-low"
            items={completedList}
            variant="completed"
          />
        </div>
      </section>

      {/* Card 2: CPU Gantt Chart */}
      <section className="bg-clay-white border-2 border-clay-border rounded-xl p-5 clay-card flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[18px] font-bold text-navy-ink">
              CPU Gantt Chart
            </h2>
            <p className="text-xs font-medium text-light-on-surface-variant">
              Execution timeline and scheduling performance metrics
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#10B981] bg-[#18181B] px-3 py-1 rounded">
              {algorithm === 'RR' ? `RR (q=${state.quantum})` : algorithm}
            </span>
            <button
              type="button"
              onClick={onOpenCompare}
              className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F59E0B] border-2 border-navy-ink text-xs font-bold text-[#18181B] cursor-pointer"
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Compare All 6</span>
            </button>
          </div>
        </header>

        {gantt.length === 0 ? (
          <div className="h-14 rounded-lg border-2 border-dashed border-clay-border bg-light-surface-container-low flex items-center justify-center font-mono text-xs text-light-on-surface-variant">
            Click Play, Step, or Instant Run to generate the Gantt timeline.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="w-full flex items-stretch gap-1 min-h-[50px]">
              {gantt.map((slice, idx) => {
                const dur = slice.end - slice.start;
                const pct = totalSpan > 0 ? (dur / totalSpan) * 100 : 10;
                const isIdle = slice.processId === 'IDLE';
                const isLatest = idx === gantt.length - 1 && !state.isFinished;

                return (
                  <motion.div
                    key={`${slice.processId}-${slice.start}-${idx}`}
                    initial={{ scaleX: 0.6, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    style={{ width: `${pct}%`, originX: 0 }}
                    title={`${slice.processId}: ${slice.start} → ${slice.end}`}
                    className={`h-12 rounded-md border-2 border-navy-ink toy-brick flex items-center justify-center font-mono text-xs font-bold tabular-nums ${
                      isIdle
                        ? 'bg-light-surface-container text-light-on-surface-variant'
                        : `${slice.color.solidBg} ${slice.color.solidText}`
                    } ${isLatest ? 'ring-2 ring-navy-ink ring-offset-2 ring-offset-clay-white' : ''}`}
                  >
                    {slice.processId}
                  </motion.div>
                );
              })}
            </div>

            <div className="w-full relative h-5 border-t border-clay-border pt-1">
              {tickPoints.map((tp, idx) => {
                const leftPct = totalSpan > 0 ? (tp / totalSpan) * 100 : 0;
                let alignClass = '-translate-x-1/2';
                if (idx === 0) alignClass = 'translate-x-0';
                else if (idx === tickPoints.length - 1) alignClass = '-translate-x-full';

                return (
                  <span
                    key={`${tp}-${idx}`}
                    style={{ left: `${leftPct}%` }}
                    className={`absolute ${alignClass} font-mono text-[11px] font-bold text-navy-ink tabular-nums`}
                  >
                    {tp}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* 3 Summary Stat Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-stretch">
          <div className="bg-light-primary-container border-2 border-navy-ink rounded-lg p-3.5 toy-brick flex flex-col gap-1">
            <span className="text-xs font-bold text-light-on-primary-container">
              Avg Waiting Time
            </span>
            <span className="font-mono text-[20px] font-bold text-navy-ink tabular-nums">
              {metrics.avgWT === '—' ? '—' : `${metrics.avgWT} ms`}
            </span>
          </div>

          <div className="bg-light-secondary-container border-2 border-navy-ink rounded-lg p-3.5 toy-brick flex flex-col gap-1">
            <span className="text-xs font-bold text-light-on-secondary-container">
              Avg Turnaround Time
            </span>
            <span className="font-mono text-[20px] font-bold text-navy-ink tabular-nums">
              {metrics.avgTAT === '—' ? '—' : `${metrics.avgTAT} ms`}
            </span>
          </div>

          <div className="bg-light-tertiary-container border-2 border-navy-ink rounded-lg p-3.5 toy-brick flex flex-col gap-1">
            <span className="text-xs font-bold text-light-on-tertiary-container">
              Throughput
            </span>
            <span className="font-mono text-[20px] font-bold text-navy-ink tabular-nums">
              {metrics.throughput} proc/ms
            </span>
          </div>
        </div>
      </section>

      {/* Shared Process Table + Formula Output Console */}
      <ProcessTableCard
        processes={processes}
        completedCount={metrics.completedCount}
        totalCount={metrics.totalCount}
        onTerminateProcess={onTerminateProcess}
        onRemoveProcess={onRemoveProcess}
        onRestorePreset={onRestorePreset}
        onClearAll={onClearAll}
      />

      <LiveOutputConsole module="cpu" state={state} metrics={metrics} onOpenReport={onOpenReport} />
    </div>
  );
}

function LifecycleColumn({
  title,
  dotClass,
  icon,
  containerClass,
  titleClass = 'text-navy-ink',
  items,
  variant,
  algorithm,
  quantumRemaining,
}) {
  return (
    <div
      className={`${containerClass} border-2 border-clay-border rounded-lg p-3.5 flex flex-col gap-2.5 min-h-[116px]`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold ${titleClass}`}>{title}</span>
        {icon || <span className={`w-2.5 h-2.5 rounded-full border border-navy-ink ${dotClass}`} />}
      </div>

      <div className="flex flex-wrap gap-2">
        <AnimatePresence>
          {items.map((p) => {
            const isDeadlocked = p.state === PROCESS_STATES.BLOCKED_DEADLOCK;
            const pillClass = isDeadlocked
              ? 'bg-[#DC2626] text-white'
              : `${p.color.solidBg} ${p.color.solidText}`;

            return (
              <motion.span
                key={p.id}
                layoutId={`hw-pill-${p.id}`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border-2 border-navy-ink toy-brick font-mono text-xs font-bold tabular-nums ${pillClass}`}
              >
                <span>{p.id}</span>
                {variant === 'running' && (
                  <span className="text-[11px] opacity-85">
                    ({p.remainingTime}s{algorithm === 'RR' ? `·q:${quantumRemaining}` : ''})
                  </span>
                )}
              </motion.span>
            );
          })}
        </AnimatePresence>

        {items.length === 0 && (
          <span className="font-mono text-xs text-light-on-surface-variant">Empty</span>
        )}
      </div>
    </div>
  );
}
