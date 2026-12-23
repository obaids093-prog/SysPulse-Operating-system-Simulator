/**
 * Textbook / Assignment-Style Output Generator
 * Formats live simulator state into clear console-style tables, ASCII Gantt charts,
 * and plain-English explanations matching CS313 Assignments 1–4.
 */

import {
  createInitialState,
  stepSimulation,
  computeMetrics,
  compareAllSchedulingAlgorithms,
} from './simulator.js';
import {
  DEFAULT_REFERENCE_STRING,
  parseReferenceString,
  comparePageReplacementAlgos,
} from './memory.js';
import {
  DEFAULT_BANKERS_DATA,
  runBankersAlgorithm,
  DEFAULT_DETECTION_DATA,
  runDeadlockDetectionAndResolution,
} from './deadlock.js';
import { computeFileSystemMetrics } from './filesystem.js';

function pad(str, len) {
  const s = String(str);
  return s.length >= len ? s : s + ' '.repeat(len - s.length);
}

function buildAsciiGantt(gantt) {
  if (!gantt || gantt.length === 0) {
    return '(No CPU execution slices yet — click Play or Step first)';
  }
  let top = '';
  let times = '';
  for (let i = 0; i < gantt.length; i++) {
    const slice = gantt[i];
    const cell = ` ${slice.processId} `;
    top += `|${cell}`;
    const startStr = String(slice.start);
    times += startStr + ' '.repeat(Math.max(1, cell.length + 1 - startStr.length));
  }
  top += '|';
  times += String(gantt[gantt.length - 1].end);
  return `${top}\n${times}`;
}

/**
 * Runs a full completed simulation snapshot of the current templates if t=0
 * so partners always see complete numbers even before pressing Play.
 */
function ensureCompletedSnapshot(simState, templates) {
  if (simState.isFinished) return simState;
  if (simState.time > 0 && simState.gantt.length > 0) return simState;

  let s = createInitialState(templates, {
    algorithm: simState.algorithm,
    quantum: simState.quantum,
    memoryStrategy: simState.memoryStrategy,
    autoResolveDeadlock: true,
  });
  let guard = 0;
  while (!s.isFinished && !s.isDeadlockHalted && guard < 300) {
    s = stepSimulation(s);
    guard += 1;
  }
  return s;
}

export function generateA1Output(simState, templates) {
  const snap = ensureCompletedSnapshot(simState, templates);
  const metrics = computeMetrics(snap);
  const comparison = compareAllSchedulingAlgorithms(
    templates,
    snap.quantum,
    snap.memoryStrategy
  );

  const lines = [];
  lines.push('====================================================================');
  lines.push('ASSIGNMENT 1 OUTPUT: PROCESS SCHEDULING SIMULATION');
  lines.push('====================================================================');
  lines.push(`Active Algorithm : ${snap.algorithm}${snap.algorithm === 'RR' ? ` (Quantum = ${snap.quantum})` : ''}`);
  lines.push(`Snapshot Time    : T = ${snap.time}`);
  lines.push('');
  lines.push('1. PROCESS TABLE & METRICS');
  lines.push('--------------------------------------------------------------------');
  lines.push('PID   | Arr | Burst | Prio | Mem(KB) | File     | CT  | TAT | WT  | State');
  lines.push('------+-----+-------+------+---------+----------+-----+-----+-----+-----------');
  for (const p of snap.processes) {
    const ct = p.completionTime !== null ? p.completionTime : '-';
    const tat = p.turnaroundTime !== null ? p.turnaroundTime : '-';
    const wt = p.waitingTime !== null ? p.waitingTime : '-';
    lines.push(
      `${pad(p.id, 5)} | ${pad(p.arrivalTime, 3)} | ${pad(p.burstTime, 5)} | ${pad(p.priority, 4)} | ${pad(p.memoryRequired, 7)} | ${pad(p.heldFile, 8)} | ${pad(ct, 3)} | ${pad(tat, 3)} | ${pad(wt, 3)} | ${p.state}`
    );
  }
  lines.push('');
  lines.push('2. FORMULAS & SUMMARY');
  lines.push('--------------------------------------------------------------------');
  lines.push('  TAT (Turnaround Time) = CT - Arrival Time');
  lines.push('  WT  (Waiting Time)    = TAT - Burst Time');
  lines.push('  Throughput            = Completed Processes / Total Time');
  lines.push('');
  lines.push(`  Average Waiting Time    : ${metrics.avgWT} ms`);
  lines.push(`  Average Turnaround Time : ${metrics.avgTAT} ms`);
  lines.push(`  Throughput              : ${metrics.throughput} processes/unit time`);
  lines.push('');
  lines.push('3. GANTT CHART');
  lines.push('--------------------------------------------------------------------');
  lines.push(buildAsciiGantt(snap.gantt));
  lines.push('');
  lines.push('4. ALGORITHM COMPARISON ON SAME INPUT');
  lines.push('--------------------------------------------------------------------');
  lines.push('Algorithm                      | Avg WT | Avg TAT | Throughput');
  lines.push('-------------------------------+--------+---------+-----------');
  for (const row of comparison) {
    lines.push(
      `${pad(row.label, 30)} | ${pad(row.avgWT.toFixed(2), 6)} | ${pad(row.avgTAT.toFixed(2), 7)} | ${row.throughput}`
    );
  }
  lines.push('');
  lines.push('5. SIMPLE EXPLANATION (FOR PARTNERS)');
  lines.push('--------------------------------------------------------------------');
  const fastest = [...comparison].sort((a, b) => a.avgWT - b.avgWT)[0];
  if (fastest) {
    lines.push(
      `- ${fastest.id} gave the lowest Average Waiting Time (${fastest.avgWT.toFixed(2)} ms) on these ${templates.length} processes.`
    );
  }
  lines.push(
    '- Non-preemptive (FCFS, SJN, Priority) let a started process finish completely.'
  );
  lines.push(
    '- Preemptive (SRTF, Round Robin, Preemptive Priority) can pause a running job if a better or fairer turn arrives.'
  );

  return lines.join('\n');
}

