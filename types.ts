
export enum AssetCategory {
  ACAO = 'Ações (B3)',
  FII = 'Fundos Imobiliários (FII)',
  FI_INFRA = 'FI-Infra',
  FIAGRO = 'Fiagro',
  RENDA_FIXA = 'Renda Fixa',
  ETF = 'ETF',
  BDR = 'BDR',
  CRIPTO = 'Criptomoedas',
  STOCK = 'Stocks (Intl)',
  REIT = 'REITs (Intl)'
}

export interface Asset {
  id: string;
  symbol: string; // e.g., PETR4, HGLG11, BTC
  name: string;
  category: AssetCategory;
  quantity: number;
  averagePrice: number;
  currentPrice: number; // Mocked live price
  change24h: number; // Percentage
  idealPercentage: number; // Target allocation %
  dividendYield: number; // Annual Dividend Yield %
  maturityDate?: string; // ISO String YYYY-MM-DD (Optional for Fixed Income)
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalProfit: number;
  totalProfitPercent: number;
  allocation: { name: string; value: number }[];
}

export interface ChartDataPoint {
  date: string;
  value: number;
}

export interface GeminiAnalysisResponse {
  summary: string;
  rebalancingSuggestions: string[];
  dividendOutlook: string;
  riskAssessment: string;
}

export enum AlertType {
  PRICE_ABOVE = 'Preço Acima de',
  PRICE_BELOW = 'Preço Abaixo de',
  VARIATION_UP = 'Variação Alta (%)',
  VARIATION_DOWN = 'Variação Baixa (%)',
  MATURITY = 'Vencimento Próximo',
  FUTURE_PAYMENT = 'Provento Futuro'
}

export interface AlertConfig {
  id: string;
  assetId: string;
  type: AlertType;
  targetValue: number; // Price or Percentage or Days remaining or Amount
  targetDate?: string; // Specific date for FUTURE_PAYMENT
  paymentType?: PaymentType; // Specific type for FUTURE_PAYMENT
  active: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

// --- PROVENTOS ---

export enum PaymentType {
  DIVIDENDO = 'Dividendo',
  JCP = 'JCP',
  RENDIMENTO = 'Rendimento (FII/Fiagro)',
  RESTITUICAO = 'Restituição de Capital'
}

export interface Payment {
  id: string;
  assetId: string;
  type: PaymentType;
  totalAmount: number;
  date: string; // YYYY-MM-DD
}

// --- CONTROLE FINANCEIRO ---
export type TransactionType = 'INCOME' | 'EXPENSE';

export interface FinancialTransaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
}

// --- DAY TRADE ---
export interface DayTradePosition {
  id: string;
  symbol: string;
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  pl: number;
}