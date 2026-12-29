import { SmartphoneModel, SaleRecord } from '../types';

export const SMARTPHONE_DATABASE: SmartphoneModel[] = [
  // Apple
  { id: 'app-16pm', brand: 'Apple', name: 'iPhone 16 Pro Max', typicalPrice: 144900, storages: ['256GB', '512GB', '1TB'], popular: true },
  { id: 'app-16p', brand: 'Apple', name: 'iPhone 16 Pro', typicalPrice: 119900, storages: ['128GB', '256GB', '512GB', '1TB'], popular: true },
  { id: 'app-16', brand: 'Apple', name: 'iPhone 16', typicalPrice: 79900, storages: ['128GB', '256GB', '512GB'], popular: true },
  { id: 'app-16plus', brand: 'Apple', name: 'iPhone 16 Plus', typicalPrice: 89900, storages: ['128GB', '256GB', '512GB'] },
  { id: 'app-15', brand: 'Apple', name: 'iPhone 15', typicalPrice: 65900, storages: ['128GB', '256GB'], popular: true },
  { id: 'app-15p', brand: 'Apple', name: 'iPhone 15 Pro Max', typicalPrice: 134900, storages: ['256GB', '512GB'] },

  // Samsung
  { id: 'sam-s25u', brand: 'Samsung', name: 'Galaxy S25 Ultra 5G', typicalPrice: 129999, storages: ['256GB', '512GB', '1TB'], popular: true },
  { id: 'sam-s25p', brand: 'Samsung', name: 'Galaxy S25+ 5G', typicalPrice: 99999, storages: ['256GB', '512GB'] },
  { id: 'sam-s25', brand: 'Samsung', name: 'Galaxy S25 5G', typicalPrice: 79999, storages: ['128GB', '256GB'], popular: true },
  { id: 'sam-s24u', brand: 'Samsung', name: 'Galaxy S24 Ultra', typicalPrice: 114999, storages: ['256GB', '512GB'], popular: true },
  { id: 'sam-zfold6', brand: 'Samsung', name: 'Galaxy Z Fold 6', typicalPrice: 164999, storages: ['256GB', '512GB'] },
  { id: 'sam-zflip6', brand: 'Samsung', name: 'Galaxy Z Flip 6', typicalPrice: 109999, storages: ['256GB', '512GB'] },
  { id: 'sam-a55', brand: 'Samsung', name: 'Galaxy A55 5G', typicalPrice: 38999, storages: ['128GB', '256GB'], popular: true },
  { id: 'sam-m35', brand: 'Samsung', name: 'Galaxy M35 5G', typicalPrice: 18999, storages: ['128GB', '256GB'] },

  // OnePlus
  { id: 'op-13', brand: 'OnePlus', name: 'OnePlus 13 5G', typicalPrice: 69999, storages: ['256GB', '512GB'], popular: true },
  { id: 'op-13r', brand: 'OnePlus', name: 'OnePlus 13R', typicalPrice: 42999, storages: ['128GB', '256GB'], popular: true },
  { id: 'op-12', brand: 'OnePlus', name: 'OnePlus 12', typicalPrice: 59999, storages: ['256GB', '512GB'] },
  { id: 'op-nord4', brand: 'OnePlus', name: 'OnePlus Nord 4 5G', typicalPrice: 29999, storages: ['128GB', '256GB'], popular: true },
  { id: 'op-nordce4', brand: 'OnePlus', name: 'OnePlus Nord CE 4 Lite', typicalPrice: 19999, storages: ['128GB'] },

  // Vivo & iQOO
  { id: 'vivo-x200p', brand: 'Vivo', name: 'Vivo X200 Pro Zeiss', typicalPrice: 94999, storages: ['512GB'], popular: true },
  { id: 'vivo-v40p', brand: 'Vivo', name: 'Vivo V40 Pro 5G', typicalPrice: 49999, storages: ['256GB', '512GB'], popular: true },
  { id: 'vivo-t3u', brand: 'Vivo', name: 'Vivo T3 Ultra', typicalPrice: 31999, storages: ['128GB', '256GB'] },
  { id: 'iqoo-13', brand: 'iQOO', name: 'iQOO 13 5G (Snapdragon 8 Elite)', typicalPrice: 54999, storages: ['256GB', '512GB'], popular: true },
  { id: 'iqoo-neo9p', brand: 'iQOO', name: 'iQOO Neo 9 Pro', typicalPrice: 34999, storages: ['128GB', '256GB'] },

  // Google Pixel
  { id: 'pix-9pxl', brand: 'Google Pixel', name: 'Pixel 9 Pro XL', typicalPrice: 124999, storages: ['128GB', '256GB', '512GB'], popular: true },
  { id: 'pix-9p', brand: 'Google Pixel', name: 'Pixel 9 Pro', typicalPrice: 109999, storages: ['128GB', '256GB'] },
  { id: 'pix-9', brand: 'Google Pixel', name: 'Pixel 9', typicalPrice: 79999, storages: ['128GB', '256GB'], popular: true },
  { id: 'pix-8a', brand: 'Google Pixel', name: 'Pixel 8a', typicalPrice: 44999, storages: ['128GB', '256GB'] },

  // Xiaomi / Redmi
  { id: 'xm-15p', brand: 'Xiaomi', name: 'Xiaomi 15 Pro Leica', typicalPrice: 79999, storages: ['256GB', '512GB'], popular: true },
  { id: 'xm-14', brand: 'Xiaomi', name: 'Xiaomi 14', typicalPrice: 59999, storages: ['256GB', '512GB'] },
  { id: 'red-note14p', brand: 'Redmi', name: 'Redmi Note 14 Pro+ 5G', typicalPrice: 30999, storages: ['256GB', '512GB'], popular: true },
  { id: 'red-13c', brand: 'Redmi', name: 'Redmi 13 5G', typicalPrice: 13999, storages: ['128GB'] },

  // Realme
  { id: 'rlm-gt6', brand: 'Realme', name: 'Realme GT 6', typicalPrice: 40999, storages: ['256GB', '512GB'], popular: true },
  { id: 'rlm-13p', brand: 'Realme', name: 'Realme 13 Pro+ 5G', typicalPrice: 29999, storages: ['256GB'] },

  // Nothing
  { id: 'not-2ap', brand: 'Nothing', name: 'Nothing Phone (2a) Plus', typicalPrice: 27999, storages: ['256GB'], popular: true },
  { id: 'not-2', brand: 'Nothing', name: 'Nothing Phone (2)', typicalPrice: 36999, storages: ['256GB'] },

  // Motorola
  { id: 'moto-e50u', brand: 'Motorola', name: 'Moto Edge 50 Ultra', typicalPrice: 59999, storages: ['512GB'] },
  { id: 'moto-e50p', brand: 'Motorola', name: 'Moto Edge 50 Pro', typicalPrice: 31999, storages: ['256GB'], popular: true },
];

