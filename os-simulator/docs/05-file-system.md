# Module 4 Guide: File System Simulation (Assignment 4)

This guide explains how the **File System** works in `src/engine/filesystem.js` and the **4. File System** tab (`src/components/FileSystemTab.jsx`).

---

## 1. Virtual 32-Block Disk & Operations

SysPulse simulates a **32-block disk** (`00` to `31`) supporting all 4 basic file operations:

- **Create (`createFileOnDisk`):** Allocates the requested number of blocks using the active allocation method.
- **Delete (`deleteFileFromDisk`):** Frees all data (and index) blocks belonging to the file, leaving free holes on disk.
- **Read (`readFileFromDisk`):** Reads the file's data and logs its estimated disk access time (`ms`).
- **Write (`writeFileOnDisk`):** Updates file content in place or grows the file onto additional blocks.

---

## 2. Three File Allocation Techniques

| Technique | How Blocks Are Stored | Pros & Cons |
|---|---|---|
| **Contiguous** | All blocks of a file sit side-by-side (`0 → 1 → 2 → 3`) | Fastest sequential read, but deleting & creating files causes **External Fragmentation** |
| **Linked** | Any free blocks anywhere on disk, chained by `nextBlock` pointers | Zero external fragmentation, but slower access due to pointer hops |
| **Indexed** | Uses 1 **Index Block (`IDX`)** storing a list of all data block numbers | Direct random access without external fragmentation, uses 1 extra block per file |

---

## 3. Performance Metrics & Deadlock Link

- **Disk Space Usage %:** `(Used Blocks / 32) × 100`.
- **File Fragmentation %:** Tracks free-space islands (Contiguous) or non-adjacent block hops (Linked/Indexed).
- **Avg Access Time (`ms`):** Simulated seek + transfer time across all files.
- **Process Locks:** The File Allocation Table shows which running or blocked processes currently **hold** or **wait on** each file, linking directly to **3. Deadlock & Sync** whenever a conflict occurs.
