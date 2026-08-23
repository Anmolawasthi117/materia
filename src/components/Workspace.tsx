import { AnimatePresence, motion } from 'framer-motion';
import { Boxes, CirclePlus, CloudOff, Database, Menu, Sparkles, WandSparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { filterMaterials, localCatalogFilter, parseCatalogQueryWithGroq } from '../lib/groq';
import { requestPersistentStorage } from '../lib/pwa';
import { useCalcStore } from '../store/calcStore';
import { useMaterialStore } from '../store/materialStore';
import type { Material } from '../types';
import { useSettingsStore } from '../store/settingsStore';
import { CalcSheet } from './CalcSheet';
import { FilterBar } from './FilterBar';
import { MaterialCard } from './MaterialCard';
import { MaterialSheet } from './MaterialSheet';
import { SettingsSheet } from './SettingsSheet';
import { Button, SectionLabel } from './ui';

export function Workspace() {
  const materials = useMaterialStore((state) => state.materials);
  const isLoading = useMaterialStore((state) => state.isLoading);
  const filterText = useMaterialStore((state) => state.filterText);
  const structuredFilter = useMaterialStore((state) => state.structuredFilter);
  const setFilterText = useMaterialStore((state) => state.setFilterText);
  const setStructuredFilter = useMaterialStore((state) => state.setStructuredFilter);
  const clearFilters = useMaterialStore((state) => state.clearFilters);
  const loadMaterials = useMaterialStore((state) => state.loadMaterials);
  const loadSessions = useCalcStore((state) => state.loadSessions);
  const sessions = useCalcStore((state) => state.sessions);
  const openCalculator = useCalcStore((state) => state.openCalculator);
  const isCalcOpen = useCalcStore((state) => state.isOpen);
  const closeCalculator = useCalcStore((state) => state.closeCalculator);
  const groqApiKey = useSettingsStore((state) => state.groqApiKey);
  const persistentStorageGranted = useSettingsStore((state) => state.persistentStorageGranted);
  const setPersistentStorageGranted = useSettingsStore((state) => state.setPersistentStorageGranted);
  const [isMaterialSheetOpen, setMaterialSheetOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [isSettingsSheetOpen, setSettingsSheetOpen] = useState(false);
  const [isAiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState('');

  useEffect(() => {
    void Promise.all([loadMaterials(), loadSessions()]);
  }, [loadMaterials, loadSessions]);

  const visibleMaterials = useMemo(() => filterMaterials(materials, structuredFilter), [materials, structuredFilter]);

  const runFilter = async (query: string) => {
    setFilterText(query);
    if (!query.trim()) {
      clearFilters();
      return;
    }
    setAiLoading(true);
    setAiNotice('');
    try {
      const filter = groqApiKey ? await parseCatalogQueryWithGroq(groqApiKey, query) : localCatalogFilter(query);
      setStructuredFilter(filter);
      setAiNotice(groqApiKey ? 'AI filter applied' : 'Local filter applied');
    } catch {
      setStructuredFilter(localCatalogFilter(query));
      setAiNotice('Groq unavailable, so the local filter is active');
    } finally {
      setAiLoading(false);
    }
  };

  const enableStorage = async () => {
    const granted = await requestPersistentStorage();
    setPersistentStorageGranted(granted);
  };

  return (
    <div className="min-h-screen px-4 pb-8 pt-4 sm:px-6 lg:px-10">
      <main className="mx-auto grid max-w-7xl gap-5 sm:gap-6">
        <header className="safe-top flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-2xl bg-ink text-paper"><Boxes size={20} /></div><div><p className="text-lg font-black tracking-[-0.05em]">StudioCalc</p><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Material intelligence</p></div></div>
          <Button tone="outline" size="sm" aria-label="Open settings" onClick={() => setSettingsSheetOpen(true)}><Menu size={17} /><span className="hidden sm:inline">Workspace</span></Button>
        </header>

        <section className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[2rem] border border-line bg-white p-5 shadow-soft sm:p-7"><div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full border-[24px] border-paper" /><div className="relative grid gap-8"><div className="flex items-start justify-between gap-4"><div><SectionLabel>Offline material library</SectionLabel><h1 className="mt-3 max-w-xl text-4xl font-black leading-[0.95] tracking-[-0.08em] sm:text-6xl">Measure less.<br />Quote with confidence.</h1></div><div className="hidden rounded-2xl bg-paper p-3 sm:block"><WandSparkles size={21} /></div></div><div className="flex flex-wrap items-center gap-3"><Button size="lg" onClick={() => setMaterialSheetOpen(true)}><CirclePlus size={18} /> Add material</Button><span className="flex items-center gap-2 text-xs font-semibold text-zinc-500"><CloudOff size={15} /> Works without an account</span></div></div></motion.div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1"><div className="rounded-[2rem] border border-ink bg-ink p-5 text-paper sm:p-6"><div className="flex items-start justify-between"><SectionLabel>Library pulse</SectionLabel><Database size={18} className="text-white/60" /></div><p className="mt-7 text-5xl font-black tracking-[-0.08em]">{materials.length}</p><p className="mt-2 text-sm text-white/60">materials ready to quote</p><div className="mt-8 flex items-center justify-between border-t border-white/15 pt-4 text-xs"><span className="text-white/60">Saved sessions</span><span className="font-bold">{sessions.length}</span></div></div><div className="rounded-[2rem] border border-line bg-[#ebe4d9] p-5 sm:p-6"><SectionLabel>Fast start</SectionLabel><p className="mt-3 max-w-xs text-xl font-black leading-tight tracking-[-0.04em]">Photograph a swatch, then turn it into a client number.</p><button type="button" onClick={() => setMaterialSheetOpen(true)} className="mt-7 text-sm font-bold underline decoration-line underline-offset-4">Capture first material</button></div></div>
        </section>

        {!persistentStorageGranted ? <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-col gap-4 rounded-[1.5rem] border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div><p className="font-bold">Keep your library on-device</p><p className="mt-1 text-sm text-zinc-500">Enable persistent storage so iOS and mobile browsers are less likely to clear your compressed swatches.</p></div><Button tone="outline" size="sm" onClick={() => void enableStorage()}>Enable storage</Button></motion.section> : null}

        <section className="grid gap-4"><div className="flex items-end justify-between gap-4"><div><SectionLabel>Material library</SectionLabel><h2 className="mt-2 text-2xl font-black tracking-[-0.05em]">Your finish catalog</h2></div>{aiNotice ? <div className="flex items-center gap-2 text-xs font-bold text-zinc-500"><Sparkles size={14} /> {aiNotice}</div> : null}</div><FilterBar query={filterText} isAiLoading={isAiLoading} hasApiKey={Boolean(groqApiKey)} onQueryChange={setFilterText} onSubmit={() => void runFilter(filterText)} onQuickFilter={(value) => void runFilter(value)} onClear={clearFilters} /></section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? Array.from({ length: 3 }).map((_, index) => <div key={index} className="aspect-[1.2] animate-pulse rounded-[1.6rem] border border-line bg-white/70" />) : null}
          {!isLoading && visibleMaterials.length === 0 ? <div className="sm:col-span-2 lg:col-span-3 rounded-[1.6rem] border border-dashed border-line bg-white/60 px-6 py-16 text-center"><p className="text-xl font-black tracking-[-0.04em]">No finishes match that search.</p><p className="mt-2 text-sm text-zinc-500">Try a category, a finish, or a price ceiling.</p><Button tone="outline" size="sm" className="mt-6" onClick={clearFilters}>Clear filters</Button></div> : null}
          <AnimatePresence mode="popLayout">{visibleMaterials.map((material, index) => <MaterialCard key={material.id} material={material} index={index} onOpen={() => openCalculator(material.id)} onEdit={() => { setEditingMaterial(material); setMaterialSheetOpen(true); }} />)}</AnimatePresence>
        </section>
      </main>

      <MaterialSheet open={isMaterialSheetOpen} material={editingMaterial} onClose={() => { setMaterialSheetOpen(false); setEditingMaterial(null); }} />
      <SettingsSheet open={isSettingsSheetOpen} onClose={() => setSettingsSheetOpen(false)} />
      <CalcSheet open={isCalcOpen} onClose={closeCalculator} />
    </div>
  );
}
