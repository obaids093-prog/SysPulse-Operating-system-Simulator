import { PROCESS_STATES, createProcess } from './process.js';
import {
  SCHEDULING_ALGORITHMS,
  selectNextProcess,
  checkPreemption,
} from './scheduler.js';
import {
  MEMORY_STRATEGIES,
  allocateMemoryBlock,
  releaseMemoryBlock,
  computeFragmentation,
} from './memory.js';
import {
  detectLiveFileDeadlock,
  pickDeadlockVictim,
} from './deadlock.js';

export { SCHEDULING_ALGORITHMS, MEMORY_STRATEGIES };

export const DEFAULT_MEMORY_BLOCKS = [
  { id: 'B1', size: 100, free: 100, processId: null },
  { id: 'B2', size: 500, free: 500, processId: null },
  { id: 'B3', size: 200, free: 200, processId: null },
  { id: 'B4', size: 300, free: 300, processId: null },
  { id: 'B5', size: 600, free: 600, processId: null },
];

/**
 * Builds the initial simulation snapshot at t = 0
 */
export function createInitialState(processTemplates, config = {}) {
  const processes = processTemplates.map((p, idx) =>
    createProcess({ ...p, colorIndex: idx })
  );
  const quantum = Math.max(1, Number(config.quantum || 2));
  const algorithm = config.algorithm || 'FCFS';
  const memoryStrategy = config.memoryStrategy || 'FIRST_FIT';
  const autoResolveDeadlock = Boolean(config.autoResolveDeadlock);

  return {
    time: 0,
    isFinished: processes.length === 0,
    isDeadlockHalted: false,
    algorithm,
    memoryStrategy,
    autoResolveDeadlock,
    quantum,
    quantumRemaining: quantum,
    pendingRequeueId: null,
    processes,
    memoryBlocks: DEFAULT_MEMORY_BLOCKS.map((b) => ({ ...b })),
    readyQueue: [],
    readyHistory: [],
    runningProcessId: null,
    gantt: [],
    deadlockInfo: { hasDeadlock: false, deadlockedIds: [], edges: [], fileOwners: {} },
    deadlocksResolved: 0,
    logs: [
      {
        id: 'init-0',
        time: 0,
        type: 'info',
        message: `Kernel initialized (${algorithm}${algorithm === 'RR' ? `, q=${quantum}` : ''} | ${memoryStrategy}) with ${processes.length} process(es).`,
      },
    ],
  };
}

/**
 * Shared helper that terminates a target process, frees its RAM & file locks,
 * wakes any unblocked deadlock peers, and updates completion flags.
 */
