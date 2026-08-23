import { Camera, ImagePlus, LoaderCircle, Save } from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';
import { compressMaterialImage } from '../lib/image';
import { useMaterialStore } from '../store/materialStore';
import { BottomSheet, Button, Field, Input, Select, Textarea } from './ui';

interface MaterialSheetProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM = {
  sku: '',
  category: 'Laminate',
  finish: 'Matte',
  widthMm: 2440,
  heightMm: 1220,
  sheetPrice: 3000,
  imageDataUrl: '',
  notes: '',
};

export function MaterialSheet({ open, onClose }: MaterialSheetProps) {
  const addMaterial = useMaterialStore((state) => state.addMaterial);
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(INITIAL_FORM);
      setError('');
    }
  }, [open]);

  const update = <K extends keyof typeof INITIAL_FORM>(field: K, value: (typeof INITIAL_FORM)[K]) => setForm((current) => ({ ...current, [field]: value }));

  const onFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      update('imageDataUrl', await compressMaterialImage(file));
    } catch {
      setError('That image could not be compressed. Try another photo.');
    }
  };

  const save = async () => {
    if (!form.sku.trim()) {
      setError('Add a SKU so this swatch is easy to find later.');
      return;
    }
    setIsSaving(true);
    try {
      await addMaterial({ ...form, sku: form.sku.trim(), category: form.category.trim() || 'Other', finish: form.finish.trim() || 'Unspecified' });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} kicker="Material library" title="Add a material" footer={<Button size="lg" className="w-full" onClick={() => void save()} disabled={isSaving}>{isSaving ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />} Save to library</Button>}>
      <div className="grid gap-5">
        <label className="group relative grid min-h-44 cursor-pointer place-items-center overflow-hidden rounded-[1.6rem] border border-dashed border-line bg-white text-center">
          {form.imageDataUrl ? <img src={form.imageDataUrl} alt="Compressed material preview" className="absolute inset-0 h-full w-full object-cover" /> : <div className="grid justify-items-center gap-3 px-8"><div className="flex size-14 items-center justify-center rounded-full bg-paper text-ink"><Camera size={24} /></div><div><p className="font-bold">Photograph the swatch</p><p className="mt-1 text-xs text-zinc-500">Compressed to WebP under 150KB</p></div></div>}
          <div className="absolute bottom-3 right-3 rounded-full bg-white/90 p-2 text-ink shadow-sm"><ImagePlus size={16} /></div>
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(event) => void onFileChange(event)} />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="SKU"><Input value={form.sku} onChange={(event) => update('sku', event.target.value)} placeholder="e.g. APL-501" /></Field>
          <Field label="Category"><Select value={form.category} onChange={(event) => update('category', event.target.value)}><option>Laminate</option><option>Veneer</option><option>Acrylic</option><option>HDHMR</option><option>Plywood</option><option>Other</option></Select></Field>
          <Field label="Finish"><Input value={form.finish} onChange={(event) => update('finish', event.target.value)} placeholder="e.g. Smoked oak matte" /></Field>
          <Field label="Sheet price" hint="INR"><Input type="number" min="0" value={form.sheetPrice} onChange={(event) => update('sheetPrice', Number(event.target.value))} /></Field>
          <Field label="Sheet width" hint="mm"><Input type="number" min="1" value={form.widthMm} onChange={(event) => update('widthMm', Number(event.target.value))} /></Field>
          <Field label="Sheet height" hint="mm"><Input type="number" min="1" value={form.heightMm} onChange={(event) => update('heightMm', Number(event.target.value))} /></Field>
        </div>
        <Field label="Notes"><Textarea value={form.notes} onChange={(event) => update('notes', event.target.value)} placeholder="Supplier, texture, batch notes..." /></Field>
        {error ? <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p> : null}
      </div>
    </BottomSheet>
  );
}
