# Module 2 Guide: Memory Management (Assignment 3)

This guide explains how **Memory Management** works in `src/engine/memory.js` and the **2. Memory** tab (`src/components/MemoryTab.jsx`). You can use this exact breakdown to explain the module during your presentation.

---

## 1. Dynamic Memory Allocation (First Fit, Best Fit, Worst Fit)

SysPulse manages 5 RAM blocks (`B1: 100 KB`, `B2: 500 KB`, `B3: 200 KB`, `B4: 300 KB`, `B5: 600 KB`). Whenever a process arrives, `allocateMemoryBlock()` tries to assign one free block:

| Strategy | Rule | Advantage / Trade-off |
|---|---|---|
| **First Fit** | Picks the **first** free block big enough (`size >= needed`) | Fast, simple |
| **Best Fit** | Picks the **smallest** free block that fits | Wastes the least internal space |
| **Worst Fit** | Picks the **largest** free block | Leaves larger leftover blocks, though can fragment big spaces |

### What If No Block Is Big Enough?
- The process enters **`WAITING_MEMORY`** (amber pill).
- As soon as a running process finishes (`TERMINATED`), `releaseMemoryBlock()` frees its RAM block, and waiting processes automatically wake up on the next tick.

### Fragmentation Formulas
- **Internal Fragmentation:** Unused KB *inside* allocated blocks (`block.size - process.memoryRequired`).
- **External Fragmentation:** Free KB in unallocated blocks when a waiting process cannot fit in any single free block.

---

## 2. Virtual Memory & Page Replacement (FIFO, LRU, OPT)

When a process accesses virtual pages in `simulatePageReplacement()`:

- **Page Hit:** The requested page is already in a RAM frame.
- **Page Fault:** The page is not in RAM. If frames are full, one page is evicted:
  1. **FIFO (First-In, First-Out):** Evicts the page that entered RAM earliest.
  2. **LRU (Least Recently Used):** Evicts the page that has not been used for the longest time.
  3. **OPT (Optimal):** Looks ahead in the reference string and evicts the page that will not be used for the longest time in the future.

### Assignment 3 Benchmark Check
With the 20-page reference string `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1` and **3 frames**:

| Algorithm | Page Faults | Page Hits | Hit Ratio |
|---|---|---|---|
| **FIFO** | 15 | 5 | 0.25 |
| **LRU** | 12 | 8 | 0.40 |
| **OPT** | **9** | **11** | **0.55** |

---

## 3. Paging & Segmentation Translation

- **Paging (`translatePagingAddress`):**
  - `Page Number = Math.floor(logicalAddress / pageSize)`
  - `Offset = logicalAddress % pageSize`
  - `Physical Address = frameNumber * pageSize + offset`
  - Example: `logicalAddress = 250`, `pageSize = 100`, `pageTable = [2, 5, 7]` → Page `2` (Frame `7`), Offset `50` → **Physical `750`**.
- **Segmentation (`translateSegmentAddress`):**
  - Checks `offset < segment.limit`.
  - If valid: `Physical Address = segment.base + offset`.
  - If `offset >= limit` or segment doesn't exist → **Segmentation Fault**.
