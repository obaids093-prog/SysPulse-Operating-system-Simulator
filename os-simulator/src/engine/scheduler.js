/**
 * CPU Scheduling Algorithms (Assignment 1)
 * Supports: FCFS, SJN, SRTF, Round Robin (RR), Priority, Preemptive Priority
 */

export const SCHEDULING_ALGORITHMS = [
  { id: 'FCFS', label: 'FCFS (First-Come, First-Served)', preemptive: false, ready: true },
  { id: 'SJN', label: 'SJN (Shortest Job Next)', preemptive: false, ready: true },
  { id: 'SRTF', label: 'SRTF (Shortest Remaining Time)', preemptive: true, ready: true },
  { id: 'RR', label: 'Round Robin (Time Quantum)', preemptive: true, ready: true },
  { id: 'PRIORITY', label: 'Priority (Non-Preemptive)', preemptive: false, ready: true },
  { id: 'PRIORITY_P', label: 'Priority (Preemptive)', preemptive: true, ready: true },
];

/**
 * Picks the next process ID from the readyQueue based on the active algorithm.
 * Returns { nextId, nextReadyQueue } without mutating the input array.
 */
export function selectNextProcess(algorithm, readyQueue, processes) {
  if (readyQueue.length === 0) {
    return { nextId: null, nextReadyQueue: [] };
  }

  const readyProcs = readyQueue
    .map((id) => processes.find((p) => p.id === id))
    .filter(Boolean);

  if (readyProcs.length === 0) {
    return { nextId: null, nextReadyQueue: [] };
  }

  let chosen = readyProcs[0];

  if (algorithm === 'FCFS' || algorithm === 'RR') {
    // FIFO queue order
    chosen = readyProcs[0];
  } else if (algorithm === 'SJN') {
    chosen = [...readyProcs].sort(
      (a, b) => a.burstTime - b.burstTime || a.arrivalTime - b.arrivalTime
    )[0];
  } else if (algorithm === 'SRTF') {
    chosen = [...readyProcs].sort(
      (a, b) => a.remainingTime - b.remainingTime || a.arrivalTime - b.arrivalTime
    )[0];
  } else if (algorithm === 'PRIORITY' || algorithm === 'PRIORITY_P') {
    // Smaller number = higher priority
    chosen = [...readyProcs].sort(
      (a, b) => a.priority - b.priority || a.arrivalTime - b.arrivalTime
    )[0];
  }

  return {
    nextId: chosen.id,
    nextReadyQueue: readyQueue.filter((id) => id !== chosen.id),
  };
}

/**
 * Checks whether a currently running process should be preempted by a better
 * candidate in the readyQueue (used for SRTF and Preemptive Priority).
 */
export function checkPreemption(algorithm, runningProc, readyQueue, processes) {
  if (!runningProc || readyQueue.length === 0) return false;

  const readyProcs = readyQueue
    .map((id) => processes.find((p) => p.id === id))
    .filter(Boolean);

  if (algorithm === 'SRTF') {
    return readyProcs.some((p) => p.remainingTime < runningProc.remainingTime);
  }

  if (algorithm === 'PRIORITY_P') {
    return readyProcs.some((p) => p.priority < runningProc.priority);
  }

  return false;
}
