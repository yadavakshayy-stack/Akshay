import { SaleRecord, StoreProfile } from '../types';

export function formatCurrency(amount: number, symbol: string = '₹', code: string = 'INR'): string {
  if (isNaN(amount)) return `${symbol}0`;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: code || 'INR',
      currencyDisplay: 'narrowSymbol',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${symbol}${amount.toLocaleString()}`;
  }
}

export function formatINR(amount: number): string {
  return formatCurrency(amount, '₹', 'INR');
}

export function formatDateDisplay(dateStr: string, formatPattern: string = 'DD/MM/YYYY'): string {
  if (!dateStr) return '';
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    
    // Check if it's today
    const now = new Date();
    const isToday = now.getFullYear() === year && now.getMonth() === month - 1 && now.getDate() === day;
    if (isToday) return 'Today';
    
    const isYesterday = new Date(now.setDate(now.getDate() - 1)).toDateString() === date.toDateString();
    if (isYesterday) return 'Yesterday';

    if (formatPattern === 'MM/DD/YYYY') {
      return `${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`;
    } else if (formatPattern === 'YYYY-MM-DD') {
      return dateStr;
    }

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function cleanPhoneNumber(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

export function getClean10Digit(phone: string): string {
  const digits = cleanPhoneNumber(phone);
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.slice(-10);
}

export function getWhatsAppTargetUrl(customerPhone: string, message: string): string {
  let digits = cleanPhoneNumber(customerPhone).replace(/^00/, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  const targetNumber = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
}

export function getSendWhatsAppMessage(phoneModel: string): string {
  const modelName = phoneModel?.trim() || 'your smartphone';
  return `Thank you for your purchase of ${modelName}`;
}

export function getSendWhatsAppUrl(customerPhone: string, phoneModel: string): string {
  return getWhatsAppTargetUrl(customerPhone, getSendWhatsAppMessage(phoneModel));
}

/**
 * Dynamically replace template tags:
 * {customer_name}, {phone_model}, {brand}, {price}, {purchase_date},
 * {imei}, {invoice_number}, {payment_mode}, {store_name}, {store_phone},
 * {store_address}, {down_payment}, {loan_amount}, {finance_provider}, {storage}
 */
export function renderWhatsAppTemplate(
  templateText: string,
  sale: Partial<SaleRecord>,
  storeProfile?: StoreProfile
): string {
  const sym = storeProfile?.currencySymbol || '₹';
  const code = storeProfile?.currencyCode || 'INR';

  const priceFormatted = sale.price !== undefined ? formatCurrency(sale.price, sym, code) : `${sym}0`;
  const downPaymentFormatted = sale.downPayment !== undefined ? formatCurrency(sale.downPayment, sym, code) : `${sym}0`;
  const loanAmountFormatted = sale.loanAmount !== undefined 
    ? formatCurrency(sale.loanAmount, sym, code) 
    : (sale.price !== undefined && sale.downPayment !== undefined ? formatCurrency(sale.price - sale.downPayment, sym, code) : `${sym}0`);

  const replacements: Record<string, string> = {
    '{customer_name}': sale.customerName || 'Valued Customer',
    '{phone_model}': sale.phoneModel || 'Smartphone',
    '{brand}': sale.brand || '',
    '{price}': priceFormatted,
    '{purchase_date}': sale.date || new Date().toISOString().split('T')[0],
    '{imei}': sale.imei || 'N/A',
    '{invoice_number}': sale.invoiceNumber || 'INV-0000',
    '{payment_mode}': sale.paymentMode || 'Paid',
    '{storage}': sale.storage ? `(${sale.storage})` : '',
    '{store_name}': storeProfile?.storeName || 'Aqua Glaze Mobiles',
    '{store_phone}': storeProfile?.contactPhone || '+91 98201 45678',
    '{store_address}': storeProfile?.address || '',
    '{tax_number}': storeProfile?.gstTaxNumber || '',
    '{down_payment}': downPaymentFormatted,
    '{loan_amount}': loanAmountFormatted,
    '{finance_provider}': sale.financeProvider || 'Finance Partner',
  };

  let result = templateText;
  for (const [tag, val] of Object.entries(replacements)) {
    result = result.split(tag).join(val);
  }
  return result;
}

/**
 * Pre-configured One-Tap WhatsApp Message Templates
 * Send directly without saving phone number to personal contacts
 */
export const WHATSAPP_TEMPLATES = [
  {
    id: 'instant-delivery',
    title: 'Instant Delivery Note',
    shortBadge: '⚡ Instant Delivery',
    description: 'Instant thank you note to customer on phone purchase',
    getMessage: (sale: SaleRecord) =>
      `Thank you, ${sale.customerName || 'valued customer'}, for purchasing your ${sale.phoneModel} today! 🎉📱\n\nWe hope you love your new smartphone. Visit us at Liquid Mobiles anytime for screen guards, accessories, or assistance!`,
  },
  {
    id: 'digital-receipt',
    title: 'Invoice & Digital Receipt',
    shortBadge: '🧾 Digital Receipt',
    description: 'Complete purchase breakdown with invoice number and IMEI',
    getMessage: (sale: SaleRecord) =>
      `Hello ${sale.customerName || 'there'}! 📱✨\n\nHere are your purchase details from *Liquid Mobiles*:\n` +
      `• Device: *${sale.brand} ${sale.phoneModel}*\n` +
      (sale.storage ? `• Storage: *${sale.storage}*\n` : '') +
      (sale.imei ? `• IMEI/Serial: \`${sale.imei}\`\n` : '') +
      `• Invoice #: *${sale.invoiceNumber}*\n` +
      `• Amount Paid: *${formatINR(sale.price)}*\n` +
      `• Payment Mode: *${sale.paymentMode}*\n` +
      (sale.paymentMode === 'Finance / EMI' && sale.financeProvider ? `• Finance Provider: *${sale.financeProvider}* (${sale.financeApprovalStatus || 'Approved'})\n` : '') +
      `\nOfficial 1-Year manufacturer warranty is activated. Thank you!`,
  },
  {
    id: 'finance-breakdown',
    title: 'EMI / Finance Summary',
    shortBadge: '💳 EMI Summary',
    description: 'Down payment, loan balance, and finance provider details',
    getMessage: (sale: SaleRecord) =>
      `Hi ${sale.customerName || 'there'}! 🏦\n\nYour EMI Financing breakdown for *${sale.phoneModel}*:\n` +
      `• Finance Partner: *${sale.financeProvider || 'Consumer Finance'}*\n` +
      `• Down Payment: *${formatINR(sale.downPayment ?? 0)}*\n` +
      `• Financed Balance: *${formatINR(sale.loanAmount ?? (sale.price - (sale.downPayment ?? 0)))}*\n` +
      (sale.emiTenureMonths ? `• Tenure: *${sale.emiTenureMonths} Months*\n` : '') +
      `• Approval Status: *${sale.financeApprovalStatus || 'Approved'}*\n\n` +
      `Thank you for financing your smartphone with Liquid Mobiles!`,
  },
  {
    id: 'warranty-care',
    title: 'Warranty & Care Tip',
    shortBadge: '🛡️ Warranty & Care',
    description: 'Warranty registration notice & accessory offer',
    getMessage: (sale: SaleRecord) =>
      `Hi ${sale.customerName || 'Customer'}, congratulations on your new *${sale.phoneModel}*!\n\n` +
      `🛡️ Your manufacturer warranty is active. Drop by Liquid Mobiles this week to enjoy a *20% discount* on genuine back cases, tempered glass & charging adapters.\n\n` +
      `Store Helpline: +91 98201 45678`,
  },
];

