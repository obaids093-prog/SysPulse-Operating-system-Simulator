# SysPulse — Operating System Simulation Tool

**SysPulse** is an interactive, real-time **Operating System Simulation Tool** built for **Operating System Concepts** (Abasyn University, Fall 2026). Every clock tick (*pulse*) drives CPU scheduling, memory allocation, deadlock checking, and file system operations inside a tactile 3D Light/Dark interface.

---

## Project Modules (All 4 Assignments Integrated)

| Module | Assignment | Implemented Features | Status |
|---|---|---|---|
| **Core Kernel & Tactile UI** | Unified Shell | Unified `Process` model, tick clock (`Play / Pause / Step / Reset`), 5-tab layout, **Light Ceramic / Dark Obsidian** theme toggle | Done |
| **1. CPU Scheduling** | Assignment 1 | FCFS, SJN, SRTF, Round Robin (`q`), Priority (Preemptive & Non-preemptive), Lifecycle Pipeline, live Gantt chart, Results Table (`CT`, `TAT`, `WT`), 6-way Comparison Modal | Done |
| **2. Memory Management** | Assignment 3 | First Fit, Best Fit, Worst Fit, Internal/External Fragmentation, Waiting Memory Queue, Paging & Segmentation translators, FIFO/LRU/OPT Page Replacement | Done |
| **3. Sync & Deadlock** | Assignment 2 | Live File-Lock Deadlock Detection & Resolution, Auto-Resolve toggle, Race Condition vs Mutex/Semaphore Lab, Banker's Algorithm & Matrix Resolution | Done |
| **4. File System** | Assignment 4 | Create/Delete/Read/Write files, Contiguous/Linked/Indexed 32-block disk map, Disk Usage %, Fragmentation %, Access Time (`ms`), Process Lock Table | Done |

---

## Tech Stack

- **Frontend:** React 19 + Vite 6
- **Styling:** Tailwind CSS v4 (Clay 3D Cream Light `#FFFBF2` + Dark Obsidian `#161412`, Mint `#34D399`, Yellow `#FACC15`, Tangerine `#FB923C`, Violet `#A78BFA`, Coral `#FB7185` — strictly zero blue)
- **Animations:** Framer Motion (`layoutId` clay bricks, floating CPU station, spinning Quantum Carousel, confetti celebration, and 3D disk flips)
- **Icons:** Lucide React

---

## Folder Structure

```text
os-simulator/
├── docs/
│   ├── 01-architecture-and-day1.md       # Plain-English engine & lifecycle walkthrough
│   ├── 02-cpu-scheduling.md              # All 6 scheduling algorithms & formulas
│   ├── 03-memory-management.md           # Fit strategies, fragmentation, paging & replacement
│   ├── 04-sync-and-deadlock.md           # Mutex/Semaphore, Banker's & Deadlock Resolution
│   ├── 05-file-system.md                 # Contiguous, Linked & Indexed allocation guide
│   └── PARTNERS_STUDY_GUIDE.md           # 10-minute team demo script & viva Q&A
├── src/
│   ├── engine/                           # Pure OS algorithms (zero UI code)
│   │   ├── process.js                    # Process Control Block, states & A1/A2/A3 presets
│   │   ├── scheduler.js                  # 6 CPU scheduling algorithms & preemption logic
│   │   ├── memory.js                     # First/Best/Worst Fit, Paging, Segmentation & FIFO/LRU/OPT
│   │   ├── deadlock.js                   # Mutex/Semaphore, Banker's, Wait-For & Matrix Resolution
│   │   ├── filesystem.js                 # 32-block disk CRUD, Contiguous/Linked/Indexed & metrics
│   │   ├── reportGenerator.js            # Assignment-style output tables & plain explanations
│   │   └── simulator.js                  # Tick engine, metrics & 6-algorithm comparison
│   ├── components/                       # Clean 5-tab Clay 3D UI
│   │   ├── ControlBar.jsx                # Floating command deck, clock, transport, report & theme
│   │   ├── Sidebar.jsx                   # 5 Subsystem tabs + slider Process Creator
│   │   ├── LiveNarrator.jsx              # ELI10/Pro live explainer + quick demos + pop quiz
│   │   ├── OverviewTab.jsx               # 3D Kernel Island, CPU Core, Carousel, Gauges & Disk
│   │   ├── CpuSchedulingTab.jsx          # Lifecycle Bar, Toy-Brick Gantt & Results Table
│   │   ├── MemoryTab.jsx                 # RAM Apartment Tower, FIFO/LRU/OPT & Translators
│   │   ├── DeadlockTab.jsx               # Narrow Bridge Deadlock, Sync Lab, Banker's & Matrix
│   │   ├── FileSystemTab.jsx             # 32-block Disk Cube, File CRUD & Lock Table
│   │   ├── AssignmentOutputModal.jsx     # Textbook-style A1–A4 output viewer, copy & download
│   │   └── SchedulerComparisonModal.jsx  # Side-by-side comparison of all 6 algorithms
│   ├── App.jsx                           # Connects clock loop, theme, tabs, and all 4 modules
│   └── index.css                         # Light Ceramic & Dark Obsidian theme variables
├── .gitignore
└── package.json
```

---

## How to Run Locally

```bash
cd os-simulator
npm install
npm run dev
```

Open the local URL printed in the terminal (usually `http://localhost:5173`).

---

## Documentation Guides

- [01 — Architecture & How the OS Engine Works](./docs/01-architecture-and-day1.md)
- [02 — CPU Scheduling Algorithms (Assignment 1)](./docs/02-cpu-scheduling.md)
- [03 — Memory Management & Page Replacement (Assignment 3)](./docs/03-memory-management.md)
- [04 — Process Synchronization & Deadlock Handling (Assignment 2)](./docs/04-sync-and-deadlock.md)
- [05 — File System Simulation (Assignment 4)](./docs/05-file-system.md)
- [Partners Study & 10-Minute Presentation Guide](./docs/PARTNERS_STUDY_GUIDE.md)
