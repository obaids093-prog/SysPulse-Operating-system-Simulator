# Module 3 Guide: Synchronization & Deadlock (Assignment 2)

This guide explains how **Process Synchronization** and **Deadlock Handling** work in `src/engine/deadlock.js`, `src/engine/simulator.js`, and the **3. Deadlock & Sync** tab (`src/components/DeadlockTab.jsx`).

---

## 1. Live File Deadlock Detection & Resolution

Every process can hold one file (`heldFile`) and request another (`neededFile`). On every clock tick, `detectLiveFileDeadlock()` builds a **Wait-For Graph**:

- Example (`A2: Circular File Deadlock` preset):
  - `P1` holds `a.txt` and needs `b.txt`
  - `P2` holds `b.txt` and needs `a.txt`
- Because `P1 → P2 → P1` forms a cycle, both processes are moved to `BLOCKED_DEADLOCK` (Coral Red `#DC2626`).

### Resolving the Deadlock (`resolveLiveDeadlock`)
1. `pickDeadlockVictim()` chooses the deadlocked process holding the most resources.
2. That victim process is terminated (`TERMINATED`), freeing its **file lock** and **RAM block**.
3. Any unblocked peer (`P2`) moves back to `READY` and completes normally.

---

## 2. Synchronization Lab: Race Condition vs Mutex vs Semaphore

In `simulateSharedCounter(mode)`, two threads (`P1` and `P2`) each add `1` to a shared counter `1,000,000` times (`Expected = 2,000,000`):

- **No Lock (`NONE`):** Both threads read/write at the same time, losing updates (**Race Condition**).
- **Mutex Lock (`MUTEX`):** Only one thread enters the critical section at a time → exact **`2,000,000`**.
- **Binary Semaphore (`SEMAPHORE`, initial value `1`):** Uses `sem_wait()` and `sem_post()` → exact **`2,000,000`**.

---

## 3. Banker's Algorithm (`runBankersAlgorithm`)

Checks whether the system is in a **Safe State** before granting resources:
1. Compute `Need[i][j] = Max[i][j] - Allocation[i][j]`.
2. Start with `Work = Available`.
3. Repeatedly pick an unfinished process whose `Need <= Work`, add its `Allocation` back to `Work`, and record it.
4. For the Assignment 2 dataset (`5 processes`, `Available = [3, 3, 2]`):
   - **Safe Sequence:** `P2 → P4 → P5 → P1 → P3`.

---

## 4. Matrix Deadlock Detection & Resolution (`runDeadlockDetectionAndResolution`)

Uses `Allocation`, `Request`, and `Available`:
- Processes whose `Request <= Work` can finish and return their resources.
- Any process left unfinished at the end is deadlocked (`P1` and `P2`).
- Terminating `P1` frees `[1, 0, 0]` into `Available`, after which `P2` can finish and **no deadlock remains**.
