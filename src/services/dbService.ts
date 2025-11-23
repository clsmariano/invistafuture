
import { Asset, AssetCategory, AlertConfig, AppNotification, Payment, PaymentType, FinancialTransaction } from '../types';

const DB_KEY = 'invistapro_assets_db_v3'; 
const ALERTS_KEY = 'invistapro_alerts_db';
const NOTIFICATIONS_KEY = 'invistapro_notifications_db';
const PAYMENTS_KEY = 'invistapro_payments_db';
const MARKET_API_KEY = 'invistapro_market_api_key';
const NOTEPAD_KEY = 'invistapro_notepad_content';
const FINANCES_KEY = 'invistapro_finances_db';

// Dados iniciais (Seed Assets)
const INITIAL_DATA: Asset[] = [
  { id: '1', symbol: 'PETR4', name: 'Petrobras PN', category: AssetCategory.ACAO, quantity: 100, averagePrice: 32.50, currentPrice: 36.80, change24h: 1.2, idealPercentage: 15, dividendYield: 18.5 },
  { id: '2', symbol: 'VALE3', name: 'Vale ON', category: AssetCategory.ACAO, quantity: 50, averagePrice: 75.00, currentPrice: 68.40, change24h: -0.5, idealPercentage: 15, dividendYield: 8.2 },
  { id: '3', symbol: 'HGLG11', name: 'CSHG Logística', category: AssetCategory.FII, quantity: 20, averagePrice: 160.00, currentPrice: 165.20, change24h: 0.1, idealPercentage: 10, dividendYield: 9.5 },
  { id: '4', symbol: 'KNIP11', name: 'Kinea Índices', category: AssetCategory.FII, quantity: 30, averagePrice: 92.00, currentPrice: 95.50, change24h: 0.3, idealPercentage: 10, dividendYield: 11.2 },
  { id: '5', symbol: 'IVVB11', name: 'iShares S&P 500', category: AssetCategory.ETF, quantity: 10, averagePrice: 280.00, currentPrice: 310.00, change24h: 0.8, idealPercentage: 20, dividendYield: 0 },
  { id: '6', symbol: 'BTC', name: 'Bitcoin', category: AssetCategory.CRIPTO, quantity: 0.05, averagePrice: 250000, currentPrice: 350000, change24h: 2.5, idealPercentage: 20, dividendYield: 0 },
  { id: '7', symbol: 'VGIA11', name: 'Valora CRA', category: AssetCategory.FIAGRO, quantity: 100, averagePrice: 9.50, currentPrice: 9.20, change24h: -0.1, idealPercentage: 10, dividendYield: 13.5 },
  { id: '8', symbol: 'CDB BANCO X', name: 'CDB 120% CDI', category: AssetCategory.RENDA_FIXA, quantity: 1, averagePrice: 5000, currentPrice: 5200, change24h: 0.05, idealPercentage: 0, maturityDate: '2024-12-31', dividendYield: 0 },
];

// Dados iniciais (Seed Payments)
const INITIAL_PAYMENTS: Payment[] = [
  { id: 'p1', assetId: '1', type: PaymentType.DIVIDENDO, totalAmount: 150.00, date: '2024-02-15' },
  { id: 'p2', assetId: '3', type: PaymentType.RENDIMENTO, totalAmount: 22.00, date: '2024-02-14' },
  { id: 'p3', assetId: '4', type: PaymentType.RENDIMENTO, totalAmount: 30.00, date: '2024-02-14' },
  { id: 'p4', assetId: '1', type: PaymentType.JCP, totalAmount: 80.00, date: '2024-01-20' },
  { id: 'p5', assetId: '7', type: PaymentType.RENDIMENTO, totalAmount: 12.50, date: '2024-02-10' },
  { id: 'p6', assetId: '3', type: PaymentType.RENDIMENTO, totalAmount: 22.00, date: '2024-01-15' },
  { id: 'p7', assetId: '4', type: PaymentType.RENDIMENTO, totalAmount: 29.50, date: '2024-01-15' },
  { id: 'p8', assetId: '7', type: PaymentType.RENDIMENTO, totalAmount: 13.00, date: '2024-01-12' },
];

