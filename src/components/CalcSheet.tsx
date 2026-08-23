import { Calculator, Check, LoaderCircle, Save, Ruler, Trash2 } from 'lucide-react';
import { useMemo, type ChangeEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { calculateQuote, formatCurrency, formatNumber } from '../lib/calc';
import { useCalcStore } from '../store/calcStore';
import { useMaterialStore } from '../store/materialStore';
import { BottomSheet, Button, Field, Input, Pill, SectionLabel, cn } from './ui';

interface CalcSheetProps {
  open: boolean;
  onClose: () => void;
}

const UNITS = ['mm', 'in', 'ft'] as const;

export function CalcSheet({ open, onClose }: CalcSheetProps) {
  const materials = useMaterialStore((state) => state.materials);
  const selectedMaterialId = useCalcStore((state) => state.selectedMaterialId);
  const material = materials.find((item) => item.id === selectedMaterialId);
  const inputs = useCalcStore(useShallow((state) => ({
    unit: state.unit,
    roomLength: state.roomLength,
    roomHeight: state.roomHeight,
    wallCount: state.wallCount,
    wastagePercent: state.wastagePercent,
    substrateEnabled: state.substrateEnabled,
    substrateSheetPrice: state.substrateSheetPrice,
    edgeBandingRatePerMeter: state.edgeBandingRatePerMeter,
    laborRatePerSheet: state.laborRatePerSheet,
  })));
  const setUnit = useCalcStore((state) => state.setUnit);
  const setNumericField = useCalcStore((state) => state.setNumericField);
  const setSubstrateEnabled = useCalcStore((state) => state.setSubstrateEnabled);
  const saveSession = useCalcStore((state) => state.saveSession);
  const isSaving = useCalcStore((state) => state.isSaving);

  const result = useMemo(() => material ? calculateQuote(material, inputs) : null, [inputs, material]);

  if (!material || !result) return null;

  const numeric = (field: Parameters<typeof setNumericField>[0]) => (event: ChangeEvent<HTMLInputElement>) => setNumericField(field, Number(event.target.value));

  return (
    <BottomSheet open={open} onClose={onClose} kicker="Quotation studio" title={material.sku} footer={<div className="flex gap-3"><Button tone="outline" size="lg" className="flex-1" onClick={onClose}><Trash2 size={17} /> Discard</Button><Button size="lg" className="flex-[1.5]" disabled={isSaving} onClick={() => void saveSession(material.id, result)}>{isSaving ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />} Save quote</Button></div>}>
      <div className="grid gap-6">
        <div className="flex items-center gap-3 rounded-[1.4rem] border border-line bg-white p-3"><img src={material.imageDataUrl} alt="" className="size-14 rounded-xl object-cover" /><div className="min-w-0"><p className="truncate font-bold">{material.finish}</p><p className="mt-1 text-xs text-zinc-500">{material.category} · {formatCurrency(material.sheetPrice)} / sheet</p></div><div className="ml-auto rounded-full bg-paper p-2"><Calculator size={18} /></div></div>

        <section className="grid gap-4">
          <div className="flex items-center justify-between"><div><SectionLabel>Wall dimensions</SectionLabel><p className="mt-1 text-sm text-zinc-500">Enter one wall run, then set the count.</p></div><Ruler size={20} className="text-zinc-400" /></div>
          <div className="flex gap-2">{UNITS.map((unit) => <Pill key={unit} active={inputs.unit === unit} onClick={() => setUnit(unit)}>{unit}</Pill>)}</div>
          <div className="grid gap-4 sm:grid-cols-3"><Field label="Run length"><Input type="number" min="0" value={inputs.roomLength} onChange={numeric('roomLength')} /></Field><Field label="Height"><Input type="number" min="0" value={inputs.roomHeight} onChange={numeric('roomHeight')} /></Field><Field label="Wall count"><Input type="number" min="1" value={inputs.wallCount} onChange={numeric('wallCount')} /></Field></div>
        </section>

        <section className="grid gap-4 rounded-[1.5rem] border border-line bg-white p-4 sm:p-5"><div className="flex items-end justify-between gap-4"><div><SectionLabel>Wastage</SectionLabel><p className="mt-1 text-sm text-zinc-500">Keep the cut plan realistic.</p></div><span className="text-2xl font-black tracking-[-0.05em]">{inputs.wastagePercent}%</span></div><input type="range" min="5" max="20" step="1" value={inputs.wastagePercent} onChange={(event) => setNumericField('wastagePercent', Number(event.target.value))} className="w-full accent-ink" /><div className="flex justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400"><span>5%</span><span>10% tidy</span><span>15% safe</span><span>20%</span></div></section>

        <section className="grid gap-4"><SectionLabel>Add-ons</SectionLabel><label className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-white px-4"><span><span className="block font-bold">18mm HDHMR substrate</span><span className="mt-1 block text-xs text-zinc-500">Same sheet count as the finish layer</span></span><button type="button" aria-label="Toggle HDHMR substrate" onClick={() => setSubstrateEnabled(!inputs.substrateEnabled)} className={cn('flex size-7 items-center justify-center rounded-full border transition', inputs.substrateEnabled ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-transparent')}><Check size={15} /></button></label><div className="grid gap-4 sm:grid-cols-3"><Field label="HDHMR / sheet" hint="INR"><Input type="number" min="0" value={inputs.substrateSheetPrice} onChange={numeric('substrateSheetPrice')} disabled={!inputs.substrateEnabled} /></Field><Field label="Edge banding" hint="INR / m"><Input type="number" min="0" value={inputs.edgeBandingRatePerMeter} onChange={numeric('edgeBandingRatePerMeter')} /></Field><Field label="Carpentry" hint="INR / sheet"><Input type="number" min="0" value={inputs.laborRatePerSheet} onChange={numeric('laborRatePerSheet')} /></Field></div></section>

        <section className="overflow-hidden rounded-[1.6rem] bg-ink text-paper"><div className="grid gap-4 border-b border-white/15 p-5 sm:p-6"><div className="flex items-center justify-between"><div><SectionLabel>Client-ready estimate</SectionLabel><p className="mt-1 text-sm text-white/60">Live BOQ from your current inputs.</p></div><span className="rounded-full border border-white/15 px-3 py-1 text-xs font-bold">{result.sheetCount} sheets</span></div><div className="text-4xl font-black tracking-[-0.06em]">{formatCurrency(result.grandTotal)}</div><p className="text-xs text-white/60">{formatNumber(result.usableAreaSqM, 2)} m² including wastage · {formatNumber(result.edgeBandingMeters, 1)} m edge banding</p></div><div className="grid gap-3 p-5 text-sm sm:grid-cols-2 sm:p-6"><div className="flex justify-between gap-4"><span className="text-white/60">Material sheets</span><span className="font-bold">{formatCurrency(result.materialCost)}</span></div><div className="flex justify-between gap-4"><span className="text-white/60">HDHMR substrate</span><span className="font-bold">{formatCurrency(result.substrateCost)}</span></div><div className="flex justify-between gap-4"><span className="text-white/60">Edge banding</span><span className="font-bold">{formatCurrency(result.edgeBandingCost)}</span></div><div className="flex justify-between gap-4"><span className="text-white/60">Carpentry labor</span><span className="font-bold">{formatCurrency(result.laborCost)}</span></div></div></section>
      </div>
    </BottomSheet>
  );
}
