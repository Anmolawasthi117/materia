import { Calculator, FileDown, Info, LoaderCircle, Ruler, Share2, Trash2 } from 'lucide-react';
import { useMemo, useState, type ChangeEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { calculateQuote, formatCurrency, formatNumber, toSquareFeet } from '../lib/calc';
import { buildQuoteText, downloadQuote } from '../lib/quote';
import { useCalcStore } from '../store/calcStore';
import { useMaterialStore } from '../store/materialStore';
import { BottomSheet, Button, Field, Input, Pill, SectionLabel, Select } from './ui';

interface CalcSheetProps {
  open: boolean;
  onClose: () => void;
}

const UNITS = ['ft', 'in', 'm'] as const;

export function CalcSheet({ open, onClose }: CalcSheetProps) {
  const materials = useMaterialStore((state) => state.materials);
  const selectedMaterialId = useCalcStore((state) => state.selectedMaterialId);
  const material = materials.find((item) => item.id === selectedMaterialId);
  const inputs = useCalcStore(useShallow((state) => ({
    widthUnit: state.widthUnit,
    heightUnit: state.heightUnit,
    roomLength: state.roomLength,
    roomHeight: state.roomHeight,
    wallCount: state.wallCount,
    laborCostOverall: state.laborCostOverall,
  })));
  const setUnit = useCalcStore((state) => state.setUnit);
  const setDimensionUnit = useCalcStore((state) => state.setDimensionUnit);
  const setNumericField = useCalcStore((state) => state.setNumericField);
  const saveSession = useCalcStore((state) => state.saveSession);
  const isSaving = useCalcStore((state) => state.isSaving);
  const [isSharing, setIsSharing] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  const result = useMemo(() => (material ? calculateQuote(material, inputs) : null), [inputs, material]);

  if (!material || !result) return null;

  const numeric = (field: Parameters<typeof setNumericField>[0]) =>
    (event: ChangeEvent<HTMLInputElement>) => setNumericField(field, Number(event.target.value));
  const widthUnitLabel = inputs.widthUnit === 'in' ? 'inches' : inputs.widthUnit === 'm' ? 'meters' : 'feet';
  const heightUnitLabel = inputs.heightUnit === 'in' ? 'inches' : inputs.heightUnit === 'm' ? 'meters' : 'feet';
  const pieceLabel = material.materialType === 'tile' ? 'tiles' : 'panels';
  const pieceSingular = material.materialType === 'tile' ? 'tile' : 'panel';
  const pricePerPiece = material.sheetPrice;
  const quoteText = buildQuoteText(material, inputs, result);

  const exportQuote = async () => {
    setActionNotice('');
    await saveSession(material.id, result);
    downloadQuote(material, inputs, result);
    setActionNotice('Quote exported and saved locally.');
  };

  const shareQuote = async () => {
    setIsSharing(true);
    setActionNotice('');
    try {
      if (navigator.share) {
        await navigator.share({ title: `Materia quotation - ${material.sku}`, text: quoteText });
        setActionNotice('Quote ready to share.');
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(quoteText);
        setActionNotice('Quote copied. Paste it into WhatsApp or email.');
      } else {
        setActionNotice('Sharing is not supported on this browser.');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setActionNotice('Could not share the quote. Try exporting it instead.');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      kicker="Quotation studio"
      title={material.sku}
      footer={
        <div className="grid gap-2 sm:grid-cols-3">
          <Button tone="outline" size="lg" className="sm:col-span-1" onClick={onClose}>
            <Trash2 size={17} /> Close
          </Button>
          <Button size="lg" className="sm:col-span-1" disabled={isSaving || isSharing} onClick={() => void exportQuote()}>
            {isSaving ? <LoaderCircle size={18} className="animate-spin" /> : <FileDown size={18} />} Export quote
          </Button>
          <Button tone="outline" size="lg" className="sm:col-span-1" disabled={isSaving || isSharing} onClick={() => void shareQuote()}>
            {isSharing ? <LoaderCircle size={18} className="animate-spin" /> : <Share2 size={18} />} Share quote
          </Button>
        </div>
      }
    >
      <div className="grid gap-6">
        <div className="flex items-center gap-3 rounded-[1.4rem] border border-line bg-white p-3">
          <img src={material.imageDataUrl} alt="" className="size-14 rounded-xl object-cover" />
          <div className="min-w-0">
            <p className="truncate font-bold">{material.finish}</p>
            <p className="mt-1 text-xs text-zinc-500">{material.category} - {formatCurrency(material.sheetPrice)} {pieceSingular.toLowerCase()} price</p>
          </div>
          <div className="ml-auto rounded-full bg-paper p-2"><Calculator size={18} /></div>
        </div>

        <section className="grid gap-4">
          <div className="flex items-center justify-between">
            <div><SectionLabel>Wall dimensions</SectionLabel><p className="mt-1 text-sm text-zinc-500">Tell us the wall size and how many walls use this material.</p></div>
            <Ruler size={20} className="text-zinc-400" />
          </div>
          <div className="flex flex-wrap items-center gap-2"><span className="mr-1 text-xs font-bold text-zinc-500">Set both:</span>{UNITS.map((unit) => <Pill key={unit} active={inputs.widthUnit === unit && inputs.heightUnit === unit} onClick={() => setUnit(unit)}>{unit === 'in' ? 'inch' : unit === 'm' ? 'meter' : 'ft'}</Pill>)}<span className="ml-1 text-xs text-zinc-400">Each field can still use a different unit.</span></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Wall width"><div className="flex gap-2"><Input type="number" min="0" value={inputs.roomLength} onChange={numeric('roomLength')} /><Select aria-label="Wall width unit" value={inputs.widthUnit} onChange={(event) => setDimensionUnit('widthUnit', event.target.value as typeof inputs.widthUnit)} className="w-24 shrink-0 px-3"><option value="ft">ft</option><option value="in">inch</option><option value="m">meter</option></Select></div></Field>
            <Field label="Wall height"><div className="flex gap-2"><Input type="number" min="0" value={inputs.roomHeight} onChange={numeric('roomHeight')} /><Select aria-label="Wall height unit" value={inputs.heightUnit} onChange={(event) => setDimensionUnit('heightUnit', event.target.value as typeof inputs.heightUnit)} className="w-24 shrink-0 px-3"><option value="ft">ft</option><option value="in">inch</option><option value="m">meter</option></Select></div></Field>
            <Field label="Number of walls"><Input type="number" min="1" value={inputs.wallCount} onChange={numeric('wallCount')} /></Field>
          </div>
          <p className="text-xs leading-5 text-zinc-500">You can enter width in ft and height in meter, for example. Materia converts both internally before calculating the area.</p>
        </section>

        <section className="grid gap-4 rounded-[1.5rem] border border-line bg-white p-4 sm:p-5">
          <div className="flex items-start gap-3"><div className="rounded-xl bg-paper p-2"><Info size={17} /></div><div><SectionLabel>Pricing inputs</SectionLabel><p className="mt-1 text-sm text-zinc-500">Material price is multiplied by quantity. Labour is one fixed charge for the complete fitting.</p></div></div>
          <Field label="Overall fitting labour" hint="INR"><Input type="number" min="0" value={inputs.laborCostOverall} onChange={numeric('laborCostOverall')} /></Field>
        </section>

        <details open className="overflow-hidden rounded-[1.5rem] border border-line bg-[#ebe4d9]">
          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 sm:px-5">
            <div className="rounded-xl bg-white p-2"><Info size={17} /></div>
            <div className="flex-1"><p className="font-bold">How we get the final price</p><p className="mt-1 text-xs text-zinc-500">Simple enough to explain to a customer.</p></div>
            <span className="text-xs font-bold text-zinc-500">Formula</span>
          </summary>
          <div className="grid gap-3 border-t border-line/80 px-4 py-4 sm:px-5">
            <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-sm font-bold">1. Total wall area</p><p className="text-xs leading-5 text-zinc-500">{inputs.roomHeight} {heightUnitLabel} x {inputs.roomLength} {widthUnitLabel} x {inputs.wallCount} wall{inputs.wallCount === 1 ? '' : 's'}</p></div><span className="text-sm font-black">{formatNumber(toSquareFeet(result.wallAreaSqM), 2)} sq ft</span></div>
            <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-sm font-bold">2. Area covered by one {pieceSingular}</p><p className="text-xs leading-5 text-zinc-500">{material.heightMm} mm x {material.widthMm} mm</p></div><span className="text-right text-sm font-black">{formatNumber(toSquareFeet(result.panelAreaSqM), 2)} sq ft</span></div>
            <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-sm font-bold">3. {pieceLabel} required</p><p className="text-xs leading-5 text-zinc-500">Wall area divided by piece area, rounded up to a whole {pieceSingular}</p></div><span className="text-sm font-black">{result.pieceCount} {pieceLabel}</span></div>
            <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-sm font-bold">4. Material price per {pieceSingular}</p><p className="text-xs leading-5 text-zinc-500">{result.pieceCount} {pieceLabel} x {formatCurrency(material.sheetPrice)}</p></div><span className="text-sm font-black">{formatCurrency(pricePerPiece)}</span></div>
            <div className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-sm font-bold">5. Add overall fitting labour</p><p className="text-xs leading-5 text-zinc-500">One fixed labour charge for this quotation</p></div><span className="text-sm font-black">{formatCurrency(inputs.laborCostOverall)}</span></div>
            <div className="rounded-xl bg-white/70 px-3 py-3 text-xs leading-5 text-zinc-600">Final price = material quantity x material price, then add the fixed overall fitting labour. Labour is not multiplied by the number of {pieceLabel}.</div>
          </div>
        </details>

        <section className="overflow-hidden rounded-[1.6rem] bg-ink text-paper">
          <div className="grid gap-4 border-b border-white/15 p-5 sm:p-6">
            <div className="flex items-center justify-between"><div><SectionLabel>Final {pieceSingular} quotation</SectionLabel><p className="mt-1 text-sm text-white/60">Your material and labour total.</p></div><span className="rounded-full border border-white/15 px-3 py-1 text-xs font-bold">{result.pieceCount} {pieceLabel}</span></div>
            <div className="text-4xl font-black tracking-[-0.06em]">{formatCurrency(result.grandTotal)}</div>
            <p className="text-xs text-white/60">{formatNumber(toSquareFeet(result.wallAreaSqM), 2)} sq ft wall area - fixed fitting labour included</p>
          </div>
          <div className="grid gap-3 p-5 text-sm sm:p-6">
            <div className="flex justify-between gap-4"><span className="text-white/60">{pieceSingular} material ({result.pieceCount} x {formatCurrency(material.sheetPrice)})</span><span className="font-bold">{formatCurrency(result.materialCost)}</span></div>
            <div className="flex justify-between gap-4"><span className="text-white/60">Overall fitting labour</span><span className="font-bold">{formatCurrency(result.laborCost)}</span></div>
          </div>
          <p className="border-t border-white/15 px-5 py-4 text-xs leading-5 text-white/55 sm:px-6">This price follows the measurements, piece price, and fixed fitting labour entered above. Confirm openings, special cuts, transport, taxes, and site conditions separately.</p>
        </section>
        {actionNotice ? <p className="rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-zinc-700">{actionNotice}</p> : null}
      </div>
    </BottomSheet>
  );
}
