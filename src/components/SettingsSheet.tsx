import { Check, Download, HardDrive, KeyRound, LoaderCircle, Settings2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { buildWorkspacePayload, downloadWorkspace, importWorkspace } from '../lib/workspace';
import { requestPersistentStorage } from '../lib/pwa';
import { useMaterialStore } from '../store/materialStore';
import { useCalcStore } from '../store/calcStore';
import { useSettingsStore } from '../store/settingsStore';
import { BottomSheet, Button, Field, Input, SectionLabel } from './ui';

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsSheet({ open, onClose }: SettingsSheetProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isStorageLoading, setIsStorageLoading] = useState(false);
  const [status, setStatus] = useState('');
  const groqApiKey = useSettingsStore((state) => state.groqApiKey);
  const persistentStorageGranted = useSettingsStore((state) => state.persistentStorageGranted);
  const setGroqApiKey = useSettingsStore((state) => state.setGroqApiKey);
  const setPersistentStorageGranted = useSettingsStore((state) => state.setPersistentStorageGranted);
  const loadMaterials = useMaterialStore((state) => state.loadMaterials);
  const loadSessions = useCalcStore((state) => state.loadSessions);

  const persistStorage = async () => {
    setIsStorageLoading(true);
    const granted = await requestPersistentStorage();
    setPersistentStorageGranted(granted);
    setIsStorageLoading(false);
  };

  const exportData = async () => {
    const payload = await buildWorkspacePayload({ groqApiKey });
    downloadWorkspace(payload);
    setStatus('Workspace export downloaded.');
  };

  const onImport = async (file: File) => {
    try {
      const payload = await importWorkspace(file);
      if (payload.settings?.groqApiKey) setGroqApiKey(payload.settings.groqApiKey);
      await Promise.all([loadMaterials(), loadSessions()]);
      setStatus('Workspace imported and ready.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Import failed.');
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} kicker="Workspace" title="Settings & portability">
      <div className="grid gap-6">
        <section className="grid gap-4"><div className="flex items-start gap-3"><div className="rounded-2xl bg-ink p-3 text-paper"><KeyRound size={19} /></div><div><SectionLabel>Groq connection</SectionLabel><p className="mt-1 text-sm text-zinc-500">Optional. The key stays on this device and unlocks natural-language catalog filters.</p></div></div><Field label="Free Groq API key"><Input type="password" value={groqApiKey} onChange={(event) => setGroqApiKey(event.target.value)} placeholder="gsk_..." autoComplete="off" /></Field></section>
        <section className="grid gap-3"><SectionLabel>Storage</SectionLabel><div className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-line bg-white p-4"><div className="flex items-center gap-3"><div className="rounded-xl bg-paper p-2"><HardDrive size={18} /></div><div><p className="font-bold">Persistent offline storage</p><p className="mt-1 text-xs text-zinc-500">Protects your image library from browser cleanup.</p></div></div>{persistentStorageGranted ? <span className="flex items-center gap-1 text-xs font-bold text-emerald-700"><Check size={15} /> Granted</span> : <Button size="sm" tone="outline" onClick={() => void persistStorage()} disabled={isStorageLoading}>{isStorageLoading ? <LoaderCircle size={15} className="animate-spin" /> : 'Enable'}</Button>}</div></section>
        <section className="grid gap-3"><SectionLabel>Workspace portability</SectionLabel><div className="grid gap-3 sm:grid-cols-2"><Button tone="outline" className="justify-between" onClick={() => void exportData()}> <span className="flex items-center gap-2"><Download size={17} /> Export .json</span><span className="text-xs text-zinc-400">All records</span></Button><Button tone="outline" className="justify-between" onClick={() => inputRef.current?.click()}><span className="flex items-center gap-2"><Upload size={17} /> Import .json</span><span className="text-xs text-zinc-400">Restore</span></Button></div><input ref={inputRef} type="file" accept="application/json,.json" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) void onImport(file); }} /></section>
        {status ? <p className="rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-zinc-700">{status}</p> : null}
        <div className="flex items-center gap-2 text-xs text-zinc-400"><Settings2 size={15} /> Offline-first by default. No account required.</div>
      </div>
    </BottomSheet>
  );
}
