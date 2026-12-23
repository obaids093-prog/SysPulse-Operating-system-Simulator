/**
 * File System Simulation Engine (Assignment 4)
 * Covers:
 *  1. File Operations: Create, Delete, Read, Write
 *  2. Allocation Techniques: Contiguous, Linked, Indexed (32-block virtual disk)
 *  3. Performance Metrics: Disk Usage %, Fragmentation %, Access Time (ms)
 *  4. Integration with Process File Locks (heldFile / neededFile / operation)
 */

export const DISK_SIZE = 32;

export const FILE_ALLOCATION_MODES = [
  { id: 'CONTIGUOUS', label: 'Contiguous' },
  { id: 'LINKED', label: 'Linked' },
  { id: 'INDEXED', label: 'Indexed' },
];

export const FILE_COLORS = [
  { bar: '#10B981', bg: 'bg-process-emerald', text: 'text-[#18181B]', dot: 'bg-process-emerald' },
  { bar: '#F59E0B', bg: 'bg-process-amber', text: 'text-[#18181B]', dot: 'bg-process-amber' },
  { bar: '#EA580C', bg: 'bg-process-terracotta', text: 'text-white', dot: 'bg-process-terracotta' },
  { bar: '#65A30D', bg: 'bg-process-olive', text: 'text-[#18181B]', dot: 'bg-process-olive' },
  { bar: '#BE185D', bg: 'bg-process-plum', text: 'text-white', dot: 'bg-process-plum' },
];

export const DEFAULT_FILES = [
  { name: 'a.txt', sizeBlocks: 4, content: 'Process shared data A' },
  { name: 'b.txt', sizeBlocks: 3, content: 'Sync lock buffer B' },
  { name: 'c.txt', sizeBlocks: 4, content: 'Kernel log stream C' },
  { name: 'data.bin', sizeBlocks: 5, content: 'Binary payload block' },
];

/**
 * Allocates `sizeBlocks` on the 32-block disk using CONTIGUOUS, LINKED, or INDEXED.
 * Returns { ok, blocks, dataBlocks, indexBlock, error }
 */
function findContiguousRun(diskBlocks, size) {
  let runStart = -1;
  let runLen = 0;
  for (let i = 0; i < diskBlocks.length; i++) {
    if (diskBlocks[i].fileName === null) {
      if (runStart === -1) runStart = i;
      runLen += 1;
      if (runLen === size) return runStart;
    } else {
      runStart = -1;
      runLen = 0;
    }
  }
  return -1;
}

function allocateContiguous(next, fileEntry, size, freeCount) {
  const runStart = findContiguousRun(next, size);
  if (runStart === -1) {
    return {
      ok: false,
      error:
        freeCount >= size
          ? `External fragmentation: ${freeCount} free blocks exist, but no ${size} contiguous blocks.`
          : `Not enough disk space for ${fileEntry.name} (${size} blocks needed).`,
    };
  }

  const dataBlocks = [];
  for (let i = runStart; i < runStart + size; i++) {
    next[i] = {
      ...next[i],
      fileName: fileEntry.name,
      colorIdx: fileEntry.colorIdx,
      role: 'DATA',
      nextBlock: i < runStart + size - 1 ? i + 1 : null,
    };
    dataBlocks.push(i);
  }
  return { ok: true, diskBlocks: next, dataBlocks, indexBlock: null };
}

function allocateLinked(next, fileEntry, size, freeIndices) {
  if (freeIndices.length < size) {
    return {
      ok: false,
      error: `Not enough free blocks for ${fileEntry.name} (${size} needed, ${freeIndices.length} free).`,
    };
  }
  const chosen = freeIndices.slice(0, size);
  for (let k = 0; k < chosen.length; k++) {
    const idx = chosen[k];
    next[idx] = {
      ...next[idx],
      fileName: fileEntry.name,
      colorIdx: fileEntry.colorIdx,
      role: 'DATA',
      nextBlock: k < chosen.length - 1 ? chosen[k + 1] : null,
    };
  }
  return { ok: true, diskBlocks: next, dataBlocks: chosen, indexBlock: null };
}

function allocateIndexed(next, fileEntry, size, freeIndices) {
  if (freeIndices.length < size + 1) {
    return {
      ok: false,
      error: `Indexed allocation needs ${size + 1} blocks (1 index + ${size} data), only ${freeIndices.length} free.`,
    };
  }
  const indexBlock = freeIndices[0];
  const dataBlocks = freeIndices.slice(1, size + 1);

  next[indexBlock] = {
    ...next[indexBlock],
    fileName: fileEntry.name,
    colorIdx: fileEntry.colorIdx,
    role: 'INDEX',
    pointers: dataBlocks,
    nextBlock: null,
  };

  for (const idx of dataBlocks) {
    next[idx] = {
      ...next[idx],
      fileName: fileEntry.name,
      colorIdx: fileEntry.colorIdx,
      role: 'DATA',
      nextBlock: null,
    };
  }

  return { ok: true, diskBlocks: next, dataBlocks, indexBlock };
}

