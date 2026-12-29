import React, { useState, useEffect } from 'react';
import { Plus, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SaleRecord, SaleFormData } from './types';
import { getInitialSales } from './data/mockData';
import { LiquidBackground } from './components/LiquidBackground';
import { AppHeader } from './components/AppHeader';
import { DashboardStats } from './components/DashboardStats';
import { CustomerFeed } from './components/CustomerFeed';
import { SaleFormModal } from './components/SaleFormModal';
import { DigitalInvoiceModal } from './components/DigitalInvoiceModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { GlobalSettingsModal } from './components/GlobalSettingsModal';
import { InstallAppModal } from './components/InstallAppModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { exportSalesToCSV } from './utils/formatters';
import { soundFX } from './utils/audio';
import { useSettingsStore } from './store/settingsStore';

const STORAGE_KEY = 'liquid_smartphone_sales_records_v1';

export default function App() {
  // LocalStorage state persistence
  const [sales, setSales] = useState<SaleRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load sales from localStorage:', e);
    }
    return getInitialSales();
  });

  // Sound effects enabled state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundFX.isEnabled());

  const handleToggleSound = () => {
    const next = soundFX.toggle();
    setSoundEnabled(next);
    showToast(next ? 'Tactile sound effects enabled' : 'Tactile sound effects muted');
  };

  // Save to LocalStorage whenever sales change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sales));
    } catch (e) {
      console.warn('Failed to persist sales to localStorage:', e);
    }
  }, [sales]);

  // Filtering & search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedPaymentMode, setSelectedPaymentMode] = useState('All');

  // Modals
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<SaleRecord | null>(null);
  const [invoiceModalSale, setInvoiceModalSale] = useState<SaleRecord | null>(null);
  const [deletingSaleId, setDeletingSaleId] = useState<string | null>(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter sales
  const filteredSales = sales.filter((sale) => {
    // Brand filter
    if (selectedBrand !== 'All' && sale.brand.toLowerCase() !== selectedBrand.toLowerCase()) {
      return false;
    }

    // Payment Mode filter
    if (selectedPaymentMode !== 'All') {
      if (selectedPaymentMode === 'Finance / EMI') {
        const isEmi = sale.paymentMode === 'Finance / EMI' || sale.paymentMode === 'EMI / Finance';
        if (!isEmi) return false;
      } else {
        if (sale.paymentMode !== selectedPaymentMode) return false;
      }
    }

    // Search query filter (search by customer name, phone number, model, or IMEI)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = sale.customerName.toLowerCase().includes(q);
      const matchPhone = sale.customerPhone.includes(q);
      const matchModel = sale.phoneModel.toLowerCase().includes(q);
      const matchBrand = sale.brand.toLowerCase().includes(q);
      const matchImei = sale.imei ? sale.imei.toLowerCase().includes(q) : false;
      const matchProvider = sale.financeProvider ? sale.financeProvider.toLowerCase().includes(q) : false;
      return matchName || matchPhone || matchModel || matchBrand || matchImei || matchProvider;
    }

    return true;
  });

  // Handle Save / Add / Update Sale
  const handleSaveSale = (formData: SaleFormData, editId?: string) => {
    if (editId) {
      // Update existing
      soundFX.playEditSaleSound();
      setSales((prev) =>
        prev.map((item) => {
          if (item.id === editId) {
            return {
              ...item,
              ...formData,
            };
          }
          return item;
        })
      );
      showToast('Sale record updated successfully!');
    } else {
      // Add new sale with rewarding tactile glass chime
      soundFX.playAddSaleSound();
      const newSaleId = `sale-${Date.now()}`;
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const newInvoiceNum = `INV-LG-${randomSuffix}`;

      const newSale: SaleRecord = {
        id: newSaleId,
        invoiceNumber: newInvoiceNum,
        ...formData,
        createdAt: Date.now(),
      };

      setSales((prev) => [newSale, ...prev]);
      showToast(`Sale recorded! Invoice #${newInvoiceNum}`);

      // Auto-preview digital invoice for newly added sale to delight the clerk
      setInvoiceModalSale(newSale);
    }
  };

  // Handle Delete with subtle tactile thud
  const handleConfirmDelete = () => {
    if (!deletingSaleId) return;
    soundFX.playDeleteRecordSound();
    setSales((prev) => prev.filter((s) => s.id !== deletingSaleId));
    setDeletingSaleId(null);
    showToast('Record removed.');
  };

  // Handle Export CSV
  const handleExport = () => {
    soundFX.playWaterDropSound();
    const listToExport = filteredSales.length > 0 ? filteredSales : sales;
    exportSalesToCSV(listToExport);
    showToast(`Exported ${listToExport.length} records to CSV!`);
  };

  const salePendingDeletion = sales.find((s) => s.id === deletingSaleId) || null;

  // Brand distribution calculation for High Density sidebar
  const brandStats = React.useMemo(() => {
    const counts: Record<string, number> = {};
    sales.forEach((s) => {
      counts[s.brand] = (counts[s.brand] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [sales]);

  return (
    <div className="min-h-screen text-slate-100 relative font-sans">
      {/* Dynamic High Density Radial Gradient Background */}
      <LiquidBackground />

      {/* Main Container */}
      <main className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 pb-24">
        {/* Header & Navigation */}
        <AppHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedBrand={selectedBrand}
          onBrandChange={setSelectedBrand}
          selectedPaymentMode={selectedPaymentMode}
          onPaymentModeChange={setSelectedPaymentMode}
          onNewSaleClick={() => {
            soundFX.playHapticClick();
            setEditingSale(null);
            setIsSaleModalOpen(true);
          }}
          onExportClick={handleExport}
          onOpenSettings={() => {
            soundFX.playHapticClick();
            setIsSettingsOpen(true);
          }}
          onOpenInstall={() => {
            soundFX.playHapticClick();
            setIsInstallOpen(true);
          }}
          totalSalesCount={sales.length}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />

        {/* High Density Desktop / Mobile Grid Layout */}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* Left Column / Sidebar (High Density Store Analytics & Quick Launch) */}
          <aside className="w-full lg:w-[330px] xl:w-[350px] shrink-0 flex flex-col gap-4">
            {/* Dashboard Stat Cards & Daily Target */}
            <DashboardStats sales={sales} />

            {/* Brand Share Widget in Liquid Glass */}
            <div className="liquid-glass-card p-4 hidden lg:block">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Brand Volume Share
                </span>
                <span className="text-[10px] text-cyan-300 font-mono font-semibold px-2 py-0.5 rounded-full liquid-glass-pill border border-cyan-400/30">
                  {sales.length} units total
                </span>
              </div>
              <div className="space-y-2.5">
                {brandStats.slice(0, 5).map(([brandName, count]) => {
                  const pct = sales.length > 0 ? Math.round((count / sales.length) * 100) : 0;
                  return (
                    <div key={brandName} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-200 font-medium">{brandName}</span>
                        <span className="text-cyan-300 font-mono text-[11px] font-semibold">{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-950/70 rounded-full overflow-hidden p-[1px] border border-white/15 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)] backdrop-blur-md">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 via-teal-400 to-purple-500 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Main Column: Customer Sales Feed */}
          <section className="flex-1 min-w-0 w-full flex flex-col gap-4">
            <CustomerFeed
              sales={filteredSales}
              onEdit={(sale) => {
                soundFX.playHapticClick();
                setEditingSale(sale);
                setIsSaleModalOpen(true);
              }}
              onDelete={(id) => {
                soundFX.playHapticClick();
                setDeletingSaleId(id);
              }}
              onViewInvoice={(sale) => {
                soundFX.playInvoiceSound();
                setInvoiceModalSale(sale);
              }}
              onNewSaleClick={() => {
                soundFX.playHapticClick();
                setEditingSale(null);
                setIsSaleModalOpen(true);
              }}
              hasFilterActive={Boolean(searchQuery || selectedBrand !== 'All' || selectedPaymentMode !== 'All')}
              onResetFilters={() => {
                soundFX.playHapticClick();
                setSearchQuery('');
                setSelectedBrand('All');
                setSelectedPaymentMode('All');
              }}
            />
          </section>
        </div>

        {/* Liquid Glass Footer Status Bar */}
        <footer className="mt-8 liquid-glass p-3.5 rounded-2xl border border-white/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 shadow-xl">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-pulse" />
            <span className="font-semibold text-slate-200">Fluid Local Storage Active</span>
            <span className="text-slate-600">•</span>
            <span className="text-cyan-300 font-mono">{sales.length} transactions stored</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="text-cyan-300 hover:text-cyan-200 font-medium transition-colors px-2.5 py-1 rounded-lg liquid-glass-pill hover:bg-white/10 cursor-pointer"
            >
              Download Backup (CSV)
            </button>
            <span className="text-slate-600">•</span>
            <button
              onClick={() => {
                soundFX.playHapticClick();
                setEditingSale(null);
                setIsSaleModalOpen(true);
              }}
              className="text-cyan-100 font-semibold transition-colors px-3 py-1 rounded-lg liquid-glass-btn-primary cursor-pointer"
            >
              + New Transaction
            </button>
          </div>
        </footer>
      </main>

      {/* Mobile Floating Action Button (FAB) in Liquid Glass */}
      <div className="fixed bottom-5 right-5 sm:hidden z-40">
        <button
          type="button"
          onClick={() => {
            soundFX.playHapticClick();
            setEditingSale(null);
            setIsSaleModalOpen(true);
          }}
          className="relative w-14 h-14 rounded-full liquid-glass-btn-primary text-white flex items-center justify-center active:scale-90 transition-transform cursor-pointer overflow-hidden group shadow-[0_10px_35px_rgba(6,182,212,0.6)]"
          title="New Sale"
        >
          {/* Specular bubble highlight */}
          <div className="absolute top-2 left-3 w-4 h-2 rounded-full bg-white/60 blur-[0.4px] rotate-[-30deg]" />
          <Plus className="w-7 h-7 text-white drop-shadow-md" />
        </button>
      </div>

      {/* Add / Edit Sale Modal */}
      <SaleFormModal
        isOpen={isSaleModalOpen}
        onClose={() => {
          setIsSaleModalOpen(false);
          setEditingSale(null);
        }}
        onSubmit={handleSaveSale}
        editingSale={editingSale}
      />

      {/* Digital Invoice Preview Modal */}
      <DigitalInvoiceModal
        sale={invoiceModalSale}
        onClose={() => setInvoiceModalSale(null)}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingSaleId)}
        sale={salePendingDeletion}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingSaleId(null)}
      />

      {/* Global Settings Hub Modal */}
      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        sales={sales}
        onImportSales={(importedSales) => {
          setSales(importedSales);
          showToast(`Imported ${importedSales.length} records!`);
        }}
        onClearAllSales={() => {
          setSales([]);
          showToast('All transaction records cleared.');
        }}
        showToast={showToast}
      />

      {/* Install App & APK Guide Modal */}
      <InstallAppModal
        isOpen={isInstallOpen}
        onClose={() => setIsInstallOpen(false)}
        showToast={showToast}
      />

      {/* Offline Status Banner */}
      <OfflineIndicator />

      {/* Floating Action Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full liquid-glass border border-cyan-400/40 text-cyan-200 text-xs font-semibold flex items-center gap-2 shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
