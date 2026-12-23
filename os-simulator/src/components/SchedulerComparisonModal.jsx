import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, ArrowRight, GitCompare } from 'lucide-react';
import { compareAllSchedulingAlgorithms } from '../engine/simulator';

export default function SchedulerComparisonModal({
  isOpen,
  onClose,
  templates,
  quantum,
  activeAlgorithm,
  onSelectAlgorithm,
}) {
  if (!isOpen) return null;

  const results = compareAllSchedulingAlgorithms(templates, quantum);
  const minWT = results.length > 0 ? Math.min(...results.map((r) => r.avgWT)) : 0;
  const maxWT = results.length > 0 ? Math.max(...results.map((r) => r.avgWT), 1) : 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl rounded-2xl border-2 border-navy-ink bg-clay-white p-6 clay-card"
        >
          <div className="mb-5 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-navy-ink bg-candy-yellow text-[#1C1917] toy-brick">
                <GitCompare className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-headline text-[18px] font-bold text-navy-ink">
                  Compare All 6 CPU Scheduling Algorithms
                </h2>
                <p className="text-xs font-bold text-light-on-surface-variant">
                  Evaluated on your {templates.length} process(es) (RR Quantum = {quantum})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="clay-pill rounded-full border-2 border-navy-ink bg-candy-coral p-1.5 text-[#1C1917] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-clay-border p-8 text-center text-sm font-bold text-light-on-surface-variant">
              Add at least 1 process to compare algorithms.
            </div>
          ) : (
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              {results.map((res, index) => {
                const isWinner = res.avgWT === minWT;
                const isActive = res.id === activeAlgorithm;
                const barPct = maxWT > 0 ? Math.max((res.avgWT / maxWT) * 100, 8) : 50;

                return (
                  <div
                    key={res.id}
                    className={`rounded-2xl border-2 border-navy-ink p-4 toy-brick ${
                      isWinner
                        ? 'bg-light-primary-container'
                        : isActive
                        ? 'bg-light-secondary-container'
                        : 'bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-headline text-sm font-bold text-navy-ink">
                          {res.label}
                        </span>
                        <span className="rounded-full bg-clay-white border border-navy-ink px-2 py-0.5 text-[11px] font-bold text-navy-ink">
                          {res.preemptive ? 'Preemptive' : 'Non-Preemptive'}
                        </span>
                        {isWinner && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-candy-mint border border-navy-ink px-2.5 py-0.5 text-[11px] font-bold text-[#1C1917]">
                            <Trophy className="h-3 w-3" />
                            Fastest Avg WT
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs font-mono font-bold tabular-nums">
                        <span>WT: {res.avgWT.toFixed(2)}</span>
                        <span>TAT: {res.avgTAT.toFixed(2)}</span>
                        <span>TP: {res.throughput}/t</span>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectAlgorithm(res.id);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-navy-ink bg-candy-yellow px-3 py-1 font-body text-xs font-bold text-[#1C1917] cursor-pointer"
                        >
                          <span>Use</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-clay-white border border-navy-ink">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${barPct}%` }}
                        transition={{ duration: 0.35, delay: index * 0.04 }}
                        className="h-full"
                        style={{ backgroundColor: isWinner ? '#34D399' : '#FB923C' }}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center gap-1 overflow-hidden rounded-lg bg-clay-white border border-navy-ink p-1">
                      {res.gantt.map((slice, idx) => {
                        const dur = slice.end - slice.start;
                        const w = res.totalTime > 0 ? (dur / res.totalTime) * 100 : 10;
                        const isIdle = slice.processId === 'IDLE';
                        return (
                          <div
                            key={`${slice.processId}-${slice.start}-${idx}`}
                            style={{
                              width: `${w}%`,
                              backgroundColor: isIdle ? '#EAE0C8' : slice.color.bar,
                            }}
                            title={`${slice.processId} (${slice.start}→${slice.end})`}
                            className="flex h-5 items-center justify-center rounded text-[10px] font-mono font-bold text-[#1C1917]"
                          >
                            {w > 7 ? slice.processId : ''}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
