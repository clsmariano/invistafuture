
import { Asset, ChartDataPoint, AssetCategory } from '../types';
import { db } from './dbService';

// --- CONFIGURAÇÃO SIMULADA (MOCK) ---
const B3_MOCK_DB: Record<string, { name: string; price: number }> = {
  'PETR4': { name: 'Petrobras PN', price: 36.80 },
  'PETR3': { name: 'Petrobras ON', price: 38.50 },
  'VALE3': { name: 'Vale ON', price: 68.40 },
  'ITUB4': { name: 'Itaú Unibanco PN', price: 32.10 },
  'BBDC4': { name: 'Bradesco PN', price: 14.50 },
  'BBAS3': { name: 'Banco do Brasil ON', price: 56.20 },
  'WEGE3': { name: 'WEG ON', price: 38.90 },
  'RENT3': { name: 'Localiza ON', price: 52.30 },
  'PRIO3': { name: 'PetroRio ON', price: 44.15 },
  'MGLU3': { name: 'Magalu ON', price: 2.15 },
  'VIIA3': { name: 'Grupo Casas Bahia ON', price: 10.50 },
  'BBSE3': { name: 'BB Seguridade ON', price: 33.40 },
  'EGIE3': { name: 'Engie Brasil ON', price: 40.20 },
  'HGLG11': { name: 'CSHG Logística FII', price: 165.20 },
  'KNIP11': { name: 'Kinea Índices de Preços', price: 95.50 },
  'MXRF11': { name: 'Maxi Renda FII', price: 10.45 },
  'XPLG11': { name: 'XP Logística FII', price: 108.90 },
  'VISC11': { name: 'Vinci Shopping Centers', price: 120.10 },
  'IVVB11': { name: 'iShares S&P 500 Strategy', price: 310.00 },
  'BOVA11': { name: 'iShares Ibovespa', price: 125.50 },
  'SMAL11': { name: 'iShares Small Cap', price: 98.00 },
  'BTC': { name: 'Bitcoin', price: 350000.00 },
  'ETH': { name: 'Ethereum', price: 18500.00 },
  'USDT': { name: 'Tether USD', price: 5.15 },
  'VGIA11': { name: 'Valora CRA', price: 9.20 },
  'ABEV3': { name: 'Ambev S.A.', price: 12.50 },
  'B3SA3': { name: 'B3 S.A. - Brasil, Bolsa, Balcão', price: 11.20 },
  'CMIG4': { name: 'Cemig PN', price: 11.80 },
  'ELET3': { name: 'Eletrobras ON', price: 42.10 },
  'GGBR4': { name: 'Gerdau PN', price: 22.50 },
  'JBSS3': { name: 'JBS ON', price: 24.80 },
  'LREN3': { name: 'Lojas Renner ON', price: 17.50 },
  'RAIL3': { name: 'Rumo ON', price: 22.90 },
  'SUZB3': { name: 'Suzano ON', price: 54.30 },
  'VIVT3': { name: 'Telefônica Brasil ON', price: 50.10 },
  'HYPE3': { name: 'Hypera ON', price: 32.40 },
  'RADL3': { name: 'Raia Drogasil ON', price: 27.60 },
  'CPLE6': { name: 'Copel PNB', price: 10.15 },
  'CSAN3': { name: 'Cosan ON', price: 15.80 },
  'XPML11': { name: 'XP Malls FII', price: 115.50 },
  'BCFF11': { name: 'BTG Pactual Fundo de Fundos', price: 9.20 },
  'HCTR11': { name: 'Hectare CE FII', price: 35.50 },
  'IRDM11': { name: 'Iridium Recebíveis', price: 78.90 },
  'TGAR11': { name: 'TG Ativo Real', price: 122.40 },
  'VGHF11': { name: 'Valora Hedge Fund', price: 9.30 },
  'SOL': { name: 'Solana', price: 550.00 },
  'BNB': { name: 'Binance Coin', price: 3100.00 },
  'AAPL': { name: 'Apple Inc.', price: 950.00 },
  'MSFT': { name: 'Microsoft Corp.', price: 2100.00 },
  'GOOGL': { name: 'Alphabet Inc.', price: 850.00 },
  'AMZN': { name: 'Amazon.com Inc.', price: 920.00 },
  'NVDA': { name: 'NVIDIA Corp.', price: 4500.00 },
  'TSLA': { name: 'Tesla Inc.', price: 1100.00 }
};

// Variaveis de controle
let lastApiCallTimestamp = 0;
let assetUpdateCursor = 0; // Cursor para Round-Robin

// --- FUNÇÕES DE DADOS ---

export const getPortfolioAssets = (): Promise<Asset[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(db.getAll()), 500);
  });
};

export const getHistoricalData = (symbol: string, days: number = 30): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  let baseValue = 10000; 
  const now = new Date();
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const change = (Math.random() - 0.5) * 3; 
    baseValue = baseValue * (1 + change / 100);
    data.push({
      date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      value: Number(baseValue.toFixed(2))
    });
  }
  return data;
};

