/**
 * Process Synchronization & Deadlock Engine (Assignment 2)
 * Covers:
 *  1. Race Condition vs Mutex vs Binary Semaphore (Critical Section simulation)
 *  2. Live File-Lock Deadlock Detection & Resolution (Wait-For Graph cycle check)
 *  3. Banker's Algorithm (Safety Check, Need = Max - Allocation)
 *  4. Matrix Deadlock Detection & Resolution (Terminate highest-holding process)
 */

import { PROCESS_STATES } from './process.js';

/**
 * Simulates two concurrent processes incrementing a shared counter 1,000,000 times each.
 * Modes: 'NONE' (race condition), 'MUTEX', 'SEMAPHORE'
 */
export function simulateSharedCounter(mode = 'NONE', incrementsPerThread = 1000000) {
  const expected = incrementsPerThread * 2;

  if (mode === 'MUTEX' || mode === 'SEMAPHORE') {
    return {
      mode,
      expected,
      actual: expected,
      lostUpdates: 0,
      lockType: mode === 'MUTEX' ? 'pthread_mutex_lock / unlock' : 'sem_wait(1) / sem_post',
      safe: true,
      steps: [
        { thread: 'P1', action: mode === 'MUTEX' ? 'lock(mutex)' : 'sem_wait(&sem)', detail: 'Enters Critical Section' },
        { thread: 'P1', action: 'counter++', detail: `Safely updates counter to ${incrementsPerThread.toLocaleString()}` },
        { thread: 'P1', action: mode === 'MUTEX' ? 'unlock(mutex)' : 'sem_post(&sem)', detail: 'Leaves Critical Section' },
        { thread: 'P2', action: mode === 'MUTEX' ? 'lock(mutex)' : 'sem_wait(&sem)', detail: 'Acquires lock after P1 finishes' },
        { thread: 'P2', action: 'counter++', detail: `Final counter = ${expected.toLocaleString()}` },
        { thread: 'P2', action: mode === 'MUTEX' ? 'unlock(mutex)' : 'sem_post(&sem)', detail: 'Leaves Critical Section' },
      ],
    };
  }

  // Simulate realistic non-deterministic lost updates for an unprotected race condition
  const lossRatio = 0.14 + Math.random() * 0.08;
  const lostUpdates = Math.floor(expected * lossRatio);
  const actual = expected - lostUpdates;

  return {
    mode: 'NONE',
    expected,
    actual,
    lostUpdates,
    lockType: 'No synchronization (Race Condition)',
    safe: false,
    steps: [
      { thread: 'P1', action: 'READ counter', detail: 'Reads counter = 100 (no lock held)' },
      { thread: 'P2', action: 'READ counter', detail: 'Simultaneously reads stale counter = 100' },
      { thread: 'P1', action: 'WRITE counter', detail: 'Writes 101' },
      { thread: 'P2', action: 'WRITE counter', detail: 'Overwrites with 101 — 1 update lost!' },
    ],
  };
}

/**
 * Live File-Lock Wait-For Deadlock Detection across active simulation processes.
 * Returns { hasDeadlock, deadlockedIds, edges, fileOwners }
 */
export function detectLiveFileDeadlock(processes) {
  const active = processes.filter((p) => p.state !== PROCESS_STATES.TERMINATED);

  // Map each held file -> owner process ID
  const fileOwners = {};
  for (const proc of active) {
    if (proc.heldFile && proc.heldFile !== 'none') {
      if (!fileOwners[proc.heldFile]) {
        fileOwners[proc.heldFile] = proc.id;
      }
    }
  }

  // Build Wait-For adjacency: procId -> waitingOnProcId
  const waitFor = {};
  const edges = [];
  for (const proc of active) {
    if (proc.neededFile && proc.neededFile !== 'none') {
      const ownerId = fileOwners[proc.neededFile];
      if (ownerId && ownerId !== proc.id) {
        waitFor[proc.id] = ownerId;
        edges.push({
          from: proc.id,
          to: ownerId,
          file: proc.neededFile,
        });
      }
    }
  }

  // Find all nodes involved in any cycle
  const deadlockedSet = new Set();
  for (const startId of Object.keys(waitFor)) {
    const visited = [];
    let curr = startId;
    while (curr && waitFor[curr]) {
      if (visited.includes(curr)) {
        const cycleStart = visited.indexOf(curr);
        for (let i = cycleStart; i < visited.length; i++) {
          deadlockedSet.add(visited[i]);
        }
        break;
      }
      visited.push(curr);
      curr = waitFor[curr];
    }
  }

  return {
    hasDeadlock: deadlockedSet.size > 0,
    deadlockedIds: Array.from(deadlockedSet),
    edges,
    fileOwners,
  };
}

/**
 * Picks the victim process to resolve a live deadlock:
 * prefers the deadlocked process holding the most files (or highest burst/memory).
 */
export function pickDeadlockVictim(processes, deadlockedIds) {
  const candidates = processes.filter((p) => deadlockedIds.includes(p.id));
  if (candidates.length === 0) return null;

  return [...candidates].sort((a, b) => {
    const aHolds = a.heldFile && a.heldFile !== 'none' ? 1 : 0;
    const bHolds = b.heldFile && b.heldFile !== 'none' ? 1 : 0;
    return bHolds - aHolds || b.memoryRequired - a.memoryRequired;
  })[0];
}

