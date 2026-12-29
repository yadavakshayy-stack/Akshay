import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  User, 
  Phone, 
  Smartphone, 
  IndianRupee, 
  Calendar, 
  Check, 
  Search, 
  Sparkles,
  CreditCard,
  Layers,
  FileText,
  Clock,
  Building2,
  Percent,
  Banknote,
  QrCode,
  ShieldCheck,
  Zap,
  Clock3
} from 'lucide-react';
import { motion } from 'motion/react';
import { SaleRecord, SaleFormData, SmartphoneModel, FinanceApprovalStatus } from '../types';
import { SMARTPHONE_DATABASE, getTodayDateString } from '../data/mockData';
import { LiveCameraCapture } from './LiveCameraCapture';
import { formatCurrency } from '../utils/formatters';
import { soundFX } from '../utils/audio';
import { useSettingsStore } from '../store/settingsStore';

interface SaleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SaleFormData, editId?: string) => void;
  editingSale?: SaleRecord | null;
}

const POPULAR_FINANCE_PROVIDERS = ['Bajaj Finserv', 'TVS Credit', 'HDB Financial', 'IDFC First Bank', 'Home Credit', 'Other'] as const;
const APPROVAL_STATUSES: { id: FinanceApprovalStatus; label: string; color: string }[] = [
  { id: 'Approved', label: 'Approved', color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/20' },
  { id: 'Pending', label: 'Pending', color: 'text-amber-300 border-amber-400/50 bg-amber-500/20' },
  { id: 'Disbursed', label: 'Disbursed', color: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/20' },
];
const EMI_TENURES = [3, 6, 8, 10, 12, 18, 24] as const;

export const SaleFormModal: React.FC<SaleFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingSale,
}) => {
  const { settings } = useSettingsStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [phoneModel, setPhoneModel] = useState('');
  const [brand, setBrand] = useState(settings.brands[0] || 'Apple');
  const [storage, setStorage] = useState('256GB');
  const [color, setColor] = useState('');
  const [imei, setImei] = useState('');
  const [price, setPrice] = useState<number>(79900);
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState('12:00');
  const [paymentMode, setPaymentMode] = useState<string>('UPI');
  const [customerPhoto, setCustomerPhoto] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');

  // Finance / EMI Breakdown state
  const [financeProvider, setFinanceProvider] = useState<string>('Bajaj Finserv');
  const [customFinanceProvider, setCustomFinanceProvider] = useState<string>('');
  const [downPayment, setDownPayment] = useState<number>(15000);
  const [financeApprovalStatus, setFinanceApprovalStatus] = useState<FinanceApprovalStatus>('Approved');
  const [emiTenureMonths, setEmiTenureMonths] = useState<number>(8);

  // Autocomplete state for model search
  const [modelSearchQuery, setModelSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Reset or populate fields when editingSale changes or modal opens
  useEffect(() => {
    if (editingSale) {
      setCustomerName(editingSale.customerName);
      setCustomerPhone(editingSale.customerPhone);
      setPhoneModel(editingSale.phoneModel);
      setModelSearchQuery(editingSale.phoneModel);
      setBrand(editingSale.brand);
      setStorage(editingSale.storage || '256GB');
      setColor(editingSale.color || '');
      setImei(editingSale.imei || '');
      setPrice(editingSale.price);
      setDate(editingSale.date);
      setTime(editingSale.time);
      
      // Normalize payment mode
      let mode = editingSale.paymentMode;
      if (mode === 'UPI / GPay') mode = 'UPI';
      if (mode === 'EMI / Finance') mode = 'Finance / EMI';
      setPaymentMode(mode);

      // Finance fields
      if (editingSale.financeProvider) {
        if ((POPULAR_FINANCE_PROVIDERS as readonly string[]).includes(editingSale.financeProvider)) {
          setFinanceProvider(editingSale.financeProvider);
          setCustomFinanceProvider('');
        } else {
          setFinanceProvider('Other');
          setCustomFinanceProvider(editingSale.financeProvider);
        }
      } else {
        setFinanceProvider('Bajaj Finserv');
        setCustomFinanceProvider('');
      }

      setDownPayment(editingSale.downPayment !== undefined ? editingSale.downPayment : Math.round(editingSale.price * 0.25));
      setFinanceApprovalStatus((editingSale.financeApprovalStatus as FinanceApprovalStatus) || 'Approved');
      setEmiTenureMonths(editingSale.emiTenureMonths || 8);

      setCustomerPhoto(editingSale.customerPhoto);
      setNotes(editingSale.notes || '');
    } else {
      setCustomerName('');
      setCustomerPhone('');
      setPhoneModel('iPhone 16');
      setModelSearchQuery('iPhone 16');
      setBrand(settings.brands[0] || 'Apple');
      setStorage('128GB');
      setColor('Black');
      setImei('');
      setPrice(79900);
      setDate(getTodayDateString());
      const now = new Date();
      setTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
      setPaymentMode('UPI');
      setFinanceProvider('Bajaj Finserv');
      setCustomFinanceProvider('');
      setDownPayment(19999);
      setFinanceApprovalStatus('Approved');
      setEmiTenureMonths(8);
      setCustomerPhoto(undefined);
      setNotes('');
    }
    setErrors({});
  }, [editingSale, isOpen, settings.brands]);

  // Click outside to close model dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered models for autocomplete from dynamic catalog
  const catalog = settings.catalog && settings.catalog.length > 0 ? settings.catalog : SMARTPHONE_DATABASE;
  const filteredModels = catalog.filter(m => 
    m.name.toLowerCase().includes(modelSearchQuery.toLowerCase()) ||
    m.brand.toLowerCase().includes(modelSearchQuery.toLowerCase())
  );

  const handleSelectModel = (model: SmartphoneModel) => {
    soundFX.playHapticClick();
    setPhoneModel(model.name);
    setModelSearchQuery(model.name);
    setBrand(model.brand);
    setPrice(model.typicalPrice);
    if (model.storages && model.storages.length > 0) {
      setStorage(model.storages[0]);
    }
    setIsDropdownOpen(false);
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!customerName.trim()) {
      newErrors.customerName = 'Customer name is required';
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.customerPhone = 'Valid 10-digit phone number is required';
    }
    if (!phoneModel.trim()) {
      newErrors.phoneModel = 'Smartphone model is required';
    }
    if (!price || price <= 0) {
      newErrors.price = 'Valid price is required';
    }
    if (settings.formFields.customerPhoto.visible && settings.formFields.customerPhoto.required && !customerPhoto) {
      newErrors.customerPhoto = 'Customer photo is required by store policy';
    }
    if (settings.formFields.imeiScanner.visible && settings.formFields.imeiScanner.required && (!imei.trim() || imei.trim().length < 14)) {
      newErrors.imei = 'Valid 15-digit IMEI number is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const isEmi = paymentMode === 'Finance / EMI';
    const effectiveProvider = isEmi
      ? (financeProvider === 'Other' && customFinanceProvider.trim() ? customFinanceProvider.trim() : financeProvider)
      : undefined;
    const cleanDownPayment = isEmi ? Math.min(Number(price), Math.max(0, Number(downPayment) || 0)) : undefined;
    const loanAmount = isEmi ? Math.max(0, Number(price) - (cleanDownPayment ?? 0)) : undefined;

    const data: SaleFormData = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      brand,
      phoneModel: phoneModel.trim(),
      storage,
      color: color.trim() || undefined,
      imei: imei.trim() || undefined,
      price: Number(price),
      date,
      time,
      paymentMode,
      financeProvider: effectiveProvider,
      downPayment: cleanDownPayment,
      loanAmount: loanAmount,
      financeApprovalStatus: isEmi ? financeApprovalStatus : undefined,
      emiTenureMonths: isEmi ? emiTenureMonths : undefined,
      customerPhoto,
      notes: notes.trim() || undefined,
    };

    onSubmit(data, editingSale?.id);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-slate-950/85 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        className="relative w-full max-w-xl rounded-[28px] overflow-hidden liquid-glass border border-white/30 shadow-[0_24px_80px_rgba(0,0,0,0.8)] text-slate-100 my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header Ribbon */}
        <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-purple-500 to-indigo-500 shrink-0" />

        {/* Modal Header */}
        <div className="p-5 pb-3 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-display text-white">
                {editingSale ? 'Edit Smartphone Sale' : 'Record New Smartphone Sale'}
              </h2>
              <p className="text-xs text-slate-400">
                Ultra-premium liquid glass transaction entry
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundFX.playHapticClick();
              onClose();
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors border border-white/15"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Customer Photo with glowing frame (Configurable in Settings) */}
          {settings.formFields.customerPhoto.visible && (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
              <label className="block text-xs font-semibold text-cyan-300 mb-1 text-center uppercase tracking-wider">
                Customer Photo {settings.formFields.customerPhoto.required ? '*' : '(Camera / Upload)'}
              </label>
              <LiveCameraCapture
                currentPhoto={customerPhoto}
                onPhotoSelected={(photo) => setCustomerPhoto(photo)}
                onRemovePhoto={() => setCustomerPhoto(undefined)}
              />
              {errors.customerPhoto && (
                <p className="text-xs text-rose-400 mt-1.5 text-center">{errors.customerPhoto}</p>
              )}
            </div>
          )}

          {/* Customer Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>Customer Name *</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full px-4 py-3 liquid-glass-input text-sm text-white placeholder-slate-500 pl-10"
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
            {errors.customerName && (
              <p className="text-xs text-rose-400 mt-1 pl-1">{errors.customerName}</p>
            )}
          </div>

          {/* Customer Phone Number */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-cyan-400" />
                <span>Customer Phone Number *</span>
              </span>
              <span className="text-[11px] text-slate-400 font-normal">
                Enables WhatsApp & Call shortcuts
              </span>
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-sm font-semibold text-slate-400 select-none">
                +91
              </span>
              <input
                type="tel"
                maxLength={10}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="98201 45678"
                className="w-full px-4 py-3 liquid-glass-input text-sm text-white placeholder-slate-500 pl-12"
              />
            </div>
            {errors.customerPhone && (
              <p className="text-xs text-rose-400 mt-1 pl-1">{errors.customerPhone}</p>
            )}
          </div>

          {/* Smartphone Model with Autocomplete */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              <span>Smartphone Model * (Autocomplete)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={modelSearchQuery}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  setModelSearchQuery(e.target.value);
                  setPhoneModel(e.target.value);
                  setIsDropdownOpen(true);
                }}
                placeholder="Type brand or model (e.g. iPhone 16 Pro, S25 Ultra)"
                className="w-full px-4 py-3 liquid-glass-input text-sm text-white placeholder-slate-500 pl-10"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>

            {/* Dropdown Options */}
            {isDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 max-h-56 overflow-y-auto rounded-2xl liquid-glass border border-white/25 shadow-2xl z-30 p-1.5 divide-y divide-white/10 bg-slate-950/95 backdrop-blur-2xl">
                {filteredModels.length > 0 ? (
                  filteredModels.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectModel(m)}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {m.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {m.brand} • {m.storages.join('/')}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-semibold text-cyan-300">
                          {formatCurrency(m.typicalPrice, settings.storeProfile.currencySymbol, settings.storeProfile.currencyCode)}
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-center text-xs text-slate-400">
                    Custom Model: <span className="text-cyan-300 font-semibold">{modelSearchQuery}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneModel(modelSearchQuery);
                        setIsDropdownOpen(false);
                      }}
                      className="block mx-auto mt-2 px-3 py-1 rounded-full liquid-badge text-[11px] text-white bg-cyan-600/40 cursor-pointer"
                    >
                      Use Custom Model
                    </button>
                  </div>
                )}
              </div>
            )}
            {errors.phoneModel && (
              <p className="text-xs text-rose-400 mt-1 pl-1">{errors.phoneModel}</p>
            )}
          </div>

          {/* Brand & Storage Specifications */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                <span>Brand</span>
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2.5 liquid-glass-input text-xs text-white"
              >
                {settings.brands.map((b) => (
                  <option key={b} value={b} className="bg-slate-900 text-white">
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>Storage</span>
              </label>
              <select
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className="w-full px-3 py-2.5 liquid-glass-input text-xs text-white"
              >
                <option value="128GB" className="bg-slate-900 text-white">128GB</option>
                <option value="256GB" className="bg-slate-900 text-white">256GB</option>
                <option value="512GB" className="bg-slate-900 text-white">512GB</option>
                <option value="1TB" className="bg-slate-900 text-white">1TB</option>
                <option value="64GB" className="bg-slate-900 text-white">64GB</option>
              </select>
            </div>
          </div>

          {/* Color & Optional IMEI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Color Variant
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Natural Titanium"
                className="w-full px-3 py-2.5 liquid-glass-input text-xs text-white placeholder-slate-500"
              />
            </div>

            {settings.formFields.imeiScanner.visible && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>IMEI Number {settings.formFields.imeiScanner.required ? '*' : '(Optional)'}</span>
                  <span className="text-[10px] text-slate-400 font-normal">15 digits</span>
                </label>
                <input
                  type="text"
                  maxLength={18}
                  value={imei}
                  onChange={(e) => setImei(e.target.value)}
                  placeholder="e.g. 358921094812301"
                  className="w-full px-3.5 py-2.5 liquid-glass-input text-xs font-mono text-cyan-200 placeholder-slate-500"
                />
                {errors.imei && (
                  <p className="text-xs text-rose-400 mt-1 pl-1">{errors.imei}</p>
                )}
              </div>
            )}
          </div>

          {/* Price (Formatted in dynamic currency) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                <span>Selling Price ({settings.storeProfile.currencySymbol}) *</span>
              </label>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {formatCurrency(price || 0, settings.storeProfile.currencySymbol, settings.storeProfile.currencyCode)}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-sm font-bold text-slate-400">
                {settings.storeProfile.currencySymbol}
              </span>
              <input
                type="number"
                min={0}
                step={100}
                value={price || ''}
                onChange={(e) => setPrice(Number(e.target.value))}
                placeholder="79900"
                className="w-full px-4 py-3 liquid-glass-input text-sm text-white placeholder-slate-500 pl-8 font-mono"
              />
            </div>
            {/* Quick Price Bump Pills */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1">
              {[29999, 49999, 69999, 79999, 99999, 134900, 144900].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    soundFX.playHapticClick();
                    setPrice(preset);
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] liquid-badge hover:bg-white/20 text-slate-300 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {settings.storeProfile.currencySymbol}{(preset / 1000).toFixed(0)}k
                </button>
              ))}
            </div>
            {errors.price && (
              <p className="text-xs text-rose-400 mt-1 pl-1">{errors.price}</p>
            )}
          </div>

          {/* Purchase Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                <span>Date</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 liquid-glass-input text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-purple-400" />
                <span>Time</span>
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2.5 liquid-glass-input text-xs text-white"
              />
            </div>
          </div>

          {/* Payment Mode Selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
                <span>Payment Mode</span>
              </label>
              {paymentMode === 'Finance / EMI' && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  EMI Breakdown Active
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['Cash', 'UPI', 'Credit Card', ...(settings.formFields.paymentModeFinance.visible ? ['Finance / EMI'] : [])].map((mode) => {
                const isSelected = paymentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      soundFX.playHapticClick();
                      setPaymentMode(mode);
                    }}
                    className={`px-2.5 py-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-[0_0_15px_rgba(6,182,212,0.35)] scale-[1.02]'
                        : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    {mode === 'Cash' && <Banknote className="w-3.5 h-3.5 text-emerald-400" />}
                    {mode === 'UPI' && <QrCode className="w-3.5 h-3.5 text-purple-400" />}
                    {mode === 'Credit Card' && <CreditCard className="w-3.5 h-3.5 text-indigo-400" />}
                    {mode === 'Finance / EMI' && <Building2 className="w-3.5 h-3.5 text-amber-400" />}
                    <span>{mode}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dedicated Finance / EMI Breakdown Section */}
          {paymentMode === 'Finance / EMI' && settings.formFields.paymentModeFinance.visible && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 rounded-2xl liquid-glass border border-cyan-400/40 bg-slate-900/60 shadow-[0_4px_24px_rgba(6,182,212,0.15)] space-y-3.5"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                    <Building2 className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Finance & EMI Breakdown
                  </span>
                </div>
                <div className="text-[11px] font-mono font-bold text-cyan-300">
                  Loan: {formatCurrency(Math.max(0, price - downPayment), settings.storeProfile.currencySymbol, settings.storeProfile.currencyCode)}
                </div>
              </div>

              {/* Finance Provider Selection */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Finance Provider</span>
                  <span className="text-[10px] text-slate-400">e.g., Bajaj Finserv, TVS Credit, HDB</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {POPULAR_FINANCE_PROVIDERS.map((provider) => (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => {
                        soundFX.playHapticClick();
                        setFinanceProvider(provider);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border text-center transition-all cursor-pointer ${
                        financeProvider === provider
                          ? 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.25)]'
                          : 'bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.08]'
                      }`}
                    >
                      {provider}
                    </button>
                  ))}
                </div>
                {financeProvider === 'Other' && (
                  <input
                    type="text"
                    value={customFinanceProvider}
                    onChange={(e) => setCustomFinanceProvider(e.target.value)}
                    placeholder="Enter custom finance provider name..."
                    className="w-full mt-2 px-3 py-1.5 liquid-glass-input text-xs text-white placeholder-slate-500"
                  />
                )}
              </div>

              {/* Down Payment Tracking */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                    <IndianRupee className="w-3 h-3 text-emerald-400" />
                    <span>Customer Down Payment ({settings.storeProfile.currencySymbol})</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playHapticClick();
                        setDownPayment(0);
                      }}
                      className="px-2 py-0.5 rounded text-[10px] liquid-badge text-slate-300 hover:text-white"
                    >
                      Zero Down
                    </button>
                    {[0.2, 0.3, 0.5].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          setDownPayment(Math.round(price * pct));
                        }}
                        className="px-2 py-0.5 rounded text-[10px] liquid-badge text-slate-300 hover:text-white"
                      >
                        {pct * 100}%
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-mono text-slate-400">
                      {settings.storeProfile.currencySymbol}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={price}
                      value={downPayment}
                      onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-7 pr-3 py-1.5 liquid-glass-input text-xs text-white font-mono"
                    />
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Financed Loan:</span>
                    <span className="text-xs font-mono font-bold text-cyan-300">
                      {formatCurrency(Math.max(0, price - downPayment), settings.storeProfile.currencySymbol, settings.storeProfile.currencyCode)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Approval Status & Tenure */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Approval Status */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
                    Finance Approval Status
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {APPROVAL_STATUSES.map((status) => {
                      const isSelected = financeApprovalStatus === status.id;
                      return (
                        <button
                          key={status.id}
                          type="button"
                          onClick={() => {
                            soundFX.playHapticClick();
                            setFinanceApprovalStatus(status.id);
                          }}
                          className={`px-1.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all text-center cursor-pointer ${
                            isSelected
                              ? `${status.color} shadow-sm font-extrabold`
                              : 'bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.08]'
                          }`}
                        >
                          {status.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* EMI Tenure */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-semibold text-slate-300">
                      Tenure (Months)
                    </label>
                    <span className="text-[10px] font-mono text-cyan-300 font-semibold">
                      ~{formatCurrency(Math.round(Math.max(0, price - downPayment) / (emiTenureMonths || 1)), settings.storeProfile.currencySymbol, settings.storeProfile.currencyCode)}/mo
                    </span>
                  </div>
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                    {EMI_TENURES.map((months) => (
                      <button
                        key={months}
                        type="button"
                        onClick={() => {
                          soundFX.playHapticClick();
                          setEmiTenureMonths(months);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-mono font-semibold border transition-all cursor-pointer ${
                          emiTenureMonths === months
                            ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 shadow-sm'
                            : 'bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.08]'
                        }`}
                      >
                        {months}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Additional Notes (Configurable in Settings) */}
          {settings.formFields.customerNotes.visible && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>Notes / Freebies (Optional)</span>
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Free tempered glass applied, back cover included."
                className="w-full px-3.5 py-2 liquid-glass-input text-xs text-white placeholder-slate-500 resize-none"
              />
            </div>
          )}

          {/* Submit Action Buttons */}
          <div className="pt-3 border-t border-white/15 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                soundFX.playHapticClick();
                onClose();
              }}
              className="px-4.5 py-2.5 rounded-xl liquid-glass-pill text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-xs font-bold transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 text-cyan-100" />
              <span>{editingSale ? 'Save Changes' : 'Record Sale'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
