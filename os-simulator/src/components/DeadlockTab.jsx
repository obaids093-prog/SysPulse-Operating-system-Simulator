import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Play,
  Wrench,
  GitFork,
  KeyRound,
} from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';
import {
  simulateSharedCounter,
  DEFAULT_DETECTION_DATA,
  runDeadlockDetectionAndResolution,
} from '../engine/deadlock';
import LiveOutputConsole from './LiveOutputConsole';

export default function DeadlockTab({
  state,
  metrics,
  autoResolve,
  onToggleAutoResolve,
  onResolveDeadlock,
  onOpenReport,
}) {
  const { deadlockInfo, processes } = state;

  // Synchronization Lab state
  const [syncMode, setSyncMode] = useState('NONE');
  const [syncResult, setSyncResult] = useState(() => simulateSharedCounter('NONE'));

  const handleRunSync = (mode = syncMode) => {
    setSyncMode(mode);
    setSyncResult(simulateSharedCounter(mode));
  };

  // Matrix Deadlock Detection state
  const detectionResult = useMemo(
    () => runDeadlockDetectionAndResolution(DEFAULT_DETECTION_DATA),
    []
  );

  const activeFileProcs = processes.filter(
    (p) =>
      p.state !== PROCESS_STATES.TERMINATED &&
      (p.heldFile !== 'none' || p.neededFile !== 'none')
  );

  const bridgePair = deadlockInfo.hasDeadlock
    ? processes.filter((p) => deadlockInfo.deadlockedIds.includes(p.id)).slice(0, 2)
    : [];

  return (
    <div className="flex flex-col gap-5 stage-3d">
      {/* Card 1: Narrow Bridge Deadlock Visual + Live Monitor */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl border-2 border-navy-ink toy-brick flex items-center justify-center text-[#1C1917] ${
                deadlockInfo.hasDeadlock ? 'bg-candy-coral' : 'bg-candy-mint'
              }`}
            >
              {deadlockInfo.hasDeadlock ? (
                <ShieldAlert className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="font-headline text-[18px] font-bold text-navy-ink">
                Narrow Bridge Deadlock Monitor
              </h2>
              <p className="text-xs font-bold text-light-on-surface-variant">
                Two processes holding each other&apos;s files get stuck nose-to-nose until resolved
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-low border-2 border-clay-border text-xs font-bold text-navy-ink cursor-pointer">
              <input
                type="checkbox"
                checked={autoResolve}
                onChange={(e) => onToggleAutoResolve(e.target.checked)}
                className="accent-[#059669] rounded cursor-pointer"
              />
              <span>Auto-Resolve</span>
            </label>

            {deadlockInfo.hasDeadlock && (
              <button
                type="button"
                onClick={onResolveDeadlock}
                className="clay-pill inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-candy-mint border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Resolve Deadlock Now</span>
              </button>
            )}
          </div>
        </header>

        {/* Visual Narrow Bridge */}
        <div className="rounded-2xl border-2 border-navy-ink bg-light-surface-container-low p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-around gap-4 py-2">
            {bridgePair.length >= 2 ? (
              <>
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.2 }}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="px-4 py-2 rounded-full bg-candy-coral border-2 border-navy-ink toy-brick font-mono text-xs font-bold text-[#1C1917]">
                    {bridgePair[0].id} →
                  </span>
                  <span className="font-mono text-[11px] font-bold text-light-on-surface-variant">
                    Holds {bridgePair[0].heldFile}, Needs {bridgePair[0].neededFile}
                  </span>
                </motion.div>

                <div className="flex flex-col items-center gap-1">
                  <span className="px-3 py-1 rounded-full bg-candy-yellow border-2 border-navy-ink font-headline text-xs font-bold text-[#1C1917]">
                    CIRCULAR WAIT!
                  </span>
                  <span className="font-body text-[11px] font-bold text-light-on-surface-variant">
                    Bridge Blocked
                  </span>
                </div>

                <motion.div
                  animate={{ x: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.2 }}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="px-4 py-2 rounded-full bg-candy-tangerine border-2 border-navy-ink toy-brick font-mono text-xs font-bold text-[#1C1917]">
                    ← {bridgePair[1].id}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-light-on-surface-variant">
                    Holds {bridgePair[1].heldFile}, Needs {bridgePair[1].neededFile}
                  </span>
                </motion.div>
              </>
            ) : (
              <div className="text-center py-2">
                <span className="px-3.5 py-1 rounded-full bg-candy-mint border-2 border-navy-ink font-headline text-xs font-bold text-[#1C1917]">
                  Bridge Clear — Resolved: {metrics.deadlocksResolved}
                </span>
                <p className="text-xs font-bold text-light-on-surface-variant mt-2">
                  Tip: Load the <strong>A2: Circular File Deadlock</strong> preset and click Play to see two processes collide here!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Visual Semaphore & Mutex Status Strip + Active File Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-light-primary-container border-2 border-navy-ink rounded-xl p-3.5 toy-brick flex items-center justify-between">
            <div>
              <span className="font-headline text-sm font-bold text-navy-ink block">
                Semaphore Signal
              </span>
              <span className="text-xs font-bold text-light-on-primary-container">
                Binary Semaphore (wait / post)
              </span>
            </div>
            <span
              className={`w-5 h-5 rounded-full border-2 border-navy-ink ${
                deadlockInfo.hasDeadlock ? 'bg-candy-coral' : 'bg-candy-mint'
              }`}
            />
          </div>

          <div className="bg-light-secondary-container border-2 border-navy-ink rounded-xl p-3.5 toy-brick flex items-center justify-between">
            <div>
              <span className="font-headline text-sm font-bold text-navy-ink block">
                Mutex Lock Hook
              </span>
              <span className="text-xs font-bold text-light-on-secondary-container">
                1 Key per shared file resource
              </span>
            </div>
            <KeyRound className="w-5 h-5 text-navy-ink" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {activeFileProcs.map((p) => {
            const isDeadlocked = deadlockInfo.deadlockedIds.includes(p.id);
            return (
              <div
                key={p.id}
                className={`rounded-xl border-2 border-navy-ink p-3.5 toy-brick flex flex-col gap-2 ${
                  isDeadlocked ? 'bg-light-error-container' : 'bg-light-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-navy-ink">{p.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full border border-navy-ink font-mono text-[10px] font-bold text-[#1C1917] ${
                      isDeadlocked ? 'bg-candy-coral' : 'bg-clay-white text-navy-ink'
                    }`}
                  >
                    {p.state}
                  </span>
                </div>
                <div className="text-xs font-mono font-bold space-y-1">
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">Holds:</span>
                    <span className="text-navy-ink">{p.heldFile}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">Needs:</span>
                    <span className="text-navy-ink">{p.neededFile}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 2: Synchronization Lab */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl border-2 border-navy-ink toy-brick flex items-center justify-center text-[#1C1917] ${
                syncResult.safe ? 'bg-candy-mint' : 'bg-candy-yellow'
              }`}
            >
              {syncResult.safe ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="font-headline text-[18px] font-bold text-navy-ink">
                Synchronization Lab (Mutex & Semaphore)
              </h2>
              <p className="text-xs font-bold text-light-on-surface-variant">
                Two threads (P1 & P2) increment a shared counter 1,000,000 times each
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'NONE', label: 'No Lock (Race)' },
              { id: 'MUTEX', label: 'Mutex Lock' },
              { id: 'SEMAPHORE', label: 'Semaphore (1)' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleRunSync(m.id)}
                className={`clay-pill px-3.5 py-1.5 rounded-full text-xs font-bold border-2 border-navy-ink cursor-pointer ${
                  syncMode === m.id
                    ? 'bg-candy-mint text-[#1C1917]'
                    : 'bg-light-surface-container-low text-navy-ink'
                }`}
              >
                {m.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleRunSync(syncMode)}
              className="clay-pill inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-candy-yellow border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Re-run</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border-2 border-navy-ink bg-light-surface-container-low p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-surface-variant">Expected Count</span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {syncResult.expected.toLocaleString()}
            </div>
          </div>
          <div
            className={`rounded-xl border-2 border-navy-ink p-4 toy-brick ${
              syncResult.safe ? 'bg-light-primary-container' : 'bg-light-error-container'
            }`}
          >
            <span className="text-xs font-bold text-navy-ink">Actual Final Count</span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {syncResult.actual.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border-2 border-navy-ink bg-light-secondary-container p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-secondary-container">Lost Updates</span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {syncResult.lostUpdates.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="rounded-xl border-2 border-clay-border bg-light-surface-container-low p-4">
          <div className="text-xs font-bold text-navy-ink mb-2.5">
            Critical Section Execution Trace ({syncResult.lockType})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {syncResult.steps.map((s) => (
              <div
                key={`${syncMode}-${s.thread}-${s.action}-${s.detail}`}
                className="rounded-xl border-2 border-clay-border bg-clay-white px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between font-mono font-bold">
                  <span className="text-light-primary">{s.thread}</span>
                  <span className="text-navy-ink">{s.action}</span>
                </div>
                <div className="text-[11px] font-bold text-light-on-surface-variant mt-1">
                  {s.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Card 3: Matrix Deadlock Detection & Resolution */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-5">
        <header className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-candy-mint border-2 border-navy-ink toy-brick flex items-center justify-center text-[#1C1917]">
            <GitFork className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-headline text-[18px] font-bold text-navy-ink">
              Matrix Deadlock Detection & Resolution
            </h2>
            <p className="text-xs font-bold text-light-on-surface-variant">
              Resource-table deadlock detection and victim process termination
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6">
          {/* Matrix Detection */}
          <div className="rounded-2xl border-2 border-clay-border bg-light-surface-container-low p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-sm font-bold text-navy-ink">
                Matrix Detection & Resolution (Task 6)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-candy-mint border-2 border-navy-ink text-[11px] font-bold text-[#1C1917]">
                {detectionResult.resolved ? 'RESOLVED' : 'DEADLOCKED'}
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border-2 border-clay-border bg-clay-white">
              <table className="w-full text-left text-xs font-mono font-bold">
                <thead className="border-b-2 border-clay-border bg-light-surface-container-low text-light-on-surface-variant">
                  <tr>
                    <th className="py-2 px-2.5">PID</th>
                    <th className="py-2 px-2.5">Allocation</th>
                    <th className="py-2 px-2.5">Request</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clay-border">
                  {DEFAULT_DETECTION_DATA.processIds.map((pid, i) => {
                    const wasDeadlocked = detectionResult.initiallyDeadlocked.includes(pid);
                    return (
                      <tr key={pid}>
                        <td className="py-1.5 px-2.5 text-navy-ink">
                          {pid}{' '}
                          {wasDeadlocked && (
                            <span className="text-[10px] text-coral-deadlock">(stuck)</span>
                          )}
                        </td>
                        <td className="py-1.5 px-2.5 text-light-on-surface-variant">
                          [{DEFAULT_DETECTION_DATA.allocation[i].join(' ')}]
                        </td>
                        <td className="py-1.5 px-2.5 text-amber-waiting">
                          [{DEFAULT_DETECTION_DATA.request[i].join(' ')}]
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border-2 border-clay-border bg-clay-white p-3 text-xs space-y-1.5 font-mono font-bold">
              <div>
                <span className="text-light-on-surface-variant">Initially Deadlocked: </span>
                <span className="text-coral-deadlock">
                  {detectionResult.initiallyDeadlocked.join(', ')}
                </span>
              </div>
              {detectionResult.resolutionSteps.map((st, idx) => (
                <div key={`resolve-${st.victim}`} className="text-light-primary">
                  Step {idx + 1}: Terminated <strong>{st.victim}</strong> → Available = [
                  {st.availableAfter.join(' ')}] → Remaining:{' '}
                  {st.remainingDeadlocked.length === 0
                    ? 'None'
                    : st.remainingDeadlocked.join(', ')}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <LiveOutputConsole module="deadlock" state={state} metrics={metrics} onOpenReport={onOpenReport} />
    </div>
  );
}
