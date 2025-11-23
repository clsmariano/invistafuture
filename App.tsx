
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardCards from './components/DashboardCards';
import Charts from './components/Charts';
import AssetTable from './components/AssetTable';
import AIReport from './components/AIReport';
import AddAssetModal from './components/AddAssetModal';
import AddPaymentModal from './components/AddPaymentModal';
import Balancing from './components/Balancing';
import Dividends from './components/Dividends';
import FinancialControl from './components/FinancialControl';
import AlertManagerModal from './components/AlertManagerModal';
import NotificationCenter from './components/NotificationCenter';
import Tools from './components/Tools'; 
import Auth from './components/Auth'; 
import TransactionModal from './components/TransactionModal';
import QuoteHistoryModal from './components/QuoteHistoryModal'; 
import TaxReport from './components/TaxReport'; 
import { getPortfolioAssets, syncMarketPrices, getHistoricalData, getMonthlyHistoricalData } from './services/marketDataService';
import { db } from './services/dbService';
import { authService } from './services/authService';
import { Asset, PortfolioSummary, AlertConfig, AlertType, AppNotification, Payment } from './types';
import { Menu, Bell, RefreshCw, Wifi } from 'lucide-react';

function App() {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // App Data State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [alerts, setAlerts] = useState<AlertConfig[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Refs para acesso dentro do setInterval
  const assetsRef = useRef<Asset[]>([]);
  const alertsRef = useRef<AlertConfig[]>([]);

  // Sync Refs com State
  useEffect(() => { assetsRef.current = assets; }, [assets]);
  useEffect(() => { alertsRef.current = alerts; }, [alerts]);

  // Modals & Popups state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);
  const [isAlertManagerOpen, setIsAlertManagerOpen] = useState(false);
  const [isNotifCenterOpen, setIsNotifCenterOpen] = useState(false);
  
  // Quote History Modal State
  const [historyModalData, setHistoryModalData] = useState<{
      isOpen: boolean;
      asset: Asset | null;
  }>({ isOpen: false, asset: null });

  // Transaction Modal State
  const [transactionModal, setTransactionModal] = useState<{
      isOpen: boolean;
      asset: Asset | null;
      type: 'BUY' | 'SELL';
  }>({ isOpen: false, asset: null, type: 'BUY' });

  // Auth Check on Mount
  useEffect(() => {
    const isAuth = authService.isAuthenticated();
    setIsAuthenticated(isAuth);
  }, []);

  // Load initial data (only if authenticated)
  useEffect(() => {
    if (isAuthenticated) {
      const loadData = async () => {
        const data = await getPortfolioAssets();
        setAssets(data);
        setAlerts(db.getAlerts());
        setNotifications(db.getNotifications());
        setPayments(db.getPayments());
      };
      loadData();
    }
  }, [isAuthenticated]);

  // Check Alerts Logic
  const checkAlerts = (currentAssets: Asset[]) => {
    const currentAlerts = alertsRef.current;
    let alertsTriggered = false;
    
    currentAlerts.forEach(alert => {
        if (!alert.active) return;

        const asset = currentAssets.find(a => a.id === alert.assetId);
        if (!asset) return;

        let triggered = false;
        let title = '';
        let message = '';

        switch (alert.type) {
            case AlertType.PRICE_ABOVE:
                if (asset.currentPrice >= alert.targetValue) {
                    triggered = true;
                    title = `Alvo Atingido: ${asset.symbol}`;
                    message = `${asset.symbol} subiu acima de R$ ${alert.targetValue.toFixed(2)}. Preço atual: R$ ${asset.currentPrice.toFixed(2)}`;
                }
                break;
            case AlertType.PRICE_BELOW:
                if (asset.currentPrice <= alert.targetValue) {
                    triggered = true;
                    title = `Alvo Atingido: ${asset.symbol}`;
                    message = `${asset.symbol} caiu abaixo de R$ ${alert.targetValue.toFixed(2)}. Preço atual: R$ ${asset.currentPrice.toFixed(2)}`;
                }
                break;
            case AlertType.VARIATION_UP:
                if (asset.change24h >= alert.targetValue) {
                    triggered = true;
                    title = `Alta Variação: ${asset.symbol}`;
                    message = `${asset.symbol} subiu +${asset.change24h.toFixed(2)}% nas últimas 24h.`;
                }
                break;
            case AlertType.VARIATION_DOWN:
                if (asset.change24h <= -Math.abs(alert.targetValue)) {
                    triggered = true;
                    title = `Queda Brusca: ${asset.symbol}`;
                    message = `${asset.symbol} caiu ${asset.change24h.toFixed(2)}% nas últimas 24h.`;
                }
                break;
             case AlertType.MATURITY:
                if (asset.maturityDate) {
                    const today = new Date();
                    const maturity = new Date(asset.maturityDate);
                    const diffTime = maturity.getTime() - today.getTime();
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                    
                    if (diffDays <= alert.targetValue && diffDays >= 0) {
                        triggered = true;
                        title = `Vencimento Próximo: ${asset.symbol}`;
                        message = `${asset.symbol} vence em ${diffDays} dias (${new Date(asset.maturityDate).toLocaleDateString('pt-BR')}).`;
                    }
                }
                break;
        }

        if (triggered) {
            const updatedAlert = { ...alert, active: false };
            db.updateAlert(updatedAlert);
            setAlerts(prev => prev.map(a => a.id === alert.id ? updatedAlert : a));

            const newNotif = db.addNotification({
                title,
                message,
                type: alert.type === AlertType.VARIATION_DOWN ? 'error' : 'success'
            });
            
            setNotifications(prev => [newNotif, ...prev]);
            alertsTriggered = true;
        }
    });
  };

  // Automatic Updates (Real-Time Simulation)
  useEffect(() => {
    if (!isAuthenticated) return;

    const updateRoutine = async () => {
      if (assetsRef.current.length === 0) return;
      
      setIsUpdating(true);
      try {
        const updatedAssets = await syncMarketPrices(assetsRef.current);
        setAssets(updatedAssets);
        db.updateBatch(updatedAssets);
        checkAlerts(updatedAssets);
      } catch (error) {
        console.error("Falha ao atualizar cotações", error);
      } finally {
        setTimeout(() => setIsUpdating(false), 500);
      }
    };

    const interval = setInterval(updateRoutine, 3000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Handlers
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
  };

  const handleAssetAdded = (newAsset: Asset) => {
    setAssets(prev => [...prev, newAsset]);
  };

  const handleAssetDeleted = (id: string) => {
    if (window.confirm('Tem certeza que deseja remover este ativo da carteira?')) {
      db.remove(id);
      setAssets(prev => prev.filter(a => a.id !== id));
      setPayments(db.getPayments());
    }
  };

  const handleTransactionRequest = (assetId: string, type: 'BUY' | 'SELL') => {
      const asset = assets.find(a => a.id === assetId);
      if (asset) {
          setTransactionModal({ isOpen: true, asset, type });
      }
  };
  
  const handleHistoryRequest = (asset: Asset) => {
      setHistoryModalData({ isOpen: true, asset });
  };

  const handleTransactionConfirm = (assetId: string, quantity: number, price: number, type: 'BUY' | 'SELL') => {
    const currentAsset = assets.find(a => a.id === assetId);
    if (!currentAsset) return;

    let newQuantity = currentAsset.quantity;
    let newAvgPrice = currentAsset.averagePrice;

    if (type === 'BUY') {
        const totalCost = (currentAsset.quantity * currentAsset.averagePrice) + (quantity * price);
        newQuantity = currentAsset.quantity + quantity;
        newAvgPrice = totalCost / newQuantity;
    } else {
        newQuantity = currentAsset.quantity - quantity;
        if (newQuantity < 0) newQuantity = 0;
        newAvgPrice = currentAsset.averagePrice; 
    }

    const updated = db.updateAsset(assetId, {
        quantity: newQuantity,
        averagePrice: newAvgPrice
    });

    if (updated) {
        setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
        
        db.addNotification({
            title: type === 'BUY' ? 'Aporte Registrado' : 'Venda Registrada',
            message: `${type === 'BUY' ? 'Comprou' : 'Vendeu'} ${quantity} x ${currentAsset.symbol} a R$ ${price.toFixed(2)}`,
            type: type === 'BUY' ? 'success' : 'info'
        });
        setNotifications(db.getNotifications());
    }
  };

  const handleStrategyUpdated = (updatedAssets: Asset[]) => {
      db.updateBatch(updatedAssets);
      setAssets(prev => prev.map(p => {
          const updated = updatedAssets.find(u => u.id === p.id);
          return updated ? { ...p, idealPercentage: updated.idealPercentage } : p;
      }));
  };
  
  const handlePaymentAdded = (newPayment: Payment) => {
    setPayments(prev => [...prev, newPayment]);
  };

  const handlePaymentDeleted = (id: string) => {
    if(window.confirm('Remover este registro de provento?')) {
      db.removePayment(id);
      setPayments(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleMarkAllRead = () => {
      db.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const hasApiKey = !!db.getMarketApiKey();

  const calculateSummary = (currentAssets: Asset[]): PortfolioSummary => {
    const totalValue = currentAssets.reduce((acc, asset) => acc + (asset.quantity * asset.currentPrice), 0);
    const totalCost = currentAssets.reduce((acc, asset) => acc + (asset.quantity * asset.averagePrice), 0);
    const totalProfit = totalValue - totalCost;
    const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;
    
    const allocationMap = new Map<string, number>();
    currentAssets.forEach(asset => {
      const currentVal = allocationMap.get(asset.category) || 0;
      allocationMap.set(asset.category, currentVal + (asset.quantity * asset.currentPrice));
    });

    const allocation = Array.from(allocationMap).map(([name, value]) => ({ name, value }));
    return { totalValue, totalCost, totalProfit, totalProfitPercent, allocation };
  };

  const summary = calculateSummary(assets);
  const historicalData = getHistoricalData('PORTFOLIO');
  const monthlyHistory = getMonthlyHistoricalData();
  const currentUser = authService.getCurrentUser();

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <>
            <DashboardCards summary={summary} hasApiKey={hasApiKey} />
            <Charts 
                allocation={summary.allocation} 
                historyData={historicalData} 
                monthlyHistory={monthlyHistory} 
            />
            <div className="mb-8">
                 <AssetTable 
                    assets={assets} 
                    onAddAsset={() => setIsAddModalOpen(true)} 
                    onDeleteAsset={handleAssetDeleted}
                    onTransaction={handleTransactionRequest}
                    onViewHistory={handleHistoryRequest}
                />
            </div>
          </>
        );
      case 'carteira':
        return (
            <AssetTable 
                assets={assets} 
                onAddAsset={() => setIsAddModalOpen(true)}
                onDeleteAsset={handleAssetDeleted}
                onTransaction={handleTransactionRequest}
                onViewHistory={handleHistoryRequest}
            />
        );
      case 'financas':
        return <FinancialControl />;
      case 'balanceamento':
        return (
            <Balancing assets={assets} onUpdateStrategy={handleStrategyUpdated} />
        );
      case 'dividendos':
        return (
            <Dividends 
              assets={assets} 
              payments={payments}
              onAddPaymentClick={() => setIsAddPaymentModalOpen(true)}
              onDeletePayment={handlePaymentDeleted}
            />
        );
      case 'rentabilidade':
        return (
            <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800">
                <h2 className="text-2xl font-bold mb-4 text-slate-100">Análise de Rentabilidade</h2>
                <Charts 
                    allocation={summary.allocation} 
                    historyData={historicalData} 
                    monthlyHistory={monthlyHistory}
                />
            </div>
        );
      case 'imposto-renda':
        return <TaxReport assets={assets} />;
      case 'relatorios':
        return <AIReport assets={assets} />;
      case 'config':
        return <Tools />;
      default:
        return <div className="text-center p-10 text-slate-500">Funcionalidade em desenvolvimento</div>;
    }
  };

  // --- AUTH GUARD ---
  if (!isAuthenticated) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-emerald-500/30">
      <AddAssetModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSuccess={handleAssetAdded}
      />
      
      <TransactionModal 
        isOpen={transactionModal.isOpen}
        onClose={() => setTransactionModal({ ...transactionModal, isOpen: false })}
        asset={transactionModal.asset}
        type={transactionModal.type}
        onConfirm={handleTransactionConfirm}
      />
      
      <QuoteHistoryModal
        isOpen={historyModalData.isOpen}
        onClose={() => setHistoryModalData({ ...historyModalData, isOpen: false })}
        asset={historyModalData.asset}
      />

      <AddPaymentModal
        isOpen={isAddPaymentModalOpen}
        onClose={() => setIsAddPaymentModalOpen(false)}
        assets={assets}
        onSuccess={handlePaymentAdded}
      />

      <AlertManagerModal
        isOpen={isAlertManagerOpen}
        onClose={() => setIsAlertManagerOpen(false)}
        assets={assets}
        onAlertsChange={setAlerts}
      />

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="md:pl-64 transition-all duration-300">
        
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-4 py-4 flex justify-between items-center md:hidden">
           <div className="flex items-center">
             <button onClick={() => setSidebarOpen(true)} className="text-slate-300 p-1 mr-2 hover:bg-slate-800 rounded">
               <Menu className="w-6 h-6" />
             </button>
             <h1 className="text-lg font-bold text-emerald-400 tracking-tight">InvistaPro</h1>
           </div>
           <div className="flex items-center space-x-3 relative">
              {isUpdating && <RefreshCw className="w-4 h-4 text-slate-500 animate-spin" />}
              <button 
                onClick={() => setIsNotifCenterOpen(!isNotifCenterOpen)}
                className="text-slate-400 hover:text-white relative p-1"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full border border-slate-950 animate-pulse"></span>
                )}
              </button>
              <NotificationCenter 
                isOpen={isNotifCenterOpen} 
                onClose={() => setIsNotifCenterOpen(false)}
                notifications={notifications}
                onOpenSettings={() => setIsAlertManagerOpen(true)}
                onMarkAllRead={handleMarkAllRead}
              />
           </div>
        </header>

        {/* Desktop Content */}
        <main className="p-4 md:p-8 max-w-7xl mx-auto">
           {/* Top Bar Desktop */}
           <div className="hidden md:flex justify-between items-end mb-8 pb-4 border-b border-slate-800/50">
             <div>
               <div className="flex items-center gap-3">
                 <h2 className="text-3xl font-bold text-slate-100 capitalize tracking-tight">
                    {activeTab.replace('-', ' ')}
                 </h2>
                 {/* Live Market Indicator */}
                 <span className={`flex items-center text-xs px-2 py-1 rounded-full border transition-colors ${hasApiKey ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                    {hasApiKey ? <Wifi className="w-3 h-3 mr-1 animate-pulse" /> : <Wifi className="w-3 h-3 mr-1 opacity-50" />}
                    {hasApiKey ? 'API Conectada' : 'Modo Simulação'}
                 </span>
               </div>
               <p className="text-slate-500 text-sm mt-1">
                  Olá, <span className="text-emerald-400 font-medium">{currentUser?.name || 'Investidor'}</span>. Visão geral da sua carteira.
               </p>
             </div>
             
             <div className="flex items-center space-x-4">
                 {/* Notification Area Desktop */}
                 <div className="relative">
                    <button 
                        onClick={() => setIsNotifCenterOpen(!isNotifCenterOpen)}
                        className="bg-slate-900/50 p-2 rounded-full border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors relative"
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 w-3 h-3 bg-rose-500 rounded-full border-2 border-slate-900"></span>
                        )}
                    </button>
                    <NotificationCenter 
                        isOpen={isNotifCenterOpen} 
                        onClose={() => setIsNotifCenterOpen(false)}
                        notifications={notifications}
                        onOpenSettings={() => setIsAlertManagerOpen(true)}
                        onMarkAllRead={handleMarkAllRead}
                    />
                 </div>

                 <div className="flex items-center space-x-6 bg-slate-900/50 px-6 py-2 rounded-full border border-slate-800">
                    <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">IBOV</p>
                        <p className="text-sm font-bold text-emerald-400">128k <span className="text-xs opacity-70">(+0.5%)</span></p>
                    </div>
                    <div className="w-px h-6 bg-slate-700"></div>
                    <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">US$</p>
                        <p className="text-sm font-bold text-rose-400">5.15 <span className="text-xs opacity-70">(+1.2%)</span></p>
                    </div>
                 </div>
             </div>
           </div>
           
           <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             {renderContent()}
           </div>
        </main>
      </div>
    </div>
  );
}

export default App;
