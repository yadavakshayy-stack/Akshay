import React from 'react';
import { 
  Plus, 
  Download, 
  Search, 
  Smartphone, 
  Sparkles, 
  X,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  HardDriveDownload,
  CheckCircle2,
  Settings
} from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import { soundFX } from '../utils/audio';

interface AppHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedBrand: string;
  onBrandChange: (brand: string) => void;
  selectedPaymentMode: string;
  onPaymentModeChange: (mode: string) => void;
  onNewSaleClick: () => void;
  onExportClick: () => void;
  onOpenSettings: () => void;
  onOpenInstall: () => void;
  totalSalesCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  searchQuery,
  onSearchChange,
  selectedBrand,
  onBrandChange,
  selectedPaymentMode,
  onPaymentModeChange,
  onNewSaleClick,
  onExportClick,
  onOpenSettings,
  onOpenInstall,
  totalSalesCount,
  soundEnabled,
  onToggleSound,
}) => {
  const { settings } = useSettingsStore();

  const logoGradient = (() => {
    switch (settings.storeProfile.storeLogo) {
      case 'gem-purple': return 'from-purple-400 via-pink-500 to-indigo-600';
      case 'gem-emerald': return 'from-emerald-400 via-teal-500 to-cyan-600';
      case 'gem-amber': return 'from-amber-400 via-orange-500 to-yellow-600';
      case 'gem-rose': return 'from-rose-400 via-pink-600 to-purple-600';
      case 'gem-ice': return 'from-sky-300 via-blue-400 to-slate-700';
      default: return 'from-cyan-400 via-indigo-500 to-purple-500';
    }
  })();

  const brandOptions = ['All', ...settings.brands];

  return (
    <header className="mb-5 space-y-3.5">
      {/* Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {/* Brand / Logo with Liquid Glass Jewel Icon */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className={`relative w-11 h-11 rounded-2xl p-[1.5px] bg-gradient-to-tr ${logoGradient} shadow-[0_0_25px_rgba(6,182,212,0.45)] group`}>
            {/* Top specular reflection dot */}
            <div className="absolute top-1.5 left-2 w-2 h-1 rounded-full bg-white/70 blur-[0.3px]" />
            <div className="w-full h-full rounded-[14px] bg-slate-950/85 flex items-center justify-center border border-white/30 backdrop-blur-xl">
              <Smartphone className="w-5 h-5 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold font-display tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent drop-shadow-sm">
                {settings.storeProfile.storeName || 'AQUA GLAZE'}
              </h1>
              <span className="text-[9px] uppercase font-mono font-bold tracking-widest px-2.5 py-0.5 rounded-full liquid-glass-pill text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.35)] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                LIQUID GLASS
              </span>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span className="truncate max-w-[200px] sm:max-w-none">{settings.storeProfile.subtitle || 'Smartphone Sales Tracker'}</span>
              <span className="w-1 h-1 rounded-full bg-cyan-400" />
              <span className="text-cyan-300/90 font-medium">{settings.storeProfile.currencySymbol} Active</span>
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Sound FX Toggle Pill */}
          <button
            type="button"
            onClick={onToggleSound}
            className={`p-2.5 rounded-xl liquid-glass border transition-all active:scale-95 shadow-md flex items-center gap-1.5 cursor-pointer ${
              soundEnabled
                ? 'text-cyan-300 border-cyan-400/40 bg-cyan-500/10 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                : 'text-slate-400 border-white/15 hover:text-slate-200'
            }`}
            title={soundEnabled ? 'Mute tactile UI sound effects' : 'Enable tactile UI sound effects'}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-cyan-300" />
                <span className="hidden md:inline text-[11px] font-medium text-cyan-200">Audio</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span className="hidden md:inline text-[11px] font-medium text-slate-400">Muted</span>
              </>
            )}
          </button>

          {/* Global Settings Hub Trigger Button */}
          <button
            type="button"
            onClick={() => {
              soundFX.playHapticClick();
              onOpenSettings();
            }}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl liquid-glass hover:bg-white/[0.18] text-cyan-300 text-xs font-semibold border border-cyan-400/35 transition-all active:scale-95 shadow-md cursor-pointer group"
            title="Open Global Settings Hub"
            aria-label="Open settings"
          >
            <SlidersHorizontal className="w-4 h-4 text-cyan-300 group-hover:rotate-45 transition-transform" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {/* Install App / APK Guide Trigger */}
          <button
            type="button"
            onClick={() => {
              soundFX.playHapticClick();
              onOpenInstall();
            }}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl liquid-glass hover:bg-white/[0.18] text-emerald-300 text-xs font-semibold border border-emerald-400/35 transition-all active:scale-95 shadow-md cursor-pointer"
            title="Install Android App or generate APK"
            aria-label="Install app or APK guide"
          >
            <Smartphone className="w-4 h-4 text-emerald-300" />
            <span className="hidden sm:inline">Get App</span>
          </button>

          {/* Export to CSV Button */}
          <button
            type="button"
            onClick={onExportClick}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2.5 rounded-xl liquid-glass hover:bg-white/[0.16] text-slate-200 text-xs font-semibold border border-white/25 transition-all active:scale-95 shadow-lg group cursor-pointer whitespace-nowrap"
            title="Export all sales to Excel/CSV"
          >
            <Download className="w-3.5 h-3.5 text-cyan-300 group-hover:scale-110 transition-transform shrink-0" />
            <span className="hidden sm:inline">Export CSV</span>
            <span className="sm:hidden">Export</span>
          </button>

          {/* New Sale Button with Liquid Gradient Glass */}
          <button
            type="button"
            onClick={onNewSaleClick}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4.5 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-xs font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-cyan-100 shrink-0" />
            <span>New Sale</span>
          </button>
        </div>
      </div>

      {/* Search Bar - search by name, model, or number */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search customer name, smartphone model, IMEI or phone number..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl liquid-glass-input text-xs sm:text-sm text-white placeholder-slate-400 border border-white/15 focus:border-cyan-400/60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                soundFX.playHapticClick();
                onSearchChange('');
              }}
              className="absolute right-3 p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Brand & Payment Mode Horizontal Filter Chips with Liquid Glass Pills */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        {/* Brand horizontal chips from dynamic settings */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar flex-1">
          {brandOptions.map((brand) => (
            <button
              key={brand}
              onClick={() => {
                soundFX.playHapticClick();
                onBrandChange(brand);
              }}
              className={`px-3 py-1.2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                selectedBrand === brand
                  ? 'liquid-glass-pill bg-cyan-500/30 text-cyan-100 border-cyan-400/80 shadow-[0_0_15px_rgba(6,182,212,0.4)] font-bold scale-[1.03]'
                  : 'liquid-glass-pill text-slate-400 hover:text-slate-200 hover:border-white/30'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>

        {/* Payment Mode quick selector pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar shrink-0">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-1 hidden md:inline">Mode:</span>
          {['All', 'Cash', 'UPI', 'Credit Card', 'Finance / EMI'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                soundFX.playHapticClick();
                onPaymentModeChange(mode);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                selectedPaymentMode === mode
                  ? mode === 'Finance / EMI'
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                    : 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.08]'
              }`}
            >
              {mode === 'All' ? 'All Modes' : mode}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};

