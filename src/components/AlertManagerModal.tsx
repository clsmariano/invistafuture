
import React, { useState, useEffect } from 'react';
import { X, Bell, Trash2, Plus, TrendingUp, TrendingDown, Calendar, Banknote } from 'lucide-react';
import { Asset, AlertConfig, AlertType, PaymentType } from '../types';
import { db } from '../services/dbService';

interface AlertManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  assets: Asset[];
  onAlertsChange: (alerts: AlertConfig[]) => void;
}

const AlertManagerModal: React.FC<AlertManagerModalProps> = ({ isOpen, onClose, assets, onAlertsChange }) => {
  const [alerts, setAlerts] = useState<AlertConfig[]>([]);
  const [newAlert, setNewAlert] = useState<{ 
      assetId: string; 
      type: AlertType; 
      targetValue: string;
      targetDate: string;
      paymentType: PaymentType;
  }>({
    assetId: '',
    type: AlertType.PRICE_ABOVE,
    targetValue: '',
    targetDate: '',
    paymentType: PaymentType.DIVIDENDO
  });

  // Helper to get currently selected asset details
  const selectedAsset = assets.find(a => a.id === newAlert.assetId);

  useEffect(() => {
    if (isOpen) {
      setAlerts(db.getAlerts());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlert.assetId || !newAlert.targetValue) return;

    // Validação específica para Provento Futuro
    if (newAlert.type === AlertType.FUTURE_PAYMENT && !newAlert.targetDate) {
        alert("Por favor, selecione uma data esperada.");
        return;
    }

    const config: AlertConfig = {
      id: crypto.randomUUID(),
      assetId: newAlert.assetId,
      type: newAlert.type,
      targetValue: parseFloat(newAlert.targetValue),
      active: true,
      // Campos opcionais preenchidos apenas se for o tipo correto
      targetDate: newAlert.type === AlertType.FUTURE_PAYMENT ? newAlert.targetDate : undefined,
      paymentType: newAlert.type === AlertType.FUTURE_PAYMENT ? newAlert.paymentType : undefined
    };

    db.addAlert(config);
    const updated = [...alerts, config];
    setAlerts(updated);
    onAlertsChange(updated);
    
    // Reset form generic fields
    setNewAlert({ ...newAlert, targetValue: '', targetDate: '' }); 
  };

  const handleDelete = (id: string) => {
    db.removeAlert(id);
    const updated = alerts.filter(a => a.id !== id);
    setAlerts(updated);
    onAlertsChange(updated);
  };

  const getAssetSymbol = (id: string) => assets.find(a => a.id === id)?.symbol || '???';

  const setQuickTarget = (percent: number) => {
      if (selectedAsset) {
          const target = selectedAsset.currentPrice * (1 + percent / 100);
          setNewAlert({
              ...newAlert, 
              targetValue: target.toFixed(2),
              type: percent > 0 ? AlertType.PRICE_ABOVE : AlertType.PRICE_BELOW
          });
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col max-h-[85vh]">
        
        <div className="flex justify-between items-center p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center">
            <Bell className="w-6 h-6 text-emerald-500 mr-2" />
            Gerenciar Alertas
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Form */}
          <form onSubmit={handleAddAlert} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Ativo Monitorado</label>
                <select 
                  value={newAlert.assetId}
                  onChange={e => setNewAlert({...newAlert, assetId: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  required
                >
                  <option value="">Selecione um ativo...</option>
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>{a.symbol} - Atual: R$ {a.currentPrice.toFixed(2)}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className={newAlert.type === AlertType.FUTURE_PAYMENT ? "col-span-2" : "col-span-1"}>
                    <label className="block text-xs text-slate-400 mb-1">Tipo de Alerta</label>
                    <select 
                    value={newAlert.type}
                    onChange={e => setNewAlert({...newAlert, type: e.target.value as AlertType})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    >
                    {Object.values(AlertType).map(t => (
                        <option key={t} value={t}>{t}</option>
                    ))}
                    </select>
                </div>

                {newAlert.type !== AlertType.FUTURE_PAYMENT && (
                    <div className="col-span-1">
                        <label className="block text-xs text-slate-400 mb-1">
                            {newAlert.type === AlertType.MATURITY ? 'Dias Restantes' : 'Valor Alvo (R$ / %)'}
                        </label>
                        <input 
                            type="number"
                            step="any"
                            value={newAlert.targetValue}
                            onChange={e => setNewAlert({...newAlert, targetValue: e.target.value})}
                            placeholder="0.00"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                            required
                        />
                    </div>
                )}
            </div>

            {/* Campos Condicionais para Provento Futuro */}
            {newAlert.type === AlertType.FUTURE_PAYMENT && (
                <div className="grid grid-cols-2 gap-4 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Tipo Provento</label>
                        <select 
                            value={newAlert.paymentType}
                            onChange={e => setNewAlert({...newAlert, paymentType: e.target.value as PaymentType})}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        >
                            {Object.values(PaymentType).map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Data Esperada</label>
                        <input 
                            type="date"
                            value={newAlert.targetDate}
                            onChange={e => setNewAlert({...newAlert, targetDate: e.target.value})}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none [&::-webkit-calendar-picker-indicator]:invert"
                            required
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs text-slate-400 mb-1">Valor Esperado (R$)</label>
                        <input 
                            type="number"
                            step="0.01"
                            value={newAlert.targetValue}
                            onChange={e => setNewAlert({...newAlert, targetValue: e.target.value})}
                            placeholder="Ex: 0.50 (por cota) ou valor total"
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                            required
                        />
                    </div>
                </div>
            )}
            
            {/* Quick Buttons (Only for Price Alerts) */}
            {selectedAsset && (newAlert.type === AlertType.PRICE_ABOVE || newAlert.type === AlertType.PRICE_BELOW) && (
                <div className="flex gap-2 justify-end">
                    <button type="button" onClick={() => setQuickTarget(5)} className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20 hover:bg-emerald-500/20">+5%</button>
                    <button type="button" onClick={() => setQuickTarget(10)} className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20 hover:bg-emerald-500/20">+10%</button>
                    <button type="button" onClick={() => setQuickTarget(-5)} className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-1 rounded border border-rose-500/20 hover:bg-rose-500/20">-5%</button>
                    <button type="button" onClick={() => setQuickTarget(-10)} className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-1 rounded border border-rose-500/20 hover:bg-rose-500/20">-10%</button>
                </div>
            )}

            <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center justify-center transition-colors font-medium"
            >
                <Plus className="w-4 h-4 mr-2" /> Criar Alerta
            </button>
          </form>

          {/* List */}
          <div className="space-y-2">
             <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Alertas Configurados</h3>
             {alerts.length === 0 && (
                <p className="text-center text-slate-500 py-4 text-sm">Nenhum alerta ativo.</p>
             )}
             {alerts.map(alert => {
               const asset = assets.find(a => a.id === alert.assetId);
               const isTriggered = !alert.active; 
               const isFuturePayment = alert.type === AlertType.FUTURE_PAYMENT;
               
               return (
               <div key={alert.id} className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${isTriggered ? 'bg-slate-800/30 border-slate-700/30 opacity-60' : 'bg-slate-800 border-slate-700 hover:border-slate-600'}`}>
                 <div className="flex items-center">
                    <div className={`p-2 rounded-full mr-3 ${alert.type.includes('Acima') || alert.type.includes('Alta') || isFuturePayment ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {alert.type.includes('Acima') ? <TrendingUp className="w-4 h-4" /> : 
                         isFuturePayment ? <Banknote className="w-4 h-4" /> :
                         alert.type === AlertType.MATURITY ? <Calendar className="w-4 h-4" /> :
                         <TrendingDown className="w-4 h-4" />}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-200 text-sm">{getAssetSymbol(alert.assetId)}</p>
                            {!alert.active && <span className="text-[10px] bg-slate-700 px-1 rounded text-slate-400">Disparado</span>}
                        </div>
                        {isFuturePayment ? (
                            <div className="text-xs text-slate-400">
                                <span className="text-emerald-400">{alert.paymentType}</span> • R$ {alert.targetValue}
                                <p className="text-[10px] text-slate-500">Esperado: {alert.targetDate ? new Date(alert.targetDate + 'T12:00:00').toLocaleDateString('pt-BR') : 'N/A'}</p>
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400">
                                {alert.type} <span className="text-white font-mono font-bold">{alert.targetValue}</span>
                            </p>
                        )}
                        {!isFuturePayment && asset && (
                            <p className="text-[10px] text-slate-500 mt-0.5">Atual: R$ {asset.currentPrice.toFixed(2)}</p>
                        )}
                    </div>
                 </div>
                 <button 
                    onClick={() => handleDelete(alert.id)}
                    className="text-slate-500 hover:text-rose-500 p-2 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Excluir Alerta"
                 >
                    <Trash2 className="w-4 h-4" />
                 </button>
               </div>
             )})}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertManagerModal;