export function getInstantDeliveryNoteUrl(sale: SaleRecord): string {
  // Exact user requested phrasing: "Thank you, [Name], for purchasing your [Phone Model] today!"
  const message = `Thank you, ${sale.customerName || 'valued customer'}, for purchasing your ${sale.phoneModel} today! 🎉📱\n\nFrom the Liquid Mobiles Team.`;
  return getWhatsAppTargetUrl(sale.customerPhone, message);
}

export function getWhatsAppUrl(customerName: string, customerPhone: string, phoneModel: string, invoiceNumber?: string, price?: number): string {
  const digits = getClean10Digit(customerPhone);
  const targetNumber = digits.length === 10 ? `91${digits}` : digits;
  
  const greeting = customerName ? `Hello ${customerName}` : 'Hello';
  const priceText = price ? ` for ${formatINR(price)}` : '';
  const invoiceText = invoiceNumber ? ` (Invoice #${invoiceNumber})` : '';

  const message = `Thank you, ${customerName || 'valued customer'}, for purchasing your ${phoneModel} today! 📱✨\n\nYour purchase${priceText}${invoiceText} has been registered at Liquid Mobiles with full warranty.\n\nBest regards,\n*Liquid Mobiles Team*`;

  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
}

export function getCallUrl(customerPhone: string): string {
  const digits = cleanPhoneNumber(customerPhone);
  return `tel:${digits}`;
}

export function exportSalesToCSV(sales: SaleRecord[]) {
  const headers = [
    'Invoice ID',
    'Customer Name',
    'Phone Number',
    'Brand',
    'Smartphone Model',
    'Storage',
    'Color',
    'IMEI / Serial',
    'Price (INR)',
    'Payment Mode',
    'Finance Provider',
    'Down Payment (INR)',
    'Loan Balance (INR)',
    'Approval Status',
    'EMI Tenure (Months)',
    'Purchase Date',
    'Time',
    'Notes',
  ];

  const escapeCSV = (val: string | number | undefined) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = sales.map((s) => [
    escapeCSV(s.invoiceNumber),
    escapeCSV(s.customerName),
    escapeCSV(s.customerPhone),
    escapeCSV(s.brand),
    escapeCSV(s.phoneModel),
    escapeCSV(s.storage || 'Standard'),
    escapeCSV(s.color || 'Standard'),
    escapeCSV(s.imei || 'N/A'),
    escapeCSV(s.price),
    escapeCSV(s.paymentMode),
    escapeCSV(s.financeProvider || 'N/A'),
    escapeCSV(s.downPayment !== undefined ? s.downPayment : (s.paymentMode === 'Finance / EMI' ? 0 : 'N/A')),
    escapeCSV(s.loanAmount !== undefined ? s.loanAmount : (s.paymentMode === 'Finance / EMI' ? s.price : 'N/A')),
    escapeCSV(s.financeApprovalStatus || 'N/A'),
    escapeCSV(s.emiTenureMonths || 'N/A'),
    escapeCSV(s.date),
    escapeCSV(s.time),
    escapeCSV(s.notes || ''),
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  const todayStr = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', `smartphone_sales_${todayStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
