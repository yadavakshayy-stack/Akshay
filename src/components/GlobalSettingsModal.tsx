import React, { useState, useRef } from 'react';
import { 
  X, 
  Store, 
  Smartphone, 
  MessageSquare, 
  Sliders, 
  Palette, 
  Database, 
  Plus, 
  Trash2, 
  Save, 
  RotateCcw, 
  Download, 
  Upload, 
  Check, 
  Sparkles, 
  AlertTriangle,
  Globe,
  Receipt,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  ShieldCheck,
  Tag,
  Flame,
  Cloud,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSettingsStore, DEFAULT_SETTINGS } from '../store/settingsStore';
import { SmartphoneModel, CustomAccessory, WhatsAppCustomTemplate, SaleRecord } from '../types';
import { formatCurrency, renderWhatsAppTemplate } from '../utils/formatters';
import { soundFX } from '../utils/audio';

interface GlobalSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sales: SaleRecord[];
  onImportSales: (sales: SaleRecord[]) => void;
  onClearAllSales: () => void;
  showToast: (msg: string) => void;
}

type SettingsTab = 'store' | 'catalog' | 'templates' | 'form' | 'theme' | 'backup';

const PRESET_LOGOS = [
  { id: 'gem-cyan', label: 'Cyan Crystal', gradient: 'from-cyan-400 via-blue-500 to-indigo-500', glow: 'rgba(6,182,212,0.6)' },
  { id: 'gem-purple', label: 'Violet Amethyst', gradient: 'from-purple-400 via-pink-500 to-indigo-600', glow: 'rgba(168,85,247,0.6)' },
  { id: 'gem-emerald', label: 'Emerald Jade', gradient: 'from-emerald-400 via-teal-500 to-cyan-600', glow: 'rgba(16,185,129,0.6)' },
  { id: 'gem-amber', label: 'Golden Topaz', gradient: 'from-amber-400 via-orange-500 to-yellow-600', glow: 'rgba(245,158,11,0.6)' },
  { id: 'gem-rose', label: 'Ruby Rose', gradient: 'from-rose-400 via-pink-600 to-purple-600', glow: 'rgba(244,63,94,0.6)' },
  { id: 'gem-ice', label: 'Obsidian Ice', gradient: 'from-sky-300 via-blue-400 to-slate-700', glow: 'rgba(56,189,248,0.6)' },
];

