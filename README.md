# SysPulse — Interactive OS Kernel Simulator

**SysPulse** is a browser-based, real-time Operating System simulator built with **React 19**, **Vite 6**, **Tailwind CSS v4**, and **Framer Motion**. It models CPU scheduling, process synchronization, deadlock detection & recovery, dynamic RAM allocation, page replacement, and a 32-block file system under a single deterministic tick clock.

**Live Demo:** https://obaids093-prog.github.io/SysPulse-Operating-system-Simulator/

---

## Why SysPulse?

Most OS visualizers isolate a single algorithm on a static canvas. **SysPulse** connects all core kernel subsystems through one shared **Process Control Block (PCB)** and clock pulse — so every tick simultaneously updates hardware state on an interactive **3D Motherboard**, transitions processes across the **Ready** and **Running** queues, checks memory and file locks, and outputs exact performance metrics.

---

## Key Capabilities

| Subsystem | Highlights |
|---|---|
| **3D Hardware Cockpit** | Interactive 3D motherboard (RAM slots, CPU core fan, Disk lock status), Register-style Ready Queue & Gantt timeline, live formula console, and custom process injection (`Restore Preset`, `Clear All`, per-row `Kill`) |
| **CPU Scheduling** | `FCFS`, `SJN`, `SRTF`, `Round Robin (q)`, `Priority (Non-Preemptive)`, and `Priority (Preemptive)` + 6-way side-by-side benchmark comparison |
| **Synchronization & Deadlocks** | Narrow Bridge circular file-lock monitor (`Auto-Resolve` & manual victim termination), Synchronization Lab (`No Lock` race condition vs `Mutex Lock` & `Binary Semaphore`), and Matrix Deadlock Detection & Resolution |
| **Memory Management (RAM)** | 5 fixed RAM partitions (`100–600 KB`) supporting `First Fit`, `Best Fit`, and `Worst Fit` with Internal/External Fragmentation tracking, plus an interactive `FIFO / LRU / OPT` Page Replacement Simulator |
| **File System (32-Block Disk)** | Live `Create`, `Read`, `Write Update (+Grow Blocks)`, `Delete`, and `Reset Disk` across `Contiguous`, `Linked`, and `Indexed` (`IDX`) allocation with usage, fragmentation, and access-time metrics |

---

## Project Structure

```text
SysPulse-Operating-system-Simulator/
├── .github/workflows/deploy.yml   # Automated GitHub Pages CI/CD
├── os-simulator/
│   ├── src/
│   │   ├── engine/                # Pure JS kernel simulation modules
│   │   │   ├── process.js         # PCB model, lifecycle states & workloads
│   │   │   ├── scheduler.js       # CPU scheduling & preemption logic
│   │   │   ├── memory.js          # Fit strategies & page replacement
│   │   │   ├── deadlock.js        # Cycle detection, locks & matrix recovery
│   │   │   ├── filesystem.js      # 32-block disk engine & metrics
│   │   │   ├── simulator.js       # Master tick engine
│   │   │   └── reportGenerator.js # Plain-text execution report builder
│   │   └── src/components/        # 3D Motherboard, Queue Strips & Views
│   └── docs/                      # Architecture & technical guides
└── README.md
```

---

## Getting Started

### Run Locally

```bash
cd os-simulator
npm install
npm run dev
```

Open the local URL shown in your terminal (default `http://localhost:5173`).

### Production Build (Offline Ready)

```bash
cd os-simulator
npm run build
```

Builds a self-contained static bundle in `os-simulator/dist/` that runs offline without any backend server.

---

## Tech Stack

- **UI Framework:** React 19 + Vite 6
- **Styling:** Tailwind CSS v4 (Aurora Light & Dark glass themes)
- **Motion & Icons:** Framer Motion 15, Lucide React

---

## Author

**Syed Obaid Ali** — [@obaids093-prog](https://github.com/obaids093-prog)
