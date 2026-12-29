export type PaymentMode = 'Cash' | 'UPI' | 'Credit Card' | 'Finance / EMI';

export type FinanceProvider = 
  | 'Bajaj Finserv' 
  | 'TVS Credit' 
  | 'HDB Financial' 
  | 'IDFC First Bank' 
  | 'Home Credit' 
  | 'Other';

export type FinanceApprovalStatus = 'Approved' | 'Pending' | 'Disbursed' | 'Under Review';

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  brand: string;
  phoneModel: string;
  storage?: string;
  color?: string;
  imei?: string;
  price: number;
  paymentMode: PaymentMode | string;
  
  // Finance & EMI Breakdown
  financeProvider?: string;
  downPayment?: number;
  loanAmount?: number;
  financeApprovalStatus?: FinanceApprovalStatus | string;
  emiTenureMonths?: number;

  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  customerPhoto?: string; // base64 or photo URL
  notes?: string;
  createdAt: number;
}

export type SaleFormData = Omit<SaleRecord, 'id' | 'invoiceNumber' | 'createdAt'> & {
  exchangeDevice?: string;
  exchangeValue?: number;
  accessories?: string[];
};

export interface SmartphoneModel {
  id: string;
  brand: string;
  name: string;
  typicalPrice: number;
  storages: string[];
  popular?: boolean;
}

export interface StoreProfile {
  storeName: string;
  subtitle: string;
  contactPhone: string;
  address: string;
  storeLogo: string; // URL, base64, or preset key
  currencySymbol: string; // '₹' | '$' | 'د.إ' | '€' | '£'
  currencyCode: string; // 'INR' | 'USD' | 'AED' | 'EUR' | 'GBP'
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  gstTaxNumber: string;
  taxRatePct: number;
}

export interface CustomAccessory {
  id: string;
  name: string;
  price: number;
  category: string;
  enabled: boolean;
}

export interface WhatsAppCustomTemplate {
  id: string;
  title: string;
  shortBadge: string;
  description: string;
  messageBody: string;
  isSystem?: boolean;
}

export interface FormFieldConfig {
  customerPhoto: { visible: boolean; required: boolean };
  imeiScanner: { visible: boolean; required: boolean };
  deviceExchange: { visible: boolean; required: boolean };
  paymentModeFinance: { visible: boolean };
  accessoryUpsell: { visible: boolean };
  customerNotes: { visible: boolean };
}

export interface ThemeConfig {
  glassBlurPx: number; // 10 to 40
  bgOpacityPct: number; // 5 to 30
  glowColor: 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'ice';
  fluidSpeed: 'fast' | 'slow' | 'static';
}

export interface CloudSyncConfig {
  enabled: boolean;
  projectUrl: string;
  apiKey: string;
  lastSyncedAt?: number;
}

export interface AppSettings {
  storeProfile: StoreProfile;
  brands: string[];
  catalog: SmartphoneModel[];
  accessories: CustomAccessory[];
  whatsAppTemplates: WhatsAppCustomTemplate[];
  formFields: FormFieldConfig;
  theme: ThemeConfig;
  cloudSync: CloudSyncConfig;
}
