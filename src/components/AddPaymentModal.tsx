
import React, { useState, useMemo } from 'react';
import { X, Save, Banknote, DollarSign } from 'lucide-react';
import { Asset, Payment, PaymentType } from '../types';
import { db } from '../services/dbService';

interface AddPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  assets: Asset[];
  onSuccess: (newPayment: Payment) => void;
}

const AddPaymentModal: React.FC<AddPaymentModalProps> = ({ isOpen, onClose, assets, onSuccess }) => {
  const [formData, setFormData] = useState({
    assetId: '',
    type: PaymentType.DIVIDENDO,
    totalAmount: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Sort assets alphabetically for easier selection
  const sortedAssets = useMemo(() => {
    return [...assets].sort((a, b) => a.symbol.localeCompare(b.symbol));
  }, [assets]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assetId || !formData.totalAmount) return;
    
    const newPayment = db.addPayment({
      assetId: formData.assetId,
      type: formData.type,
      totalAmount: Number(formData.totalAmount),
      date: formData.date
    });

    onSuccess(newPayment);
    onClose();
    // Reset form, but keep date as it's likely the next entry is for the same month
    setFormData(prev => ({ ...prev, totalAmount: '', assetId: '' }));
  };

  const selectedAsset = assets.find(a => a.id === formData.assetId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        
        <div className="flex justify-between items-center p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center">
            <Banknote className="w-6 h-6 text-emerald-500 mr-2" />
            Lançar Provento
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Ativo</label>
            <select
              required
              value={formData.assetId}
              onChange={e => setFormData({ ...formData, assetId: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">Selecione o ativo...</option>
              {sortedAssets.map(asset => (
                <option key={asset.id} value={asset.id}>{asset.symbol} - {asset.name}</option>
              ))}
            </select>
            {selectedAsset && (
                <p className="text-[10px] text-slate-500 mt-1">
                    Quantidade em carteira: <span className="text-slate-300 font-mono">{selectedAsset.quantity}</span>
                </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Tipo de Provento</label>
              <select
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as PaymentType })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
              >
                {Object.values(PaymentType).map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Data Pagamento</label>
              <input
                required
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 [&::-webkit-calendar-picker-indicator]:invert"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Valor Total Recebido</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-slate-500 font-bold">R$</span>
                </div>
                <input
                required
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.totalAmount}
                onChange={e => setFormData({ ...formData, totalAmount: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-emerald-500 font-bold text-lg"
                />
            </div>
            {selectedAsset && formData.totalAmount && (
                <p className="text-[10px] text-slate-500 mt-1 text-right">
                    Equivale a <span className="text-emerald-400 font-mono">R$ {(Number(formData.totalAmount) / selectedAsset.quantity).toFixed(4)}</span> por cota
                </p>
            )}
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors shadow-lg shadow-emerald-500/20 flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Pagamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPaymentModal;