function allocateBlocksOnDisk(diskBlocks, fileEntry, mode) {
  const next = diskBlocks.map((b) => ({ ...b }));
  const size = Math.max(1, Number(fileEntry.sizeBlocks) || 1);
  const freeIndices = next
    .map((b, idx) => (b.fileName === null ? idx : -1))
    .filter((idx) => idx !== -1);

  if (mode === 'CONTIGUOUS') return allocateContiguous(next, fileEntry, size, freeIndices.length);
  if (mode === 'LINKED') return allocateLinked(next, fileEntry, size, freeIndices);
  return allocateIndexed(next, fileEntry, size, freeIndices);
}

function emptyDisk() {
  return Array.from({ length: DISK_SIZE }, (_, idx) => ({
    index: idx,
    fileName: null,
    colorIdx: -1,
    role: null,
    nextBlock: null,
    pointers: null,
  }));
}

/**
 * Builds/rebuilds the 32-block disk under the selected allocation mode.
 */
export function buildFileSystemState(fileTemplates = DEFAULT_FILES, mode = 'CONTIGUOUS') {
  let diskBlocks = emptyDisk();
  const files = [];
  const errors = [];

  fileTemplates.forEach((tpl, idx) => {
    const entry = {
      name: tpl.name,
      sizeBlocks: Math.max(1, Number(tpl.sizeBlocks) || 1),
      content: tpl.content || `Data of ${tpl.name}`,
      colorIdx: idx % FILE_COLORS.length,
      createdAt: tpl.createdAt ?? 0,
      lastAccessTimeMs: 0,
      accessCount: tpl.accessCount ?? 0,
    };

    const res = allocateBlocksOnDisk(diskBlocks, entry, mode);
    if (res.ok) {
      diskBlocks = res.diskBlocks;
      files.push({
        ...entry,
        dataBlocks: res.dataBlocks,
        indexBlock: res.indexBlock,
        accessTimeMs: estimateAccessTime(mode, res.dataBlocks),
      });
    } else {
      errors.push(res.error);
    }
  });

  return {
    mode,
    diskBlocks,
    files,
    errors,
    lastOperationLog: `Mounted 32-block disk using ${mode} allocation (${files.length} file(s)).`,
  };
}

/**
 * Estimates simulated disk access time (ms) based on allocation scheme & block scatter.
 */
export function estimateAccessTime(mode, dataBlocks) {
  if (!dataBlocks || dataBlocks.length === 0) return 0;
  if (mode === 'CONTIGUOUS') {
    // 1 initial seek (4ms) + sequential read (0.8ms per block)
    return Number((4 + dataBlocks.length * 0.8).toFixed(1));
  }
  if (mode === 'INDEXED') {
    // Index read (2ms) + direct block access (1.2ms per block)
    return Number((2 + dataBlocks.length * 1.2).toFixed(1));
  }
  // LINKED: pointer chase per block hop
  let hops = 0;
  for (let i = 1; i < dataBlocks.length; i++) {
    hops += Math.abs(dataBlocks[i] - dataBlocks[i - 1]) > 1 ? 2.5 : 1.0;
  }
  return Number((4 + hops + dataBlocks.length * 0.9).toFixed(1));
}

/**
 * Creates a new file on the live disk (preserving existing block positions, so
 * delete + create realistically demonstrates fragmentation!).
 */
export function createFileOnDisk(fsState, { name, sizeBlocks, content }) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return { ok: false, error: 'File name is required.', state: fsState };
  if (fsState.files.some((f) => f.name === cleanName)) {
    return { ok: false, error: `File "${cleanName}" already exists.`, state: fsState };
  }

  const colorIdx = fsState.files.length % FILE_COLORS.length;
  const entry = {
    name: cleanName,
    sizeBlocks: Math.max(1, Math.min(16, Number(sizeBlocks) || 2)),
    content: content || `Contents of ${cleanName}`,
    colorIdx,
    createdAt: Date.now(),
    accessCount: 0,
  };

  const res = allocateBlocksOnDisk(fsState.diskBlocks, entry, fsState.mode);
  if (!res.ok) {
    return { ok: false, error: res.error, state: fsState };
  }

  const accessTimeMs = estimateAccessTime(fsState.mode, res.dataBlocks);
  const newFile = {
    ...entry,
    dataBlocks: res.dataBlocks,
    indexBlock: res.indexBlock,
    accessTimeMs,
  };

  return {
    ok: true,
    state: {
      ...fsState,
      diskBlocks: res.diskBlocks,
      files: [...fsState.files, newFile],
      lastOperationLog: `Created "${cleanName}" (${entry.sizeBlocks} blocks, ${fsState.mode}) — Access est: ${accessTimeMs} ms`,
    },
  };
}

/**
 * Deletes a file and frees all its disk blocks (creating free holes).
 */