function terminateProcessInternal(prevState, targetId, reason = 'manual') {
  const targetExists = prevState.processes.some(
    (p) => p.id === targetId && p.state !== PROCESS_STATES.TERMINATED
  );
  if (!targetExists) return prevState;

  const t = prevState.time;
  let processes = prevState.processes.map((p) => ({ ...p }));
  let memoryBlocks = prevState.memoryBlocks.map((b) => ({ ...b }));
  let readyQueue = [...prevState.readyQueue];
  let readyHistory = (prevState.readyHistory || []).map((r) => ({ ...r }));
  let runningProcessId = prevState.runningProcessId;

  const targetRef = processes.find((p) => p.id === targetId);
  const freedFile = targetRef.heldFile;
  const freedBlock = targetRef.allocatedBlockId;

  targetRef.state = PROCESS_STATES.TERMINATED;
  targetRef.heldFile = 'none';
  targetRef.neededFile = 'none';
  targetRef.completionTime = t;
  targetRef.turnaroundTime = Math.max(0, t - targetRef.arrivalTime);
  targetRef.waitingTime = Math.max(
    0,
    targetRef.turnaroundTime - (targetRef.burstTime - targetRef.remainingTime)
  );
  targetRef.terminatedByDeadlock = reason === 'deadlock';
  targetRef.terminatedManually = reason === 'manual';

  memoryBlocks = releaseMemoryBlock(memoryBlocks, targetRef.id);
  targetRef.allocatedBlockId = null;
  readyQueue = readyQueue.filter((id) => id !== targetRef.id);
  if (runningProcessId === targetRef.id) runningProcessId = null;

  const nextInfo = detectLiveFileDeadlock(processes);
  for (const proc of processes) {
    if (
      proc.state === PROCESS_STATES.BLOCKED_DEADLOCK &&
      !nextInfo.deadlockedIds.includes(proc.id)
    ) {
      proc.state = PROCESS_STATES.READY;
      if (!readyQueue.includes(proc.id)) readyQueue.push(proc.id);
    }
  }

  const allDone =
    processes.length > 0 && processes.every((p) => p.state === PROCESS_STATES.TERMINATED);

  const label =
    reason === 'deadlock'
      ? `Deadlock resolved: terminated ${targetRef.id}`
      : `Manual Terminate: killed ${targetRef.id}`;
  const freedDetails = [
    freedBlock ? `${freedBlock} RAM` : null,
    freedFile && freedFile !== 'none' ? `unlocked ${freedFile}` : null,
  ]
    .filter(Boolean)
    .join(' & ');

  const logEntry = {
    id: `term-${t}-${prevState.logs.length}`,
    time: t,
    type: 'done',
    message: `${label}${freedDetails ? ` (freed ${freedDetails})` : ''}.`,
  };

  return {
    ...prevState,
    isFinished: allDone,
    isDeadlockHalted: false,
    processes,
    memoryBlocks,
    readyQueue,
    readyHistory,
    runningProcessId,
    deadlockInfo: nextInfo,
    deadlocksResolved:
      reason === 'deadlock'
        ? prevState.deadlocksResolved + 1
        : prevState.deadlocksResolved,
    logs: [logEntry, ...prevState.logs].slice(0, 80),
  };
}

/**
 * Manually terminates any active process mid-simulation.
 */
export function terminateProcessById(prevState, processId) {
  return terminateProcessInternal(prevState, processId, 'manual');
}

/**
 * Resolves a live deadlock by terminating the deadlocked process holding the most
 * resources, freeing its RAM and file locks, and waking unblocked peers.
 */
export function resolveLiveDeadlock(prevState) {
  const info = detectLiveFileDeadlock(prevState.processes);
  if (!info.hasDeadlock) return prevState;

  const victim = pickDeadlockVictim(prevState.processes, info.deadlockedIds);
  if (!victim) return prevState;

  return terminateProcessInternal(prevState, victim.id, 'deadlock');
}

/**
 * Runs the simulation immediately to completion (or deadlock halt) in one click.
 */
export function runToCompletion(prevState, maxSteps = 400) {
  let next = prevState;
  let guard = 0;
  while (!next.isFinished && !next.isDeadlockHalted && guard < maxSteps) {
    next = stepSimulation(next);
    guard += 1;
  }
  return next;
}

/**
 * Advances the entire OS simulation by exactly 1 clock tick (t -> t + 1).
 */
