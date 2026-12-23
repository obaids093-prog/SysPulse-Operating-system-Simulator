# Day 1 Guide: Architecture & How Everything Connects

This guide explains how the **OS Kernel Simulator** works in plain language so you can easily read the code, customize it, and explain it during your CS313 presentation.

---

## 1. The Big Picture (Why Separate `engine/` and `components/`?)

Instead of mixing OS math inside React UI files, the project is split into two clean layers:

1. **`src/engine/` (The Brain):** Pure JavaScript functions that model Processes, CPU Scheduling, Memory, Deadlocks, and Files. There is zero HTML or CSS here.
2. **`src/components/` (The Visuals):** React + Framer Motion components that simply *display* whatever state the engine returns.

Because `engine/` is pure JavaScript, every time the clock ticks (`t -> t + 1`), the engine takes the old state and returns a brand-new snapshot. Framer Motion automatically animates the difference (like a process gliding from **Ready Queue** into **CPU Core**).

---

## 2. How a Process Moves Through the System

Every process created by the user is a single object (a **Process Control Block / PCB**) defined in `src/engine/process.js`:

```js
{
  id: 'P1',
  arrivalTime: 0,
  burstTime: 6,
  remainingTime: 6,
  priority: 3,
  memoryRequired: 200,
  heldFile: 'a.txt',
  neededFile: 'none',
  operation: 'R',
  state: 'NEW',
}
```

### Process Lifecycle State Machine

```mermaid
flowchart LR
    NEW["NEW (Not Arrived)"] -->|"t >= arrivalTime & RAM free"| READY["READY QUEUE"]
    NEW -->|"t >= arrivalTime & RAM full"| WAIT["WAITING_MEMORY"]
    WAIT -->|"Another process frees RAM"| READY
    READY -->|"CPU Scheduler dispatches"| RUN["RUNNING (CPU Core)"]
    RUN -->|"remainingTime == 0"| DONE["TERMINATED (Frees RAM & Files)"]
```

---

## 3. What Happens on Every Clock Tick (`stepSimulation`)

Inside `src/engine/simulator.js`, `stepSimulation(prevState)` runs **5 simple steps** on every tick `t`:

1. **Check New Arrivals:** Any `NEW` process with `arrivalTime <= t` tries to allocate `memoryRequired` KB using **First Fit** (`tryAllocateFirstFit`).
   - If a free RAM block is large enough -> it enters `READY`.
   - If no block fits -> it enters `WAITING_MEMORY`.
2. **Wake Memory-Blocked Processes:** Any process in `WAITING_MEMORY` retries memory allocation now that previously finished processes may have freed blocks.
3. **Dispatch CPU:** If the CPU is idle (`runningProcessId === null`), take the next process from `readyQueue` and set it to `RUNNING`.
4. **Execute 1 Tick & Draw Gantt Slice:** Reduce `remainingTime` by `1` and extend (or start) the current bar in `gantt`.
5. **Handle Completion:** If `remainingTime` hits `0`:
   - Mark `TERMINATED`
   - Calculate `Completion Time (CT)`, `Turnaround Time (TAT = CT - Arrival)`, and `Waiting Time (WT = TAT - Burst)`
   - Free its RAM block so waiting processes can run on the next tick.

---

## 4. Built-In Demo Presets (From Assignments 1–3)

In `src/engine/process.js`, `PRESET_SCENARIOS` includes three ready-to-demo workloads:

1. **`A1: Convoy & Scheduling Benchmark`** — Exact 4 processes (`P1–P4`) from Assignment 1 Task 10.
   - Under FCFS: `Avg WT = 5.50`, `Avg TAT = 9.25`, `Throughput = 0.27/t`.
2. **`A2: Circular File Deadlock`** — `P1` holds `a.txt` & needs `b.txt`, while `P2` holds `b.txt` & needs `a.txt`. The **Sync & Deadlock Radar** flags this immediately.
3. **`A3: Memory Wait & Release`** — Large processes (`480 KB`, `450 KB`, `550 KB`) compete for blocks `[100, 500, 200, 300, 600]`, showing `WAITING_MEMORY` in action until earlier jobs finish and release RAM.

---

## 5. Why the Animations Look Smooth

Look at `src/components/ProcessPipeline.jsx`:
- Every process card uses `<motion.div layoutId={'process-chip-' + proc.id} ... />`.
- When a process changes from `READY` to `RUNNING` or `TERMINATED`, React removes it from one column and renders it in the next. Because both share the same `layoutId`, **Framer Motion automatically flies the card across the screen** between columns!

---

## 6. Next Steps (Days 2–3)

Next, we will add all remaining **Assignment 1 CPU Scheduling Algorithms** inside `src/engine/scheduler.js`:
- **SJN** (Shortest Job Next)
- **SRTF** (Preemptive Shortest Remaining Time First)
- **Round Robin** (with configurable Time Quantum)
- **Priority** (Non-preemptive & Preemptive)
- **Side-by-Side Algorithm Comparison Table** (comparing Avg WT, Avg TAT, and Throughput on the same workload).
