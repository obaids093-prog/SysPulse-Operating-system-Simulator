import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Cpu, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { PROCESS_STATES } from '../engine/process';

function buildExplanation(state) {
  const { time, isFinished, isDeadlockHalted, processes, algorithm, deadlockInfo, logs } = state;
  const readyCount = processes.filter((p) => p.state === PROCESS_STATES.READY).length;
  const waitingMem = processes.filter((p) => p.state === PROCESS_STATES.WAITING_MEMORY);
  const running = processes.find((p) => p.state === PROCESS_STATES.RUNNING);

  if (processes.length === 0) {
    return {
      tone: 'neutral',
      title: 'QUEUE EMPTY',
      text: 'No processes loaded. Add a process below or select a Preset from the top bar.',
    };
  }

  if (isDeadlockHalted || deadlockInfo?.hasDeadlock) {
    return {
      tone: 'error',
      title: `DEADLOCK HALT AT T=${time}`,
      text: `${deadlockInfo.deadlockedIds.join(' & ')} are holding each other's files. Click Kill on one process in the table or open "3. Deadlock & Sync" to resolve.`,
    };
  }

  if (isFinished) {
    return {
      tone: 'success',
      title: `EXECUTION COMPLETE (T=${time})`,
      text: `All ${processes.length} processes finished using ${algorithm}. Check the Gantt Timeline, Results Table, and Live Formula Output below.`,
    };
  }

  if (time === 0) {
    return {
      tone: 'neutral',
      title: 'SYSTEM STANDBY (T=000)',
      text: 'Click Play (live animation), Step (1 second at a time), or Run All (instant complete output).',
    };
  }

  if (waitingMem.length > 0 && running) {
    return {
      tone: 'warn',
      title: `T=${time}: ${running.id} RUNNING • ${waitingMem.map((p) => p.id).join(', ')} WAITING FOR RAM`,
      text: `${waitingMem.map((p) => p.id).join(', ')} need more RAM than any free block has right now. When ${running.id} finishes, its RAM frees up automatically.`,
    };
  }

  if (running) {
    return {
      tone: 'active',
      title: `T=${time}: CPU EXECUTING ${running.id} (${algorithm})`,
      text: `${running.id} has ${running.remainingTime}s left (holding file: ${running.heldFile}). ${readyCount} process(es) waiting in Ready Queue.`,
    };
  }

  return {
    tone: 'neutral',
    title: `T=${time}: CPU IDLE`,
    text: logs[0]?.message || 'Waiting for next process arrival.',
  };
}

export default function LiveNarrator({ state }) {
  const info = buildExplanation(state);

  const toneMap = {
    active: 'bg-light-primary-container border-[#10B981] text-light-on-primary-container',
    success: 'bg-light-primary-container border-[#10B981] text-light-on-primary-container',
    warn: 'bg-light-secondary-container border-[#F59E0B] text-light-on-secondary-container',
    error: 'bg-light-error-container border-[#DC2626] text-light-on-error-container',
    neutral: 'bg-clay-white border-clay-border text-navy-ink',
  };

  let StatusIcon = Bot;
  if (info.tone === 'error') StatusIcon = AlertOctagon;
  else if (info.tone === 'success') StatusIcon = CheckCircle2;
  else if (info.tone === 'active') StatusIcon = Cpu;

  return (
    <section
      className={`rounded-xl border-2 px-4 py-2.5 clay-card flex items-center gap-3 ${toneMap[info.tone]}`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#18181B] text-[#10B981] border border-navy-ink">
        <StatusIcon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <div className="font-mono text-xs font-bold tracking-wide">{info.title}</div>
        <AnimatePresence mode="wait">
          <motion.p
            key={info.title}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="text-xs font-medium opacity-95 mt-0.5 leading-snug"
          >
            {info.text}
          </motion.p>
        </AnimatePresence>
      </div>
    </section>
  );
}
