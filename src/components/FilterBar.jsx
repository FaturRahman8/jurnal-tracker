import { Search } from "lucide-react";
import { STAGES, SUBMISSION_STATUSES, REVIEW_STATUSES } from "../constants/workflow";

export default function FilterBar({ filters, setFilters, journals }) {
  const allStatuses = Array.from(
    new Set([...SUBMISSION_STATUSES, ...REVIEW_STATUSES])
  );

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Cari ID Artikel / Editor..."
          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
        />
      </div>

      <select
        value={filters.journal}
        onChange={(e) => setFilters({ ...filters, journal: e.target.value })}
        className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">Semua Jurnal</option>
        {journals.map((j) => (
          <option key={j.id} value={j.name}>
            {j.name}
          </option>
        ))}
      </select>

      <select
        value={filters.stage}
        onChange={(e) => setFilters({ ...filters, stage: e.target.value })}
        className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">Semua Tahap</option>
        {STAGES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">Semua Status</option>
        {allStatuses.map((st) => (
          <option key={st} value={st}>
            {st}
          </option>
        ))}
      </select>
    </div>
  );
}