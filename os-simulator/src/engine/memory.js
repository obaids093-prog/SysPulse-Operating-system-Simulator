/**
 * Memory Management Engine (Assignment 3)
 * Covers:
 *  1. Dynamic Block Allocation: First Fit, Best Fit, Worst Fit + Fragmentation
 *  2. Paging & Segmentation Address Translation
 *  3. Virtual Memory Page Replacement: FIFO, LRU, OPT
 */

export const MEMORY_STRATEGIES = [
  { id: 'FIRST_FIT', label: 'First Fit' },
  { id: 'BEST_FIT', label: 'Best Fit' },
  { id: 'WORST_FIT', label: 'Worst Fit' },
];

export const PAGE_REPLACEMENT_ALGOS = [
  { id: 'FIFO', label: 'FIFO (First-In, First-Out)' },
  { id: 'LRU', label: 'LRU (Least Recently Used)' },
  { id: 'OPT', label: 'OPT (Optimal)' },
];

// Default Assignment 3 reference string (20 pages, 3 frames -> FIFO:15, LRU:12, OPT:9 faults)
export const DEFAULT_REFERENCE_STRING = '7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1';

/**
 * Allocates a memory block for `process` using FIRST_FIT, BEST_FIT, or WORST_FIT.
 * Returns { nextBlocks, blockId } or null if no free block is large enough.
 */
export function allocateMemoryBlock(memoryBlocks, process, strategy = 'FIRST_FIT') {
  const candidates = memoryBlocks
    .map((b, idx) => ({ block: b, idx }))
    .filter(({ block }) => block.processId === null && block.size >= process.memoryRequired);

  if (candidates.length === 0) return null;

  let chosen = candidates[0];
  if (strategy === 'BEST_FIT') {
    chosen = [...candidates].sort((a, b) => a.block.size - b.block.size)[0];
  } else if (strategy === 'WORST_FIT') {
    chosen = [...candidates].sort((a, b) => b.block.size - a.block.size)[0];
  }

  const nextBlocks = memoryBlocks.map((b, idx) =>
    idx === chosen.idx
      ? { ...b, processId: process.id, free: b.size - process.memoryRequired }
      : b
  );

  return { nextBlocks, blockId: chosen.block.id };
}

export function releaseMemoryBlock(memoryBlocks, processId) {
  return memoryBlocks.map((b) =>
    b.processId === processId ? { ...b, processId: null, free: b.size } : b
  );
}

/**
 * Computes Internal & External Fragmentation from live blocks + waiting processes.
 * - Internal Fragmentation: unused KB inside currently allocated blocks.
 * - External Fragmentation: total free KB across unallocated blocks when at least
 *   one process is waiting for memory (none of the free blocks are big enough individually).
 */
export function computeFragmentation(memoryBlocks, waitingProcesses = []) {
  const allocated = memoryBlocks.filter((b) => b.processId !== null);
  const unallocated = memoryBlocks.filter((b) => b.processId === null);

  const internalFrag = allocated.reduce((sum, b) => sum + b.free, 0);
  const totalFreeMem = unallocated.reduce((sum, b) => sum + b.size, 0);
  const externalFrag = waitingProcesses.length > 0 ? totalFreeMem : 0;

  return { internalFrag, externalFrag, totalFreeMem };
}

/**
 * Paging Address Translation (Assignment 3 Task 5)
 * Default pageTable maps pageIndex -> frameNumber
 */