export const getAssetHistoricalData = (symbol: string, period: '1M' | '6M' | '1Y'): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const mockBase = B3_MOCK_DB[symbol.toUpperCase()]?.price || 50;
  let days = 30;
  if (period === '6M') days = 180;
  if (period === '1Y') days = 365;
  
  let seed = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
  };
  let currentSimPrice = mockBase * (1 - (random() - 0.5) * 0.2); 
  const now = new Date();
  const step = period === '1Y' ? 5 : period === '6M' ? 2 : 1;

  for (let i = days; i >= 0; i -= step) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const volatility = symbol === 'BTC' || symbol === 'ETH' ? 0.04 : 0.015;
    const change = (random() - 0.5) * 2 * volatility; 
    currentSimPrice = currentSimPrice * (1 + change);
    let dateStr = '';
    if (period === '1M') dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    else dateStr = date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
    data.push({
      date: dateStr,
      value: Number(currentSimPrice.toFixed(2))
    });
  }
  data[data.length - 1].value = mockBase;
  return data;
};

export const getMonthlyHistoricalData = (): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  let baseValue = 8500; 
  const now = new Date();
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = months[d.getMonth()];
    const yearShort = d.getFullYear().toString().slice(-2);
    const change = (Math.random() - 0.3) * 8; 
    baseValue = baseValue * (1 + change / 100);
    data.push({
      date: `${monthName}/${yearShort}`,
      value: Number(baseValue.toFixed(2))
    });
  }
  return data;
};

// --- INTEGRAÇÃO API REAL (ALPHA VANTAGE) ---

const fetchAlphaVantageMetadata = async (symbol: string, apiKey: string): Promise<{ name: string } | null> => {
    try {
        let searchKeyword = symbol.replace('.SA', '');
        const url = `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${searchKeyword}&apikey=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();
        if (data['bestMatches'] && data['bestMatches'].length > 0) {
            const match = data['bestMatches'][0];
            // Limpeza básica do nome
            let cleanName = match['2. name'].replace(' S.A.', '').replace(' S/A', '');
            return { name: cleanName };
        }
        return null;
    } catch (error) {
        return null;
    }
};

const fetchAlphaVantageQuote = async (symbol: string, apiKey: string): Promise<{ price: number, changePercent: number } | null> => {
  try {
    let querySymbol = symbol.toUpperCase();
    const isCrypto = ['BTC', 'ETH', 'USDT', 'SOL', 'BNB'].includes(querySymbol);
    if (!isCrypto && !querySymbol.endsWith('.SA') && !querySymbol.includes('.')) {
       querySymbol = `${querySymbol}.SA`;
    }
    let url = '';
    if (isCrypto) {
        url = `https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=${symbol}&to_currency=BRL&apikey=${apiKey}`;
    } else {
        url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${querySymbol}&apikey=${apiKey}`;
    }
    const response = await fetch(url);
    const data = await response.json();
    
    // Tratamento de limite da API
    if (data['Note'] || data['Information']) {
      console.warn('Limite da API Alpha Vantage atingido. Alternando para simulação.');
      return null;
    }

    // Tratamento de erro de ticker inválido
    if (data['Error Message']) {
        console.warn(`Ticker inválido na API: ${querySymbol}`);
        return null;
    }

    if (isCrypto) {
        const rate = data['Realtime Currency Exchange Rate'];
        if (rate && rate['5. Exchange Rate']) {
            return {
                price: parseFloat(rate['5. Exchange Rate']),
                changePercent: 0 // Crypto API desta função não retorna variação % direta facilmente
            };
        }
    } else {
        const quote = data['Global Quote'];
        if (quote && quote['05. price']) {
            const priceStr = quote['05. price'];
            const changeStr = quote['10. change percent'].replace('%', '');
            
            if (!priceStr || priceStr === 'null') return null;

            return {
                price: parseFloat(priceStr),
                changePercent: parseFloat(changeStr)
            };
        }
    }
    return null;
  } catch (error) {
    console.error("Erro fetchAlphaVantageQuote:", error);
    return null;
  }
};

export const searchSymbol = async (ticker: string): Promise<{ symbol: string, name: string, price: number } | null> => {
  const apiKey = db.getMarketApiKey();
  const normalizedTicker = ticker.toUpperCase().trim();
  
  if (apiKey) {
      const quote = await fetchAlphaVantageQuote(ticker, apiKey);
      if (quote) {
          let officialName = `${normalizedTicker}`;
          try {
             const metadata = await fetchAlphaVantageMetadata(ticker, apiKey);
             if (metadata && metadata.name) officialName = metadata.name;
          } catch (e) {}
          return { symbol: normalizedTicker, name: officialName, price: quote.price };
      }
  }
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = B3_MOCK_DB[normalizedTicker];
      if (mockData) {
        resolve({
          symbol: normalizedTicker,
          name: mockData.name,
          price: Number((mockData.price).toFixed(2))
        });
      } else {
        if (normalizedTicker.length >= 4) {
             resolve({
                symbol: normalizedTicker,
                name: `Ativo ${normalizedTicker}`, 
                price: Number((Math.random() * 50 + 10).toFixed(2))
             });
        } else {
            resolve(null);
        }
      }
    }, 600);
  });
};