export function stepSimulation(prevState) {
  if (prevState.isFinished) return prevState;

  const t = prevState.time;
  const strategy = prevState.memoryStrategy || 'FIRST_FIT';
  let processes = prevState.processes.map((p) => ({ ...p }));
  let memoryBlocks = prevState.memoryBlocks.map((b) => ({ ...b }));
  let readyQueue = [...prevState.readyQueue];
  let readyHistory = (prevState.readyHistory || []).map((r) => ({ ...r }));
  let runningProcessId = prevState.runningProcessId;
  let quantumRemaining = prevState.quantumRemaining;
  let pendingRequeueId = prevState.pendingRequeueId;
  let gantt = prevState.gantt.map((g) => ({ ...g }));
  let deadlocksResolved = prevState.deadlocksResolved;
  const newLogs = [];

  const pushLog = (type, message) => {
    newLogs.push({
      id: `${t}-${prevState.logs.length + newLogs.length}`,
      time: t,
      type,
      message,
    });
  };

  const enqueueReady = (id, reason) => {
    readyQueue.push(id);
    const procRef = processes.find((p) => p.id === id);
    readyHistory.push({
      seq: readyHistory.length,
      id,
      time: t,
      reason,
      dispatched: false,
      color: procRef?.color || null,
    });
  };

  // 1. Handle newly arrived processes at time t
  const arriving = processes
    .filter((p) => p.state === PROCESS_STATES.NEW && p.arrivalTime <= t)
    .sort((a, b) => a.arrivalTime - b.arrivalTime);

  for (const proc of arriving) {
    const alloc = allocateMemoryBlock(memoryBlocks, proc, strategy);
    if (alloc) {
      memoryBlocks = alloc.nextBlocks;
      proc.state = PROCESS_STATES.READY;
      proc.allocatedBlockId = alloc.blockId;
      enqueueReady(proc.id, 'arrived');
      pushLog(
        'success',
        `${proc.id} arrived & allocated ${proc.memoryRequired} KB in ${alloc.blockId} (${strategy}) -> READY`
      );
    } else {
      proc.state = PROCESS_STATES.WAITING_MEMORY;
      pushLog(
        'warn',
        `${proc.id} arrived (${proc.memoryRequired} KB needed, no fit) -> WAITING_MEMORY`
      );
    }
  }

  // 2. Retry processes waiting for memory
  const waitingMem = processes.filter((p) => p.state === PROCESS_STATES.WAITING_MEMORY);
  for (const proc of waitingMem) {
    const alloc = allocateMemoryBlock(memoryBlocks, proc, strategy);
    if (alloc) {
      memoryBlocks = alloc.nextBlocks;
      proc.state = PROCESS_STATES.READY;
      proc.allocatedBlockId = alloc.blockId;
      enqueueReady(proc.id, 'memory');
      pushLog(
        'success',
        `${proc.id} woke from memory wait -> allocated ${alloc.blockId} (${strategy}) -> READY`
      );
    }
  }

  // 3. Re-queue process whose Round Robin quantum expired at end of previous tick
  if (pendingRequeueId) {
    const reqProc = processes.find((p) => p.id === pendingRequeueId);
    if (reqProc && reqProc.state !== PROCESS_STATES.BLOCKED_DEADLOCK) {
      enqueueReady(pendingRequeueId, 'quantum');
    }
    pendingRequeueId = null;
  }

  // 4. Live Deadlock Detection on active processes holding/needing files
  const arrivedForFiles = processes.filter(
    (p) =>
      p.state !== PROCESS_STATES.NEW &&
      p.state !== PROCESS_STATES.WAITING_MEMORY &&
      p.state !== PROCESS_STATES.TERMINATED
  );
  let deadlockInfo = detectLiveFileDeadlock(arrivedForFiles);

  if (deadlockInfo.hasDeadlock) {
    const newlyBlocked = [];
    for (const pid of deadlockInfo.deadlockedIds) {
      const p = processes.find((x) => x.id === pid);
      if (p && p.state !== PROCESS_STATES.BLOCKED_DEADLOCK) {
        p.state = PROCESS_STATES.BLOCKED_DEADLOCK;
        newlyBlocked.push(p.id);
      }
      readyQueue = readyQueue.filter((id) => id !== pid);
      if (runningProcessId === pid) runningProcessId = null;
    }

    if (newlyBlocked.length > 0) {
      pushLog(
        'error',
        `DEADLOCK detected involving ${deadlockInfo.deadlockedIds.join(' ↔ ')} (circular file wait)!`
      );
    }

    if (prevState.autoResolveDeadlock) {
      const resolvedState = resolveLiveDeadlock({
        ...prevState,
        time: t,
        processes,
        memoryBlocks,
        readyQueue,
        runningProcessId,
        deadlocksResolved,
        logs: [...newLogs.reverse(), ...prevState.logs],
      });
      processes = resolvedState.processes;
      memoryBlocks = resolvedState.memoryBlocks;
      readyQueue = resolvedState.readyQueue;
      runningProcessId = resolvedState.runningProcessId;
      deadlockInfo = resolvedState.deadlockInfo;
      deadlocksResolved = resolvedState.deadlocksResolved;
      pushLog(
        'done',
        `Auto-resolved deadlock -> freed file locks & resumed waiting processes.`
      );
    }
  }

  // 5. Check preemption for SRTF and Preemptive Priority
  if (runningProcessId) {
    const currentRunning = processes.find((p) => p.id === runningProcessId);
    if (checkPreemption(prevState.algorithm, currentRunning, readyQueue, processes)) {
      currentRunning.state = PROCESS_STATES.READY;
      enqueueReady(currentRunning.id, 'preempted');
      pushLog(
        'warn',
        `${currentRunning.id} preempted at t=${t} (rem=${currentRunning.remainingTime})`
      );
      runningProcessId = null;
    }
  }

  // 6. Dispatch CPU if idle using the active scheduling algorithm
  if (!runningProcessId && readyQueue.length > 0) {
    const { nextId, nextReadyQueue } = selectNextProcess(
      prevState.algorithm,
      readyQueue,
      processes
    );
    readyQueue = nextReadyQueue;

    const nextProc = processes.find((p) => p.id === nextId);
    if (nextProc) {
      const histEntry = readyHistory.find((r) => r.id === nextProc.id && !r.dispatched);
      if (histEntry) {
        histEntry.dispatched = true;
        histEntry.dispatchedAt = t;
      }
      nextProc.state = PROCESS_STATES.RUNNING;
      if (nextProc.startTime === null) nextProc.startTime = t;
      runningProcessId = nextProc.id;
      quantumRemaining = prevState.quantum;
      pushLog(
        'cpu',
        `CPU dispatched ${nextProc.id} [${prevState.algorithm}] (Rem=${nextProc.remainingTime}, Prio=${nextProc.priority})`
      );
    }
  }

  // 7. Execute 1 tick on CPU & record Gantt slice
  const runningProc = processes.find((p) => p.id === runningProcessId);
  if (runningProc) {
    const lastSlice = gantt[gantt.length - 1];
    if (lastSlice && lastSlice.processId === runningProc.id && lastSlice.end === t) {
      lastSlice.end = t + 1;
    } else {
      gantt.push({
        processId: runningProc.id,
        start: t,
        end: t + 1,
        color: runningProc.color,
      });
    }

    runningProc.remainingTime -= 1;
    quantumRemaining -= 1;

    // 8. Check completion or Round Robin quantum expiry at t + 1
    if (runningProc.remainingTime <= 0) {
      runningProc.remainingTime = 0;
      runningProc.state = PROCESS_STATES.TERMINATED;
      runningProc.completionTime = t + 1;
      runningProc.turnaroundTime = runningProc.completionTime - runningProc.arrivalTime;
      runningProc.waitingTime = runningProc.turnaroundTime - runningProc.burstTime;

      memoryBlocks = releaseMemoryBlock(memoryBlocks, runningProc.id);
      pushLog(
        'done',
        `${runningProc.id} completed at t=${t + 1} (TAT=${runningProc.turnaroundTime}, WT=${runningProc.waitingTime}) & freed ${runningProc.allocatedBlockId}`
      );
      runningProc.allocatedBlockId = null;
      runningProcessId = null;
    } else if (prevState.algorithm === 'RR' && quantumRemaining <= 0) {
      runningProc.state = PROCESS_STATES.READY;
      pendingRequeueId = runningProc.id;
      runningProcessId = null;
      pushLog(
        'warn',
        `${runningProc.id} quantum expired at t=${t + 1} (rem=${runningProc.remainingTime}) -> READY`
      );
    }
  } else {
    const anyLeft = processes.some((p) => p.state !== PROCESS_STATES.TERMINATED);
    if (anyLeft) {
      const lastSlice = gantt[gantt.length - 1];
      if (lastSlice && lastSlice.processId === 'IDLE' && lastSlice.end === t) {
        lastSlice.end = t + 1;
      } else {
        gantt.push({ processId: 'IDLE', start: t, end: t + 1, color: null });
      }
    }
  }

  const allDone =
    processes.length > 0 && processes.every((p) => p.state === PROCESS_STATES.TERMINATED);

  // Recompute live deadlock status after tick updates
  const finalActive = processes.filter(
    (p) =>
      p.state !== PROCESS_STATES.NEW &&
      p.state !== PROCESS_STATES.WAITING_MEMORY &&
      p.state !== PROCESS_STATES.TERMINATED
  );
  deadlockInfo = detectLiveFileDeadlock(finalActive);

  // Halt auto-play cleanly if no runnable/arriving/waiting-memory work can proceed due to deadlock
  const hasRunnableWork =
    runningProcessId !== null ||
    readyQueue.length > 0 ||
    processes.some(
      (p) =>
        p.state === PROCESS_STATES.NEW ||
        p.state === PROCESS_STATES.WAITING_MEMORY
    );
  const isDeadlockHalted = !allDone && deadlockInfo.hasDeadlock && !hasRunnableWork;

  return {
    ...prevState,
    time: t + 1,
    isFinished: allDone,
    isDeadlockHalted,
    processes,
    memoryBlocks,
    readyQueue,
    readyHistory,
    runningProcessId,
    quantumRemaining,
    pendingRequeueId,
    gantt,
    deadlockInfo,
    deadlocksResolved,
    logs: [...newLogs.reverse(), ...prevState.logs].slice(0, 80),
  };
}