export function generateA2Output(simState) {
  const bankers = runBankersAlgorithm(DEFAULT_BANKERS_DATA);
  const matrix = runDeadlockDetectionAndResolution(DEFAULT_DETECTION_DATA);

  const lines = [];
  lines.push('====================================================================');
  lines.push('ASSIGNMENT 2 OUTPUT: SYNCHRONIZATION & DEADLOCK HANDLING');
  lines.push('====================================================================');
  lines.push('');
  lines.push('1. LIVE PROCESS FILE LOCKS (CURRENT WORKLOAD)');
  lines.push('--------------------------------------------------------------------');
  lines.push('PID   | Held File | Needed File | Operation | Current State');
  lines.push('------+-----------+-------------+-----------+------------------');
  for (const p of simState.processes) {
    lines.push(
      `${pad(p.id, 5)} | ${pad(p.heldFile, 9)} | ${pad(p.neededFile, 11)} | ${pad(p.operation, 9)} | ${p.state}`
    );
  }
  lines.push('');
  lines.push(
    `  Live Circular Deadlock Active : ${simState.deadlockInfo.hasDeadlock ? 'YES (' + simState.deadlockInfo.deadlockedIds.join(' <-> ') + ')' : 'NO'}`
  );
  lines.push(`  Deadlocks Resolved So Far     : ${simState.deadlocksResolved || 0}`);
  lines.push('');
  lines.push('2. SYNCHRONIZATION (RACE CONDITION VS MUTEX & SEMAPHORE)');
  lines.push('--------------------------------------------------------------------');
  lines.push('  Two threads (P1, P2) add 1 to shared counter 1,000,000 times each.');
  lines.push('  - Without Lock (Race) : Lost updates occur (< 2,000,000)');
  lines.push('  - With Mutex Lock     : Exact 2,000,000 (1 thread in critical section)');
  lines.push('  - With Semaphore (1)  : Exact 2,000,000 (sem_wait / sem_post)');
  lines.push('');
  lines.push("3. BANKER'S ALGORITHM (SAFETY CHECK)");
  lines.push('--------------------------------------------------------------------');
  lines.push(`  Available = [${DEFAULT_BANKERS_DATA.available.join(' ')}]`);
  lines.push('  PID | Allocation | Max       | Need (Max - Alloc)');
  lines.push('  ----+------------+-----------+-------------------');
  DEFAULT_BANKERS_DATA.processIds.forEach((pid, i) => {
    lines.push(
      `  ${pad(pid, 3)} | [${DEFAULT_BANKERS_DATA.allocation[i].join(' ')}]    | [${DEFAULT_BANKERS_DATA.max[i].join(' ')}]   | [${bankers.need[i].join(' ')}]`
    );
  });
  lines.push(
    `  Result        : ${bankers.isSafe ? 'SYSTEM IS SAFE' : 'UNSAFE'}`
  );
  lines.push(`  Safe Sequence : ${bankers.safeSequence.join(' -> ')}`);
  lines.push('');
  lines.push('4. DEADLOCK DETECTION & RESOLUTION');
  lines.push('--------------------------------------------------------------------');
  lines.push(`  Initially Deadlocked : ${matrix.initiallyDeadlocked.join(', ')}`);
  matrix.resolutionSteps.forEach((st, idx) => {
    lines.push(
      `  Step ${idx + 1}: Terminated ${st.victim} -> Available = [${st.availableAfter.join(' ')}] -> Remaining Deadlocked: ${
        st.remainingDeadlocked.length ? st.remainingDeadlocked.join(', ') : 'None'
      }`
    );
  });
  lines.push('');
  lines.push('5. SIMPLE EXPLANATION (FOR PARTNERS)');
  lines.push('--------------------------------------------------------------------');
  lines.push(
    '- Deadlock happens when P1 holds a.txt and waits for b.txt while P2 holds b.txt and waits for a.txt.'
  );
  lines.push(
    "- Banker's Algorithm prevents deadlocks before they happen by finding a safe execution order."
  );
  lines.push(
    '- Deadlock Resolution fixes an active deadlock by terminating the process holding the most resources so others can finish.'
  );

  return lines.join('\n');
}

