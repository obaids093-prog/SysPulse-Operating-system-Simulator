# Days 2–3 Guide: CPU Scheduling Algorithms (Assignment 1)

This guide explains how all **6 CPU scheduling algorithms** work in `src/engine/scheduler.js` and `src/engine/simulator.js`, and how they connect to the Gantt Chart and Comparison Modal.

---

## 1. The 6 Algorithms Implemented

| Algorithm | Type | How It Picks the Next Process | Key Trade-off |
|---|---|---|---|
| **FCFS** | Non-preemptive | Earliest arrival (FIFO queue) | Simple, but suffers from the **Convoy Effect** behind long processes |
| **SJN** | Non-preemptive | Smallest total `burstTime` | Great waiting time, but a long job can delay short newcomers once started |
| **SRTF** | Preemptive | Smallest `remainingTime` | **Lowest average waiting time**, interrupts running jobs if a shorter one arrives |
| **Round Robin (RR)** | Preemptive | FIFO queue with a fixed **Time Quantum** (`q`) | Fair & responsive first reply; higher waiting time due to frequent context switches |
| **Priority** | Non-preemptive | Lowest priority number (`1` = highest) | Important jobs run first, but low-priority jobs can starve |
| **Preemptive Priority** | Preemptive | Lowest priority number, can interrupt running job | Immediate response for high-priority arrivals |

---

## 2. How the Scheduler Makes Decisions Every Tick

```mermaid
flowchart TD
    A["Start of Tick t"] --> B["New Arrivals -> READY (if RAM fits)"]
    B --> C["Re-queue RR job whose quantum expired"]
    C --> D{"Preemptive algorithm?\n(SRTF or PRIORITY_P)"}
    D -- "Better job in Ready Queue" --> E["Preempt Running Process -> READY"]
    D -- "No" --> F{"CPU Idle?"}
    E --> F
    F -- "Yes & Ready Queue not empty" --> G["selectNextProcess() picks next job"]
    F -- "No" --> H["Execute 1 Tick & Extend Gantt Bar"]
    G --> H
```

---

## 3. Code Walkthrough (`src/engine/scheduler.js`)

The scheduler only needs **two clean helper functions**:

1. **`selectNextProcess(algorithm, readyQueue, processes)`**
   - Looks at all processes currently in `readyQueue`.
   - Sorts or picks according to `algorithm`:
     - `FCFS` / `RR`: first item in `readyQueue`.
     - `SJN`: smallest `burstTime` (tie-breaker: earlier `arrivalTime`).
     - `SRTF`: smallest `remainingTime` (tie-breaker: earlier `arrivalTime`).
     - `PRIORITY` / `PRIORITY_P`: smallest `priority` number (tie-breaker: earlier `arrivalTime`).
2. **`checkPreemption(algorithm, runningProc, readyQueue, processes)`**
   - For `SRTF`, returns `true` if any ready process has `remainingTime < runningProc.remainingTime`.
   - For `PRIORITY_P`, returns `true` if any ready process has `priority < runningProc.priority`.

### Why Round Robin Uses `pendingRequeueId`
In `src/engine/simulator.js`, when a process's time quantum reaches `0` at the end of tick `t`, it is stored in `pendingRequeueId` and pushed to the back of `readyQueue` **right after** any new arrivals at `t + 1` are added. This matches standard OS textbook Round Robin scheduling.

---

## 4. Performance Metrics Formulas

For every completed process:
- **Completion Time (`CT`)**: Clock time `t + 1` when `remainingTime` reaches `0`
- **Turnaround Time (`TAT`)**: `CT - Arrival Time`
- **Waiting Time (`WT`)**: `TAT - Burst Time`
- **Throughput**: `Completed Processes / Total Elapsed Time`

### Assignment 1 Benchmark Verification (`A1: Convoy & Scheduling Benchmark`)

Using `P1(0, 6, prio 3)`, `P2(1, 4, prio 1)`, `P3(2, 2, prio 4)`, `P4(3, 3, prio 2)` and `Quantum = 2`:

| Algorithm | Avg WT | Avg TAT | Throughput |
|---|---|---|---|
| **SRTF** | **3.75** | **7.50** | 0.27 |
| **SJN** | 4.75 | 8.50 | 0.27 |
| **Preemptive Priority** | 5.00 | 8.75 | 0.27 |
| **FCFS** | 5.50 | 9.25 | 0.27 |
| **Priority (Non-Preemptive)** | 5.75 | 9.50 | 0.27 |
| **Round Robin (q = 2)** | 6.50 | 10.25 | 0.27 |

You can see this live in the app by clicking **Compare All 6 Algorithms**.
