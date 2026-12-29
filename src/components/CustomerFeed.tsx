import React, { useState } from 'react';
import { 
  ArrowUpDown, 
  Smartphone, 
  Plus, 
  SearchX, 
  CalendarDays,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SaleRecord } from '../types';
import { CustomerCard } from './CustomerCard';

interface CustomerFeedProps {
  sales: SaleRecord[];
  onEdit: (sale: SaleRecord) => void;
  onDelete: (id: string) => void;
  onViewInvoice: (sale: SaleRecord) => void;
  onNewSaleClick: () => void;
  hasFilterActive: boolean;
  onResetFilters: () => void;
}

export const CustomerFeed: React.FC<CustomerFeedProps> = ({
  sales,
  onEdit,
  onDelete,
  onViewInvoice,
  onNewSaleClick,
  hasFilterActive,
  onResetFilters,
}) => {
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price-high' | 'price-low'>('newest');

  // Sort sales
  const sortedSales = [...sales].sort((a, b) => {
    if (sortBy === 'newest') return b.createdAt - a.createdAt;
    if (sortBy === 'oldest') return a.createdAt - b.createdAt;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'price-low') return a.price - b.price;
    return 0;
  });

  return (
    <div className="space-y-4">
      {/* Feed Section Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-bold font-display text-white tracking-tight">
            Customer Sales Feed
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded-full liquid-badge text-cyan-300 font-mono">
            {sales.length}
          </span>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-1.5 text-xs text-slate-300">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="liquid-glass-pill px-3 py-1.5 text-xs text-cyan-200 outline-none focus:border-cyan-400/70 cursor-pointer"
          >
            <option value="newest" className="bg-slate-900 text-slate-100">Newest First</option>
            <option value="oldest" className="bg-slate-900 text-slate-100">Oldest First</option>
            <option value="price-high" className="bg-slate-900 text-slate-100">Price: High to Low</option>
            <option value="price-low" className="bg-slate-900 text-slate-100">Price: Low to High</option>
          </select>
        </div>
      </div>

      {/* Feed Items */}
      {sortedSales.length > 0 ? (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <AnimatePresence mode="popLayout">
            {sortedSales.map((sale, index) => (
              <CustomerCard
                key={sale.id}
                sale={sale}
                index={index}
                onEdit={onEdit}
                onDelete={onDelete}
                onViewInvoice={onViewInvoice}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        /* Empty State */
        <div className="liquid-glass-card p-10 text-center flex flex-col items-center justify-center my-6">
          <div className="w-16 h-16 rounded-3xl liquid-glass-pill flex items-center justify-center mb-4 text-cyan-300 border border-cyan-400/30">
            {hasFilterActive ? <SearchX className="w-8 h-8" /> : <Smartphone className="w-8 h-8" />}
          </div>

          <h3 className="text-lg font-bold text-white font-display mb-1">
            {hasFilterActive ? 'No Sales Match Your Filters' : 'No Sales Recorded Yet'}
          </h3>
          <p className="text-xs text-slate-300 max-w-sm mb-5">
            {hasFilterActive
              ? 'Try modifying your search query or brand selection to discover sales records.'
              : 'Add your first smartphone sale with live customer photo capture and automatic WhatsApp receipt generator.'}
          </p>

          {hasFilterActive ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4.5 py-2.5 rounded-xl liquid-glass-pill text-xs font-semibold text-cyan-300 hover:text-white hover:border-cyan-400/50 transition-colors cursor-pointer"
            >
              Clear Search Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onNewSaleClick}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-cyan-100" />
              <span>Record First Sale</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
