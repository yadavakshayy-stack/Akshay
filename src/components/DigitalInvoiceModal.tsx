import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Share2, 
  CheckCircle2, 
  Smartphone, 
  ShieldCheck, 
  Receipt, 
  Calendar, 
  Phone, 
  User, 
  Copy, 
  Check, 
  Sparkles,
  MapPin,
  Building
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SaleRecord } from '../types';
import { formatCurrency, formatDateDisplay, renderWhatsAppTemplate } from '../utils/formatters';
import { soundFX } from '../utils/audio';
import { useSettingsStore } from '../store/settingsStore';

interface DigitalInvoiceModalProps {
  sale: SaleRecord | null;
  onClose: () => void;
}

export const DigitalInvoiceModal: React.FC<DigitalInvoiceModalProps> = ({ sale, onClose }) => {
  const { settings } = useSettingsStore();
  const [copied, setCopied] = useState(false);

  if (!sale) return null;

  // Breakdown price (assumes 18% GST inclusive standard in India)
  const gstInclusiveRate = 0.18;
  const taxableBase = Math.round(sale.price / (1 + gstInclusiveRate));
  const totalGst = sale.price - taxableBase;
  const cgst = Math.round(totalGst / 2);
  const sgst = totalGst - cgst;

  const { storeProfile } = settings;

  const handleCopyText = () => {
    soundFX.playHapticClick();
    const text = `📱 *${storeProfile.storeName.toUpperCase()} - DIGITAL INVOICE*\n` +
      `Invoice #: ${sale.invoiceNumber}\n` +
      `Date: ${formatDateDisplay(sale.date, storeProfile.dateFormat)} at ${sale.time}\n` +
      `Customer: ${sale.customerName} (${sale.customerPhone})\n` +
      `Device: ${sale.phoneModel} ${sale.storage || ''} ${sale.color ? `(${sale.color})` : ''}\n` +
      `IMEI: ${sale.imei || 'Not Specified'}\n` +
      `Amount Paid: ${formatCurrency(sale.price, storeProfile.currencySymbol, storeProfile.currencyCode)} (${sale.paymentMode})\n` +
      `GSTIN: ${storeProfile.gstTaxNumber || 'N/A'}\n` +
      `Warranty: 1 Year Official Brand Warranty\n` +
      `Thank you for shopping with ${storeProfile.storeName}!`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    soundFX.playWaterDropSound();
    window.print();
  };

  const activeTemplate = 
    settings.whatsAppTemplates.find(t => t.id === 'digital-receipt')?.messageBody ||
    settings.whatsAppTemplates[0]?.messageBody ||
    'Hello {customer_name}! Here are your purchase details for {phone_model} from {store_name}: Invoice #{invoice_number}, Price: {price}';

  const whatsAppMessage = renderWhatsAppTemplate(activeTemplate, sale, storeProfile);

  const cleanPhone = sale.customerPhone.replace(/\D/g, '');
  const internationalPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const whatsAppUrl = `https://wa.me/${internationalPhone}?text=${encodeURIComponent(whatsAppMessage)}`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-slate-950/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          className="relative w-full max-w-lg rounded-[28px] overflow-hidden liquid-glass border border-white/30 shadow-[0_24px_80px_rgba(0,0,0,0.7)] text-slate-100 my-auto"
        >
          {/* Top Decorative Glow Band */}
          <div className="h-2 w-full bg-gradient-to-r from-cyan-400 via-purple-500 to-indigo-500" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors border border-white/15 backdrop-blur-md z-10"
            title="Close Invoice"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Printable Invoice Container */}
          <div id="printable-invoice" className="p-5 sm:p-7">
            {/* Header: Store Branding */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-pill mb-2 border border-cyan-400/40">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                  Authorized Retail Invoice
                </span>
              </div>
              
              {storeProfile.storeLogo ? (
                <div className="flex justify-center mb-2">
                  <div className="w-14 h-14 rounded-2xl p-1 liquid-glass border border-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                    <img 
                      src={storeProfile.storeLogo} 
                      alt={storeProfile.storeName} 
                      className="w-full h-full object-cover rounded-xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              ) : null}

              <h2 className="text-2xl font-bold font-display tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
                {storeProfile.storeName}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {storeProfile.subtitle}
              </p>

              {(storeProfile.address || storeProfile.gstTaxNumber) && (
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-400">
                  {storeProfile.address && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-cyan-400" />
                      <span>{storeProfile.address}</span>
                    </span>
                  )}
                  {storeProfile.gstTaxNumber && (
                    <span className="flex items-center gap-1 font-mono text-cyan-300 font-semibold">
                      <span>GSTIN: {storeProfile.gstTaxNumber}</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Invoice Meta Bar */}
            <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/[0.05] border border-white/10 text-xs mb-5">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Invoice No.</span>
                <span className="font-mono font-semibold text-cyan-300">{sale.invoiceNumber}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase">Date & Time</span>
                <span className="font-medium text-slate-200">
                  {formatDateDisplay(sale.date, storeProfile.dateFormat)} • {sale.time}
                </span>
              </div>
            </div>

            {/* Customer & Photo Profile Section */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.06] border border-white/15 mb-5">
              <div className="glowing-avatar-ring relative w-16 h-16 rounded-full shrink-0 p-[2px] bg-gradient-to-tr from-cyan-400 to-purple-500">
                <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 border border-white/30 flex items-center justify-center">
                  {sale.customerPhoto ? (
                    <img
                      src={sale.customerPhoto}
                      alt={sale.customerName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User className="w-7 h-7 text-cyan-300/70" />
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Billed To</span>
                <h3 className="text-base font-bold text-white truncate">{sale.customerName}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <a
                    href={`tel:${sale.customerPhone}`}
                    className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200 hover:underline"
                  >
                    <Phone className="w-3 h-3" />
                    <span>{sale.customerPhone}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Smartphone Device Specifications */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 mb-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5 text-cyan-300" />
                  </div>
                  <div>
                    <div className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 mb-0.5">
                      {sale.brand}
                    </div>
                    <h4 className="text-sm font-bold text-slate-100">{sale.phoneModel}</h4>
                  </div>
                </div>
                <span className="text-sm font-bold text-white font-mono">
                  {formatCurrency(sale.price, storeProfile.currencySymbol, storeProfile.currencyCode)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/10">
                <div>
                  <span className="text-slate-400 text-[11px] block">Storage & Spec</span>
                  <span className="text-slate-200 font-medium">{sale.storage || 'Standard Base'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Color Variant</span>
                  <span className="text-slate-200 font-medium">{sale.color || 'Standard'}</span>
                </div>
                {sale.imei && (
                  <div className="col-span-2">
                    <span className="text-slate-400 text-[11px] block">IMEI / Serial Number</span>
                    <span className="font-mono text-cyan-300 tracking-wider text-[11px]">{sale.imei}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Tax & Price Summary */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 mb-5 text-xs space-y-2">
              <div className="flex justify-between text-slate-300">
                <span>Taxable Amount</span>
                <span className="font-mono">{formatCurrency(taxableBase, storeProfile.currencySymbol, storeProfile.currencyCode)}</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>CGST (9%)</span>
                <span className="font-mono">{formatCurrency(cgst, storeProfile.currencySymbol, storeProfile.currencyCode)}</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>SGST (9%)</span>
                <span className="font-mono">{formatCurrency(sgst, storeProfile.currencySymbol, storeProfile.currencyCode)}</span>
              </div>
              <div className="pt-2 border-t border-white/15 flex justify-between items-center text-sm font-bold text-white">
                <span>Invoice Total</span>
                <span className="text-lg font-mono text-cyan-300">
                  {formatCurrency(sale.price, storeProfile.currencySymbol, storeProfile.currencyCode)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">Payment Mode</span>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-400/30">
                  {sale.paymentMode}
                </span>
              </div>

              {/* Finance / EMI Breakdown if applicable */}
              {(sale.paymentMode === 'Finance / EMI' || sale.paymentMode === 'EMI / Finance') && (
                <div className="mt-2.5 pt-2.5 border-t border-white/10 rounded-xl bg-white/[0.03] p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-amber-300 font-semibold flex items-center gap-1">
                      <span>🏦 {sale.financeProvider || 'Finance Partner'}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                      {sale.financeApprovalStatus || 'Approved'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Down Payment:</span>
                      <span className="font-mono text-emerald-300">
                        {formatCurrency(sale.downPayment ?? 0, storeProfile.currencySymbol, storeProfile.currencyCode)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Loan Financed:</span>
                      <span className="font-mono text-cyan-300">
                        {formatCurrency(sale.loanAmount ?? Math.max(0, sale.price - (sale.downPayment ?? 0)), storeProfile.currencySymbol, storeProfile.currencyCode)}
                      </span>
                    </div>
                  </div>
                  {sale.emiTenureMonths && (
                    <div className="text-[10px] text-slate-400 text-right font-mono">
                      Tenure: {sale.emiTenureMonths} Months (~{formatCurrency(Math.round((sale.loanAmount ?? (sale.price - (sale.downPayment ?? 0))) / sale.emiTenureMonths), storeProfile.currencySymbol, storeProfile.currencyCode)}/mo)
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Warranty & Guarantee Pill */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300 mb-6">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>1 Year Official Manufacturer Warranty active with IMEI registration.</span>
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-[0_8px_25px_rgba(16,185,129,0.4)] border border-emerald-300/30 transition-all active:scale-95 text-center cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Send WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl liquid-glass hover:bg-white/[0.18] text-slate-100 font-bold text-xs border border-white/25 shadow-lg transition-all active:scale-95 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-cyan-300" />
                <span>Print / PDF</span>
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 rounded-xl liquid-glass-pill hover:bg-white/15 text-slate-200 text-xs border border-white/20 transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">Receipt Details Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Copy Text Summary</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