export function deleteFileFromDisk(fsState, fileName) {
  const target = fsState.files.find((f) => f.name === fileName);
  if (!target) return fsState;

  const nextBlocks = fsState.diskBlocks.map((b) =>
    b.fileName === fileName
      ? { ...b, fileName: null, colorIdx: -1, role: null, nextBlock: null, pointers: null }
      : b
  );

  return {
    ...fsState,
    diskBlocks: nextBlocks,
    files: fsState.files.filter((f) => f.name !== fileName),
    lastOperationLog: `Deleted "${fileName}" — freed ${
      target.dataBlocks.length + (target.indexBlock !== null ? 1 : 0)
    } disk block(s).`,
  };
}

/**
 * Reads a file's content & updates access count/time.
 */
export function readFileFromDisk(fsState, fileName) {
  const target = fsState.files.find((f) => f.name === fileName);
  if (!target) return { ok: false, error: `File "${fileName}" not found.`, state: fsState };

  const files = fsState.files.map((f) =>
    f.name === fileName ? { ...f, accessCount: f.accessCount + 1 } : f
  );

  return {
    ok: true,
    content: target.content,
    accessTimeMs: target.accessTimeMs,
    state: {
      ...fsState,
      files,
      lastOperationLog: `Read "${fileName}" (${target.dataBlocks.length} blocks) in ${target.accessTimeMs} ms.`,
    },
  };
}

/**
 * Writes/updates content of an existing file (optionally growing blocks if requested).
 */
export function writeFileOnDisk(fsState, fileName, newContent, extraBlocks = 0) {
  const target = fsState.files.find((f) => f.name === fileName);
  if (!target) return { ok: false, error: `File "${fileName}" not found.`, state: fsState };

  if (extraBlocks <= 0) {
    const files = fsState.files.map((f) =>
      f.name === fileName
        ? { ...f, content: newContent, accessCount: f.accessCount + 1 }
        : f
    );
    return {
      ok: true,
      state: {
        ...fsState,
        files,
        lastOperationLog: `Wrote "${fileName}" in place (${target.accessTimeMs} ms).`,
      },
    };
  }

  // Re-allocate with larger size
  const freedState = deleteFileFromDisk(fsState, fileName);
  const grown = createFileOnDisk(freedState, {
    name: fileName,
    sizeBlocks: target.sizeBlocks + extraBlocks,
    content: newContent,
  });
  if (!grown.ok) return { ok: false, error: grown.error, state: fsState };

  return {
    ok: true,
    state: {
      ...grown.state,
      lastOperationLog: `Wrote & grew "${fileName}" to ${target.sizeBlocks + extraBlocks} blocks.`,
    },
  };
}

/**
 * Computes live disk metrics: usedBlocks, freeBlocks, usagePct, fragmentationPct, avgAccessMs
 */
function countFreeIslands(diskBlocks) {
  let freeIslands = 0;
  let inFree = false;
  for (const b of diskBlocks) {
    if (b.fileName === null && !inFree) {
      freeIslands += 1;
      inFree = true;
    } else if (b.fileName !== null) {
      inFree = false;
    }
  }
  return freeIslands;
}

function computeLinkedScatterPct(files) {
  let nonAdjacentHops = 0;
  let totalLinks = 0;
  for (const f of files) {
    for (let i = 1; i < f.dataBlocks.length; i++) {
      totalLinks += 1;
      if (Math.abs(f.dataBlocks[i] - f.dataBlocks[i - 1]) > 1) {
        nonAdjacentHops += 1;
      }
    }
  }
  return totalLinks > 0 ? Number(((nonAdjacentHops / totalLinks) * 100).toFixed(1)) : 0;
}

export function computeFileSystemMetrics(fsState) {
  const usedBlocks = fsState.diskBlocks.filter((b) => b.fileName !== null).length;
  const freeBlocks = DISK_SIZE - usedBlocks;
  const usagePct = Math.round((usedBlocks / DISK_SIZE) * 100);

  let fragmentationPct = 0;
  if (fsState.mode === 'CONTIGUOUS') {
    const freeIslands = countFreeIslands(fsState.diskBlocks);
    fragmentationPct =
      freeIslands > 1 && freeBlocks > 0
        ? Number((((freeIslands - 1) / DISK_SIZE) * 100).toFixed(1))
        : 0;
  } else if (fsState.mode === 'LINKED') {
    fragmentationPct = computeLinkedScatterPct(fsState.files);
  }

  const avgAccessMs =
    fsState.files.length > 0
      ? Number(
          (
            fsState.files.reduce((sum, f) => sum + f.accessTimeMs, 0) /
            fsState.files.length
          ).toFixed(1)
        )
      : 0;

  return {
    usedBlocks,
    freeBlocks,
    totalBlocks: DISK_SIZE,
    usagePct,
    fragmentationPct,
    avgAccessMs,
    fileCount: fsState.files.length,
  };
}
