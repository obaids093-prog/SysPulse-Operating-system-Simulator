import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

export default function QuickProcessBar({ nextId, onAddProcess }) {
  const [form, setForm] = useState({
    arrivalTime: 0,
    burstTime: 3,
    priority: 2,
    memoryRequired: 256,
    heldFile: 'a.txt',
    neededFile: 'none',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddProcess({
      id: nextId,
      arrivalTime: Math.max(0, Number(form.arrivalTime)),
      burstTime: Math.max(1, Number(form.burstTime)),
      priority: Math.max(1, Number(form.priority)),
      memoryRequired: Math.max(16, Number(form.memoryRequired)),
      heldFile: form.heldFile.trim() || 'none',
      neededFile: form.neededFile.trim() || 'none',
      operation: 'R',
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-clay-white border-2 border-clay-border rounded-xl p-3.5 clay-card flex flex-col gap-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="font-headline text-xs font-bold uppercase tracking-wide text-navy-ink">
          Add Process ({nextId})
        </span>
        <button
          type="submit"
          className="clay-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#10B981] border border-navy-ink font-body text-xs font-bold text-[#18181B] cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Load {nextId}</span>
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px] font-bold">
        <label className="flex flex-col gap-0.5">
          <span className="text-light-on-surface-variant">Arrival</span>
          <input
            type="number"
            min="0"
            value={form.arrivalTime}
            onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
            className="w-full px-2 py-1 rounded bg-light-surface-container-low border border-clay-border font-mono text-xs text-navy-ink"
          />
        </label>

        <label className="flex flex-col gap-0.5">
          <span className="text-light-on-surface-variant">Burst</span>
          <input
            type="number"
            min="1"
            max="20"
            value={form.burstTime}
            onChange={(e) => setForm({ ...form, burstTime: e.target.value })}
            className="w-full px-2 py-1 rounded bg-light-surface-container-low border border-clay-border font-mono text-xs text-navy-ink"
          />
        </label>

        <label className="flex flex-col gap-0.5">
          <span className="text-light-on-surface-variant">Priority</span>
          <input
            type="number"
            min="1"
            max="10"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className="w-full px-2 py-1 rounded bg-light-surface-container-low border border-clay-border font-mono text-xs text-navy-ink"
          />
        </label>

        <label className="flex flex-col gap-0.5">
          <span className="text-light-on-surface-variant">Mem KB</span>
          <input
            type="number"
            min="16"
            step="16"
            value={form.memoryRequired}
            onChange={(e) => setForm({ ...form, memoryRequired: e.target.value })}
            className="w-full px-2 py-1 rounded bg-light-surface-container-low border border-clay-border font-mono text-xs text-navy-ink"
          />
        </label>

        <label className="flex flex-col gap-0.5">
          <span className="text-light-on-surface-variant">Hold File</span>
          <input
            type="text"
            value={form.heldFile}
            onChange={(e) => setForm({ ...form, heldFile: e.target.value })}
            className="w-full px-2 py-1 rounded bg-light-surface-container-low border border-clay-border font-mono text-xs text-navy-ink"
          />
        </label>

        <label className="flex flex-col gap-0.5">
          <span className="text-light-on-surface-variant">Need File</span>
          <input
            type="text"
            value={form.neededFile}
            onChange={(e) => setForm({ ...form, neededFile: e.target.value })}
            className="w-full px-2 py-1 rounded bg-light-surface-container-low border border-clay-border font-mono text-xs text-navy-ink"
          />
        </label>
      </div>
    </form>
  );
}
