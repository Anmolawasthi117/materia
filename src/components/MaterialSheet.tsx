import { Camera, ImagePlus, LoaderCircle, Save, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { fromMillimeters, toMillimeters, toSquareFeet } from '../lib/calc';
import { compressMaterialImage } from '../lib/image';
import { isSafeExternalUrl } from '../lib/url';
import { useMaterialStore } from '../store/materialStore';
import type { DimensionUnit, Material, MaterialType } from '../types';
import { BottomSheet, Button, Field, Input, Select, Textarea } from './ui';

interface MaterialSheetProps {
  open: boolean;
  onClose: () => void;
  material?: Material | null;
}

const INITIAL_FORM = {
  materialType: 'panel' as MaterialType,
  sku: '',
  category: 'Laminate',
  finish: 'Matte',
  width: 8,
  height: 4,
  dimensionUnit: 'ft' as DimensionUnit,
  sheetPrice: 3000,
  imageDataUrl: '',
  previewUrl: '',
  notes: '',
};

const USER_DIMENSION_UNITS: Array<{ value: DimensionUnit; label: string }> = [
  { value: 'ft', label: 'ft' },
  { value: 'in', label: 'inch' },
  { value: 'm', label: 'meter' },
];

export function MaterialSheet({ open, onClose, material = null }: MaterialSheetProps) {
  const addMaterial = useMaterialStore((state) => state.addMaterial);
  const updateMaterial = useMaterialStore((state) => state.updateMaterial);
  const deleteMaterial = useMaterialStore((state) => state.deleteMaterial);
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const isEditing = Boolean(material);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const pieceLabel = form.materialType === 'tile' ? 'Tile' : 'Panel';
  const panelAreaSqFt = toSquareFeet((toMillimeters(form.width, form.dimensionUnit) * toMillimeters(form.height, form.dimensionUnit)) / 1_000_000);

  useEffect(() => {
    if (!open) return;
    setForm(material ? {
      materialType: material.materialType ?? 'panel',
      sku: material.sku,
      category: material.category,
      finish: material.finish,
      width: fromMillimeters(material.widthMm, 'ft'),
      height: fromMillimeters(material.heightMm, 'ft'),
      dimensionUnit: 'ft',
      sheetPrice: material.sheetPrice,
      imageDataUrl: material.imageDataUrl,
      previewUrl: material.previewUrl ?? '',
      notes: material.notes,
    } : INITIAL_FORM);
    setError('');
  }, [material, open]);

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
    if (form.width <= 0 || form.height <= 0) {
      setError(`${pieceLabel} width and height must be greater than zero.`);
      return;
    }
    if (form.previewUrl.trim() && !isSafeExternalUrl(form.previewUrl)) {
      setError('Use a complete 360 preview link beginning with http:// or https://.');
      return;
    }
    setIsSaving(true);
    try {
      const draft = {
        materialType: form.materialType,
        sku: form.sku.trim(),
        category: form.category.trim() || 'Other',
        finish: form.finish.trim() || 'Unspecified',
        widthMm: toMillimeters(form.width, form.dimensionUnit),
        heightMm: toMillimeters(form.height, form.dimensionUnit),
        sheetPrice: form.sheetPrice,
        imageDataUrl: form.imageDataUrl,
        previewUrl: form.previewUrl.trim(),
        notes: form.notes,
      };
      if (material) await updateMaterial(material.id, draft);
      else await addMaterial(draft);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!material || !window.confirm(`Remove ${material.sku} from your material library?`)) return;
    setIsDeleting(true);
    try {
      await deleteMaterial(material.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} kicker="Material library" title={isEditing ? `Edit ${pieceLabel.toLowerCase()}` : `Add a ${pieceLabel.toLowerCase()}`} footer={<Button size="lg" className="w-full" onClick={() => void save()} disabled={isSaving}>{isSaving ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />} {isEditing ? 'Save changes' : 'Save to library'}</Button>}>
      <div className="grid gap-5">
       <div className="group relative min-h-44 overflow-hidden rounded-[1.6rem] border border-dashed border-line bg-white text-center">
  <label htmlFor="material-gallery-input" className="grid min-h-44 cursor-pointer place-items-center">
    {form.imageDataUrl
      ? <img src={form.imageDataUrl} alt="Material preview" className="absolute inset-0 h-full w-full object-cover" />
      : <div className="grid justify-items-center gap-3 px-8">
          <div className="size-14" />
          <div>
            <p className="font-bold">Add a photo of the {pieceLabel.toLowerCase()}</p>
            <p className="mt-1 text-xs text-zinc-500">
              Take a photo or choose one from your files · Compressed to WebP under 150KB
            </p>
          </div>
        </div>}
    <div className="absolute bottom-3 right-3 rounded-full bg-white/90 p-2 text-ink shadow-sm">
      <ImagePlus size={16} />
    </div>
  </label>

  <button
    type="button"
    aria-label="Take a photo with the camera"
    onClick={() => cameraInputRef.current?.click()}
    className="absolute left-1/2 top-6 z-10 flex size-14 -translate-x-1/2 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-zinc-100"
  >
    <Camera size={24} />
  </button>

  <input
    id="material-gallery-input"
    type="file"
    accept="image/*"
    className="sr-only"
    onChange={(event) => void onFileChange(event)}
  />
  <input
    ref={cameraInputRef}
    type="file"
    accept="image/*"
    capture="environment"
    className="sr-only"
    onChange={(event) => void onFileChange(event)}
  />
</div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Material type"><Select value={form.materialType} onChange={(event) => update('materialType', event.target.value as MaterialType)}><option value="panel">Panel</option><option value="tile">Tile</option></Select></Field>
          <Field label="SKU"><Input value={form.sku} onChange={(event) => update('sku', event.target.value)} placeholder="e.g. APL-501" /></Field>
          <Field label="Category"><Select value={form.category} onChange={(event) => update('category', event.target.value)}><option>Laminate</option><option>Veneer</option><option>Acrylic</option><option>HDHMR</option><option>Plywood</option><option>Ceramic tile</option><option>Porcelain tile</option><option>Stone tile</option><option>Other</option></Select></Field>
          <Field label="Finish"><Input value={form.finish} onChange={(event) => update('finish', event.target.value)} placeholder="e.g. Smoked oak matte" /></Field>
          <Field label={`${pieceLabel} price`} hint="INR / piece"><Input type="number" min="0" value={form.sheetPrice} onChange={(event) => update('sheetPrice', Number(event.target.value))} /></Field>
          <Field label="360 preview URL" hint="Optional"><Input type="url" value={form.previewUrl} onChange={(event) => update('previewUrl', event.target.value)} placeholder="https://your-preview-link.com" /></Field>
          <div />
          <Field label={`${pieceLabel} width`}><div className="flex gap-2"><Input type="number" min="0" value={form.width} onChange={(event) => update('width', Number(event.target.value))} /><Select aria-label={`${pieceLabel} width unit`} value={form.dimensionUnit} onChange={(event) => update('dimensionUnit', event.target.value as DimensionUnit)} className="w-28 shrink-0 px-3">{USER_DIMENSION_UNITS.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</Select></div></Field>
          <Field label={`${pieceLabel} height`}><div className="flex gap-2"><Input type="number" min="0" value={form.height} onChange={(event) => update('height', Number(event.target.value))} /><Select aria-label={`${pieceLabel} height unit`} value={form.dimensionUnit} onChange={(event) => update('dimensionUnit', event.target.value as DimensionUnit)} className="w-28 shrink-0 px-3">{USER_DIMENSION_UNITS.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</Select></div></Field>
        </div>
        <p className="rounded-2xl border border-line bg-white px-4 py-3 text-sm text-zinc-600">{pieceLabel} coverage: <strong>{panelAreaSqFt.toFixed(2)} sq ft</strong>. Stored internally in millimetres for consistent calculations.</p>
        <Field label="Notes"><Textarea value={form.notes} onChange={(event) => update('notes', event.target.value)} placeholder="Supplier, texture, batch notes..." /></Field>
        {isEditing ? <button type="button" onClick={() => void remove()} disabled={isSaving || isDeleting} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"><Trash2 size={17} /> {isDeleting ? 'Removing material...' : 'Remove material'}</button> : null}
        {error ? <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p> : null}
      </div>
    </BottomSheet>
  );
}
