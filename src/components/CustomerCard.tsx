import React, { useState } from 'react';
import { 
  Phone, 
  MessageSquare, 
  Receipt, 
  Edit3, 
  Trash2, 
  User, 
  Calendar, 
  Clock, 
  Sparkles,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Clock3,
  Zap,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  ExternalLink,
  Banknote,
  QrCode,
  CreditCard as CreditCardIcon,
  Send,
  MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SaleRecord } from '../types';
import { 
  formatCurrency, 
  formatDateDisplay, 
  cleanPhoneNumber,
  getSendWhatsAppMessage,
  getSendWhatsAppUrl,
  getWhatsAppTargetUrl,
  renderWhatsAppTemplate,
  getCallUrl 
} from '../utils/formatters';
import { soundFX } from '../utils/audio';
import { useSettingsStore } from '../store/settingsStore';

interface CustomerCardProps {
  sale: SaleRecord;
  index?: number;
  onEdit: (sale: SaleRecord) => void;
  onDelete: (id: string) => void;
  onViewInvoice: (sale: SaleRecord) => void;
}

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.97,
  },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 280,
      damping: 24,
      mass: 0.8,
      delay: Math.min(i * 0.055, 0.35),
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.94,
    y: -12,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

export const CustomerCard: React.FC<CustomerCardProps> = ({
  sale,
  index = 0,
  onEdit,
  onDelete,
  onViewInvoice,
}) => {
  const { settings } = useSettingsStore();
  const [showTemplates, setShowTemplates] = useState(false);
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);

  const sendWhatsAppMessage = getSendWhatsAppMessage(sale.phoneModel);
  const sendWhatsAppUrl = getSendWhatsAppUrl(sale.customerPhone, sale.phoneModel);
  const hasCustomerPhone = cleanPhoneNumber(sale.customerPhone).length > 0;
  const callUrl = getCallUrl(sale.customerPhone);

  const isFinance = sale.paymentMode === 'Finance / EMI' || sale.paymentMode === 'EMI / Finance';
  const downPayment = sale.downPayment ?? 0;
  const loanAmount = sale.loanAmount ?? Math.max(0, sale.price - downPayment);
  const provider = sale.financeProvider || 'Consumer Finance';
  const approvalStatus = sale.financeApprovalStatus || 'Approved';

  const { currencySymbol, currencyCode, dateFormat } = settings.storeProfile;

  const handleCopyTemplate = (id: string, text: string) => {
    soundFX.playGlassBell();
    navigator.clipboard.writeText(text);
    setCopiedTemplateId(id);
    setTimeout(() => setCopiedTemplateId(null), 2200);
  };

  // Brand-specific gradient accent colors for pill badge
  const getBrandBadgeClass = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'apple':
        return 'bg-gradient-to-r from-slate-200/20 to-slate-400/20 text-slate-100 border-white/30';
      case 'samsung':
        return 'bg-gradient-to-r from-blue-500/25 to-cyan-500/25 text-cyan-200 border-cyan-400/30';
      case 'oneplus':
        return 'bg-gradient-to-r from-red-500/25 to-rose-500/25 text-rose-200 border-rose-400/30';
      case 'google pixel':
        return 'bg-gradient-to-r from-emerald-500/25 to-cyan-500/25 text-emerald-200 border-emerald-400/30';
      case 'vivo':
      case 'iqoo':
        return 'bg-gradient-to-r from-purple-500/25 to-indigo-500/25 text-purple-200 border-purple-400/30';
      default:
        return 'bg-white/10 text-cyan-200 border-white/20';
    }
  };

  // Approval status badge styling
  const getApprovalBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return {
          icon: <CheckCircle2 className="w-3 h-3 text-emerald-300" />,
          classes: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
        };
      case 'pending':
      case 'under review':
        return {
          icon: <Clock3 className="w-3 h-3 text-amber-300" />,
          classes: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
        };
      case 'disbursed':
        return {
          icon: <Zap className="w-3 h-3 text-cyan-300" />,
          classes: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
        };
      default:
        return {
          icon: <CheckCircle2 className="w-3 h-3 text-slate-300" />,
          classes: 'bg-white/10 text-slate-300 border-white/20',
        };
    }
  };

  const approvalBadge = getApprovalBadge(approvalStatus);

  return (
    <motion.div
      layout
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{
        layout: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
      }}
      className="liquid-glass-card p-3.5 sm:p-4 relative overflow-hidden group border border-white/15 hover:border-cyan-400/40 flex flex-col justify-between"
    >
      {/* Subtle top inner highlight */}
      <div className="absolute top-0 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />

      <div>
        {/* Top Header Row: Customer Info & Price */}
        <div className="flex items-start justify-between gap-2.5 mb-2.5">
          {/* Customer Avatar & Main Identifiers */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Glowing Circular Glass Frame */}
            <div className="glowing-avatar-ring relative w-12 h-12 rounded-full shrink-0 p-[2px] bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 border border-white/25 backdrop-blur-md flex items-center justify-center">
                {sale.customerPhoto ? (
                  <img
                    src={sale.customerPhoto}
                    alt={sale.customerName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-950/80 to-slate-900/90 flex items-center justify-center text-cyan-300 font-bold text-sm">
                    {sale.customerName ? sale.customerName.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
                  </div>
                )}
              </div>
            </div>

            {/* Customer Details */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold font-display text-white truncate tracking-tight">
                  {sale.customerName}
                </h3>
                {/* Brand & Model pill */}
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border backdrop-blur-md ${getBrandBadgeClass(sale.brand)}`}>
                  {sale.phoneModel}
                </span>
                {sale.storage && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-white/[0.06] text-slate-300 border border-white/10 font-mono">
                    {sale.storage}
                  </span>
                )}
              </div>

              {/* Subtitle phone + timestamp */}
              <div className="flex items-center gap-2 text-[11px] text-slate-400 flex-wrap mt-0.5">
                <span className="font-mono text-slate-300">+91 {sale.customerPhone}</span>
                <span className="w-1 h-1 rounded-full bg-slate-700" />
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-cyan-400" />
                  {formatDateDisplay(sale.date, dateFormat)}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-slate-400">
                  <Clock className="w-2.5 h-2.5 text-purple-400" />
                  {sale.time}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Total Price */}
          <div className="text-right shrink-0">
            <div className="text-base sm:text-lg font-bold font-mono text-white tracking-tight bg-gradient-to-r from-emerald-300 to-cyan-200 bg-clip-text text-transparent">
              {formatCurrency(sale.price, currencySymbol, currencyCode)}
            </div>
            <div className="text-[10px] font-mono text-slate-400">
              #{sale.invoiceNumber}
            </div>
          </div>
        </div>

        {/* Payment Mode Tag & Finance/EMI Breakdown Panel */}
        <div className="mt-2.5 mb-3">
          {isFinance ? (
            /* Finance / EMI Breakdown Box */
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-amber-400/30 shadow-[0_2px_12px_rgba(245,158,11,0.08)]">
              <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="p-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    <Building2 className="w-3 h-3" />
                  </span>
                  <span className="text-xs font-bold text-amber-200">
                    {provider}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 font-semibold border border-amber-400/20">
                    EMI
                  </span>
                </div>

                {/* Approval Status Badge */}
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${approvalBadge.classes}`}>
                  {approvalBadge.icon}
                  <span>{approvalStatus}</span>
                </span>
              </div>

              {/* Down Payment & Loan Breakdown Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1.5 border-t border-white/10 text-[11px]">
                <div className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/5">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400">Down Payment</div>
                  <div className="font-mono font-semibold text-emerald-300">
                    {formatCurrency(downPayment, currencySymbol, currencyCode)}
                  </div>
                </div>

                <div className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/5">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400">Loan Financed</div>
                  <div className="font-mono font-semibold text-cyan-300">
                    {formatCurrency(loanAmount, currencySymbol, currencyCode)}
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1 px-2 py-1 rounded-lg bg-white/[0.04] border border-white/5 flex flex-col justify-center">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400">Tenure / EMI</div>
                  <div className="font-mono font-semibold text-purple-300 truncate">
                    {sale.emiTenureMonths ? `${sale.emiTenureMonths}m (~${formatCurrency(Math.round(loanAmount / sale.emiTenureMonths), currencySymbol, currencyCode)}/mo)` : 'Standard EMI'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Standard Payment Mode Tag (Cash, UPI, Credit Card) */
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">Payment Tag:</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  {sale.paymentMode === 'Cash' && <Banknote className="w-3.5 h-3.5 text-emerald-400" />}
                  {sale.paymentMode === 'UPI' && <QrCode className="w-3.5 h-3.5 text-purple-400" />}
                  {sale.paymentMode === 'Credit Card' && <CreditCardIcon className="w-3.5 h-3.5 text-indigo-400" />}
                  <span>{sale.paymentMode}</span>
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                <Check className="w-3 h-3" /> Fully Settled
              </span>
            </div>
          )}
        </div>

        {/* Notes Preview if available */}
        {sale.notes && (
          <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-white/[0.02] border border-white/5 text-[11px] text-slate-300/90 italic truncate">
            "{sale.notes}"
          </div>
        )}
      </div>

      {/* Action Buttons & One-Tap WhatsApp Launcher */}
      <div className="pt-2 border-t border-white/10 space-y-2">
        {/* Main Action Strip */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Quick Call & Primary Instant Delivery Note */}
          <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
            {/* Quick Call */}
            <a
              href={callUrl}
              onClick={() => soundFX.playWaterDropSound()}
              className="p-2 rounded-xl liquid-glass-pill text-slate-300 hover:text-cyan-200 hover:border-cyan-400/50 hover:bg-cyan-500/20 transition-all active:scale-90"
              title="Call Customer directly"
            >
              <Phone className="w-3.5 h-3.5" />
            </a>

            {/* Primary Send WhatsApp Action */}
            {hasCustomerPhone ? (
              <a
                href={sendWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundFX.playWaterDropSound()}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500/25 to-teal-500/25 hover:from-emerald-500/40 hover:to-teal-500/40 text-emerald-200 border border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.25)] transition-all active:scale-95 group text-xs font-semibold whitespace-nowrap"
                title={`Send WhatsApp: "${sendWhatsAppMessage}"`}
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-300 group-hover:scale-110 transition-transform" />
                <span>Send WhatsApp</span>
              </a>
            ) : (
              <span
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] text-slate-500 border border-white/10 text-xs font-semibold whitespace-nowrap cursor-not-allowed"
                title="No customer phone number on record"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Send WhatsApp</span>
              </span>
            )}

            {/* Expand Templates Drawer Button */}
            <button
              type="button"
              onClick={() => {
                soundFX.playHapticClick();
                setShowTemplates(!showTemplates)}
              }
              className={`p-2 rounded-xl border transition-all text-xs flex items-center gap-1 cursor-pointer ${
                showTemplates
                  ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 shadow-sm'
                  : 'liquid-glass-pill text-slate-300 hover:text-white'
              }`}
              title="Show all pre-configured WhatsApp templates"
            >
              <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
              {showTemplates ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Secondary Actions: Invoice, Edit, Delete */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Digital Invoice Preview */}
            <button
              type="button"
              onClick={() => onViewInvoice(sale)}
              className="p-2 rounded-xl liquid-glass-pill bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border-cyan-400/40 shadow-[0_0_12px_rgba(6,182,212,0.2)] transition-all active:scale-90 cursor-pointer"
              title="View Digital Invoice"
            >
              <Receipt className="w-3.5 h-3.5" />
            </button>

            {/* Edit */}
            <button
              type="button"
              onClick={() => onEdit(sale)}
              className="p-2 rounded-xl liquid-glass-pill text-slate-400 hover:text-slate-100 hover:bg-white/20 transition-all active:scale-90 cursor-pointer"
              title="Edit Sale Record"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>

            {/* Delete */}
            <button
              type="button"
              onClick={() => onDelete(sale.id)}
              className="p-2 rounded-xl liquid-glass-pill bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 hover:text-rose-200 border-rose-500/30 transition-all active:scale-90 cursor-pointer"
              title="Delete Record"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Expandable One-Tap WhatsApp Templates Drawer */}
        <AnimatePresence>
          {showTemplates && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2 pt-2.5 border-t border-white/10 space-y-2 overflow-hidden"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span className="font-semibold text-white flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  One-Tap WhatsApp Templates
                </span>
                <span className="text-[10px] text-emerald-400 font-medium">
                  No contact saving needed
                </span>
              </div>

              <div className="space-y-1.5">
                {settings.whatsAppTemplates.map((tmpl) => {
                  const messageText = renderWhatsAppTemplate(tmpl.messageBody, sale, settings.storeProfile);
                  const targetUrl = getWhatsAppTargetUrl(sale.customerPhone, messageText);
                  const isCopied = copiedTemplateId === tmpl.id;

                  return (
                    <div
                      key={tmpl.id}
                      className="p-2 rounded-xl bg-slate-950/60 border border-white/10 hover:border-cyan-400/40 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-100">
                            {tmpl.title}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-white/[0.06] text-cyan-300 font-medium">
                            {tmpl.shortBadge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          {messageText.split('\n')[0]}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {/* Copy button */}
                        <button
                          type="button"
                          onClick={() => handleCopyTemplate(tmpl.id, messageText)}
                          className="p-1.5 rounded-lg liquid-glass-pill text-slate-400 hover:text-white transition-colors cursor-pointer"
                          title="Copy personalized template text"
                        >
                          {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>

                        {/* One-Tap Send to WhatsApp */}
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => soundFX.playWaterDropSound()}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-200 border border-emerald-400/50 flex items-center gap-1 text-[11px] font-semibold transition-transform active:scale-95 cursor-pointer"
                          title="Open in WhatsApp directly without saving number"
                        >
                          <Send className="w-3 h-3" />
                          <span>Send</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
