import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration' | 'onDrag' | 'onDragStart' | 'onDragEnd'> {
  tone?: 'ink' | 'paper' | 'outline' | 'quiet';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ className, tone = 'ink', size = 'md', children, ...props }: ButtonProps) {
  const toneClass = {
    ink: 'bg-ink text-paper hover:bg-black',
    paper: 'bg-paper text-ink hover:bg-white',
    outline: 'border border-line bg-transparent text-ink hover:bg-white',
    quiet: 'bg-transparent text-zinc-600 hover:bg-white hover:text-ink',
  }[tone];
  const sizeClass = {
    sm: 'min-h-10 px-3 text-xs',
    md: 'min-h-12 px-4 text-sm',
    lg: 'min-h-14 px-5 text-sm',
  }[size];

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      className={cn('inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40', toneClass, sizeClass, className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, hint, children, className }: FieldProps) {
  return (
    <label className={cn('grid gap-2', className)}>
      <span className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">
        <span>{label}</span>
        {hint ? <span className="font-medium tracking-normal text-zinc-400">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn('min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10', className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn('min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10', className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn('min-h-24 w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-base outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10', className)} {...props} />;
}

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function BottomSheet({ open, onClose, title, kicker, children, footer }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/20 p-0 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Close sheet" className="absolute inset-0 cursor-default" onClick={onClose} />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 max-h-[92vh] max-h-[92dvh] w-full overflow-hidden rounded-t-[2rem] border border-line bg-paper shadow-soft sm:max-w-2xl sm:rounded-[2rem]"
          >
            <div className="flex items-start justify-between gap-5 border-b border-line px-5 pb-4 pt-5 sm:px-7">
              <div className="min-w-0">
                {kicker ? <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">{kicker}</p> : null}
                <h2 className="break-words text-2xl font-black tracking-[-0.04em]">{title}</h2>
              </div>
              <Button tone="outline" size="sm" aria-label="Close" onClick={onClose}>
                <X size={17} />
              </Button>
            </div>
            <div className="max-h-[calc(92vh-150px)] max-h-[calc(92dvh-150px)] overflow-y-auto px-5 py-5 sm:px-7">{children}</div>
            {footer ? <div className="safe-bottom border-t border-line bg-paper px-5 py-4 sm:px-7">{footer}</div> : null}
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function Pill({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={cn('min-h-10 rounded-full border px-4 text-xs font-bold transition-colors', active ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-zinc-600 hover:border-ink hover:text-ink')}
    >
      {children}
    </motion.button>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">{children}</p>;
}
