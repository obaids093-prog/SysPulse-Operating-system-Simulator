import { Terminal } from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';
import { computeFileSystemMetrics } from '../engine/filesystem';

export default function LiveOutputConsole({
  module = 'cpu',
  state,
  metrics,
  fsState,
  onOpenReport,
}) {
  const { gantt, processes, logs, algorithm, memoryBlocks, memoryStrategy, deadlockInfo } = state;

  const ganttLine =
    gantt.length > 0
      ? gantt.map((g) => `${g.processId} [${g.start}-${g.end}]`).join(' | ')
      : '(Press Play, Step, or Instant Run to generate output)';

  const completed = processes.filter((p) => p.state === PROCESS_STATES.TERMINATED);
  const waitingMem = processes.filter((p) => p.state === PROCESS_STATES.WAITING_MEMORY);
  const activeFiles = processes.filter(
    (p) => p.heldFile !== 'none' || p.neededFile !== 'none'
  );
  const fsMetrics = fsState ? computeFileSystemMetrics(fsState) : null;

  const subtitleMap = {
    cpu: 'Real-time assignment output with exact TAT & WT math',
    memory: 'Live RAM block allocation, fragmentation & waiting queue output',
    deadlock: 'Live Wait-For status, lock output & deadlock resolution',
    filesystem: '32-block disk usage, fragmentation & block pointer chains',
  };

  return (
    <section className="bg-clay-white border-2 border-clay-border rounded-xl p-5 clay-card flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#18181B] text-[#10B981] flex items-center justify-center border border-clay-border">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-headline text-sm font-bold text-navy-ink">
              Live Assignment Output Console
            </h3>
            <p className="text-[11px] font-medium text-light-on-surface-variant">
              {subtitleMap[module] || subtitleMap.cpu}
            </p>
          </div>
        </div>
      </div>

      {/* Hardware Terminal Readout */}
      <div className="rounded-lg border-2 border-navy-ink bg-[#18181B] text-[#F4F1EA] p-4 font-mono text-xs space-y-2.5 overflow-x-auto">
        {module === 'cpu' && (
          <>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[#A1A1AA]">
              <span>
                ALGORITHM: <strong className="text-[#10B981]">{algorithm}</strong>
              </span>
              <span>
                AVG WT: <strong className="text-[#F59E0B]">{metrics.avgWT} ms</strong>
              </span>
              <span>
                AVG TAT: <strong className="text-[#F59E0B]">{metrics.avgTAT} ms</strong>
              </span>
              <span>
                THROUGHPUT: <strong className="text-[#10B981]">{metrics.throughput} p/ms</strong>
              </span>
            </div>

            <div className="border-t border-[#35322C] pt-2">
              <span className="text-[#A1A1AA]">GANTT: </span>
              <span>{ganttLine}</span>
            </div>

            {completed.length > 0 && (
              <div className="border-t border-[#35322C] pt-2 space-y-1">
                {completed.map((p) => (
                  <div key={`calc-${p.id}`} className="text-[11px] flex flex-wrap gap-x-3">
                    <span className="text-[#10B981] font-bold w-8">{p.id}</span>
                    <span>CT = {p.completionTime}</span>
                    <span className="text-[#A1A1AA]">|</span>
                    <span>
                      TAT = {p.completionTime} - {p.arrivalTime} ={' '}
                      <strong className="text-[#F59E0B]">{p.turnaroundTime}</strong>
                    </span>
                    <span className="text-[#A1A1AA]">|</span>
                    <span>
                      WT = {p.turnaroundTime} - {p.burstTime} ={' '}
                      <strong className="text-[#10B981]">{p.waitingTime}</strong>
                    </span>
                    {p.terminatedManually && (
                      <span className="text-[#EF4444]">[Terminated Manually]</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {module === 'memory' && (
          <>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[#A1A1AA]">
              <span>
                STRATEGY: <strong className="text-[#10B981]">{memoryStrategy}</strong>
              </span>
              <span>
                RAM USED:{' '}
                <strong className="text-[#F59E0B]">
                  {metrics.memUtil}% ({metrics.usedMem}/{metrics.totalMem} KB)
                </strong>
              </span>
              <span>
                INT FRAG: <strong className="text-[#F59E0B]">{metrics.internalFrag} KB</strong>
              </span>
              <span>
                EXT FRAG: <strong className="text-[#EF4444]">{metrics.externalFrag} KB</strong>
              </span>
            </div>

            <div className="border-t border-[#35322C] pt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
              {memoryBlocks.map((b) => (
                <span key={`mem-out-${b.id}`}>
                  <strong className="text-[#10B981]">{b.id}</strong>({b.size}KB):{' '}
                  {b.processId ? `${b.processId} [frag=${b.free}KB]` : 'FREE'}
                </span>
              ))}
            </div>

            <div className="border-t border-[#35322C] pt-2 text-[11px]">
              <span className="text-[#A1A1AA]">MEMORY WAITING QUEUE: </span>
              <span>
                {waitingMem.length > 0
                  ? waitingMem.map((p) => `${p.id}(${p.memoryRequired}KB)`).join(', ')
                  : 'None'}
              </span>
            </div>
          </>
        )}

        {module === 'deadlock' && (
          <>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[#A1A1AA]">
              <span>
                DEADLOCK:{' '}
                <strong className={deadlockInfo.hasDeadlock ? 'text-[#EF4444]' : 'text-[#10B981]'}>
                  {deadlockInfo.hasDeadlock
                    ? `ACTIVE (${deadlockInfo.deadlockedIds.join(' <-> ')})`
                    : 'NONE'}
                </strong>
              </span>
              <span>
                RESOLVED: <strong className="text-[#F59E0B]">{metrics.deadlocksResolved}</strong>
              </span>
            </div>

            <div className="border-t border-[#35322C] pt-2 space-y-1 text-[11px]">
              {activeFiles.length > 0 ? (
                activeFiles.map((p) => (
                  <div key={`dl-out-${p.id}`}>
                    <strong className="text-[#10B981]">{p.id}</strong> | Holds:{' '}
                    <span className="text-[#F59E0B]">{p.heldFile}</span> | Needs:{' '}
                    <span className="text-[#EF4444]">{p.neededFile}</span> | State: {p.state}
                  </div>
                ))
              ) : (
                <span className="text-[#A1A1AA]">No file locks active.</span>
              )}
            </div>
          </>
        )}

        {module === 'filesystem' && fsState && fsMetrics && (
          <>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[#A1A1AA]">
              <span>
                MODE: <strong className="text-[#10B981]">{fsState.mode}</strong>
              </span>
              <span>
                USED:{' '}
                <strong className="text-[#F59E0B]">
                  {fsMetrics.usedBlocks}/{fsMetrics.totalBlocks} ({fsMetrics.usagePct}%)
                </strong>
              </span>
              <span>
                FRAGMENTATION:{' '}
                <strong className="text-[#EF4444]">{fsMetrics.fragmentationPct}%</strong>
              </span>
              <span>
                AVG ACCESS: <strong className="text-[#10B981]">{fsMetrics.avgAccessMs} ms</strong>
              </span>
            </div>

            <div className="border-t border-[#35322C] pt-2 space-y-1 text-[11px]">
              {fsState.files.map((f) => {
                const chain =
                  f.indexBlock !== null
                    ? `IDX[${f.indexBlock}] -> [${f.dataBlocks.join(', ')}]`
                    : f.dataBlocks.join(' -> ');
                return (
                  <div key={`fs-out-${f.name}`}>
                    <strong className="text-[#10B981]">{f.name}</strong> ({f.sizeBlocks} blk,{' '}
                    {f.accessTimeMs}ms) : {chain}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {logs[0] && (
          <div className="border-t border-[#35322C] pt-2 text-[11px] text-[#D6D1C7]">
            <span className="text-[#F59E0B]">[T={logs[0].time}]</span> {logs[0].message}
          </div>
        )}
      </div>
    </section>
  );
}