// Dados iniciais (Seed Financeiro)
const INITIAL_TRANSACTIONS: FinancialTransaction[] = [
  { id: 't1', description: 'Salário Mensal', amount: 8500.00, type: 'INCOME', category: 'Salário', date: new Date().toISOString().split('T')[0] },
  { id: 't2', description: 'Aluguel', amount: 2200.00, type: 'EXPENSE', category: 'Moradia', date: new Date().toISOString().split('T')[0] },
  { id: 't3', description: 'Supermercado Semanal', amount: 650.00, type: 'EXPENSE', category: 'Alimentação', date: new Date().toISOString().split('T')[0] },
  { id: 't4', description: 'Conta de Luz', amount: 180.00, type: 'EXPENSE', category: 'Contas', date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0] }, // 2 dias atras
  { id: 't5', description: 'Freelance Projeto Web', amount: 1200.00, type: 'INCOME', category: 'Extra', date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0] },
  { id: 't6', description: 'Uber / Transporte', amount: 45.00, type: 'EXPENSE', category: 'Transporte', date: new Date().toISOString().split('T')[0] },
];

// Helper para gerar DY padrão baseado na categoria
const getDefaultDY = (category: AssetCategory): number => {
  if (category === AssetCategory.FII) return 10.5;
  if (category === AssetCategory.FIAGRO) return 13.0;
  if (category === AssetCategory.ACAO) return 6.0;
  if (category === AssetCategory.REIT) return 4.5;
  if (category === AssetCategory.FI_INFRA) return 11.0;
  return 0;
};

