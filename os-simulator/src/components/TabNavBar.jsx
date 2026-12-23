export const NAV_TABS = [
  { id: 'overview', label: '0. 3D Cockpit', led: 'bg-[#10B981]' },
  { id: 'cpu', label: '1. CPU Scheduling', led: 'bg-[#F59E0B]' },
  { id: 'memory', label: '2. Memory (RAM)', led: 'bg-[#EA580C]' },
  { id: 'deadlock', label: '3. Deadlock & Sync', led: 'bg-[#DC2626]' },
  { id: 'filesystem', label: '4. File System', led: 'bg-[#65A30D]' },
];

export default function TabNavBar({ activeTab, onTabChange }) {
  return (
    <nav
      aria-label="Simulator subsystems"
      className="flex flex-wrap items-center gap-1.5 bg-clay-white border-2 border-clay-border rounded-xl px-3 py-2 clay-card"
    >
      {NAV_TABS.map((tab) => {
        const isSelected = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-body text-xs font-bold transition-all cursor-pointer border ${
              isSelected
                ? 'bg-[#18181B] border-navy-ink text-[#F4F1EA]'
                : 'bg-light-surface-container-low border-clay-border text-light-on-surface-variant hover:text-navy-ink'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isSelected ? tab.led : 'bg-light-surface-container-high'
              }`}
            />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
