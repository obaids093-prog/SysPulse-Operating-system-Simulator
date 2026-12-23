import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MemoryStick,
  Layers,
  Play,
  RotateCcw,
  BellRing,
} from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';
import {
  MEMORY_STRATEGIES,
  PAGE_REPLACEMENT_ALGOS,
  DEFAULT_REFERENCE_STRING,
  parseReferenceString,
  simulatePageReplacement,
  comparePageReplacementAlgos,
} from '../engine/memory';
import LiveOutputConsole from './LiveOutputConsole';

export default function MemoryTab({ state, metrics, memoryStrategy, onStrategyChange, onOpenReport }) {
  const waitingProcs = state.processes.filter(
    (p) => p.state === PROCESS_STATES.WAITING_MEMORY
  );

  // Page Replacement state
  const [refInput, setRefInput] = useState(DEFAULT_REFERENCE_STRING);
  const [frameCount, setFrameCount] = useState(3);
  const [pageAlgo, setPageAlgo] = useState('FIFO');
  const [visibleSteps, setVisibleSteps] = useState(20);

  const parsedPages = useMemo(() => parseReferenceString(refInput), [refInput]);
  const replacementResult = useMemo(
    () => simulatePageReplacement(parsedPages, frameCount, pageAlgo),
    [parsedPages, frameCount, pageAlgo]
  );
  const replacementComparison = useMemo(
    () => comparePageReplacementAlgos(parsedPages, frameCount),
    [parsedPages, frameCount]
  );

  const shownSteps = replacementResult.steps.slice(
    0,
    Math.min(visibleSteps, replacementResult.steps.length)
  );
  const latestStep = shownSteps[shownSteps.length - 1];

  return (
    <div className="flex flex-col gap-5 stage-3d">
      {/* Card 1: RAM Apartment Tower (First/Best/Worst Fit + Fragmentation) */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-candy-tangerine border-2 border-navy-ink toy-brick flex items-center justify-center text-[#1C1917]">
              <MemoryStick className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-headline text-[18px] font-bold text-navy-ink">
                RAM Apartment Tower (Dynamic Blocks)
              </h2>
              <p className="text-xs font-bold text-light-on-surface-variant">
                Each block is a RAM room — compare First Fit, Best Fit, and Worst Fit live
              </p>
            </div>
          </div>

          <div className="inline-flex items-center rounded-full bg-light-surface-container-low border-2 border-navy-ink p-1 gap-1">
            {MEMORY_STRATEGIES.map((strat) => (
              <button
                key={strat.id}
                type="button"
                onClick={() => onStrategyChange(strat.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  memoryStrategy === strat.id
                    ? 'bg-candy-mint border border-navy-ink text-[#1C1917]'
                    : 'text-light-on-surface-variant hover:text-navy-ink border border-transparent'
                }`}
              >
                {strat.label}
              </button>
            ))}
          </div>
        </header>

        {/* RAM Apartment Rooms */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {state.memoryBlocks.map((block) => {
            const owner = state.processes.find((p) => p.id === block.processId);
            const used = block.size - block.free;
            const usedPct = Math.round((used / block.size) * 100);

            return (
              <motion.div
                key={block.id}
                whileHover={{ y: -3 }}
                className={`rounded-2xl border-2 border-navy-ink p-4 toy-brick flex flex-col justify-between gap-3 ${
                  owner ? owner.color.bg : 'bg-light-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between text-[#1C1917]">
                  <span className="font-mono text-sm font-bold">{block.id}</span>
                  <span className="font-mono text-xs font-bold opacity-80">{block.size} KB</span>
                </div>

                <div className="h-3 w-full rounded-full bg-clay-white border border-navy-ink overflow-hidden flex">
                  <motion.div
                    className="h-full"
                    style={{ backgroundColor: owner ? owner.color.bar : '#EAE0C8' }}
                    animate={{ width: `${usedPct}%` }}
                    transition={{ duration: 0.25 }}
                  />
                </div>

                {owner ? (
                  <div className="text-xs font-mono font-bold space-y-0.5 text-[#1C1917]">
                    <div>
                      {owner.id} ({used} KB)
                    </div>
                    <div className="text-[11px] opacity-80">Frag: {block.free} KB</div>
                  </div>
                ) : (
                  <div className="text-xs font-mono font-bold text-light-on-surface-variant">
                    FREE ({block.size} KB)
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Waiting for Memory Queue */}
        <div className="rounded-xl border-2 border-clay-border bg-light-surface-container-low p-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-navy-ink">Memory Waiting Room</span>
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {waitingProcs.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-candy-yellow border-2 border-navy-ink font-mono text-xs font-bold text-[#1C1917]"
                >
                  {p.id} ({p.memoryRequired} KB)
                </motion.span>
              ))}
            </AnimatePresence>
            {waitingProcs.length === 0 && (
              <span className="text-xs font-bold text-light-on-surface-variant">
                All arrived processes fit in RAM!
              </span>
            )}
          </div>
        </div>

        {/* 3 Stat Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-light-primary-container border-2 border-navy-ink rounded-xl p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-primary-container">RAM Utilization</span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {metrics.memUtil}% ({metrics.usedMem}/{metrics.totalMem} KB)
            </div>
          </div>
          <div className="bg-light-secondary-container border-2 border-navy-ink rounded-xl p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-secondary-container">
              Internal Fragmentation
            </span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {metrics.internalFrag} KB
            </div>
          </div>
          <div className="bg-light-tertiary-container border-2 border-navy-ink rounded-xl p-4 toy-brick">
            <span className="text-xs font-bold text-light-on-tertiary-container">
              External Fragmentation
            </span>
            <div className="font-mono text-[18px] font-bold text-navy-ink mt-1 tabular-nums">
              {metrics.externalFrag} KB
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Virtual Memory & Page Replacement (FIFO, LRU, OPT) */}
      <section className="bg-clay-white border-2 border-clay-border rounded-2xl p-6 clay-card flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-candy-violet border-2 border-navy-ink toy-brick flex items-center justify-center text-[#1C1917]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-headline text-[18px] font-bold text-navy-ink">
                Page Replacement Simulator
              </h2>
              <p className="text-xs font-bold text-light-on-surface-variant">
                Page faults ring the doorbell! Compare FIFO, LRU, and Optimal (OPT)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {latestStep && (
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 border-navy-ink font-mono text-xs font-bold text-[#1C1917] ${
                  latestStep.status === 'HIT' ? 'bg-candy-mint' : 'bg-candy-coral'
                }`}
              >
                <BellRing className="w-3.5 h-3.5" />
                Page {latestStep.page}: {latestStep.status}
              </span>
            )}
            <button
              type="button"
              onClick={() =>
                setVisibleSteps((s) =>
                  s >= parsedPages.length ? 1 : Math.min(parsedPages.length, s + 1)
                )
              }
              className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-candy-mint border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{visibleSteps >= parsedPages.length ? 'Restart Step' : 'Step +1'}</span>
            </button>
            <button
              type="button"
              onClick={() => setVisibleSteps(parsedPages.length)}
              className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-candy-yellow border-2 border-navy-ink text-xs font-bold text-[#1C1917] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Show All</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <label className="md:col-span-6 flex flex-col gap-1">
            <span className="text-xs font-bold text-light-on-surface-variant">
              Reference String (space-separated pages)
            </span>
            <input
              type="text"
              value={refInput}
              onChange={(e) => {
                setRefInput(e.target.value);
                setVisibleSteps(parseReferenceString(e.target.value).length || 1);
              }}
              className="px-3 py-2 rounded-xl bg-light-surface-container-low border-2 border-clay-border font-mono text-xs text-navy-ink focus:border-navy-ink focus:outline-none"
            />
          </label>

          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="text-xs font-bold text-light-on-surface-variant">Frames (1–6)</span>
            <input
              type="number"
              min="1"
              max="6"
              value={frameCount}
              onChange={(e) => setFrameCount(Math.max(1, Math.min(6, Number(e.target.value) || 3)))}
              className="px-3 py-2 rounded-xl bg-light-surface-container-low border-2 border-clay-border font-mono text-xs text-navy-ink focus:border-navy-ink focus:outline-none"
            />
          </label>

          <label className="md:col-span-4 flex flex-col gap-1">
            <span className="text-xs font-bold text-light-on-surface-variant">Algorithm</span>
            <select
              value={pageAlgo}
              onChange={(e) => setPageAlgo(e.target.value)}
              className="px-3 py-2 rounded-xl bg-light-surface-container-low border-2 border-clay-border text-xs font-bold text-navy-ink focus:border-navy-ink focus:outline-none cursor-pointer"
            >
              {PAGE_REPLACEMENT_ALGOS.map((alg) => (
                <option key={alg.id} value={alg.id}>
                  {alg.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 3D Toy-Brick Page Replacement Columns */}
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-2 min-w-full">
            {shownSteps.map((st) => {
              const isHit = st.status === 'HIT';
              return (
                <motion.div
                  key={`${pageAlgo}-${st.step}`}
                  initial={{ opacity: 0, rotateY: 50, scale: 0.9 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className={`min-w-[56px] rounded-xl border-2 border-navy-ink p-2 toy-brick flex flex-col items-center gap-1.5 ${
                    isHit ? 'bg-light-primary-container' : 'bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-navy-ink">{st.page}</span>

                  <div className="w-full flex flex-col gap-1">
                    {Array.from({ length: replacementResult.capacity }, (_, slot) => ({
                      slotId: `slot-${slot}`,
                      value: st.frames[slot],
                    })).map((frameCell) => (
                      <div
                        key={`${pageAlgo}-${st.step}-${frameCell.slotId}`}
                        className="h-6 rounded-lg bg-clay-white border border-navy-ink flex items-center justify-center font-mono text-xs font-bold text-navy-ink"
                      >
                        {frameCell.value !== undefined ? frameCell.value : '—'}
                      </div>
                    ))}
                  </div>

                  <span
                    className={`px-1.5 py-0.5 rounded-full border border-navy-ink text-[10px] font-mono font-bold text-[#1C1917] ${
                      isHit ? 'bg-candy-mint' : 'bg-candy-yellow'
                    }`}
                  >
                    {st.status}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Comparison Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {replacementComparison.map((item) => {
            const isActive = item.algorithm === pageAlgo;
            return (
              <button
                key={item.algorithm}
                type="button"
                onClick={() => setPageAlgo(item.algorithm)}
                className={`text-left rounded-2xl border-2 border-navy-ink p-4 toy-brick transition-colors cursor-pointer ${
                  isActive ? 'bg-candy-mint text-[#1C1917]' : 'bg-light-surface-container-low text-navy-ink'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-headline text-sm font-bold">{item.algorithm}</span>
                  <span className="font-mono text-xs font-bold">Hit Ratio: {item.hitRatio}</span>
                </div>
                <div className="mt-2 flex items-center gap-4 font-mono text-xs font-bold">
                  <span>Faults: {item.faults}</span>
                  <span>Hits: {item.hits}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <LiveOutputConsole module="memory" state={state} metrics={metrics} onOpenReport={onOpenReport} />
    </div>
  );
}