export const BRANDS = ['All', 'Apple', 'Samsung', 'OnePlus', 'Vivo', 'Google Pixel', 'Xiaomi', 'iQOO', 'Realme', 'Nothing', 'Motorola'];

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getInitialSales(): SaleRecord[] {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  return [
    {
      id: 'sale-001',
      invoiceNumber: 'INV-LG-8091',
      customerName: 'Aarav Sharma',
      customerPhone: '9820145678',
      brand: 'Apple',
      phoneModel: 'iPhone 16 Pro Max',
      storage: '256GB',
      color: 'Desert Titanium',
      imei: '358921094812301',
      price: 144900,
      paymentMode: 'UPI',
      date: today,
      time: '11:15',
      customerPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
      notes: 'Provided tempered glass and MagSafe clear case bonus.',
      createdAt: Date.now() - 1000 * 60 * 180,
    },
    {
      id: 'sale-002',
      invoiceNumber: 'INV-LG-8092',
      customerName: 'Priya Patel',
      customerPhone: '9879512340',
      brand: 'Samsung',
      phoneModel: 'Galaxy S25 Ultra 5G',
      storage: '512GB',
      color: 'Titanium Silverblue',
      imei: '357112093849102',
      price: 139999,
      paymentMode: 'Credit Card',
      date: today,
      time: '14:20',
      customerPhoto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80',
      notes: 'Customer transferred from S21 Ultra with Smart Switch.',
      createdAt: Date.now() - 1000 * 60 * 120,
    },
    {
      id: 'sale-003',
      invoiceNumber: 'INV-LG-8093',
      customerName: 'Vikram Malhotra',
      customerPhone: '9920384756',
      brand: 'OnePlus',
      phoneModel: 'OnePlus 13 5G',
      storage: '256GB',
      color: 'Midnight Black',
      imei: '864201089201948',
      price: 69999,
      paymentMode: 'Finance / EMI',
      financeProvider: 'TVS Credit',
      downPayment: 15999,
      loanAmount: 54000,
      financeApprovalStatus: 'Disbursed',
      emiTenureMonths: 6,
      date: today,
      time: '16:45',
      customerPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
      notes: 'TVS Credit scheme approved instantly. 100W SUPERVOOC bundled.',
      createdAt: Date.now() - 1000 * 60 * 45,
    },
    {
      id: 'sale-004',
      invoiceNumber: 'INV-LG-8094',
      customerName: 'Neha Verma',
      customerPhone: '9711239845',
      brand: 'Google Pixel',
      phoneModel: 'Pixel 9',
      storage: '128GB',
      color: 'Peony Pink',
      imei: '359012384910293',
      price: 79999,
      paymentMode: 'Finance / EMI',
      financeProvider: 'Bajaj Finserv',
      downPayment: 19999,
      loanAmount: 60000,
      financeApprovalStatus: 'Approved',
      emiTenureMonths: 8,
      date: yesterday,
      time: '18:10',
      customerPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
      notes: 'Bajaj Finance 8-month zero interest scheme.',
      createdAt: Date.now() - 1000 * 60 * 60 * 26,
    },
    {
      id: 'sale-005',
      invoiceNumber: 'INV-LG-8095',
      customerName: 'Rohan Deshmukh',
      customerPhone: '9822019384',
      brand: 'Vivo',
      phoneModel: 'Vivo V40 Pro 5G',
      storage: '256GB',
      color: 'Ganges Blue',
      imei: '861029384756192',
      price: 49999,
      paymentMode: 'Cash',
      date: yesterday,
      time: '19:30',
      customerPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
      notes: 'ZEISS portrait demo loved by customer.',
      createdAt: Date.now() - 1000 * 60 * 60 * 24,
    },
    {
      id: 'sale-006',
      invoiceNumber: 'INV-LG-8096',
      customerName: 'Ananya Iyer',
      customerPhone: '9819876543',
      brand: 'Xiaomi',
      phoneModel: 'Xiaomi 15 Pro Leica',
      storage: '256GB',
      color: 'Black Titanium',
      imei: '869012485910294',
      price: 79999,
      paymentMode: 'Finance / EMI',
      financeProvider: 'HDB Financial',
      downPayment: 23999,
      loanAmount: 56000,
      financeApprovalStatus: 'Pending',
      emiTenureMonths: 12,
      date: today,
      time: '17:50',
      customerPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80',
      notes: 'HDB Financial document verification in progress.',
      createdAt: Date.now() - 1000 * 60 * 15,
    }
  ];
}