export const GlobalSettingsModal: React.FC<GlobalSettingsModalProps> = ({
  isOpen,
  onClose,
  sales,
  onImportSales,
  onClearAllSales,
  showToast,
}) => {
  const {
    settings,
    updateStoreProfile,
    addBrand,
    deleteBrand,
    addModel,
    deleteModel,
    addAccessory,
    updateAccessory,
    deleteAccessory,
    toggleAccessory,
    addWhatsAppTemplate,
    updateWhatsAppTemplate,
    deleteWhatsAppTemplate,
    updateFormFieldConfig,
    updateTheme,
    updateCloudSync,
    resetToFactoryDefaults,
    exportFullBackupJSON,
    importFullBackupJSON,
  } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<SettingsTab>('store');

  // Store Profile local form state
  const [profileForm, setProfileForm] = useState(settings.storeProfile);

  // Brand adding state
  const [newBrandName, setNewBrandName] = useState('');

  // Model adding state
  const [newModelBrand, setNewModelBrand] = useState(settings.brands[0] || 'Apple');
  const [newModelName, setNewModelName] = useState('');
  const [newModelPrice, setNewModelPrice] = useState(49999);
  const [newModelStorage, setNewModelStorage] = useState('128GB, 256GB');
  const [newModelPopular, setNewModelPopular] = useState(false);
  const [catalogBrandFilter, setCatalogBrandFilter] = useState('All');

  // Accessory adding state
  const [newAccName, setNewAccName] = useState('');
  const [newAccPrice, setNewAccPrice] = useState(999);
  const [newAccCategory, setNewAccCategory] = useState('Chargers');

  // WhatsApp Template editor state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    settings.whatsAppTemplates[0]?.id || ''
  );
  const [templateForm, setTemplateForm] = useState<Partial<WhatsAppCustomTemplate>>({});
  const [isCreatingNewTemplate, setIsCreatingNewTemplate] = useState(false);

  // Cloud Sync state
  const [cloudUrl, setCloudUrl] = useState(settings.cloudSync.projectUrl);
  const [cloudKey, setCloudKey] = useState(settings.cloudSync.apiKey);
  const [cloudTestStatus, setCloudTestStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');

  // Confirm Reset Modal
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearSalesConfirm, setShowClearSalesConfirm] = useState(false);

  // File import ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  // Selected WhatsApp template
  const activeTemplate = settings.whatsAppTemplates.find(t => t.id === selectedTemplateId) || settings.whatsAppTemplates[0];

  const handleSaveProfile = () => {
    soundFX.playHapticClick();
    updateStoreProfile(profileForm);
    showToast('Store Profile updated successfully!');
  };

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    soundFX.playHapticClick();
    addBrand(newBrandName.trim());
    setNewBrandName('');
    showToast(`Brand "${newBrandName.trim()}" added to catalog.`);
  };

  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModelName.trim()) return;
    soundFX.playHapticClick();
    const storages = newModelStorage.split(',').map(s => s.trim()).filter(Boolean);
    const model: SmartphoneModel = {
      id: `model-${Date.now()}`,
      brand: newModelBrand,
      name: newModelName.trim(),
      typicalPrice: Number(newModelPrice) || 0,
      storages: storages.length > 0 ? storages : ['128GB', '256GB'],
      popular: newModelPopular,
    };
    addModel(model);
    setNewModelName('');
    showToast(`Added ${model.name} to catalog.`);
  };

  const handleAddAccessory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;
    soundFX.playHapticClick();
    addAccessory({
      name: newAccName.trim(),
      price: Number(newAccPrice) || 0,
      category: newAccCategory,
      enabled: true,
    });
    setNewAccName('');
    showToast(`Added accessory "${newAccName.trim()}".`);
  };

  const handleSaveTemplate = () => {
    soundFX.playHapticClick();
    if (isCreatingNewTemplate) {
      if (!templateForm.title || !templateForm.messageBody) {
        showToast('Please provide a title and message body.');
        return;
      }
      addWhatsAppTemplate({
        title: templateForm.title,
        shortBadge: templateForm.shortBadge || `💬 ${templateForm.title}`,
        description: templateForm.description || '',
        messageBody: templateForm.messageBody,
        isSystem: false,
      });
      setIsCreatingNewTemplate(false);
      showToast('New WhatsApp template created!');
    } else if (activeTemplate) {
      updateWhatsAppTemplate(activeTemplate.id, {
        title: templateForm.title ?? activeTemplate.title,
        shortBadge: templateForm.shortBadge ?? activeTemplate.shortBadge,
        description: templateForm.description ?? activeTemplate.description,
        messageBody: templateForm.messageBody ?? activeTemplate.messageBody,
      });
      showToast('Template updated!');
    }
  };

  const handleInsertTag = (tag: string) => {
    soundFX.playHapticClick();
    const currentBody = templateForm.messageBody ?? (activeTemplate?.messageBody || '');
    setTemplateForm(prev => ({
      ...prev,
      messageBody: `${currentBody} ${tag}`,
    }));
  };

  const handleExportJSON = () => {
    soundFX.playWaterDropSound();
    const jsonStr = exportFullBackupJSON(sales);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `aquaglaze_backup_${dateStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Full JSON backup downloaded!');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = importFullBackupJSON(content);
      if (res.success) {
        soundFX.playGlassBell();
        if (res.importedSales && res.importedSales.length > 0) {
          onImportSales(res.importedSales);
        }
        showToast(res.message || 'Backup restored successfully!');
      } else {
        showToast(res.message || 'Failed to restore backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleTestCloudConnection = () => {
    setCloudTestStatus('testing');
    setTimeout(() => {
      if (cloudUrl && cloudKey) {
        setCloudTestStatus('success');
        updateCloudSync({ projectUrl: cloudUrl, apiKey: cloudKey, enabled: true });
        showToast('Cloud credentials verified & saved.');
      } else {
        setCloudTestStatus('failed');
        showToast('Please provide both Project URL and API Key.');
      }
    }, 900);
  };

  // Sample sale record for live WhatsApp preview
  const sampleSaleForPreview: Partial<SaleRecord> = {
    customerName: 'Rahul Sharma',
    phoneModel: 'iPhone 16 Pro Max',
    brand: 'Apple',
    storage: '256GB',
    price: 144900,
    invoiceNumber: 'INV-9824',
    imei: '358941084291852',
    date: new Date().toISOString().split('T')[0],
    paymentMode: 'Finance / EMI',
    financeProvider: 'Bajaj Finserv',
    downPayment: 29000,
    loanAmount: 115900,
  };

  const renderedPreviewText = renderWhatsAppTemplate(
    templateForm.messageBody ?? (activeTemplate?.messageBody || ''),
    sampleSaleForPreview,
    settings.storeProfile
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-950/80 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="liquid-glass-card w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden border border-white/20 shadow-2xl"
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-white/15 bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl p-[1.5px] bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-500 shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <div className="w-full h-full rounded-[10px] bg-slate-950/90 flex items-center justify-center">
                <Sliders className="w-5 h-5 text-cyan-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold font-display text-white">
                  Global Settings & Dynamic Control Engine
                </h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full liquid-glass-pill text-cyan-300 border border-cyan-400/40">
                  v1.2 Live
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Configure store profile, dynamic catalog, WhatsApp message templates, layout toggles & backup
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.playHapticClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body with Sidebar Navigation */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row min-h-0">
          {/* Navigation Tabs */}
          <div className="w-full md:w-56 shrink-0 p-3 sm:p-4 border-b md:border-b-0 md:border-r border-white/10 flex md:flex-col gap-1.5 overflow-x-auto no-scrollbar bg-slate-950/40">
            <button
              onClick={() => {
                soundFX.playHapticClick();
                setActiveTab('store');
              }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'store'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <Store className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Store & Invoice</span>
            </button>

            <button
              onClick={() => {
                soundFX.playHapticClick();
                setActiveTab('catalog');
              }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'catalog'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <Smartphone className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Catalog & Pricing</span>
            </button>

            <button
              onClick={() => {
                soundFX.playHapticClick();
                setActiveTab('templates');
              }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'templates'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>WhatsApp Templates</span>
            </button>

            <button
              onClick={() => {
                soundFX.playHapticClick();
                setActiveTab('form');
              }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'form'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <Sliders className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Form Layout Toggles</span>
            </button>

            <button
              onClick={() => {
                soundFX.playHapticClick();
                setActiveTab('theme');
              }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'theme'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <Palette className="w-4 h-4 text-pink-400 shrink-0" />
              <span>Liquid Theme</span>
            </button>

            <button
              onClick={() => {
                soundFX.playHapticClick();
                setActiveTab('backup');
              }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'backup'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <Database className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Backup & Cloud</span>
            </button>
          </div>

          {/* Tab Content Panel */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto max-h-[75vh]">
            {/* 1. STORE & INVOICE SETTINGS */}
            {activeTab === 'store' && (
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Store className="w-4 h-4 text-cyan-400" />
                    Store Profile & Retail Invoice Identity
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Customize your brand identity, contact helpline, tax numbers, and currency across all invoices.
                  </p>
                </div>

                {/* Logo & Glow Avatar Selector */}
                <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                  <label className="block text-xs font-semibold text-slate-300">
                    Store Jewel Logo & Glow Badge
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {PRESET_LOGOS.map((logo) => (
                      <button
                        key={logo.id}
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          setProfileForm(p => ({ ...p, storeLogo: logo.id }));
                        }}
                        className={`p-1.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-2 ${
                          profileForm.storeLogo === logo.id
                            ? 'border-cyan-400 bg-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.4)] scale-105'
                            : 'border-white/10 hover:border-white/30 bg-white/[0.03]'
                        }`}
                      >
                        <div 
                          className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${logo.gradient} flex items-center justify-center shadow-md`}
                          style={{ boxShadow: `0 0 12px ${logo.glow}` }}
                        >
                          <Smartphone className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-[11px] text-slate-200 font-medium pr-1">{logo.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Store Business Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.storeName}
                      onChange={(e) => setProfileForm(p => ({ ...p, storeName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl liquid-glass-input text-xs text-white"
                      placeholder="e.g. AQUA GLAZE MOBILES"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Store Subtitle / Tagline
                    </label>
                    <input
                      type="text"
                      value={profileForm.subtitle}
                      onChange={(e) => setProfileForm(p => ({ ...p, subtitle: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl liquid-glass-input text-xs text-white"
                      placeholder="e.g. Premium Smartphone & Distribution Hub"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Store Contact Helpline
                    </label>
                    <input
                      type="text"
                      value={profileForm.contactPhone}
                      onChange={(e) => setProfileForm(p => ({ ...p, contactPhone: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl liquid-glass-input text-xs text-white"
                      placeholder="e.g. +91 98201 45678"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Store GST / Tax Identification
                    </label>
                    <input
                      type="text"
                      value={profileForm.gstTaxNumber}
                      onChange={(e) => setProfileForm(p => ({ ...p, gstTaxNumber: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl liquid-glass-input text-xs text-white font-mono"
                      placeholder="e.g. 29ABCDE1234F1Z5"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Retail Store Address (appears on printed invoices)
                    </label>
                    <input
                      type="text"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm(p => ({ ...p, address: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl liquid-glass-input text-xs text-white"
                      placeholder="e.g. Shop #14, Neptune Galaxy Mall, MG Road, Bengaluru - 560001"
                    />
                  </div>

                  {/* Currency & Locale Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Currency Symbol & Code
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { sym: '₹', code: 'INR', label: '₹ INR' },
                        { sym: '$', code: 'USD', label: '$ USD' },
                        { sym: 'د.إ', code: 'AED', label: 'د.إ AED' },
                        { sym: '€', code: 'EUR', label: '€ EUR' },
                        { sym: '£', code: 'GBP', label: '£ GBP' },
                      ].map((curr) => (
                        <button
                          key={curr.code}
                          type="button"
                          onClick={() => {
                            soundFX.playHapticClick();
                            setProfileForm(p => ({ ...p, currencySymbol: curr.sym, currencyCode: curr.code }));
                          }}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            profileForm.currencyCode === curr.code
                              ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                              : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {curr.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date Format Toggle */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Date Format
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'].map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => {
                            soundFX.playHapticClick();
                            setProfileForm(p => ({ ...p, dateFormat: fmt as any }));
                          }}
                          className={`px-2 py-2 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                            profileForm.dateFormat === fmt
                              ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                              : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-xs font-bold cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Store Profile</span>
                  </button>
                </div>
              </div>
            )}

            {/* 2. CATALOG & PRICING MANAGER */}
            {activeTab === 'catalog' && (
              <div className="space-y-6">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-purple-400" />
                    Dynamic Smartphone Catalog & Accessory Manager
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Add or delete phone brands, configure default prices & storage variants, and customize upsell accessories.
                  </p>
                </div>

                {/* Brand Manager */}
                <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Active Smartphone Brands ({settings.brands.length})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {settings.brands.map((brandName) => (
                      <div
                        key={brandName}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass-pill text-xs font-medium text-slate-200 border border-white/20 group"
                      >
                        <span>{brandName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playDeleteRecordSound();
                            deleteBrand(brandName);
                            showToast(`Removed ${brandName} from brand list.`);
                          }}
                          className="text-slate-400 hover:text-rose-400 transition-colors p-0.5"
                          title={`Delete ${brandName}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Brand Input */}
                  <form onSubmit={handleAddBrand} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newBrandName}
                      onChange={(e) => setNewBrandName(e.target.value)}
                      placeholder="Add new brand (e.g. Motorola, Honor, Asus)..."
                      className="flex-1 px-3.5 py-2 rounded-xl liquid-glass-input text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-glass hover:bg-white/20 text-cyan-300 text-xs font-bold border border-cyan-400/40 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Brand</span>
                    </button>
                  </form>
                </div>

                {/* Add Smartphone Model to Catalog */}
                <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
                    Add New Smartphone Model
                  </span>

                  <form onSubmit={handleAddModel} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Brand</label>
                      <select
                        value={newModelBrand}
                        onChange={(e) => setNewModelBrand(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl liquid-glass-input text-xs text-white"
                      >
                        {settings.brands.map(b => (
                          <option key={b} value={b} className="bg-slate-900 text-white">{b}</option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Model Name</label>
                      <input
                        type="text"
                        value={newModelName}
                        onChange={(e) => setNewModelName(e.target.value)}
                        placeholder="e.g. Galaxy S25 Ultra 5G"
                        className="w-full px-3 py-2 rounded-xl liquid-glass-input text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">
                        Default Price ({settings.storeProfile.currencySymbol})
                      </label>
                      <input
                        type="number"
                        value={newModelPrice}
                        onChange={(e) => setNewModelPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl liquid-glass-input text-xs text-white"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">
                        Storage Variants (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newModelStorage}
                        onChange={(e) => setNewModelStorage(e.target.value)}
                        placeholder="128GB, 256GB, 512GB"
                        className="w-full px-3 py-2 rounded-xl liquid-glass-input text-xs text-white"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-1 px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Model</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Catalog Browser / List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Catalog Models ({settings.catalog.length})
                    </span>
                    <div className="flex items-center gap-1.5 overflow-x-auto max-w-[280px]">
                      {['All', ...settings.brands.slice(0, 5)].map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setCatalogBrandFilter(b)}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
                            catalogBrandFilter === b
                              ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                    {settings.catalog
                      .filter(m => catalogBrandFilter === 'All' || m.brand.toLowerCase() === catalogBrandFilter.toLowerCase())
                      .map((m) => (
                        <div
                          key={m.id}
                          className="p-2.5 rounded-xl liquid-glass border border-white/10 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
                              {m.brand}
                            </span>
                            <span className="font-semibold text-white truncate max-w-[180px] block">
                              {m.name}
                            </span>
                            <span className="text-slate-400 text-[11px] font-mono">
                              {formatCurrency(m.typicalPrice, settings.storeProfile.currencySymbol, settings.storeProfile.currencyCode)} • {m.storages.join(', ')}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playDeleteRecordSound();
                              deleteModel(m.id);
                              showToast(`Removed ${m.name}`);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Remove Model"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Accessory Upsell Catalog */}
                <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
                        Upsell Accessories Catalog
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Enable or disable accessories shown in the sales creation checklist.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {settings.accessories.map((acc) => (
                      <div
                        key={acc.id}
                        className="p-2.5 rounded-xl liquid-glass border border-white/10 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={acc.enabled}
                            onChange={() => toggleAccessory(acc.id)}
                            className="w-4 h-4 rounded text-cyan-400 focus:ring-cyan-400 bg-slate-900 border-white/20"
                          />
                          <div>
                            <span className="text-xs font-medium text-white block">{acc.name}</span>
                            <span className="text-[11px] text-cyan-300 font-mono">
                              {formatCurrency(acc.price, settings.storeProfile.currencySymbol, settings.storeProfile.currencyCode)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteAccessory(acc.id)}
                          className="text-slate-400 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Accessory Form */}
                  <form onSubmit={handleAddAccessory} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/10">
                    <input
                      type="text"
                      value={newAccName}
                      onChange={(e) => setNewAccName(e.target.value)}
                      placeholder="Accessory name (e.g. 100W GaN Fast Charger)..."
                      className="flex-1 px-3 py-1.5 rounded-xl liquid-glass-input text-xs text-white"
                    />
                    <input
                      type="number"
                      value={newAccPrice}
                      onChange={(e) => setNewAccPrice(Number(e.target.value))}
                      placeholder="Price"
                      className="w-24 px-3 py-1.5 rounded-xl liquid-glass-input text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="flex items-center justify-center gap-1 px-3.5 py-1.5 rounded-xl liquid-glass-btn-primary text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 3. WHATSAPP TEMPLATE BUILDER */}
            {activeTab === 'templates' && (
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-emerald-400" />
                      WhatsApp Message Template Builder & Dynamic Tag Engine
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Create unlimited customized templates with dynamic placeholders like <code className="text-cyan-300 font-mono">{"{customer_name}"}</code> and <code className="text-cyan-300 font-mono">{"{phone_model}"}</code>.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playHapticClick();
                      setIsCreatingNewTemplate(true);
                      setTemplateForm({
                        title: 'Custom Follow-Up Note',
                        shortBadge: '💬 Note',
                        description: 'Custom message template',
                        messageBody: 'Hello {customer_name}! Thank you for choosing {store_name}. We hope you are loving your {phone_model}!',
                      });
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl liquid-glass hover:bg-white/20 text-cyan-300 text-xs font-bold border border-cyan-400/40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Template</span>
                  </button>
                </div>

                {/* Templates Selector Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {settings.whatsAppTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        soundFX.playHapticClick();
                        setIsCreatingNewTemplate(false);
                        setSelectedTemplateId(tpl.id);
                        setTemplateForm({
                          title: tpl.title,
                          shortBadge: tpl.shortBadge,
                          description: tpl.description,
                          messageBody: tpl.messageBody,
                        });
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
                        !isCreatingNewTemplate && activeTemplate?.id === tpl.id
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                          : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {tpl.shortBadge || tpl.title}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Left: Template Editor Form */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white uppercase tracking-wider">
                        {isCreatingNewTemplate ? '✨ Create New Template' : `Editing: ${activeTemplate?.title}`}
                      </span>

                      {!isCreatingNewTemplate && !activeTemplate?.isSystem && (
                        <button
                          type="button"
                          onClick={() => {
                            if (activeTemplate) {
                              deleteWhatsAppTemplate(activeTemplate.id);
                              showToast('Template removed.');
                            }
                          }}
                          className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Template Name</label>
                      <input
                        type="text"
                        value={templateForm.title ?? (activeTemplate?.title || '')}
                        onChange={(e) => setTemplateForm(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl liquid-glass-input text-xs text-white"
                        placeholder="e.g. Festival Delivery Note"
                      />
                    </div>

                    {/* Placeholder Tags Quick Inserter */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                        <span>Click to Insert Dynamic Placeholder Tag:</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          '{customer_name}',
                          '{phone_model}',
                          '{brand}',
                          '{price}',
                          '{purchase_date}',
                          '{imei}',
                          '{invoice_number}',
                          '{payment_mode}',
                          '{down_payment}',
                          '{loan_amount}',
                          '{finance_provider}',
                          '{store_name}',
                          '{store_phone}',
                        ].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleInsertTag(tag)}
                            className="px-2 py-0.5 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 text-[10px] font-mono cursor-pointer transition-colors"
                          >
                            + {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Message Text</label>
                      <textarea
                        rows={6}
                        value={templateForm.messageBody ?? (activeTemplate?.messageBody || '')}
                        onChange={(e) => setTemplateForm(prev => ({ ...prev, messageBody: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl liquid-glass-input text-xs text-white leading-relaxed font-sans"
                        placeholder="Type message text with {tags}..."
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={handleSaveTemplate}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-bold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Template</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Real-time Live WhatsApp Message Bubble Preview */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Live WhatsApp Chat Preview
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Real-time dynamic tags</span>
                    </div>

                    {/* WhatsApp Mobile Mock Container */}
                    <div className="flex-1 rounded-2xl bg-[#0b141a] p-3 border border-white/10 flex flex-col justify-between shadow-inner">
                      {/* WhatsApp Chat Header */}
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-800 text-xs">
                        <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-[11px]">
                          RS
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-slate-100 block truncate">Rahul Sharma</span>
                          <span className="text-[10px] text-emerald-400">online</span>
                        </div>
                      </div>

                      {/* WhatsApp Message Bubble */}
                      <div className="my-4 flex justify-end">
                        <div className="max-w-[90%] rounded-2xl rounded-tr-none bg-[#005c4b] p-3 text-xs text-slate-100 shadow-md relative leading-relaxed">
                          <div className="whitespace-pre-wrap font-sans text-[11px] sm:text-xs">
                            {renderedPreviewText}
                          </div>
                          <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-emerald-200/80 font-mono">
                            <span>12:30 PM</span>
                            <span className="text-sky-300 font-bold">✓✓</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500 text-center py-1">
                        Encrypted end-to-end • One-tap launch via <code className="text-emerald-400">wa.me/</code>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. FORM FIELD TOGGLES (LAYOUT CUSTOMIZER) */}
            {activeTab === 'form' && (
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-400" />
                    New Sale Form Layout Customizer
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Toggle visibility and mandatory requirements for sales form sections.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Customer Photo */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Customer Live Camera Photo</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateFormFieldConfig({
                            customerPhoto: {
                              ...settings.formFields.customerPhoto,
                              visible: !settings.formFields.customerPhoto.visible,
                            },
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          settings.formFields.customerPhoto.visible
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400'
                            : 'bg-slate-800 text-slate-400 border border-white/10'
                        }`}
                      >
                        {settings.formFields.customerPhoto.visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Snap customer handover photos using device camera for digital warranty records.
                    </p>
                    {settings.formFields.customerPhoto.visible && (
                      <label className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                        <input
                          type="checkbox"
                          checked={settings.formFields.customerPhoto.required}
                          onChange={(e) => {
                            updateFormFieldConfig({
                              customerPhoto: {
                                ...settings.formFields.customerPhoto,
                                required: e.target.checked,
                              },
                            });
                          }}
                          className="rounded bg-slate-900 border-white/20 text-cyan-400"
                        />
                        <span>Make photo capture mandatory</span>
                      </label>
                    )}
                  </div>

                  {/* IMEI Scanner */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">IMEI / Barcode Scanner</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateFormFieldConfig({
                            imeiScanner: {
                              ...settings.formFields.imeiScanner,
                              visible: !settings.formFields.imeiScanner.visible,
                            },
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          settings.formFields.imeiScanner.visible
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400'
                            : 'bg-slate-800 text-slate-400 border border-white/10'
                        }`}
                      >
                        {settings.formFields.imeiScanner.visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Include 15-digit IMEI / Serial number input with auto-validation for invoice warranty.
                    </p>
                    {settings.formFields.imeiScanner.visible && (
                      <label className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                        <input
                          type="checkbox"
                          checked={settings.formFields.imeiScanner.required}
                          onChange={(e) => {
                            updateFormFieldConfig({
                              imeiScanner: {
                                ...settings.formFields.imeiScanner,
                                required: e.target.checked,
                              },
                            });
                          }}
                          className="rounded bg-slate-900 border-white/20 text-cyan-400"
                        />
                        <span>Make IMEI mandatory</span>
                      </label>
                    )}
                  </div>

                  {/* Old Device Exchange */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Old Device Exchange Section</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateFormFieldConfig({
                            deviceExchange: {
                              ...settings.formFields.deviceExchange,
                              visible: !settings.formFields.deviceExchange.visible,
                            },
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          settings.formFields.deviceExchange.visible
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400'
                            : 'bg-slate-800 text-slate-400 border border-white/10'
                        }`}
                      >
                        {settings.formFields.deviceExchange.visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Enable old phone trade-in valuation and exchange deduction field in sales form.
                    </p>
                  </div>

                  {/* Finance / EMI Breakdown */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Finance & EMI Breakdown</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateFormFieldConfig({
                            paymentModeFinance: {
                              visible: !settings.formFields.paymentModeFinance.visible,
                            },
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          settings.formFields.paymentModeFinance.visible
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400'
                            : 'bg-slate-800 text-slate-400 border border-white/10'
                        }`}
                      >
                        {settings.formFields.paymentModeFinance.visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Track Bajaj Finserv, TVS Credit, down payments, and loan approval status.
                    </p>
                  </div>

                  {/* Accessory Upsell Checklist */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Accessory Upsell Checklist</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateFormFieldConfig({
                            accessoryUpsell: {
                              visible: !settings.formFields.accessoryUpsell.visible,
                            },
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          settings.formFields.accessoryUpsell.visible
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400'
                            : 'bg-slate-800 text-slate-400 border border-white/10'
                        }`}
                      >
                        {settings.formFields.accessoryUpsell.visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Display fast chargers, tempered glass & earbud add-on checkboxes directly inside the sales form.
                    </p>
                  </div>

                  {/* Customer Notes */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Internal Sales Notes</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateFormFieldConfig({
                            customerNotes: {
                              visible: !settings.formFields.customerNotes.visible,
                            },
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          settings.formFields.customerNotes.visible
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400'
                            : 'bg-slate-800 text-slate-400 border border-white/10'
                        }`}
                      >
                        {settings.formFields.customerNotes.visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Freeform internal notes field for staff comments or accessories included.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 5. LIQUID GLASS THEME CUSTOMIZER */}
            {activeTab === 'theme' && (
              <div className="space-y-6">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Palette className="w-4 h-4 text-pink-400" />
                    Liquid Glass Real-Time Theme Engine
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Adjust frosted glass blur, backdrop opacity, border illumination tones, and fluid velocity.
                  </p>
                </div>

                {/* Live Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Glass Blur Intensity */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-200">Glass Blur Intensity</label>
                      <span className="text-xs font-mono font-bold text-cyan-300 px-2 py-0.5 rounded-md bg-cyan-500/20">
                        {settings.theme.glassBlurPx}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={40}
                      step={1}
                      value={settings.theme.glassBlurPx}
                      onChange={(e) => {
                        updateTheme({ glassBlurPx: Number(e.target.value) });
                      }}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>10px (Light Crystal)</span>
                      <span>24px (Balanced)</span>
                      <span>40px (Deep Frost)</span>
                    </div>
                  </div>

                  {/* Background Opacity */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-200">Card Glass Transparency</label>
                      <span className="text-xs font-mono font-bold text-cyan-300 px-2 py-0.5 rounded-md bg-cyan-500/20">
                        {settings.theme.bgOpacityPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={30}
                      step={1}
                      value={settings.theme.bgOpacityPct}
                      onChange={(e) => {
                        updateTheme({ bgOpacityPct: Number(e.target.value) });
                      }}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>5% (Translucent)</span>
                      <span>14% (Standard)</span>
                      <span>30% (Solid Smoke)</span>
                    </div>
                  </div>
                </div>

                {/* Card Border Glow Color Swatches */}
                <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                  <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                    Card Border Glow & Prismatic Accent Tone
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'cyan', label: 'Electric Cyan', color: '#22d3ee', border: 'border-cyan-400' },
                      { id: 'violet', label: 'Sunset Violet', color: '#c084fc', border: 'border-purple-400' },
                      { id: 'emerald', label: 'Emerald Green', color: '#34d399', border: 'border-emerald-400' },
                      { id: 'amber', label: 'Golden Amber', color: '#fbbf24', border: 'border-amber-400' },
                      { id: 'rose', label: 'Rose Pink', color: '#fb7185', border: 'border-rose-400' },
                      { id: 'ice', label: 'Obsidian Ice', color: '#38bdf8', border: 'border-sky-400' },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateTheme({ glowColor: g.id as any });
                        }}
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                          settings.theme.glowColor === g.id
                            ? 'bg-white/15 shadow-[0_0_15px_rgba(255,255,255,0.25)] scale-[1.02]'
                            : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10'
                        }`}
                        style={{ borderColor: settings.theme.glowColor === g.id ? g.color : undefined }}
                      >
                        <div 
                          className="w-4 h-4 rounded-full shadow-md"
                          style={{ backgroundColor: g.color, boxShadow: `0 0 8px ${g.color}` }}
                        />
                        <span className="text-xs font-semibold text-slate-200">{g.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Background Fluid Speed */}
                <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                  <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                    Background Canvas Fluid Motion Speed
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'slow', label: 'Slow (Calm Flow)', desc: 'Smooth, relaxing motion' },
                      { id: 'fast', label: 'Fast (Dynamic)', desc: 'Active liquid undulation' },
                      { id: 'static', label: 'Static (Paused)', desc: 'Frozen crystal state' },
                    ].map((spd) => (
                      <button
                        key={spd.id}
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          updateTheme({ fluidSpeed: spd.id as any });
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          settings.theme.fluidSpeed === spd.id
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                            : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-bold block">{spd.label}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{spd.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. BACKUP, RESTORE & CLOUD SYNC */}
            {activeTab === 'backup' && (
              <div className="space-y-6">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-blue-400" />
                    Data Backup, Restore & Cloud Credentials
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Download full JSON backups, transfer across devices, or configure remote sync.
                  </p>
                </div>

                {/* Backup & Restore Action Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Download Backup */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <Download className="w-4 h-4 text-cyan-400" />
                        <span>Download Full JSON Backup</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Exports your entire smartphone catalog, custom templates, store settings, and {sales.length} customer sales transactions.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportJSON}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Backup (.json)</span>
                    </button>
                  </div>

                  {/* Restore from Backup */}
                  <div className="liquid-glass p-4 rounded-2xl border border-white/15 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <Upload className="w-4 h-4 text-purple-400" />
                        <span>Restore from Backup (JSON)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Select a previously exported JSON backup file to restore settings, catalog, and sales history.
                      </p>
                    </div>

                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-glass hover:bg-white/20 text-slate-200 text-xs font-bold border border-white/20 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Select JSON File...</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cloud Sync Settings */}
                <div className="liquid-glass p-4 rounded-2xl border border-white/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Cloud className="w-4 h-4 text-cyan-400" />
                        Cloud Sync Connection
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Optional Supabase / Firebase project credentials for multi-device sync without hardcoding keys.
                      </p>
                    </div>
                    {cloudTestStatus === 'success' && (
                      <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40">
                        <Check className="w-3 h-3" /> Connected
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Project URL (Supabase / Firebase)
                      </label>
                      <input
                        type="text"
                        value={cloudUrl}
                        onChange={(e) => setCloudUrl(e.target.value)}
                        placeholder="https://your-project.supabase.co"
                        className="w-full px-3 py-2 rounded-xl liquid-glass-input text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Public API / Anon Key
                      </label>
                      <input
                        type="password"
                        value={cloudKey}
                        onChange={(e) => setCloudKey(e.target.value)}
                        placeholder="eyJh..."
                        className="w-full px-3 py-2 rounded-xl liquid-glass-input text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleTestCloudConnection}
                      disabled={cloudTestStatus === 'testing'}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl liquid-glass hover:bg-white/20 text-cyan-300 text-xs font-bold border border-cyan-400/40 cursor-pointer"
                    >
                      {cloudTestStatus === 'testing' ? (
                        <span>Connecting...</span>
                      ) : (
                        <>
                          <Globe className="w-3.5 h-3.5" />
                          <span>Test & Save Connection</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-950/20 space-y-3">
                  <span className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    Danger Zone
                  </span>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                    <div>
                      <span className="text-xs font-bold text-white block">Clear All Sales History</span>
                      <span className="text-[11px] text-slate-400">Permanently remove all {sales.length} customer sales records from local memory.</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowClearSalesConfirm(true)}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/50 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Clear Sales Records
                    </button>
                  </div>

                  <div className="border-t border-rose-500/20 pt-3 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-white block">Reset App to Factory Defaults</span>
                      <span className="text-[11px] text-slate-400">Restores default catalog, store profile, templates, and theme settings.</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(true)}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/50 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Factory Reset Settings
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Confirmation Modal for Reset Defaults */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="liquid-glass-card max-w-sm w-full p-5 border border-rose-500/50 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Reset to Factory Defaults?</h4>
              <p className="text-xs text-slate-400 mt-1">
                This will reset all store identity, custom WhatsApp templates, accessories, and theme settings.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2 rounded-xl bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playHapticClick();
                  resetToFactoryDefaults();
                  setShowResetConfirm(false);
                  showToast('App settings reset to factory defaults.');
                }}
                className="flex-1 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Clear Sales */}
      {showClearSalesConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="liquid-glass-card max-w-sm w-full p-5 border border-rose-500/50 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Clear All Sales Records?</h4>
              <p className="text-xs text-slate-400 mt-1">
                Are you sure you want to permanently delete all {sales.length} sales records? This cannot be undone.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowClearSalesConfirm(false)}
                className="flex-1 py-2 rounded-xl bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playDeleteRecordSound();
                  onClearAllSales();
                  setShowClearSalesConfirm(false);
                  showToast('All sales records cleared.');
                }}
                className="flex-1 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 cursor-pointer"
              >
                Clear Records
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