export const db = {
  // --- ASSETS ---
  getAll: (): Asset[] => {
    const stored = localStorage.getItem(DB_KEY);
    if (!stored) {
      localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    }
    const parsed = JSON.parse(stored);
    return parsed.map((a: any) => ({
        ...a,
        idealPercentage: a.idealPercentage ?? 0,
        // Garante que o DY exista mesmo se o registro for antigo
        dividendYield: a.dividendYield ?? getDefaultDY(a.category)
    }));
  },

  add: (asset: Omit<Asset, 'id' | 'currentPrice' | 'change24h' | 'dividendYield'>): Asset => {
    const assets = db.getAll();
    const simulatedCurrentPrice = asset.averagePrice * (1 + (Math.random() * 0.04 - 0.02));
    
    const newAsset: Asset = {
      ...asset,
      id: crypto.randomUUID(),
      currentPrice: Number(simulatedCurrentPrice.toFixed(2)),
      change24h: Number((Math.random() * 2 - 1).toFixed(2)),
      dividendYield: getDefaultDY(asset.category)
    };

    const updatedAssets = [...assets, newAsset];
    localStorage.setItem(DB_KEY, JSON.stringify(updatedAssets));
    return newAsset;
  },

  updateAsset: (id: string, updates: Partial<Asset>): Asset | null => {
    const assets = db.getAll();
    const index = assets.findIndex(a => a.id === id);
    if (index === -1) return null;

    const updatedAsset = { ...assets[index], ...updates };
    assets[index] = updatedAsset;
    localStorage.setItem(DB_KEY, JSON.stringify(assets));
    return updatedAsset;
  },

  remove: (id: string): void => {
    const assets = db.getAll();
    const updatedAssets = assets.filter(a => a.id !== id);
    localStorage.setItem(DB_KEY, JSON.stringify(updatedAssets));
    
    // Remove alerts associated with this asset
    const alerts = db.getAlerts();
    const updatedAlerts = alerts.filter(a => a.assetId !== id);
    localStorage.setItem(ALERTS_KEY, JSON.stringify(updatedAlerts));

    // Remove payments associated with this asset
    const payments = db.getPayments();
    const updatedPayments = payments.filter(p => p.assetId !== id);
    localStorage.setItem(PAYMENTS_KEY, JSON.stringify(updatedPayments));
  },

  updateBatch: (updatedAssets: Asset[]): void => {
    localStorage.setItem(DB_KEY, JSON.stringify(updatedAssets));
  },

  // --- ALERTS ---
  getAlerts: (): AlertConfig[] => {
    const stored = localStorage.getItem(ALERTS_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  addAlert: (alert: AlertConfig): void => {
    const alerts = db.getAlerts();
    localStorage.setItem(ALERTS_KEY, JSON.stringify([...alerts, alert]));
  },

  removeAlert: (id: string): void => {
    const alerts = db.getAlerts();
    localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts.filter(a => a.id !== id)));
  },

  updateAlert: (updatedAlert: AlertConfig): void => {
    const alerts = db.getAlerts();
    const index = alerts.findIndex(a => a.id === updatedAlert.id);
    if (index !== -1) {
        alerts[index] = updatedAlert;
        localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    }
  },

  // --- NOTIFICATIONS ---
  getNotifications: (): AppNotification[] => {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  addNotification: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): AppNotification => {
    const list = db.getNotifications();
    const newNotif: AppNotification = {
        ...notif,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        read: false
    };
    // Keep max 50 notifications
    const updated = [newNotif, ...list].slice(0, 50);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    return newNotif;
  },

  markAllRead: (): void => {
    const list = db.getNotifications();
    const updated = list.map(n => ({ ...n, read: true }));
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  removeNotification: (id: string): void => {
    const list = db.getNotifications();
    const updated = list.filter(n => n.id !== id);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  toggleNotificationRead: (id: string): void => {
    const list = db.getNotifications();
    const updated = list.map(n => n.id === id ? { ...n, read: !n.read } : n);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  // --- PAYMENTS (PROVENTOS) ---
  getPayments: (): Payment[] => {
    const stored = localStorage.getItem(PAYMENTS_KEY);
    if (!stored) {
      localStorage.setItem(PAYMENTS_KEY, JSON.stringify(INITIAL_PAYMENTS));
      return INITIAL_PAYMENTS;
    }
    return JSON.parse(stored);
  },

  addPayment: (payment: Omit<Payment, 'id'>): Payment => {
    const payments = db.getPayments();
    const newPayment: Payment = {
      ...payment,
      id: crypto.randomUUID()
    };
    const updated = [...payments, newPayment];
    localStorage.setItem(PAYMENTS_KEY, JSON.stringify(updated));
    return newPayment;
  },

  removePayment: (id: string): void => {
    const payments = db.getPayments();
    const updated = payments.filter(p => p.id !== id);
    localStorage.setItem(PAYMENTS_KEY, JSON.stringify(updated));
  },

  // --- FINANCIAL CONTROL ---
  getTransactions: (): FinancialTransaction[] => {
    const stored = localStorage.getItem(FINANCES_KEY);
    if (!stored) {
        localStorage.setItem(FINANCES_KEY, JSON.stringify(INITIAL_TRANSACTIONS));
        return INITIAL_TRANSACTIONS;
    }
    return JSON.parse(stored);
  },

  addTransaction: (transaction: Omit<FinancialTransaction, 'id'>): FinancialTransaction => {
      const transactions = db.getTransactions();
      const newTx: FinancialTransaction = {
          ...transaction,
          id: crypto.randomUUID()
      };
      localStorage.setItem(FINANCES_KEY, JSON.stringify([newTx, ...transactions]));
      return newTx;
  },

  removeTransaction: (id: string): void => {
      const transactions = db.getTransactions();
      const updated = transactions.filter(t => t.id !== id);
      localStorage.setItem(FINANCES_KEY, JSON.stringify(updated));
  },

  // --- NOTEPAD ---
  getNote: (): string => {
    return localStorage.getItem(NOTEPAD_KEY) || '';
  },

  saveNote: (content: string): void => {
    localStorage.setItem(NOTEPAD_KEY, content);
  },

  // --- SETTINGS / API KEYS ---
  getMarketApiKey: (): string => {
    return localStorage.getItem(MARKET_API_KEY) || '';
  },

  setMarketApiKey: (key: string): void => {
    localStorage.setItem(MARKET_API_KEY, key);
  }
};