// Default Assignment 2 Task 5 Banker's dataset (5 processes, 3 resource types)
export const DEFAULT_BANKERS_DATA = {
  processIds: ['P1', 'P2', 'P3', 'P4', 'P5'],
  resourceNames: ['R1 (a.txt)', 'R2 (b.txt)', 'R3 (c.txt)'],
  available: [3, 3, 2],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
};

/**
 * Banker's Algorithm (Assignment 2 Task 5)
 * Checks if the system is in a safe state and returns the step-by-step trace.
 */
export function runBankersAlgorithm({ processIds, available, allocation, max }) {
  const n = processIds.length;
  const m = available.length;

  const need = allocation.map((row, i) =>
    row.map((val, j) => Math.max(0, max[i][j] - val))
  );

  const work = [...available];
  const finish = new Array(n).fill(false);
  const safeSequence = [];
  const trace = [];

  let found = true;
  while (safeSequence.length < n && found) {
    found = false;
    for (let i = 0; i < n; i++) {
      if (!finish[i]) {
        const canRun = need[i].every((needed, j) => needed <= work[j]);
        if (canRun) {
          const workBefore = [...work];
          for (let j = 0; j < m; j++) {
            work[j] += allocation[i][j];
          }
          finish[i] = true;
          safeSequence.push(processIds[i]);
          trace.push({
            processId: processIds[i],
            need: [...need[i]],
            workBefore,
            workAfter: [...work],
          });
          found = true;
          break; // Restart scan from lowest index (standard textbook order)
        }
      }
    }
  }

  return {
    isSafe: safeSequence.length === n,
    safeSequence,
    need,
    trace,
    unfinished: processIds.filter((_, i) => !finish[i]),
  };
}

// Default Assignment 2 Task 6 Detection & Resolution dataset
export const DEFAULT_DETECTION_DATA = {
  processIds: ['P1', 'P2', 'P3'],
  resourceNames: ['a.txt', 'b.txt', 'c.txt'],
  available: [0, 0, 0],
  allocation: [
    [1, 0, 0], // P1 holds a.txt
    [0, 1, 0], // P2 holds b.txt
    [0, 0, 1], // P3 holds c.txt
  ],
  request: [
    [0, 1, 0], // P1 requests b.txt
    [1, 0, 0], // P2 requests a.txt
    [0, 0, 0], // P3 needs nothing
  ],
};

/**
 * Deadlock Detection & Resolution (Assignment 2 Task 6)
 * Finds deadlocked processes and iteratively terminates the one holding
 * the most resources until no deadlock remains.
 */
export function runDeadlockDetectionAndResolution({
  processIds,
  available,
  allocation,
  request,
}) {
  const n = processIds.length;
  const m = available.length;

  const detect = (avail, alloc, req, terminatedSet) => {
    const work = [...avail];
    const finish = processIds.map((_, i) => terminatedSet.has(i));

    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < n; i++) {
        if (!finish[i]) {
          const canSatisfy = req[i].every((r, j) => r <= work[j]);
          if (canSatisfy) {
            for (let j = 0; j < m; j++) work[j] += alloc[i][j];
            finish[i] = true;
            changed = true;
          }
        }
      }
    }

    const deadlockedIndices = [];
    for (let i = 0; i < n; i++) {
      if (!finish[i]) deadlockedIndices.push(i);
    }
    return { deadlockedIndices, work };
  };

  let currentAvail = [...available];
  const currentAlloc = allocation.map((r) => [...r]);
  const currentReq = request.map((r) => [...r]);
  const terminated = new Set();
  const resolutionSteps = [];

  const initial = detect(currentAvail, currentAlloc, currentReq, terminated);
  const initialDeadlocked = initial.deadlockedIndices.map((i) => processIds[i]);

  let guard = 0;
  let state = initial;
  while (state.deadlockedIndices.length > 0 && guard < n) {
    // Pick deadlocked process holding the most total resources
    const victimIdx = [...state.deadlockedIndices].sort((a, b) => {
      const sumA = currentAlloc[a].reduce((s, v) => s + v, 0);
      const sumB = currentAlloc[b].reduce((s, v) => s + v, 0);
      return sumB - sumA;
    })[0];

    for (let j = 0; j < m; j++) {
      currentAvail[j] += currentAlloc[victimIdx][j];
      currentAlloc[victimIdx][j] = 0;
      currentReq[victimIdx][j] = 0;
    }
    terminated.add(victimIdx);

    const next = detect(currentAvail, currentAlloc, currentReq, terminated);
    resolutionSteps.push({
      victim: processIds[victimIdx],
      availableAfter: [...currentAvail],
      remainingDeadlocked: next.deadlockedIndices.map((i) => processIds[i]),
    });
    state = next;
    guard++;
  }

  return {
    initiallyDeadlocked: initialDeadlocked,
    resolved: state.deadlockedIndices.length === 0,
    resolutionSteps,
    finalAvailable: currentAvail,
  };
}