export function translatePagingAddress({
  processSize = 280,
  pageSize = 100,
  pageTable = [2, 5, 7],
  logicalAddress = 250,
}) {
  const pSize = Math.max(1, Number(processSize));
  const pgSize = Math.max(1, Number(pageSize));
  const lAddr = Number(logicalAddress);
  const numPages = Math.ceil(pSize / pgSize);
  const lastPageWaste = pSize % pgSize === 0 ? 0 : pgSize - (pSize % pgSize);

  if (lAddr < 0 || lAddr >= pSize) {
    return {
      valid: false,
      error: `Logical address ${lAddr} is outside process bounds (0–${pSize - 1}).`,
      numPages,
      lastPageWaste,
    };
  }

  const pageNumber = Math.floor(lAddr / pgSize);
  const offset = lAddr % pgSize;
  const frameNumber = pageTable[pageNumber];

  if (frameNumber === undefined || frameNumber === null || frameNumber < 0) {
    return {
      valid: false,
      error: `Page ${pageNumber} is not mapped to a frame (Page Fault).`,
      numPages,
      lastPageWaste,
      pageNumber,
      offset,
    };
  }

  return {
    valid: true,
    numPages,
    lastPageWaste,
    pageNumber,
    offset,
    frameNumber,
    physicalAddress: frameNumber * pgSize + offset,
  };
}

/**
 * Segmentation Address Translation (Assignment 3 Task 6)
 */
export function translateSegmentAddress(segments, segmentNo, offset) {
  const seg = segments.find((s) => s.id === Number(segmentNo));
  if (!seg) {
    return {
      valid: false,
      error: `Segmentation Fault: Segment ${segmentNo} does not exist.`,
    };
  }
  const off = Number(offset);
  if (off < 0 || off >= seg.limit) {
    return {
      valid: false,
      error: `Segmentation Fault: Offset ${off} exceeds limit ${seg.limit} of Segment ${seg.id}.`,
    };
  }
  return {
    valid: true,
    base: seg.base,
    limit: seg.limit,
    offset: off,
    physicalAddress: seg.base + off,
  };
}

/**
 * Parses a space/comma-separated reference string into integer page numbers.
 */
export function parseReferenceString(str) {
  return String(str)
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => !Number.isNaN(n) && n >= 0);
}

/**
 * Simulates FIFO, LRU, or OPT Page Replacement over a reference string.
 * Returns step-by-step history + fault/hit statistics.
 */
export function simulatePageReplacement(pages, frameCount = 3, algorithm = 'FIFO') {
  const capacity = Math.max(1, Math.min(8, Number(frameCount) || 3));
  const frames = [];
  const lastUsed = new Map(); // page -> last index
  const arrivalOrder = []; // queue for FIFO
  const steps = [];
  let faults = 0;
  let hits = 0;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const isHit = frames.includes(page);
    let evicted = null;

    if (isHit) {
      hits += 1;
      lastUsed.set(page, i);
    } else {
      faults += 1;
      if (frames.length < capacity) {
        frames.push(page);
        arrivalOrder.push(page);
        lastUsed.set(page, i);
      } else {
        let victimPage = frames[0];

        if (algorithm === 'FIFO') {
          victimPage = arrivalOrder.shift();
          arrivalOrder.push(page);
        } else if (algorithm === 'LRU') {
          let oldestUse = Infinity;
          for (const fPage of frames) {
            const usedAt = lastUsed.get(fPage) ?? -1;
            if (usedAt < oldestUse) {
              oldestUse = usedAt;
              victimPage = fPage;
            }
          }
        } else if (algorithm === 'OPT') {
          let farthestNext = -1;
          for (const fPage of frames) {
            const nextIdx = pages.indexOf(fPage, i + 1);
            if (nextIdx === -1) {
              victimPage = fPage;
              break;
            }
            if (nextIdx > farthestNext) {
              farthestNext = nextIdx;
              victimPage = fPage;
            }
          }
        }

        evicted = victimPage;
        const replaceIdx = frames.indexOf(victimPage);
        frames[replaceIdx] = page;
        lastUsed.set(page, i);
      }
    }

    steps.push({
      step: i + 1,
      page,
      status: isHit ? 'HIT' : 'FAULT',
      evicted,
      frames: [...frames],
    });
  }

  const total = pages.length || 1;
  return {
    algorithm,
    capacity,
    steps,
    faults,
    hits,
    hitRatio: (hits / total).toFixed(2),
    faultRatio: (faults / total).toFixed(2),
  };
}

export function comparePageReplacementAlgos(pages, frameCount = 3) {
  return PAGE_REPLACEMENT_ALGOS.map((alg) =>
    simulatePageReplacement(pages, frameCount, alg.id)
  );
}