export function generateA3Output(simState) {
  const metrics = computeMetrics(simState);
  const pages = parseReferenceString(DEFAULT_REFERENCE_STRING);
  const pageComp = comparePageReplacementAlgos(pages, 3);

  const lines = [];
  lines.push('====================================================================');
  lines.push('ASSIGNMENT 3 OUTPUT: MEMORY MANAGEMENT SIMULATION');
  lines.push('====================================================================');
  lines.push(`Allocation Strategy : ${simState.memoryStrategy}`);
  lines.push(`Snapshot Time       : T = ${simState.time}`);
  lines.push('');
  lines.push('1. RAM MEMORY BLOCKS STATUS');
  lines.push('--------------------------------------------------------------------');
  lines.push('Block | Total(KB) | Allocated To | Used(KB) | Internal Frag(KB)');
  lines.push('------+-----------+--------------+----------+------------------');
  for (const b of simState.memoryBlocks) {
    const owner = b.processId || 'FREE';
    const used = b.processId ? b.size - b.free : 0;
    const frag = b.processId ? b.free : 0;
    lines.push(
      `${pad(b.id, 5)} | ${pad(b.size, 9)} | ${pad(owner, 12)} | ${pad(used, 8)} | ${frag}`
    );
  }
  lines.push('');
  lines.push(`  RAM Utilization        : ${metrics.memUtil}% (${metrics.usedMem}/${metrics.totalMem} KB)`);
  lines.push(`  Internal Fragmentation : ${metrics.internalFrag} KB`);
  lines.push(`  External Fragmentation : ${metrics.externalFrag} KB`);
  lines.push('');
  lines.push('2. PAGE REPLACEMENT COMPARISON (3 FRAMES, 20 PAGE REFERENCES)');
  lines.push('--------------------------------------------------------------------');
  lines.push(`  Ref String: ${DEFAULT_REFERENCE_STRING}`);
  lines.push('  Algorithm | Page Faults | Page Hits | Hit Ratio | Fault Ratio');
  lines.push('  ----------+-------------+-----------+-----------+------------');
  for (const r of pageComp) {
    lines.push(
      `  ${pad(r.algorithm, 9)} | ${pad(r.faults, 11)} | ${pad(r.hits, 9)} | ${pad(r.hitRatio, 9)} | ${r.faultRatio}`
    );
  }
  lines.push('');
  lines.push('3. PAGING & SEGMENTATION SAMPLE RESULTS');
  lines.push('--------------------------------------------------------------------');
  lines.push('  Paging (Process 280B, Page 100B, Table [2,5,7]):');
  lines.push('    Logical 250 -> Page 2 (Frame 7), Offset 50 -> Physical 750');
  lines.push('  Segmentation (Seg 0 Base=1000 Lim=400, Seg 2 Base=3000 Lim=300):');
  lines.push('    (0, 100) -> Physical 1100 | (2, 320) -> Segmentation Fault');
  lines.push('');
  lines.push('4. SIMPLE EXPLANATION (FOR PARTNERS)');
  lines.push('--------------------------------------------------------------------');
  lines.push('- First Fit picks the first free block big enough; Best Fit picks the smallest fitting block (least waste); Worst Fit picks the biggest.');
  lines.push('- If no block fits, the process waits in WAITING_MEMORY until a running process finishes and frees RAM.');
  lines.push('- OPT has the fewest page faults (9), LRU is realistic & close (12), and FIFO has the most (15).');

  return lines.join('\n');
}

