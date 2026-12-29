import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  AppSettings, 
  StoreProfile, 
  SmartphoneModel, 
  CustomAccessory, 
  WhatsAppCustomTemplate, 
  FormFieldConfig, 
  ThemeConfig, 
  CloudSyncConfig,
  SaleRecord
} from '../types';
import { SMARTPHONE_DATABASE, BRANDS } from '../data/mockData';

const SETTINGS_STORAGE_KEY = 'liquid_glaze_app_settings_v1';

export const DEFAULT_ACCESSORIES: CustomAccessory[] = [
  { id: 'acc-1', name: '80W SuperVOOC Fast Charger', price: 1999, category: 'Chargers', enabled: true },
  { id: 'acc-2', name: '9H UV Curved Tempered Glass', price: 499, category: 'Screen Protection', enabled: true },
  { id: 'acc-3', name: 'TWS ANC Wireless Earbuds', price: 2499, category: 'Audio', enabled: true },
  { id: 'acc-4', name: 'Liquid Silicone Armor Shock Case', price: 699, category: 'Cases', enabled: true },
  { id: 'acc-5', name: '1-Year Complete Screen Shield Care', price: 1499, category: 'Warranty', enabled: true },
  { id: 'acc-6', name: 'Magnetic Wireless Power Bank 10000mAh', price: 2199, category: 'Power', enabled: false },
];

