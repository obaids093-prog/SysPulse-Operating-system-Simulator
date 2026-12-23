import { Trash2, OctagonX, RotateCcw } from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';

export default function ProcessTableCard({
  processes,
  completedCount,
  totalCount,
  onTerminateProcess,
  onRemoveProcess,
  onRestorePreset,
  onClearAll,
}) {
  return (
    <section className="bg-clay-white border-2 border-clay-border rounded-xl p-5 clay-card flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-[17px] font-bold text-navy-ink">
            Process Table &amp; Control
          </h2>
          <p className="text-xs font-medium text-light-on-surface-variant">
            Required Files, Memory, State, CT/TAT/WT, and manual Kill control
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-light-on-surface-variant tabular-nums mr-1">
            {completedCount} / {totalCount} Terminated
          </span>
          {onRestorePreset && (
            <button
              type="button"
              onClick={onRestorePreset}
              title="Remove extra added processes and restore default Preset (P1–P4)"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-surface-container-low border border-clay-border text-[11px] font-bold text-navy-ink hover:border-navy-ink cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore Preset</span>
            </button>
          )}
          {onClearAll && totalCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              title="Remove all processes to start fresh from P1"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-error-container border border-clay-border text-[11px] font-bold text-light-on-error-container hover:border-[#DC2626] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </header>

      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-clay-border text-[11px] font-bold uppercase text-light-on-surface-variant">
              <th className="py-2.5 px-3">PID</th>
              <th className="py-2.5 px-2 text-right">Arr</th>
              <th className="py-2.5 px-2 text-right">Burst</th>
              <th className="py-2.5 px-2 text-right">Prio</th>
              <th className="py-2.5 px-2 text-right">Mem KB</th>
              <th className="py-2.5 px-3">Files (Hold/Need)</th>
              <th className="py-2.5 px-2">State</th>
              <th className="py-2.5 px-2 text-right">CT</th>
              <th className="py-2.5 px-2 text-right">TAT</th>
              <th className="py-2.5 px-2 text-right">WT</th>
              <th className="py-2.5 px-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-clay-border font-mono text-xs font-bold tabular-nums">
            {processes.map((p) => {
              const isDone = p.state === PROCESS_STATES.TERMINATED;
              let stateBadgeClass = 'bg-light-surface-container text-navy-ink';
              if (p.state === PROCESS_STATES.BLOCKED_DEADLOCK) {
                stateBadgeClass = 'bg-light-error-container text-light-on-error-container';
              } else if (isDone) {
                stateBadgeClass = 'bg-light-primary-container text-light-on-primary-container';
              }

              return (
                <tr key={p.id} className="hover:bg-light-surface-container-low transition-colors">
                  <td className="py-2.5 px-3 text-navy-ink">
                    <span className="inline-flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full border border-navy-ink ${p.color.dot}`} />
                      <span>{p.id}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-right text-navy-ink">{p.arrivalTime}</td>
                  <td className="py-2.5 px-2 text-right text-navy-ink">{p.burstTime}</td>
                  <td className="py-2.5 px-2 text-right text-navy-ink">{p.priority}</td>
                  <td className="py-2.5 px-2 text-right text-navy-ink">{p.memoryRequired}</td>
                  <td className="py-2.5 px-3 text-light-on-surface-variant">
                    {p.heldFile} / {p.neededFile}
                  </td>
                  <td className="py-2.5 px-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${stateBadgeClass}`}>
                      {p.state}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-right text-navy-ink">
                    {p.completionTime !== null ? p.completionTime : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right text-navy-ink">
                    {p.turnaroundTime !== null ? p.turnaroundTime : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right text-light-primary">
                    {p.waitingTime !== null ? p.waitingTime : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      {!isDone && (
                        <button
                          type="button"
                          onClick={() => onTerminateProcess(p.id)}
                          title={`Manually terminate ${p.id} (frees RAM & files)`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DC2626] text-white text-[10px] cursor-pointer hover:opacity-90"
                        >
                          <OctagonX className="w-3 h-3" />
                          Kill
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemoveProcess(p.id)}
                        title={`Delete ${p.id} from workload`}
                        className="p-1 rounded text-light-outline hover:text-coral-deadlock transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
