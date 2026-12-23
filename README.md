# SysPulse: Operating System Simulation Tool

An interactive, client-side Operating System kernel simulator built with **React 19**, **Vite 6**, **Tailwind CSS v4**, and **Framer Motion**. SysPulse unifies CPU Scheduling, Process Synchronization & Deadlock Resolution, Dynamic Memory & Page Replacement, and 32-Block File System Allocation under a single deterministic clock.

**Live Simulator:** https://obaids093-prog.github.io/SysPulse-Operating-system-Simulator/

---

## Architecture Overview

SysPulse strictly separates pure OS simulation logic from the reactive UI layer:

```text
SysPulse-Operating-system-Simulator/
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── os-simulator/
│   ├── src/
│   │   ├── engine/                # Pure, side-effect-free JS kernel modules
│   │   │   ├── process.js         # PCB model, 6 lifecycle states & presets
│   │   │   ├── scheduler.js       # FCFS, SJN, SRTF, RR, Priority (NP / P)
│   │   │   ├── memory.js          # First/Best/Worst Fit & FIFO/LRU/OPT
│   │   │   ├── deadlock.js        # Cycle detection, Mutex/Semaphore, Matrix recovery
│   │   │   ├── filesystem.js      # 32-block disk (Contiguous, Linked, Indexed)
│   │   │   ├── simulator.js       # Master tick engine (step, run-all, kill)
│   │   │   └── reportGenerator.js # Formatted text export
│   │   └── src/components/        # 3D Motherboard, Ready/Running Queue & 5 Tabs
│   └── docs/                      # Architecture & study guides
├── Sys Pulse Presentation.pptx    # Project presentation deck
└── SysPulse_Project_Report_Final.docx
```

---

## Core Subsystems

| Subsystem | Implemented Features |
|---|---|
| **3D Cockpit & Process Control** | Interactive 3D Motherboard (RAM slots, CPU fan, Disk lock state), Register-style Ready Queue + Running Queue, live `TAT/WT` formulas, custom Process Loader (`Restore Preset`, `Clear All`, per-row `Kill` & delete) |
| **CPU Scheduling** | `FCFS`, `SJN`, `SRTF`, `Round Robin (q)`, `Priority (Non-Preemptive)`, `Priority (Preemptive)` + 6-way side-by-side comparison modal |
| **Synchronization & Deadlocks** | Narrow Bridge circular file-lock monitor (`Auto-Resolve` / manual recovery), Synchronization Lab (`No Lock` race condition vs `Mutex Lock` & `Binary Semaphore`), and Matrix Deadlock Detection & Resolution |
| **Memory Management (RAM)** | 5 fixed RAM partitions (`100, 500, 200, 300, 600 KB`) with `First Fit`, `Best Fit`, `Worst Fit`, Internal/External Fragmentation, plus interactive `FIFO / LRU / OPT` Page Replacement Simulator |
| **File System (32-Block Disk)** | Live `Create`, `Read`, `Write Update (+Grow Blocks)`, `Delete`, and `Reset Disk` across `Contiguous`, `Linked`, and `Indexed` (`IDX`) allocation with usage, fragmentation, and access-time metrics |

---

## Run Locally

```bash
cd os-simulator
npm install
npm run dev
```

Open the local URL printed in your terminal (default `http://localhost:5173`).

### Offline Production Build

```bash
cd os-simulator
npm run build
```

Static output is generated in `os-simulator/dist/` and works completely offline.

---

## Team & Course Info

- **Course:** CS313 — Operating System Concepts (Fall 2026)
- **Institution:** Abasyn University
- **Instructor:** Ms. Naveen Ahmed
- **Group Members:**
  - **Syed Obaid Ali** (`9321`)
  - **Huzaifa Masood** (`9331`)
  - **Hassan Naeem** (`9604`)
  - **Muhammad Anas** (`9688`)