/**
 * Computes live OS performance + memory + deadlock metrics
 */
export function computeMetrics(state) {
  const completed = state.processes.filter((p) => p.state === PROCESS_STATES.TERMINATED);
  const waitingMem = state.processes.filter(
    (p) => p.state === PROCESS_STATES.WAITING_MEMORY
  );
  const deadlocked = state.processes.filter(
    (p) => p.state === PROCESS_STATES.BLOCKED_DEADLOCK
  );
  const totalCount = state.processes.length;

  const avgWT =
    completed.length > 0
      ? (completed.reduce((sum, p) => sum + p.waitingTime, 0) / completed.length).toFixed(2)
      : '—';

  const avgTAT =
    completed.length > 0
      ? (completed.reduce((sum, p) => sum + p.turnaroundTime, 0) / completed.length).toFixed(2)
      : '—';

  const throughput =
    state.time > 0 && completed.length > 0
      ? (completed.length / state.time).toFixed(2)
      : '0.00';

  const totalMem = state.memoryBlocks.reduce((s, b) => s + b.size, 0);
  const usedMem = state.memoryBlocks
    .filter((b) => b.processId !== null)
    .reduce((s, b) => s + (b.size - b.free), 0);
  const memUtil = totalMem > 0 ? Math.round((usedMem / totalMem) * 100) : 0;

  const { internalFrag, externalFrag, totalFreeMem } = computeFragmentation(
    state.memoryBlocks,
    waitingMem
  );

  return {
    completedCount: completed.length,
    totalCount,
    avgWT,
    avgTAT,
    throughput,
    memUtil,
    usedMem,
    totalMem,
    internalFrag,
    externalFrag,
    totalFreeMem,
    waitingMemCount: waitingMem.length,
    deadlockedCount: deadlocked.length,
    deadlocksResolved: state.deadlocksResolved || 0,
  };
}

/**
 * Runs all 6 CPU scheduling algorithms on the given process templates
 * for instant side-by-side comparison (Assignment 1 Task 10).
 */
export function compareAllSchedulingAlgorithms(
  processTemplates,
  quantum = 2,
  memoryStrategy = 'FIRST_FIT'
) {
  if (!processTemplates || processTemplates.length === 0) return [];

  return SCHEDULING_ALGORITHMS.map((alg) => {
    let s = createInitialState(processTemplates, {
      algorithm: alg.id,
      quantum,
      memoryStrategy,
      autoResolveDeadlock: true,
    });
    let guard = 0;
    while (!s.isFinished && guard < 500) {
      s = stepSimulation(s);
      guard += 1;
    }
    const metrics = computeMetrics(s);
    return {
      id: alg.id,
      label: alg.label,
      preemptive: alg.preemptive,
      avgWT: Number(metrics.avgWT),
      avgTAT: Number(metrics.avgTAT),
      throughput: metrics.throughput,
      totalTime: s.time,
      gantt: s.gantt,
    };
  });
}
