import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PRESET_SCENARIOS } from './engine/process';
import {
  createInitialState,
  stepSimulation,
  runToCompletion,
  terminateProcessById,
  resolveLiveDeadlock,
  computeMetrics,
} from './engine/simulator';
import {
  DEFAULT_FILES,
  buildFileSystemState,
  createFileOnDisk,
  deleteFileFromDisk,
  readFileFromDisk,
  writeFileOnDisk,
} from './engine/filesystem';
import ControlBar from './components/ControlBar';
import TabNavBar from './components/TabNavBar';
import OverviewTab from './components/OverviewTab';
import CpuSchedulingTab from './components/CpuSchedulingTab';
import MemoryTab from './components/MemoryTab';
import DeadlockTab from './components/DeadlockTab';
import FileSystemTab from './components/FileSystemTab';
import SchedulerComparisonModal from './components/SchedulerComparisonModal';
import AssignmentOutputModal from './components/AssignmentOutputModal';

const CONFETTI_COLORS = ['#10B981', '#F59E0B', '#EA580C', '#65A30D', '#BE185D'];

function playTone(enabled, freq = 520) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    // Ignore audio context restrictions
  }
}

export default function App() {
  const [theme, setTheme] = useState('light');
  const [soundOn, setSoundOn] = useState(true);
  const [confettiKey, setConfettiKey] = useState(0);

  const [activeTab, setActiveTab] = useState('overview');
  const [activePreset, setActivePreset] = useState('a1_benchmark');
  const [templates, setTemplates] = useState(PRESET_SCENARIOS.a1_benchmark.processes);
  const [algorithm, setAlgorithm] = useState('FCFS');
  const [memoryStrategy, setMemoryStrategy] = useState('FIRST_FIT');
  const [autoResolveDeadlock, setAutoResolveDeadlock] = useState(false);
  const [quantum, setQuantum] = useState(2);
  const [speed, setSpeed] = useState(850);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const [simState, setSimState] = useState(() =>
    createInitialState(PRESET_SCENARIOS.a1_benchmark.processes, {
      algorithm: 'FCFS',
      memoryStrategy: 'FIRST_FIT',
      autoResolveDeadlock: false,
      quantum: 2,
    })
  );

  const prevFinishedRef = useRef(false);

  const [fsState, setFsState] = useState(() =>
    buildFileSystemState(DEFAULT_FILES, 'CONTIGUOUS')
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    if (simState.isFinished && !prevFinishedRef.current && simState.time > 0) {
      setConfettiKey((k) => k + 1);
      playTone(soundOn, 740);
    }
    prevFinishedRef.current = simState.isFinished;
  }, [simState.isFinished, simState.time, soundOn]);

  const resetSimulation = useCallback(
    (
      nextTemplates = templates,
      nextAlg = algorithm,
      nextQuantum = quantum,
      nextStrategy = memoryStrategy,
      nextAutoResolve = autoResolveDeadlock
    ) => {
      setIsPlaying(false);
      prevFinishedRef.current = false;
      setSimState(
        createInitialState(nextTemplates, {
          algorithm: nextAlg,
          quantum: nextQuantum,
          memoryStrategy: nextStrategy,
          autoResolveDeadlock: nextAutoResolve,
        })
      );
    },
    [templates, algorithm, quantum, memoryStrategy, autoResolveDeadlock]
  );

  useEffect(() => {
    if (!isPlaying || simState.isFinished || simState.isDeadlockHalted) {
      if ((simState.isFinished || simState.isDeadlockHalted) && isPlaying) {
        setIsPlaying(false);
      }
      return;
    }
    const timer = setInterval(() => {
      setSimState((prev) => stepSimulation(prev));
    }, speed);
    return () => clearInterval(timer);
  }, [isPlaying, speed, simState.isFinished, simState.isDeadlockHalted]);

  const handlePresetChange = (presetKey) => {
    setActivePreset(presetKey);
    const next = PRESET_SCENARIOS[presetKey].processes;
    setTemplates(next);
    resetSimulation(next, algorithm, quantum, memoryStrategy, autoResolveDeadlock);
  };

  const handleAlgorithmChange = (algId) => {
    setAlgorithm(algId);
    resetSimulation(templates, algId, quantum, memoryStrategy, autoResolveDeadlock);
  };

  const handleMemoryStrategyChange = (strategyId) => {
    setMemoryStrategy(strategyId);
    resetSimulation(templates, algorithm, quantum, strategyId, autoResolveDeadlock);
  };

  const handleToggleAutoResolve = (enabled) => {
    setAutoResolveDeadlock(enabled);
    setSimState((prev) => ({ ...prev, autoResolveDeadlock: enabled }));
  };

  const handleQuantumChange = (nextQ) => {
    setQuantum(nextQ);
    resetSimulation(templates, algorithm, nextQ, memoryStrategy, autoResolveDeadlock);
  };

  const handleAddProcess = (proc) => {
    playTone(soundOn, 620);
    const next = [...templates, proc];
    setTemplates(next);
    resetSimulation(next, algorithm, quantum, memoryStrategy, autoResolveDeadlock);
  };

  const handleRemoveProcess = (id) => {
    const next = templates.filter((p) => p.id !== id);
    setTemplates(next);
    resetSimulation(next, algorithm, quantum, memoryStrategy, autoResolveDeadlock);
  };

  const handleRestorePreset = () => {
    const next = PRESET_SCENARIOS[activePreset].processes;
    setTemplates(next);
    resetSimulation(next, algorithm, quantum, memoryStrategy, autoResolveDeadlock);
  };

  const handleClearAllProcesses = () => {
    setTemplates([]);
    resetSimulation([], algorithm, quantum, memoryStrategy, autoResolveDeadlock);
  };

  const nextProcessId = (() => {
    const maxNum = templates.reduce((max, p) => {
      const m = /^P(\d+)$/i.exec(p.id);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    return `P${maxNum + 1}`;
  })();

  const handleChangeDiskMode = (mode) => {
    const currentTemplates = fsState.files.map((f) => ({
      name: f.name,
      sizeBlocks: f.sizeBlocks,
      content: f.content,
      accessCount: f.accessCount,
    }));
    setFsState(buildFileSystemState(currentTemplates, mode));
  };

  const handleCreateFile = (payload) => {
    const res = createFileOnDisk(fsState, payload);
    if (res.ok) {
      playTone(soundOn, 640);
      setFsState(res.state);
    }
    return res;
  };

  const handleDeleteFile = (fileName) => {
    setFsState((prev) => deleteFileFromDisk(prev, fileName));
  };

  const handleReadFile = (fileName) => {
    const res = readFileFromDisk(fsState, fileName);
    if (res.ok) setFsState(res.state);
    return res;
  };

  const handleWriteFile = (fileName, content, extraBlocks) => {
    const res = writeFileOnDisk(fsState, fileName, content, extraBlocks);
    if (res.ok) setFsState(res.state);
    return res;
  };

  const handleResetDisk = () => {
    setFsState(buildFileSystemState(DEFAULT_FILES, fsState.mode));
  };

  const metrics = computeMetrics(simState);

  return (
    <div className="min-h-screen flex flex-col p-3 gap-3 max-w-[1540px] mx-auto text-navy-ink relative">
      {/* Confetti Celebration Layer */}
      <AnimatePresence>
        {confettiKey > 0 && (
          <div
            key={confettiKey}
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
            aria-hidden="true"
          >
            {Array.from({ length: 16 }, (_, idx) => ({
              id: `conf-${confettiKey}-${idx}`,
              left: 12 + ((idx * 5.3) % 76),
              dx: (idx % 2 === 0 ? 1 : -1) * (30 + (idx % 5) * 18),
              color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
            })).map((dot) => (
              <motion.div
                key={dot.id}
                initial={{ top: '20%', left: `${dot.left}%`, opacity: 1, scale: 1 }}
                animate={{
                  top: '55%',
                  x: dot.dx,
                  rotate: 220,
                  opacity: 0,
                  scale: 0.7,
                }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                style={{ backgroundColor: dot.color }}
                className="absolute w-3 h-3 rounded-full border-2 border-navy-ink"
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <ControlBar
        time={simState.time}
        isPlaying={isPlaying}
        isFinished={simState.isFinished}
        isDeadlockHalted={simState.isDeadlockHalted}
        speed={speed}
        algorithm={algorithm}
        quantum={quantum}
        activePreset={activePreset}
        theme={theme}
        soundOn={soundOn}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onToggleSound={() => setSoundOn((s) => !s)}
        onOpenReport={() => setIsReportOpen(true)}
        onPlay={() => {
          playTone(soundOn, 520);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onStep={() => {
          playTone(soundOn, 480);
          setSimState((prev) => stepSimulation(prev));
        }}
        onInstantRun={() => {
          playTone(soundOn, 660);
          setIsPlaying(false);
          setSimState((prev) => runToCompletion(prev));
        }}
        onReset={() => resetSimulation()}
        onSpeedChange={setSpeed}
        onAlgorithmChange={handleAlgorithmChange}
        onQuantumChange={handleQuantumChange}
        onPresetChange={handlePresetChange}
      />

      <TabNavBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="flex-1 min-w-0">
        {activeTab === 'overview' && (
          <OverviewTab
            state={simState}
            metrics={metrics}
            fsState={fsState}
            theme={theme}
            isPlaying={isPlaying}
            nextProcessId={nextProcessId}
            onAddProcess={handleAddProcess}
            onTerminateProcess={(id) => {
              playTone(soundOn, 360);
              setSimState((prev) => terminateProcessById(prev, id));
            }}
            onRemoveProcess={handleRemoveProcess}
            onRestorePreset={handleRestorePreset}
            onClearAll={handleClearAllProcesses}
            onOpenReport={() => setIsReportOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'cpu' && (
          <CpuSchedulingTab
            state={simState}
            metrics={metrics}
            onTerminateProcess={(id) => {
              playTone(soundOn, 360);
              setSimState((prev) => terminateProcessById(prev, id));
            }}
            onRemoveProcess={handleRemoveProcess}
            onRestorePreset={handleRestorePreset}
            onClearAll={handleClearAllProcesses}
            onOpenCompare={() => setIsCompareOpen(true)}
            onOpenReport={() => setIsReportOpen(true)}
          />
        )}

        {activeTab === 'memory' && (
          <MemoryTab
            state={simState}
            metrics={metrics}
            memoryStrategy={memoryStrategy}
            onStrategyChange={handleMemoryStrategyChange}
            onOpenReport={() => setIsReportOpen(true)}
          />
        )}

        {activeTab === 'deadlock' && (
          <DeadlockTab
            state={simState}
            metrics={metrics}
            autoResolve={autoResolveDeadlock}
            onToggleAutoResolve={handleToggleAutoResolve}
            onResolveDeadlock={() => {
              playTone(soundOn, 700);
              setSimState((prev) => resolveLiveDeadlock(prev));
            }}
            onOpenReport={() => setIsReportOpen(true)}
          />
        )}

        {activeTab === 'filesystem' && (
          <FileSystemTab
            state={simState}
            metrics={metrics}
            fsState={fsState}
            processes={simState.processes}
            deadlockInfo={simState.deadlockInfo}
            onChangeMode={handleChangeDiskMode}
            onCreateFile={handleCreateFile}
            onDeleteFile={handleDeleteFile}
            onReadFile={handleReadFile}
            onWriteFile={handleWriteFile}
            onResetDisk={handleResetDisk}
            onNavigateTab={setActiveTab}
            onOpenReport={() => setIsReportOpen(true)}
          />
        )}
      </main>

      <SchedulerComparisonModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        templates={templates}
        quantum={quantum}
        activeAlgorithm={algorithm}
        onSelectAlgorithm={handleAlgorithmChange}
      />

      <AssignmentOutputModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        simState={simState}
        templates={templates}
        fsState={fsState}
      />
    </div>
  );
}
