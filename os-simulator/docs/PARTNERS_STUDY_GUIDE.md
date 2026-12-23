# SysPulse — Partners Study & Presentation Guide (10-Minute Team Demo)

This guide is written so **all 4 group members** can understand the whole project in 10 minutes without reading complex code, and run a smooth live presentation for **Ms. Naveen Ahmed**.

---

## 0. How to Start the App & Get Assignment Output

1. Open terminal in `os-simulator/`:
   ```bash
   npm run dev
   ```
2. Open `http://localhost:5173` in your browser.
3. **Important Buttons in Top Bar:**
   - **Play / Pause / Step / Run All / Reset:** Run continuously, move 1 tick at a time (`Step`), or finish immediately (`Run All`).
   - **Preset Dropdown:** Quickly switch between `A1`, `A2`, and `A3` sample workloads.
   - **Report** (dark button in top-right): Generates clean assignment-style tables, ASCII Gantt charts, and plain explanations for **A1, A2, A3, A4, or All 4 Modules**, with **Copy Output** and **Download `.txt`** buttons.

---

## 1. Team Division (1 Module Per Partner)

| Partner | Roll No | Module Owned | Tab to Open |
|---|---|---|---|
| **Syed Obaid Ali** | 9321 | Project Overview + **CPU Scheduling (A1)** | `Overview` & `1. CPU Scheduling` |
| **Huzaifa Masood** | 9331 | **Memory Management (A3)** | `2. Memory` |
| **Hassan Naeem** | 9604 | **Synchronization & Deadlock (A2)** | `3. Deadlock & Sync` |
| **Muhammad Anas** | 9688 | **File System Simulation (A4)** + Integration | `4. File System` & `Output Report` |

---

## 2. Two-Minute Live Demo Script (What Each Partner Does & Says)

### Partner 1: Syed Obaid Ali — Overview & CPU Scheduling (Assignment 1)
- **What to explain in 1 line:** *"SysPulse connects CPU, Memory, Deadlocks, and Disk under one shared clock. Every tick is one pulse of the OS."*
- **Live Clicks:**
  1. Start on `Overview`, select Preset **`A1: Convoy & Scheduling Benchmark`**, and click **Play**. Point out the floating **CPU Core Station**, **Ready Queue Stop**, and **Toy-Brick Gantt Timeline**.
  2. Switch to **`1. CPU Scheduling`** and click **Compare All 6**.
  3. Show that **`SRTF` wins with `Avg WT = 3.75 ms`**, whereas **`FCFS` has `5.50 ms`** (Convoy Effect) and **`Round Robin (q=2)` has `6.50 ms`** (fair turns, more switches).
- **Formulas to remember if asked:**
  - `TAT = Completion Time - Arrival Time`
  - `WT = TAT - Burst Time`
  - `Throughput = Completed Processes / Total Time`

---

### Partner 2: Huzaifa Masood — Memory Management (Assignment 3)
- **What to explain in 1 line:** *"Before a process can enter the Ready Queue, it must fit into one of the 5 RAM rooms (`B1–B5`)."*
- **Live Clicks:**
  1. Select Preset **`A3: Memory Wait & Release`** from the top bar and open **`2. Memory (RAM)`**.
  2. Switch to **First Fit**, press **Step** once (`T = 1`) — show `P4 (426 KB)` waiting in the **Memory Waiting Room** because `B2 (500)` was taken by `P1`.
  3. Click **Best Fit** and press **Step** once (`T = 1`) — show all 4 processes fit immediately (`0 waiting`) with minimal internal fragmentation!
  4. Scroll to **Page Replacement Simulator** — show the 20-page reference string gives **`FIFO: 15 faults`**, **`LRU: 12 faults`**, **`OPT: 9 faults`**.
  5. Show **Paging (`250 -> Physical 750`)** and **Segmentation (`(2, 320) -> Segmentation Fault`)**.

---

### Partner 3: Hassan Naeem — Synchronization & Deadlock (Assignment 2)
- **What to explain in 1 line:** *"When two processes hold one file each and wait for the other's file, they freeze in a circular wait until we detect and resolve it."*
- **Live Clicks:**
  1. Select Preset **`A2: Circular File Deadlock`** from the top bar and open **`3. Deadlock & Sync`**.
  2. Press **Play** — at `T = 5`, `P1` (holds `a.txt`, needs `b.txt`) and `P2` (holds `b.txt`, needs `a.txt`) collide on the **Narrow Bridge** (`CIRCULAR WAIT!`) and simulation halts safely.
  3. Click **Resolve Deadlock Now** — `P1` is terminated, freeing `a.txt` and RAM, so `P2` finishes cleanly!
  4. Scroll to **Synchronization Lab**: click **No Lock (Race)** (`< 2,000,000`, lost updates), then **Mutex Lock** and **Semaphore (1)** (`2,000,000` exact).
  5. Scroll to **Banker's Algorithm**: show `Available [3, 3, 2]` gives **SAFE STATE** (`P2 -> P4 -> P1 -> P3 -> P5`), and changing `Available` to `[0, 0, 0]` turns it **UNSAFE**.

---

### Partner 4: Muhammad Anas — File System & Assignment Output (Assignment 4)
- **What to explain in 1 line:** *"Processes access files stored across a 32-block virtual disk using Contiguous, Linked, or Indexed allocation."*
- **Live Clicks:**
  1. Open **`4. File System`**.
  2. Click **Contiguous**, then **Linked** (show `->` block pointers), then **Indexed** (show `IDX` index block).
  3. In **Contiguous** mode, delete `b.txt` and try creating a `10`-block file — show the **External Fragmentation** warning, then switch to **Linked** and create it cleanly.
  4. Click any file to **Read** or **Write Update**, pointing out **Disk Usage %**, **Fragmentation %**, and **Avg Access Time (ms)**.
  5. Click **Output Report** in the top bar and show **All 4 Modules** / **A4: File System** textbook output ready for submission!

---

## 3. Quick Viva Q&A

- **Q: Why is the project named `SysPulse`?**
  - *"Sys stands for Operating System, and Pulse represents the real-time clock ticks — like a heartbeat — where every pulse triggers CPU scheduling, memory allocation, deadlock checking, and file operations."*
- **Q: How are all 4 assignments connected and not just separate screens?**
  - *"Every process created has Burst/Priority (A1), Memory KB (A3), Held/Needed Files (A2), and File locks on the 32-block Disk (A4). One shared `stepSimulation()` clock drives all four together."*
- **Q: Which CPU scheduling algorithm gave the lowest waiting time?**
  - *"SRTF (`3.75 ms`), because it is preemptive and always runs the process with the smallest remaining burst time."*
- **Q: Which page replacement algorithm is optimal and why isn't it used in real OSes?**
  - *"OPT (`9` faults), because it looks into the future reference string—which a real OS cannot know in advance, so real systems approximate it with LRU (`12` faults)."*
