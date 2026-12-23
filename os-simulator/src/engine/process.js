/**
 * Unified Process Model (Connects Assignments 1, 2, 3, and 4)
 */

export const PROCESS_STATES = {
  NEW: 'NEW',
  WAITING_MEMORY: 'WAITING_MEMORY',
  READY: 'READY',
  RUNNING: 'RUNNING',
  BLOCKED_DEADLOCK: 'BLOCKED_DEADLOCK',
  TERMINATED: 'TERMINATED',
};

export const PROCESS_COLORS = [
  {
    name: 'emerald',
    bg: 'bg-[#ECFDF5]',
    border: 'border-[#18181B]',
    text: 'text-[#064E3B]',
    solidBg: 'bg-[#10B981]',
    solidText: 'text-[#18181B]',
    bar: '#10B981',
    dot: 'bg-[#10B981]',
  },
  {
    name: 'amber',
    bg: 'bg-[#FEF3C7]',
    border: 'border-[#18181B]',
    text: 'text-[#78350F]',
    solidBg: 'bg-[#F59E0B]',
    solidText: 'text-[#18181B]',
    bar: '#F59E0B',
    dot: 'bg-[#F59E0B]',
  },
  {
    name: 'copper',
    bg: 'bg-[#FFEDD5]',
    border: 'border-[#18181B]',
    text: 'text-[#7C2D12]',
    solidBg: 'bg-[#EA580C]',
    solidText: 'text-[#FFFFFF]',
    bar: '#EA580C',
    dot: 'bg-[#EA580C]',
  },
  {
    name: 'olive',
    bg: 'bg-[#ECFCCB]',
    border: 'border-[#18181B]',
    text: 'text-[#365314]',
    solidBg: 'bg-[#65A30D]',
    solidText: 'text-[#18181B]',
    bar: '#65A30D',
    dot: 'bg-[#65A30D]',
  },
  {
    name: 'crimson',
    bg: 'bg-[#FCE7F3]',
    border: 'border-[#18181B]',
    text: 'text-[#831843]',
    solidBg: 'bg-[#BE185D]',
    solidText: 'text-[#FFFFFF]',
    bar: '#BE185D',
    dot: 'bg-[#BE185D]',
  },
];

export function getProcessColor(index) {
  return PROCESS_COLORS[index % PROCESS_COLORS.length];
}

/**
 * Factory function for creating a clean Process Control Block (PCB)
 */
export function createProcess({
  id,
  arrivalTime = 0,
  burstTime = 4,
  priority = 1,
  memoryRequired = 128,
  heldFile = 'none',
  neededFile = 'none',
  operation = 'R',
  colorIndex = 0,
}) {
  return {
    id,
    arrivalTime: Number(arrivalTime),
    burstTime: Number(burstTime),
    remainingTime: Number(burstTime),
    priority: Number(priority),
    memoryRequired: Number(memoryRequired),
    heldFile: heldFile || 'none',
    neededFile: neededFile || 'none',
    operation, // 'R' = Read, 'W' = Write
    state: PROCESS_STATES.NEW,
    allocatedBlockId: null,
    startTime: null,
    completionTime: null,
    turnaroundTime: null,
    waitingTime: null,
    color: getProcessColor(colorIndex),
  };
}

/**
 * Built-in Demo Presets (Directly based on CS313 Assignments 1, 2, and 3)
 */
export const PRESET_SCENARIOS = {
  a1_benchmark: {
    label: 'A1: Convoy & Scheduling Benchmark',
    description: 'Exact 4-process workload from Assignment 1 Task 10 (P1-P4)',
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 6, priority: 3, memoryRequired: 200, heldFile: 'a.txt', neededFile: 'none', operation: 'R' },
      { id: 'P2', arrivalTime: 1, burstTime: 4, priority: 1, memoryRequired: 150, heldFile: 'a.txt', neededFile: 'none', operation: 'W' },
      { id: 'P3', arrivalTime: 2, burstTime: 2, priority: 4, memoryRequired: 100, heldFile: 'b.txt', neededFile: 'none', operation: 'R' },
      { id: 'P4', arrivalTime: 3, burstTime: 3, priority: 2, memoryRequired: 180, heldFile: 'c.txt', neededFile: 'none', operation: 'W' },
    ],
  },
  a2_deadlock: {
    label: 'A2: Circular File Deadlock',
    description: 'P1 holds a.txt & needs b.txt while P2 holds b.txt & needs a.txt',
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 1, memoryRequired: 150, heldFile: 'a.txt', neededFile: 'b.txt', operation: 'W' },
      { id: 'P2', arrivalTime: 1, burstTime: 4, priority: 2, memoryRequired: 180, heldFile: 'b.txt', neededFile: 'a.txt', operation: 'W' },
      { id: 'P3', arrivalTime: 2, burstTime: 3, priority: 3, memoryRequired: 120, heldFile: 'c.txt', neededFile: 'none', operation: 'R' },
    ],
  },
  a3_memory: {
    label: 'A3: Memory Wait & Release',
    description: 'Assignment 3 benchmark (212, 417, 112, 426 KB) — Best Fit fits all 4; First/Worst Fit make P4 wait',
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 2, memoryRequired: 212, heldFile: 'data.bin', neededFile: 'none', operation: 'W' },
      { id: 'P2', arrivalTime: 0, burstTime: 4, priority: 1, memoryRequired: 417, heldFile: 'log.txt', neededFile: 'none', operation: 'R' },
      { id: 'P3', arrivalTime: 0, burstTime: 3, priority: 3, memoryRequired: 112, heldFile: 'cfg.json', neededFile: 'none', operation: 'R' },
      { id: 'P4', arrivalTime: 0, burstTime: 4, priority: 2, memoryRequired: 426, heldFile: 'db.idx', neededFile: 'none', operation: 'W' },
    ],
  },
};
