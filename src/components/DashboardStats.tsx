import React from 'react';
import { Smartphone, IndianRupee, TrendingUp, Award, Target, Zap, CircleDollarSign } from 'lucide-react';
import { motion } from 'motion/react';
import { SaleRecord } from '../types';
import { formatCurrency } from '../utils/formatters';
import { getTodayDateString } from '../data/mockData';
import { useSettingsStore } from '../store/settingsStore';

interface DashboardStatsProps {
  sales: SaleRecord[];
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ sales }) => {
  const { settings } = useSettingsStore();
  const { currencySymbol, currencyCode } = settings.storeProfile;
  const todayStr = getTodayDateString();

  // Today's sales calculations
  const todaySales = sales.filter((s) => s.date === todayStr);
  const todayUnits = todaySales.length;
  const todayRevenue = todaySales.reduce((acc, curr) => acc + curr.price, 0);

  // Overall calculations
  const totalUnits = sales.length;
  const totalRevenue = sales.reduce((acc, curr) => acc + curr.price, 0);
  const avgTicket = totalUnits > 0 ? Math.round(totalRevenue / totalUnits) : 0;

  // Daily target (e.g. 5 units)
  const targetUnits = 5;
  const targetPercent = Math.min(100, Math.round((todayUnits / targetUnits) * 100));

  return (
    <div className="space-y-3 mb-5">
      {/* High Density Today's Target Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="liquid-glass-card p-3.5 sm:p-4 relative overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Daily Store Target
                </span>
                <span className="text-[10px] px-2 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-semibold">
                  {targetPercent}% Achieved
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {todayUnits} of {targetUnits} target devices sold today
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-xs font-mono font-bold text-cyan-300">
              {formatCurrency(todayRevenue, currencySymbol, currencyCode)}
            </span>
            <div className="text-[10px] text-slate-400">Today's Inflow</div>
          </div>
        </div>

        {/* Liquid Glass Fluid Progress Tube */}
        <div className="w-full h-3 bg-slate-950/70 rounded-full overflow-hidden p-[1.5px] border border-white/20 shadow-[inset_0_2px_5px_rgba(0,0,0,0.7)] backdrop-blur-md relative">
          <div className="absolute top-[1px] left-3 right-3 h-[1px] bg-white/35 rounded-full z-10 pointer-events-none" />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(6, targetPercent)}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-teal-400 to-indigo-500 shadow-[0_0_16px_rgba(34,211,238,0.6)] relative overflow-hidden"
          >
            {/* Liquid shimmer wave */}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.5)_50%,transparent_100%)] animate-pulse" />
          </motion.div>
        </div>
      </motion.div>

      {/* High Density Quick Stat Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        {/* Today Units Sold Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="liquid-glass-card p-3.5 sm:p-4 relative overflow-hidden flex flex-col justify-between group"
        >
          {/* Subtle liquid glow spot */}
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />

          <div className="flex items-center justify-between mb-2 relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Today's Units
            </span>
            <div className="w-7 h-7 rounded-lg liquid-glass-pill flex items-center justify-center text-cyan-300 border border-cyan-400/40">
              <Smartphone className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 relative z-10">
            <div className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
              {todayUnits}
            </div>
            <span className="text-[11px] text-cyan-200/80 font-medium">Smartphones</span>
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 relative z-10">
            <span className="flex items-center gap-1 text-cyan-300 font-medium">
              <TrendingUp className="w-3 h-3" />
              Live Pace
            </span>
            <span className="text-slate-300 font-mono">{totalUnits} total recorded</span>
          </div>
        </motion.div>

        {/* Today's Revenue Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="liquid-glass-card p-3.5 sm:p-4 relative overflow-hidden flex flex-col justify-between group"
        >
          {/* Subtle liquid glow spot */}
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />

          <div className="flex items-center justify-between mb-2 relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Today's Turnover
            </span>
            <div className="w-7 h-7 rounded-lg liquid-glass-pill flex items-center justify-center text-emerald-300 border border-emerald-400/40 font-mono font-bold text-xs">
              {currencySymbol}
            </div>
          </div>

          <div className="text-xl sm:text-2xl font-extrabold font-mono text-white tracking-tight bg-gradient-to-r from-emerald-300 via-cyan-200 to-white bg-clip-text text-transparent truncate relative z-10">
            {formatCurrency(todayRevenue, currencySymbol, currencyCode)}
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 relative z-10">
            <span>Overall Sales</span>
            <span className="font-mono text-emerald-300 font-bold">
              {formatCurrency(totalRevenue, currencySymbol, currencyCode)}
            </span>
          </div>
        </motion.div>

        {/* Average Device Price Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.15 }}
          className="liquid-glass-card p-3.5 sm:p-4 relative overflow-hidden flex flex-col justify-between group"
        >
          {/* Subtle liquid glow spot */}
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-purple-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />

          <div className="flex items-center justify-between mb-2 relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
              Average Ticket
            </span>
            <div className="w-7 h-7 rounded-lg liquid-glass-pill flex items-center justify-center text-purple-300 border border-purple-400/40">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="text-xl sm:text-2xl font-extrabold font-mono text-white tracking-tight truncate relative z-10">
            {formatCurrency(avgTicket, currencySymbol, currencyCode)}
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] relative z-10">
            <span className="text-slate-400">Sync Status</span>
            <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              100% Persisted
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