export const DEFAULT_WHATSAPP_TEMPLATES: WhatsAppCustomTemplate[] = [
  {
    id: 'instant-delivery',
    title: 'Instant Delivery Note',
    shortBadge: '⚡ Instant Delivery',
    description: 'Instant thank you message on device purchase',
    messageBody: 'Thank you, {customer_name}, for purchasing your {phone_model} today! 🎉📱\n\nWe hope you love your new smartphone. Visit us at {store_name} anytime for screen guards, accessories, or technical assistance!\n\nStore Helpline: {store_phone}',
    isSystem: true,
  },
  {
    id: 'digital-receipt',
    title: 'Invoice & Digital Receipt',
    shortBadge: '🧾 Digital Receipt',
    description: 'Complete purchase breakdown with invoice number and IMEI',
    messageBody: 'Hello {customer_name}! 📱✨\n\nHere are your purchase details from *{store_name}*:\n• Device: *{phone_model}* {storage}\n• IMEI/Serial: `{imei}`\n• Invoice #: *{invoice_number}*\n• Amount Paid: *{price}*\n• Payment Mode: *{payment_mode}*\n\nOfficial 1-Year manufacturer warranty is activated. Thank you!\nStore Helpline: {store_phone}',
    isSystem: true,
  },
  {
    id: 'finance-breakdown',
    title: 'EMI & Financing Summary',
    shortBadge: '💳 EMI Summary',
    description: 'Down payment, loan balance, and finance provider details',
    messageBody: 'Hi {customer_name}! 🏦\n\nYour EMI Financing breakdown for *{phone_model}*:\n• Finance Partner: *{finance_provider}*\n• Down Payment: *{down_payment}*\n• Financed Loan Balance: *{loan_amount}*\n• Invoice #: *{invoice_number}*\n\nThank you for choosing *{store_name}*!',
    isSystem: true,
  },
  {
    id: 'warranty-care',
    title: 'Warranty & Care Tip',
    shortBadge: '🛡️ Warranty & Care',
    description: 'Warranty registration notice & accessory discount offer',
    messageBody: 'Hi {customer_name}, congratulations on your new *{phone_model}*!\n\n🛡️ Your official manufacturer warranty is active. Drop by *{store_name}* this week to enjoy a *20% discount* on genuine back cases, tempered glass & charging adapters.\n\nAddress: {store_address}\nHelpline: {store_phone}',
    isSystem: true,
  },
  {
    id: 'festival-greeting',
    title: 'Festival / Anniversary Offer',
    shortBadge: '🎁 Festive Offer',
    description: 'Seasonal celebration greeting and loyalty reward',
    messageBody: 'Warm greetings from *{store_name}*, {customer_name}! ✨🎉\n\nTo celebrate this festive season, we have exclusive loyalty exchange discounts and free phone sanitization waiting for your {phone_model}. Visit us soon!',
    isSystem: false,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  storeProfile: {
    storeName: 'AQUA GLAZE MOBILES',
    subtitle: 'Liquid Glass Tech Store & Smartphone Distribution Hub',
    contactPhone: '+91 98201 45678',
    address: 'Shop #14, Neptune Galaxy Mall, MG Road, Bengaluru - 560001',
    storeLogo: 'gem-cyan',
    currencySymbol: '₹',
    currencyCode: 'INR',
    dateFormat: 'DD/MM/YYYY',
    gstTaxNumber: '29ABCDE1234F1Z5',
    taxRatePct: 18,
  },
  brands: BRANDS.filter(b => b !== 'All'),
  catalog: SMARTPHONE_DATABASE,
  accessories: DEFAULT_ACCESSORIES,
  whatsAppTemplates: DEFAULT_WHATSAPP_TEMPLATES,
  formFields: {
    customerPhoto: { visible: true, required: false },
    imeiScanner: { visible: true, required: false },
    deviceExchange: { visible: true, required: false },
    paymentModeFinance: { visible: true },
    accessoryUpsell: { visible: true },
    customerNotes: { visible: true },
  },
  theme: {
    glassBlurPx: 22,
    bgOpacityPct: 14,
    glowColor: 'cyan',
    fluidSpeed: 'slow',
  },
  cloudSync: {
    enabled: false,
    projectUrl: '',
    apiKey: '',
  },
};

interface SettingsContextType {
  settings: AppSettings;
  updateStoreProfile: (profile: Partial<StoreProfile>) => void;
  addBrand: (brand: string) => void;
  deleteBrand: (brand: string) => void;
  addModel: (model: SmartphoneModel) => void;
  updateModel: (id: string, model: Partial<SmartphoneModel>) => void;
  deleteModel: (id: string) => void;
  addAccessory: (acc: Omit<CustomAccessory, 'id'>) => void;
  updateAccessory: (id: string, acc: Partial<CustomAccessory>) => void;
  deleteAccessory: (id: string) => void;
  toggleAccessory: (id: string) => void;
  addWhatsAppTemplate: (tpl: Omit<WhatsAppCustomTemplate, 'id'>) => void;
  updateWhatsAppTemplate: (id: string, tpl: Partial<WhatsAppCustomTemplate>) => void;
  deleteWhatsAppTemplate: (id: string) => void;
  updateFormFieldConfig: (config: Partial<FormFieldConfig>) => void;
  updateTheme: (theme: Partial<ThemeConfig>) => void;
  updateCloudSync: (sync: Partial<CloudSyncConfig>) => void;
  resetToFactoryDefaults: () => void;
  exportFullBackupJSON: (sales: SaleRecord[]) => string;
  importFullBackupJSON: (jsonStr: string) => { success: boolean; importedSales?: SaleRecord[]; message?: string };
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge with defaults to guarantee all fields exist even after upgrades
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          storeProfile: { ...DEFAULT_SETTINGS.storeProfile, ...parsed.storeProfile },
          formFields: { ...DEFAULT_SETTINGS.formFields, ...parsed.formFields },
          theme: { ...DEFAULT_SETTINGS.theme, ...parsed.theme },
          cloudSync: { ...DEFAULT_SETTINGS.cloudSync, ...parsed.cloudSync },
          brands: Array.isArray(parsed.brands) && parsed.brands.length > 0 ? parsed.brands : DEFAULT_SETTINGS.brands,
          catalog: Array.isArray(parsed.catalog) && parsed.catalog.length > 0 ? parsed.catalog : DEFAULT_SETTINGS.catalog,
          accessories: Array.isArray(parsed.accessories) && parsed.accessories.length > 0 ? parsed.accessories : DEFAULT_SETTINGS.accessories,
          whatsAppTemplates: Array.isArray(parsed.whatsAppTemplates) && parsed.whatsAppTemplates.length > 0 ? parsed.whatsAppTemplates : DEFAULT_SETTINGS.whatsAppTemplates,
        };
      }
    } catch (e) {
      console.warn('Failed to load settings from localStorage, using defaults:', e);
    }
    return DEFAULT_SETTINGS;
  });

  // Save to localStorage whenever settings state changes
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings to localStorage:', e);
    }
  }, [settings]);

  // Store Profile
  const updateStoreProfile = (profile: Partial<StoreProfile>) => {
    setSettings((prev) => ({
      ...prev,
      storeProfile: { ...prev.storeProfile, ...profile },
    }));
  };

  // Brands
  const addBrand = (brandName: string) => {
    const trimmed = brandName.trim();
    if (!trimmed) return;
    setSettings((prev) => {
      if (prev.brands.some(b => b.toLowerCase() === trimmed.toLowerCase())) return prev;
      return {
        ...prev,
        brands: [...prev.brands, trimmed],
      };
    });
  };

  const deleteBrand = (brandName: string) => {
    setSettings((prev) => ({
      ...prev,
      brands: prev.brands.filter((b) => b.toLowerCase() !== brandName.toLowerCase()),
      // Also remove associated models or leave them intact? Leaving catalog clean
      catalog: prev.catalog.filter((m) => m.brand.toLowerCase() !== brandName.toLowerCase()),
    }));
  };

  // Catalog / Models
  const addModel = (model: SmartphoneModel) => {
    setSettings((prev) => ({
      ...prev,
      catalog: [model, ...prev.catalog],
    }));
  };

  const updateModel = (id: string, updated: Partial<SmartphoneModel>) => {
    setSettings((prev) => ({
      ...prev,
      catalog: prev.catalog.map((m) => (m.id === id ? { ...m, ...updated } : m)),
    }));
  };

  const deleteModel = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      catalog: prev.catalog.filter((m) => m.id !== id),
    }));
  };

  // Accessories
  const addAccessory = (acc: Omit<CustomAccessory, 'id'>) => {
    const newAcc: CustomAccessory = {
      ...acc,
      id: `acc-${Date.now()}`,
    };
    setSettings((prev) => ({
      ...prev,
      accessories: [...prev.accessories, newAcc],
    }));
  };

  const updateAccessory = (id: string, acc: Partial<CustomAccessory>) => {
    setSettings((prev) => ({
      ...prev,
      accessories: prev.accessories.map((a) => (a.id === id ? { ...a, ...acc } : a)),
    }));
  };

  const deleteAccessory = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      accessories: prev.accessories.filter((a) => a.id !== id),
    }));
  };

  const toggleAccessory = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      accessories: prev.accessories.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    }));
  };

  // WhatsApp Templates
  const addWhatsAppTemplate = (tpl: Omit<WhatsAppCustomTemplate, 'id'>) => {
    const newTpl: WhatsAppCustomTemplate = {
      ...tpl,
      id: `tpl-${Date.now()}`,
    };
    setSettings((prev) => ({
      ...prev,
      whatsAppTemplates: [...prev.whatsAppTemplates, newTpl],
    }));
  };

  const updateWhatsAppTemplate = (id: string, tpl: Partial<WhatsAppCustomTemplate>) => {
    setSettings((prev) => ({
      ...prev,
      whatsAppTemplates: prev.whatsAppTemplates.map((t) => (t.id === id ? { ...t, ...tpl } : t)),
    }));
  };

  const deleteWhatsAppTemplate = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      whatsAppTemplates: prev.whatsAppTemplates.filter((t) => t.id !== id),
    }));
  };

  // Form Fields
  const updateFormFieldConfig = (config: Partial<FormFieldConfig>) => {
    setSettings((prev) => ({
      ...prev,
      formFields: { ...prev.formFields, ...config },
    }));
  };

  // Theme
  const updateTheme = (theme: Partial<ThemeConfig>) => {
    setSettings((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...theme },
    }));
  };

  // Cloud Sync
  const updateCloudSync = (sync: Partial<CloudSyncConfig>) => {
    setSettings((prev) => ({
      ...prev,
      cloudSync: { ...prev.cloudSync, ...sync },
    }));
  };

  // Reset to Defaults
  const resetToFactoryDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
  };

  // Full Backup JSON
  const exportFullBackupJSON = (sales: SaleRecord[]): string => {
    const backupData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      storeName: settings.storeProfile.storeName,
      settings,
      sales,
    };
    return JSON.stringify(backupData, null, 2);
  };

  // Import Full Backup JSON
  const importFullBackupJSON = (jsonStr: string): { success: boolean; importedSales?: SaleRecord[]; message?: string } => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, message: 'Invalid JSON file format.' };
      }

      // Check if it contains settings
      if (parsed.settings && typeof parsed.settings === 'object') {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed.settings,
          storeProfile: { ...DEFAULT_SETTINGS.storeProfile, ...parsed.settings.storeProfile },
          formFields: { ...DEFAULT_SETTINGS.formFields, ...parsed.formFields },
          theme: { ...DEFAULT_SETTINGS.theme, ...parsed.theme },
          cloudSync: { ...DEFAULT_SETTINGS.cloudSync, ...parsed.cloudSync },
        });
      }

      const importedSales = Array.isArray(parsed.sales) ? parsed.sales : undefined;
      return { 
        success: true, 
        importedSales,
        message: `Successfully restored backup! ${importedSales ? `Loaded ${importedSales.length} transactions.` : ''}` 
      };
    } catch (e: any) {
      return { success: false, message: e?.message || 'Failed to parse JSON backup file.' };
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateStoreProfile,
        addBrand,
        deleteBrand,
        addModel,
        updateModel,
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
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettingsStore = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettingsStore must be used within a SettingsProvider');
  }
  return context;
};
