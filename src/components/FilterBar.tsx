import { LoaderCircle, Search, Sparkles, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { Input, Pill, Button } from './ui';

const QUICK_FILTERS = ['Laminate', 'Veneer', 'Glossy', 'Matte', 'Under ₹3000'];

interface FilterBarProps {
  query: string;
  isAiLoading: boolean;
  hasApiKey: boolean;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  onQuickFilter: (value: string) => void;
  onClear: () => void;
}

export function FilterBar({ query, isAiLoading, hasApiKey, onQueryChange, onSubmit, onQuickFilter, onClear }: FilterBarProps) {
  return (
    <div className="grid gap-3">
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
        <div className="relative min-w-0 flex-1">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
          <Input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Try “glossy under ₹3000”" className="pl-11 pr-10" aria-label="Search materials" />
          {query ? <button type="button" aria-label="Clear search" onClick={onClear} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-zinc-400 hover:bg-paper hover:text-ink"><X size={15} /></button> : null}
        </div>
        <Button type="submit" size="md" aria-label="Run AI filter" disabled={!query.trim() || isAiLoading}>
          {isAiLoading ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}
        </Button>
      </form>
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {QUICK_FILTERS.map((filter) => <Pill key={filter} active={query === filter} onClick={() => onQuickFilter(filter)}>{filter}</Pill>)}
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ml-auto shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">{hasApiKey ? 'AI ready' : 'Local filter'}</motion.span>
      </div>
    </div>
  );
}
