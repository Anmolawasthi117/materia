import { ArrowUpRight, Box, Edit3, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Material } from '../types';
import { formatCurrency, formatNumber, toSquareFeet } from '../lib/calc';
import { Button, cn } from './ui';

interface MaterialCardProps {
  material: Material;
  index: number;
  onOpen: () => void;
  onEdit: () => void;
}

export function MaterialCard({ material, index, onOpen, onEdit }: MaterialCardProps) {
  const panelAreaSqFt = toSquareFeet((material.widthMm * material.heightMm) / 1_000_000);
  const pieceLabel = material.materialType === 'tile' ? 'Tile' : 'Panel';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, type: 'spring', stiffness: 260, damping: 24 }}
      className={cn('group overflow-hidden rounded-[1.6rem] border border-line bg-white shadow-[0_1px_0_rgba(17,17,17,0.03)]', index === 0 && 'sm:col-span-2')}
    >
      <div className="relative aspect-[1.36] overflow-hidden bg-[#e7e1d7]">
        {material.imageDataUrl ? <img src={material.imageDataUrl} alt={`${material.sku} ${material.finish} swatch`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-zinc-400"><Box size={34} strokeWidth={1.2} /></div>}
        <div className="absolute left-3 top-3 flex gap-2"><span className="rounded-full border border-white/60 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur">{pieceLabel}</span><span className="rounded-full border border-white/60 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur">{material.category}</span></div>
        <div className="absolute bottom-3 right-3 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-paper">{formatCurrency(material.sheetPrice)} / piece</div>
      </div>
      <div className="grid gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-sm font-black tracking-[-0.02em]">{material.sku}</p><p className="mt-1 text-sm text-zinc-500">{material.finish}</p></div>
          <p className="text-right text-[11px] font-semibold leading-5 text-zinc-400">{formatNumber(panelAreaSqFt, 2)} sq ft<br />per {pieceLabel.toLowerCase()}</p>
        </div>
        <Button tone="outline" size="sm" className="w-full justify-between" onClick={onOpen}>Open quotation studio <ArrowUpRight size={16} /></Button>
        <div className="flex gap-2">
          {material.previewUrl ? <a href={material.previewUrl} target="_blank" rel="noreferrer" className="flex min-h-11 min-w-0 flex-1 items-center justify-between rounded-xl border border-line px-3 text-sm font-bold transition-colors hover:bg-paper">View 360 preview <ExternalLink size={16} /></a> : <span className="flex min-h-11 min-w-0 flex-1 items-center rounded-xl border border-dashed border-line px-3 text-xs font-semibold text-zinc-400">No 360 preview added</span>}
          <Button tone="quiet" size="sm" aria-label={`Edit ${material.sku}`} onClick={onEdit}><Edit3 size={16} /></Button>
        </div>
      </div>
    </motion.article>
  );
}
