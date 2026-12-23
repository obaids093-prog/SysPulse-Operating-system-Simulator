import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Copy, Check, Download, X } from 'lucide-react';
import {
  generateA1Output,
  generateA2Output,
  generateA3Output,
  generateA4Output,
  generateFullProjectOutput,
} from '../engine/reportGenerator';

const REPORT_TABS = [
  { id: 'ALL', label: 'All 4 Modules', bg: 'bg-candy-yellow' },
  { id: 'A1', label: 'A1: CPU Scheduling', bg: 'bg-candy-mint' },
  { id: 'A2', label: 'A2: Sync & Deadlock', bg: 'bg-candy-coral' },
  { id: 'A3', label: 'A3: Memory', bg: 'bg-candy-tangerine' },
  { id: 'A4', label: 'A4: File System', bg: 'bg-candy-violet' },
];

export default function AssignmentOutputModal({
  isOpen,
  onClose,
  simState,
  templates,
  fsState,
}) {
  const [section, setSection] = useState('ALL');
  const [copied, setCopied] = useState(false);

  const outputText = useMemo(() => {
    if (!isOpen) return '';
    if (section === 'A1') return generateA1Output(simState, templates);
    if (section === 'A2') return generateA2Output(simState);
    if (section === 'A3') return generateA3Output(simState);
    if (section === 'A4') return generateA4Output(fsState);
    return generateFullProjectOutput(simState, templates, fsState);
  }, [isOpen, section, simState, templates, fsState]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permissions error
    }
  };

  const handleDownload = () => {
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SysPulse-${section}-Output.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-4 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-5xl rounded-2xl border-2 border-navy-ink bg-clay-white p-6 clay-card flex flex-col gap-4 max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-navy-ink bg-candy-mint text-[#1C1917] toy-brick">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-headline text-[18px] font-bold text-navy-ink">
                  Assignment-Style Output Report
                </h2>
                <p className="text-xs font-bold text-light-on-surface-variant">
                  Textbook tables, Gantt chart, and plain-English explanation for your partners & final report
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="clay-pill inline-flex items-center gap-1.5 rounded-full border-2 border-navy-ink bg-candy-yellow px-3.5 py-1.5 text-xs font-bold text-[#1C1917] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Output'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="clay-pill inline-flex items-center gap-1.5 rounded-full border-2 border-navy-ink bg-candy-mint px-3.5 py-1.5 text-xs font-bold text-[#1C1917] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .txt</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close report"
                className="clay-pill rounded-full border-2 border-navy-ink bg-candy-coral p-1.5 text-[#1C1917] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Assignment Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {REPORT_TABS.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSection(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full border-2 border-navy-ink font-body text-xs font-bold cursor-pointer transition-transform ${
                    active
                      ? `${tab.bg} text-[#1C1917] toy-brick`
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-navy-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Console-style Output Box */}
          <pre className="flex-1 overflow-auto rounded-2xl border-2 border-navy-ink bg-light-surface-container-low p-4 font-mono text-xs leading-relaxed text-navy-ink whitespace-pre">
            {outputText}
          </pre>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
