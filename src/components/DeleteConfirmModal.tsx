import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SaleRecord } from '../types';
import { formatINR } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  sale: SaleRecord | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  sale,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen || !sale) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-sm rounded-[24px] p-6 liquid-glass border border-rose-500/30 shadow-[0_20px_60px_rgba(0,0,0,0.8)] text-slate-100"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto mb-4 text-rose-400">
            <Trash2 className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-bold text-center text-white mb-2 font-display">
            Delete Sale Record?
          </h3>
          <p className="text-xs text-center text-slate-300 mb-4">
            Are you sure you want to remove the sale of <span className="font-semibold text-white">{sale.phoneModel}</span> to <span className="font-semibold text-white">{sale.customerName}</span> ({formatINR(sale.price)})? This action cannot be undone.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                soundFX.playHapticClick();
                onCancel();
              }}
              className="py-2.5 px-4 rounded-xl liquid-glass-pill text-slate-300 hover:text-white text-xs font-semibold border border-white/20 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold shadow-[0_8px_25px_rgba(244,63,94,0.4)] border border-rose-400/40 transition-all active:scale-95 cursor-pointer"
            >
              Confirm Delete
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
