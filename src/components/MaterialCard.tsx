import { ArrowUpRight, Box, Edit3, ExternalLink, Maximize2, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { Material } from '../types';
import { formatCurrency, formatNumber, toSquareFeet } from '../lib/calc';
import { isSafeExternalUrl } from '../lib/url';
import { Button, cn } from './ui';

interface MaterialCardProps {
  material: Material;
  index: number;
  onOpen: () => void;
  onEdit: () => void;
}

export function MaterialCard({ material, index, onOpen, onEdit }: MaterialCardProps) {
  const [isImagePreviewOpen, setImagePreviewOpen] = useState(false);
  const panelAreaSqFt = toSquareFeet((material.widthMm * material.heightMm) / 1_000_000);
  const pieceLabel = material.materialType === 'tile' ? 'Tile' : 'Panel';
  const hasPreviewUrl = isSafeExternalUrl(material.previewUrl ?? '');

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, type: 'spring', stiffness: 260, damping: 24 }}
      className={cn('group overflow-hidden rounded-[1.6rem] border border-line bg-white shadow-[0_1px_0_rgba(17,17,17,0.03)]', index === 0 && 'sm:col-span-2')}
    >
      <div className="relative aspect-[1.36] overflow-hidden bg-[#e7e1d7]">
        {material.imageDataUrl ? <button type="button" onClick={() => setImagePreviewOpen(true)} className="group/image relative block h-full w-full cursor-zoom-in text-left" aria-label={`Preview image for ${material.sku}`}><img src={material.imageDataUrl} alt={`${material.sku} ${material.finish} swatch`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105 group-hover/image:scale-105" /><span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-ink opacity-0 shadow-sm transition-opacity group-hover/image:opacity-100"><Maximize2 size={14} /> View image</span></button> : <div className="flex h-full items-center justify-center text-zinc-400"><Box size={34} strokeWidth={1.2} /></div>}
        <div className="absolute left-3 top-3 flex gap-2"><span className="rounded-full border border-white/60 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur">{pieceLabel}</span><span className="rounded-full border border-white/60 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur">{material.category}</span></div>
        <div className="absolute bottom-3 right-3 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-paper">{formatCurrency(material.sheetPrice)} / piece</div>
      </div>
      {isImagePreviewOpen ? createPortal(<div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`${material.sku} image preview`} onClick={() => setImagePreviewOpen(false)}><div className="relative flex max-h-[92vh] max-w-5xl items-center justify-center rounded-[1.5rem] bg-white p-2 shadow-2xl sm:p-3" onClick={(event) => event.stopPropagation()}><img src={material.imageDataUrl} alt={`${material.sku} ${material.finish} enlarged preview`} className="max-h-[86vh] max-w-full rounded-xl object-contain" /><button type="button" aria-label="Close image preview" onClick={() => setImagePreviewOpen(false)} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-ink text-paper shadow-lg transition-transform hover:scale-105"><X size={19} /></button><p className="absolute bottom-5 left-5 max-w-[calc(100%-5rem)] truncate rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-ink shadow-sm">{material.sku}</p></div></div>, document.body) : null}
      <div className="grid gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-sm font-black tracking-[-0.02em]">{material.sku}</p><p className="mt-1 text-sm text-zinc-500">{material.finish}</p></div>
          <p className="text-right text-[11px] font-semibold leading-5 text-zinc-400">{formatNumber(panelAreaSqFt, 2)} sq ft<br />per {pieceLabel.toLowerCase()}</p>
        </div>
        <Button tone="outline" size="sm" className="w-full justify-between" onClick={onOpen}>Open quotation studio <ArrowUpRight size={16} /></Button>
        <div className="flex gap-2">
          {hasPreviewUrl ? <a href={material.previewUrl} target="_blank" rel="noreferrer" className="flex min-h-11 min-w-0 flex-1 items-center justify-between rounded-xl border border-line px-3 text-sm font-bold transition-colors hover:bg-paper">View 360 preview <ExternalLink size={16} /></a> : <span className="flex min-h-11 min-w-0 flex-1 items-center rounded-xl border border-dashed border-line px-3 text-xs font-semibold text-zinc-400">No 360 preview added</span>}
          <Button tone="quiet" size="sm" aria-label={`Edit ${material.sku}`} onClick={onEdit}><Edit3 size={16} /></Button>
        </div>
      </div>
    </motion.article>
  );
}
