import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HardDrive,
  FilePlus2,
  Trash2,
  Eye,
  PencilLine,
  AlertTriangle,
  ShieldAlert,
  RotateCcw,
} from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';
import {
  FILE_ALLOCATION_MODES,
  FILE_COLORS,
  computeFileSystemMetrics,
} from '../engine/filesystem';
import LiveOutputConsole from './LiveOutputConsole';

export default function FileSystemTab({
  state,
  metrics,
  fsState,
  processes,
  deadlockInfo,
  onChangeMode,
  onCreateFile,
  onDeleteFile,
  onReadFile,
  onWriteFile,
  onResetDisk,
  onNavigateTab,
  onOpenReport,
}) {
  const fsMetrics = computeFileSystemMetrics(fsState);

  const [newName, setNewName] = useState('report.log');
  const [newSize, setNewSize] = useState(3);
  const [newContent, setNewContent] = useState('OS file payload');
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedFileName, setSelectedFileName] = useState(
    fsState.files[0]?.name || ''
  );
  const [editContent, setEditContent] = useState('');
  const [growBlocks, setGrowBlocks] = useState(0);
  const [readOutput, setReadOutput] = useState(null);

  const selectedFile =
    fsState.files.find((f) => f.name === selectedFileName) || fsState.files[0] || null;

  const selectFileForInspect = (file) => {
    if (!file) return;
    setSelectedFileName(file.name);
    setEditContent(file.content);
  };

  const activeProcs = processes.filter((p) => p.state !== PROCESS_STATES.TERMINATED);

  const handleCreate = (e) => {
    e.preventDefault();
    const res = onCreateFile({
      name: newName,
      sizeBlocks: newSize,
      content: newContent,
    });
    if (!res.ok) {
      setErrorMsg(res.error);
    } else {
      setErrorMsg('');
      setSelectedFileName(newName.trim());
      setEditContent(newContent);
      setNewName('');
    }
  };

  const handleRead = (fileName) => {
    const res = onReadFile(fileName);
    if (res.ok) {
      setErrorMsg('');
      setSelectedFileName(fileName);
      setEditContent(res.content);
      setReadOutput({
        fileName,
        content: res.content,
        accessTimeMs: res.accessTimeMs,
      });
    }
  };

  const handleWrite = (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    const res = onWriteFile(
      selectedFile.name,
      editContent || selectedFile.content,
      growBlocks
    );
    if (!res.ok) {
      setErrorMsg(res.error);
    } else {
      setErrorMsg('');
      setGrowBlocks(0);
      setReadOutput({
        fileName: selectedFile.name,
        content: editContent || selectedFile.content,
        accessTimeMs: selectedFile.accessTimeMs,
      });
    }
  };

  return (
    <div className="flex flex-col gap-5 stage-3d">
      {/* Card 1: Disk Warehouse Cube (32 Toy Crates) */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-candy-violet border-2 border-navy-ink toy-brick flex items-center justify-center text-[#1C1917]">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-headline text-[18px] font-bold text-navy-ink">
                Disk Warehouse Cube (32 Blocks)
              </h2>
              <p className="text-xs font-bold text-light-on-surface-variant">
                Switch between Contiguous, Linked, and Indexed storage blocks
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-full bg-light-surface-container-low border-2 border-navy-ink p-1 gap-1">
              {FILE_ALLOCATION_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    onChangeMode(m.id);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    fsState.mode === m.id
                      ? 'bg-candy-mint border border-navy-ink text-[#1C1917]'
                      : 'text-light-on-surface-variant hover:text-navy-ink border border-transparent'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setReadOutput(null);
                onResetDisk();
              }}
              className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-candy-yellow border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Disk</span>
            </button>
          </div>
        </header>

        {/* 32-Block Clay Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {fsState.diskBlocks.map((block) => {
            const occupied = block.fileName !== null;
            const style = occupied ? FILE_COLORS[block.colorIdx % FILE_COLORS.length] : null;
            const isSelected = selectedFile && block.fileName === selectedFile.name;

            let blockTitle = `Block ${block.index}: Free`;
            if (occupied) {
              const linkSuffix = block.nextBlock !== null ? ` -> ${block.nextBlock}` : '';
              blockTitle = `Block ${block.index}: ${block.fileName} (${block.role})${linkSuffix}`;
            }

            let blockLabel = 'FREE';
            if (occupied) {
              if (block.role === 'INDEX') {
                blockLabel = 'IDX';
              } else if (block.nextBlock !== null) {
                blockLabel = `→${block.nextBlock}`;
              } else {
                blockLabel = block.fileName;
              }
            }

            return (
              <motion.button
                key={`${fsState.mode}-${block.index}-${block.fileName || 'free'}`}
                type="button"
                initial={{ rotateY: 60, scale: 0.88, opacity: 0.6 }}
                animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                whileHover={{ y: -3, scale: 1.04 }}
                whileTap={{ y: 2 }}
                transition={{ duration: 0.2, delay: block.index * 0.006 }}
                onClick={() => {
                  if (occupied) handleRead(block.fileName);
                }}
                title={blockTitle}
                className={`rounded-xl border-2 border-navy-ink p-2 toy-brick flex flex-col items-center justify-center gap-0.5 min-h-[54px] cursor-pointer ${
                  occupied
                    ? `${style.bg} ${style.text}`
                    : 'bg-light-surface-container-low text-light-on-surface-variant'
                } ${isSelected ? 'ring-2 ring-navy-ink ring-offset-2 ring-offset-clay-white' : ''}`}
              >
                <span className="font-mono text-xs font-bold tabular-nums">
                  {String(block.index).padStart(2, '0')}
                </span>
                <span className="font-mono text-[10px] font-bold truncate max-w-full opacity-90">
                  {blockLabel}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="rounded-xl border-2 border-clay-border bg-light-surface-container-low px-4 py-2.5 font-mono text-xs font-bold text-navy-ink">
          {fsState.lastOperationLog}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border-2 border-navy-ink bg-light-primary-container p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-primary-container">Disk Space Usage</span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {fsMetrics.usagePct}% ({fsMetrics.usedBlocks}/{fsMetrics.totalBlocks} blocks)
            </div>
          </div>
          <div className="rounded-xl border-2 border-navy-ink bg-light-secondary-container p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-secondary-container">
              File Fragmentation
            </span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {fsMetrics.fragmentationPct}%
            </div>
          </div>
          <div className="rounded-xl border-2 border-navy-ink bg-light-tertiary-container p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-tertiary-container">
              Avg Access Time
            </span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {fsMetrics.avgAccessMs} ms
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: File Operations */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-5">
        <header className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-candy-mint border-2 border-navy-ink toy-brick flex items-center justify-center text-[#1C1917]">
            <FilePlus2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-headline text-[18px] font-bold text-navy-ink">
              File Operations (Create, Read, Write, Delete)
            </h2>
            <p className="text-xs font-bold text-light-on-surface-variant">
              Create or delete files to observe disk fragmentation, or inspect/modify file contents
            </p>
          </div>
        </header>

        {errorMsg && (
          <div className="rounded-xl border-2 border-navy-ink bg-light-error-container p-3 text-xs font-mono font-bold text-light-on-error-container flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Create File */}
          <form
            onSubmit={handleCreate}
            className="rounded-2xl border-2 border-clay-border bg-light-surface-container-low p-4 flex flex-col gap-3"
          >
            <h3 className="font-headline text-sm font-bold text-navy-ink">Create New File</h3>
            <div className="grid grid-cols-2 gap-3 text-xs font-bold">
              <label className="flex flex-col gap-1">
                <span className="text-light-on-surface-variant">File Name</span>
                <input
                  type="text"
                  placeholder="notes.txt"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  className="px-2.5 py-1.5 rounded-lg bg-clay-white border-2 border-clay-border font-mono text-navy-ink"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-light-on-surface-variant">Size (Blocks 1–12)</span>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={newSize}
                  onChange={(e) => setNewSize(Number(e.target.value) || 1)}
                  required
                  className="px-2.5 py-1.5 rounded-lg bg-clay-white border-2 border-clay-border font-mono text-navy-ink"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs font-bold">
              <span className="text-light-on-surface-variant">Initial Content</span>
              <input
                type="text"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-clay-white border-2 border-clay-border font-mono text-navy-ink"
              />
            </label>

            <button
              type="submit"
              className="clay-pill mt-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-candy-mint border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Create & Allocate File</span>
            </button>
          </form>

          {/* Read / Write */}
          <form
            onSubmit={handleWrite}
            className="rounded-2xl border-2 border-clay-border bg-light-surface-container-low p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-sm font-bold text-navy-ink">
                Read / Write Inspector
              </h3>
              {selectedFile && (
                <span className="px-2 py-0.5 rounded-full bg-candy-yellow border border-navy-ink font-mono text-xs font-bold text-[#1C1917]">
                  {selectedFile.name}
                </span>
              )}
            </div>

            {selectedFile ? (
              <>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                  <label className="col-span-2 flex flex-col gap-1">
                    <span className="text-light-on-surface-variant">New Content</span>
                    <input
                      type="text"
                      value={editContent}
                      placeholder={selectedFile.content}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-clay-white border-2 border-clay-border font-mono text-navy-ink"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-light-on-surface-variant">+Grow Blocks</span>
                    <input
                      type="number"
                      min="0"
                      max="6"
                      value={growBlocks}
                      onChange={(e) => setGrowBlocks(Math.max(0, Number(e.target.value) || 0))}
                      className="px-2.5 py-1.5 rounded-lg bg-clay-white border-2 border-clay-border font-mono text-navy-ink"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRead(selectedFile.name)}
                    className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-candy-yellow border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Read</span>
                  </button>

                  <button
                    type="submit"
                    className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-candy-mint border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
                  >
                    <PencilLine className="w-3.5 h-3.5" />
                    <span>Write Update</span>
                  </button>
                </div>

                {readOutput && readOutput.fileName === selectedFile.name && (
                  <div className="rounded-xl border-2 border-clay-border bg-clay-white p-2.5 font-mono text-xs font-bold text-navy-ink">
                    Data: &quot;{readOutput.content}&quot; ({readOutput.accessTimeMs} ms)
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs font-bold text-light-on-surface-variant">
                Create a file to inspect or modify its content.
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Card 3: File Allocation Table & Locks */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[18px] font-bold text-navy-ink">
              File Allocation Table & Process Locks
            </h2>
            <p className="text-xs font-bold text-light-on-surface-variant">
              Tracks block pointers and live process read/write locks
            </p>
          </div>

          {deadlockInfo.hasDeadlock && (
            <button
              type="button"
              onClick={() => onNavigateTab('deadlock')}
              className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-candy-coral border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Deadlock Active — Open Tab 3</span>
            </button>
          )}
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b-2 border-clay-border text-light-on-surface-variant font-bold">
                <th className="py-3 px-3">File</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3">Block Chain / Index</th>
                <th className="py-3 px-3">Access</th>
                <th className="py-3 px-3">Process Locks</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-clay-border font-mono font-bold">
              {fsState.files.map((file) => {
                const style = FILE_COLORS[file.colorIdx % FILE_COLORS.length];
                const holders = activeProcs.filter((p) => p.heldFile === file.name);
                const waiters = activeProcs.filter((p) => p.neededFile === file.name);
                const hasConflict = holders.length > 0 && waiters.length > 0;

                return (
                  <tr
                    key={file.name}
                    onClick={() => selectFileForInspect(file)}
                    className="hover:bg-light-surface-container-low transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3 text-navy-ink">
                      <span className="inline-flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full border border-navy-ink ${style.dot}`} />
                        <span>{file.name}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 text-navy-ink">{file.sizeBlocks} blk</td>
                    <td className="py-3 px-3 text-light-on-surface-variant">
                      {file.indexBlock !== null
                        ? `IDX[${file.indexBlock}] → [${file.dataBlocks.join(', ')}]`
                        : file.dataBlocks.join(' → ')}
                    </td>
                    <td className="py-3 px-3 text-light-primary">{file.accessTimeMs} ms</td>
                    <td className="py-3 px-3">
                      {holders.length === 0 && waiters.length === 0 ? (
                        <span className="text-light-on-surface-variant">Unlocked</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {holders.map((p) => (
                            <span
                              key={`h-${p.id}`}
                              className="px-2 py-0.5 rounded-full bg-candy-mint border border-navy-ink text-[#1C1917] text-[10px]"
                            >
                              {p.id} holds ({p.operation})
                            </span>
                          ))}
                          {waiters.map((p) => (
                            <span
                              key={`w-${p.id}`}
                              className={`px-2 py-0.5 rounded-full border border-navy-ink text-[#1C1917] text-[10px] ${
                                hasConflict ? 'bg-candy-coral' : 'bg-candy-yellow'
                              }`}
                            >
                              {p.id} waiting
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRead(file.name);
                          }}
                          className="px-2.5 py-1 rounded-full border border-navy-ink bg-candy-yellow text-[#1C1917] cursor-pointer"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setErrorMsg('');
                            onDeleteFile(file.name);
                          }}
                          title={`Delete ${file.name}`}
                          className="p-1.5 rounded-full border border-navy-ink bg-candy-coral text-[#1C1917] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <LiveOutputConsole
        module="filesystem"
        state={state}
        metrics={metrics}
        fsState={fsState}
        onOpenReport={onOpenReport}
      />
    </div>
  );
}