export function generateA4Output(fsState) {
  const fsMetrics = computeFileSystemMetrics(fsState);

  const lines = [];
  lines.push('====================================================================');
  lines.push('ASSIGNMENT 4 OUTPUT: FILE SYSTEM SIMULATION');
  lines.push('====================================================================');
  lines.push(`Allocation Mode : ${fsState.mode}`);
  lines.push(`Disk Size       : ${fsMetrics.totalBlocks} Blocks`);
  lines.push('');
  lines.push('1. FILE ALLOCATION TABLE');
  lines.push('--------------------------------------------------------------------');
  lines.push('File Name    | Size(Blk) | Access(ms) | Allocated Blocks');
  lines.push('-------------+-----------+------------+------------------------------');
  for (const f of fsState.files) {
    const chain =
      f.indexBlock !== null
        ? `IDX[${f.indexBlock}] -> [${f.dataBlocks.join(', ')}]`
        : f.dataBlocks.join(' -> ');
    lines.push(
      `${pad(f.name, 12)} | ${pad(f.sizeBlocks, 9)} | ${pad(f.accessTimeMs, 10)} | ${chain}`
    );
  }
  lines.push('');
  lines.push('2. DISK PERFORMANCE SUMMARY');
  lines.push('--------------------------------------------------------------------');
  lines.push(`  Used Blocks        : ${fsMetrics.usedBlocks} / ${fsMetrics.totalBlocks} (${fsMetrics.usagePct}%)`);
  lines.push(`  Free Blocks        : ${fsMetrics.freeBlocks}`);
  lines.push(`  File Fragmentation : ${fsMetrics.fragmentationPct}%`);
  lines.push(`  Avg Access Time    : ${fsMetrics.avgAccessMs} ms`);
  lines.push('');
  lines.push('3. 32-BLOCK DISK MAP');
  lines.push('--------------------------------------------------------------------');
  for (let row = 0; row < 4; row++) {
    const rowCells = fsState.diskBlocks
      .slice(row * 8, row * 8 + 8)
      .map((b) => {
        const tag = b.fileName ? (b.role === 'INDEX' ? 'IDX' : b.fileName.slice(0, 6)) : 'FREE';
        return `[${String(b.index).padStart(2, '0')}:${pad(tag, 6)}]`;
      });
    lines.push('  ' + rowCells.join(' '));
  }
  lines.push('');
  lines.push('4. SIMPLE EXPLANATION (FOR PARTNERS)');
  lines.push('--------------------------------------------------------------------');
  lines.push('- Contiguous: Stores blocks side-by-side (fast read, but deleting/creating leaves fragmented gaps).');
  lines.push('- Linked: Chains any free blocks with pointers (zero external fragmentation, slower pointer hops).');
  lines.push('- Indexed: Uses 1 Index Block (IDX) holding pointers to all data blocks (fast direct access).');

  return lines.join('\n');
}

export function generateFullProjectOutput(simState, templates, fsState) {
  return [
    '####################################################################',
    '# SYSPULSE — COMPLETE OPERATING SYSTEM SIMULATION OUTPUT REPORT    #',
    '####################################################################',
    '',
    generateA1Output(simState, templates),
    '',
    generateA2Output(simState),
    '',
    generateA3Output(simState),
    '',
    generateA4Output(fsState),
  ].join('\n');
}
