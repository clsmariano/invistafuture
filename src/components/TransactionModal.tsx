
import React, { useState, useEffect } from 'react';
import { X, DollarSign, TrendingUp, TrendingDown, Calculator, ArrowRight } from 'lucide-react';
import { Asset } from '../types';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
  type: 'BUY' | 'SELL';
  onConfirm: (assetId: string, quantity: number, price: number, type: 'BUY' | 'SELL') => void;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, asset, type, onConfirm }) => {
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (isOpen && asset) {
      setPrice(asset.currentPrice.toString());
      setQuantity('');
    }
  }, [isOpen, asset]);

  if (!isOpen || !asset) return null;

  const isBuy = type === 'BUY';
  const totalValue = (parseFloat(quantity) || 0) * (parseFloat(price) || 0);
  
  // Calculations for preview
  const currentTotalQty = asset.quantity;
  const currentAvgPrice = asset.averagePrice;
  
  let newQty = currentTotalQty;
  let newAvgPrice = currentAvgPrice;

  if (quantity && price) {
      const qtyNum = parseFloat(quantity);
      const priceNum = parseFloat(price);
      
      if (isBuy) {
          const totalCost = (currentTotalQty * currentAvgPrice) + (qtyNum * priceNum);
          newQty = currentTotalQty + qtyNum;
          newAvgPrice = totalCost / newQty;
      } else {
          newQty = currentTotalQty - qtyNum;
          // Avg price usually doesn't change on sell in simple accounting, 
          // but realized profit is generated. We keep avg price same.
          newAvgPrice = currentAvgPrice; 
      }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(asset.id, parseFloat(quantity), parseFloat(price), type);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        
        <div className={`flex justify-between items-center p-6 border-b ${isBuy ? 'border-emerald-500/30' : 'border-rose-500/30'}`}>
          <h2 className="text-xl font-bold text-white flex items-center">
            {isBuy ? <TrendingUp className="w-6 h-6 text-emerald-500 mr-2" /> : <TrendingDown className="w-6 h-6 text-rose-500 mr-2" />}
            {isBuy ? 'Registrar Aporte' : 'Registrar Venda'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 bg-slate-800/30">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <p className="text-sm text-slate-400">Ativo</p>
                    <p className="text-lg font-bold text-white">{asset.symbol}</p>
                    <p className="text-xs text-slate-500">{asset.name}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-400">Cotação Atual</p>
                    <p className="text-lg font-mono text-slate-200">R$ {asset.currentPrice.toFixed(2)}</p>
                </div>
            </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Quantidade</label>
              <input
                required
                type="number"
                step="any"
                min="0.000001"
                max={!isBuy ? asset.quantity : undefined}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
                placeholder="0"
              />
              {!isBuy && (
                  <p className="text-[10px] text-slate-500 mt-1">Disponível: {asset.quantity}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Preço Executado (R$)</label>
              <input
                required
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Live Preview Calculation */}
          {quantity && (
              <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-sm space-y-2">
                  <div className="flex justify-between">
                      <span className="text-slate-400">Valor Total:</span>
                      <span className="font-bold text-white">R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  
                  <div className="border-t border-slate-700 pt-2 mt-2">
                      <p className="text-xs text-slate-500 mb-1 flex items-center">
                          <Calculator className="w-3 h-3 mr-1" /> Simulação Pós-Operação:
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                          <div>
                              <span className="block text-[10px] text-slate-400">Nova Quantidade</span>
                              <span className="font-mono text-slate-200 flex items-center">
                                  {currentTotalQty} <ArrowRight className="w-3 h-3 mx-1 text-slate-600" /> {newQty}
                              </span>
                          </div>
                          {isBuy && (
                            <div>
                                <span className="block text-[10px] text-slate-400">Novo Preço Médio</span>
                                <span className="font-mono text-slate-200 flex items-center">
                                    {currentAvgPrice.toFixed(2)} <ArrowRight className="w-3 h-3 mx-1 text-slate-600" /> {newAvgPrice.toFixed(2)}
                                </span>
                            </div>
                          )}
                      </div>
                  </div>
              </div>
          )}

          <button
            type="submit"
            disabled={!quantity || !price}
            className={`w-full py-3 rounded-xl text-white font-bold shadow-lg transition-all flex items-center justify-center ${
                isBuy 
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/20' 
                : 'bg-rose-600 hover:bg-rose-700 shadow-rose-900/20'
            }`}
          >
            {isBuy ? 'Confirmar Compra' : 'Confirmar Venda'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