// --- LOGICA DE ATUALIZAÇÃO OTIMIZADA ---

// Helper para recalcular DY e formatar
const updateAssetCalculations = (asset: Asset, newPrice: number, change24h: number): Asset => {
    let newDividendYield = asset.dividendYield;
    
    // Recalcula Yield baseado na variação de preço (Yield = Pagamentos / Preço)
    // Assume que os pagamentos nominais se mantêm constantes no curto prazo
    if (asset.dividendYield > 0 && asset.currentPrice > 0 && newPrice > 0) {
        const estimatedDividendAmount = asset.currentPrice * (asset.dividendYield / 100);
        newDividendYield = (estimatedDividendAmount / newPrice) * 100;
    }

    return {
        ...asset,
        currentPrice: Number(newPrice.toFixed(2)),
        change24h: Number(change24h.toFixed(2)),
        dividendYield: Number(newDividendYield.toFixed(2))
    };
};

export const syncMarketPrices = async (assets: Asset[]): Promise<Asset[]> => {
  const apiKey = db.getMarketApiKey();
  const now = Date.now();
  
  // Rate Limit: 15s para chamadas reais na API para evitar bloqueio
  const canCallApi = apiKey && (now - lastApiCallTimestamp > 15000);
  
  // --- ETAPA 1: DETERMINAR ATUALIZAÇÃO REAL (Round-Robin) ---
  // Devido a limites da Alpha Vantage (5 req/min), atualizamos 1 ativo real por vez
  // e simulamos os outros para parecer um "WebSocket" ativo.
  
  let realUpdateData: { index: number, price: number, change: number } | null = null;

  if (canCallApi && assets.length > 0) {
      let attempts = 0;
      let targetIndex = -1;

      // Busca o próximo ativo elegível (pula Renda Fixa)
      while (attempts < assets.length) {
          const idx = assetUpdateCursor % assets.length;
          if (assets[idx].category !== AssetCategory.RENDA_FIXA) {
            targetIndex = idx;
            break;
          }
          assetUpdateCursor++;
          attempts++;
      }

      if (targetIndex !== -1) {
          try {
              const quote = await fetchAlphaVantageQuote(assets[targetIndex].symbol, apiKey);
              if (quote) {
                  realUpdateData = { 
                      index: targetIndex, 
                      price: quote.price, 
                      change: quote.changePercent 
                  };
                  lastApiCallTimestamp = now;
                  assetUpdateCursor++; // Avança cursor apenas após tentativa
              }
          } catch (e) {
              console.error("Erro ao buscar cotação real:", e);
          }
      }
  }

  // --- ETAPA 2: CALCULAR TENDÊNCIA GLOBAL (Simulação) ---
  // Introduz um pequeno viés de mercado para que os ativos não oscilem de forma caótica pura
  const marketDrift = (Math.random() - 0.5) * 0.0015;

  // --- ETAPA 3: APLICAR ATUALIZAÇÕES EM MASSA ---
  return assets.map((asset, index) => {
    
    // A. Atualização Real (Se foi o escolhido da vez)
    if (realUpdateData && index === realUpdateData.index) {
        return updateAssetCalculations(asset, realUpdateData.price, realUpdateData.change);
    }

    // B. Renda Fixa (Estabilidade)
    if (asset.category === AssetCategory.RENDA_FIXA) {
        // Atualiza raramente para simular rendimento diário pequeno
        if (Math.random() > 0.8) {
             const cdiDailyFactor = 1.0004; 
             return updateAssetCalculations(asset, asset.currentPrice * cdiDailyFactor, 0.04);
        }
        return asset;
    }

    // C. Simulação "WebSocket" (Smart Ticking)
    // Atualiza ~40% dos ativos a cada ciclo para dar vida à tela sem sobrecarga
    const shouldSimulate = Math.random() > 0.6;
    
    if (shouldSimulate) {
        const isCrypto = asset.category === AssetCategory.CRIPTO;
        const volatility = isCrypto ? 0.006 : 0.002;
        
        // Random Walk com Viés de Mercado (Drift)
        const noise = (Math.random() - 0.5) * 2 * volatility;
        const movement = noise + marketDrift;
        
        const newPrice = asset.currentPrice * (1 + movement);
        // Ajusta variação % acumulada com base no movimento instantâneo
        const newChange = asset.change24h + (movement * 100);

        return updateAssetCalculations(asset, newPrice, newChange);
    }

    return asset;
  });
};
