
import React, { useState, useEffect } from 'react';
import { Save, AlertTriangle, Scale, ArrowUpCircle, ArrowDownCircle, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import { Asset } from '../types';

interface BalancingProps {
  assets: Asset[];
  onUpdateStrategy: (assets: Asset[]) => void;
}

const Balancing: React.FC<BalancingProps> = ({ assets, onUpdateStrategy }) => {
  const [localAssets, setLocalAssets] = useState<Asset[]>(assets);
  const [totalPercentage, setTotalPercentage] = useState(0);
  const [isDirty, setIsDirty] = useState(false);

  // Sync with parent updates if not dirty (user editing)
  useEffect(() => {
    if (!isDirty) {
      setLocalAssets(assets);
    }
  }, [assets, isDirty]);

  useEffect(() => {
    const total = localAssets.reduce((sum, a) => sum + (a.idealPercentage || 0), 0);
    setTotalPercentage(Number(total.toFixed(2)));
  }, [localAssets]);

  const handlePercentageChange = (id: string, newValue: string) => {
    const numValue = parseFloat(newValue);
    if (isNaN(numValue) || numValue < 0) return;
    
    setLocalAssets(prev => prev.map(a => 
      a.id === id ? { ...a, idealPercentage: numValue } : a
    ));
    setIsDirty(true);
  };

  const handleSave = () => {
    onUpdateStrategy(localAssets);
    setIsDirty(false);
  };

  const totalEquity = localAssets.reduce((acc, a) => acc + (a.quantity * a.currentPrice), 0);

  // Pré-cálculo para o Dashboard de Notificações
  const calculatedAssets = localAssets.map(asset => {
      const currentPosition = asset.quantity * asset.currentPrice;
      const idealPosition = totalEquity > 0 ? totalEquity * (asset.idealPercentage / 100) : 0;
      const differenceValue = idealPosition - currentPosition;
      const differenceQty = asset.currentPrice > 0 ? differenceValue / asset.currentPrice : 0;
      
      // Limiar de ação (0.5% do patrimônio ou valor muito baixo)
      const needsAction = Math.abs(differenceValue) > (totalEquity * 0.005) && asset.currentPrice > 0;
      
      // Cálculo de Urgência (Desvio > 2% da carteira total)
      const currentPct = totalEquity > 0 ? (currentPosition / totalEquity) * 100 : 0;
      const deviationPct = Math.abs(asset.idealPercentage - currentPct);
      const isUrgent = deviationPct >= 2.0 && needsAction;

      return {
          ...asset,
          currentPosition,
          idealPosition,
          differenceValue,
          differenceQty,
          needsAction,
          isUrgent
      };
  });

  const buysNeeded = calculatedAssets.filter(a => a.needsAction && a.differenceValue > 0);
  const sellsNeeded = calculatedAssets.filter(a => a.needsAction && a.differenceValue < 0);
  
  const totalBuyValue = buysNeeded.reduce((acc, a) => acc + a.differenceValue, 0);
  const totalSellValue = sellsNeeded.reduce((acc, a) => acc + Math.abs(a.differenceValue), 0);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center">
            <Scale className="w-6 h-6 text-purple-500 mr-2" />
            Balanceamento de Carteira
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Defina a porcentagem ideal para cada ativo e veja o que comprar ou vender.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-4">
          <div className={`text-sm font-bold px-3 py-1 rounded-lg border ${totalPercentage === 100 ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-amber-500/10 border-amber-500/50 text-amber-400'}`}>
            Total Alocado: {totalPercentage}%
          </div>
          {isDirty && (
            <button 
              onClick={handleSave}
              className="flex items-center bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-all shadow-lg shadow-purple-500/20 animate-pulse"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Estratégia
            </button>
          )}
        </div>
      </div>

      {/* Notification / Action Cards */}
      {(buysNeeded.length > 0 || sellsNeeded.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-4 duration-500">
            {buysNeeded.length > 0 && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center justify-between shadow-lg shadow-emerald-900/20">
                    <div className="flex items-center">
                        <div className="bg-emerald-500/20 p-3 rounded-full mr-4">
                            <ArrowUpCircle className="w-8 h-8 text-emerald-400" />
                        </div>
                        <div>
                            <h3 className="text-emerald-400 font-bold text-lg">Oportunidade de Compra</h3>
                            <p className="text-emerald-200/70 text-sm">
                                {buysNeeded.length} ativo(s) abaixo do alvo.
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-emerald-300 uppercase font-semibold">Aportar Aprox.</p>
                        <p className="text-2xl font-bold text-emerald-400">R$ {totalBuyValue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                    </div>
                </div>
            )}

            {sellsNeeded.length > 0 && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-center justify-between shadow-lg shadow-rose-900/20">
                    <div className="flex items-center">
                        <div className="bg-rose-500/20 p-3 rounded-full mr-4">
                            <ArrowDownCircle className="w-8 h-8 text-rose-400" />
                        </div>
                        <div>
                            <h3 className="text-rose-400 font-bold text-lg">Necessidade de Venda</h3>
                            <p className="text-rose-200/70 text-sm">
                                {sellsNeeded.length} ativo(s) acima do alvo.
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-rose-300 uppercase font-semibold">Resgatar Aprox.</p>
                        <p className="text-2xl font-bold text-rose-400">R$ {totalSellValue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                    </div>
                </div>
            )}
          </div>
      )}

      {/* Table */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
            <table className="w-full text-left">
            <thead>
                <tr className="bg-slate-900/80 text-slate-400 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Ativo</th>
                <th className="px-6 py-4 font-medium text-right">Preço Atual</th>
                <th className="px-6 py-4 font-medium text-right">Posição Atual</th>
                <th className="px-6 py-4 font-medium text-center w-32">% Ideal</th>
                <th className="px-6 py-4 font-medium text-right">Posição Ideal</th>
                <th className="px-6 py-4 font-medium text-right">Status</th>
                <th className="px-6 py-4 font-medium text-right">Ação Sugerida</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
                {calculatedAssets.map((asset) => {
                    const currentPct = totalEquity > 0 ? (asset.currentPosition / totalEquity) * 100 : 0;
                    const actionColor = asset.differenceValue > 0 ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : 'text-rose-400 bg-rose-500/10 border-rose-500/30';
                    
                    // Destaque extra se for urgente
                    const urgencyClass = asset.isUrgent ? 'ring-2 ring-offset-2 ring-offset-slate-900 ring-amber-500/60' : '';

                    return (
                        <tr key={asset.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4">
                            <div className="font-bold text-slate-200">{asset.symbol}</div>
                            <div className="text-xs text-slate-500">{asset.category}</div>
                        </td>
                        <td className="px-6 py-4 text-right text-slate-300 font-mono">
                            R$ {asset.currentPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4 text-right">
                            <div className="text-slate-200 font-bold font-mono">R$ {asset.currentPosition.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                            <div className="text-xs text-slate-500">{currentPct.toFixed(2)}%</div>
                            <div className="w-full bg-slate-700 h-1.5 rounded-full mt-1">
                                <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${Math.min(currentPct, 100)}%` }}></div>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="flex items-center justify-center relative">
                                <input 
                                    type="number" 
                                    value={asset.idealPercentage}
                                    onChange={(e) => handlePercentageChange(asset.id, e.target.value)}
                                    className="w-16 bg-slate-800 border border-slate-600 rounded p-1 text-center text-white focus:border-purple-500 focus:outline-none"
                                />
                                <span className="ml-1 text-slate-400">%</span>
                            </div>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-slate-300">
                            R$ {asset.idealPosition.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4 text-right">
                            <div className="flex flex-col items-end">
                                {asset.isUrgent && (
                                    <span className="flex items-center text-[10px] font-bold bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded mb-1 animate-pulse">
                                        <AlertTriangle className="w-3 h-3 mr-1" />
                                        ATENÇÃO
                                    </span>
                                )}
                                <div className="text-xs font-bold">
                                    {asset.differenceValue > 0 ? 
                                        <span className="text-emerald-500">Abaixo do Alvo</span> : 
                                        <span className="text-rose-500">Acima do Alvo</span>
                                    }
                                </div>
                                <div className="text-xs text-slate-500 mt-1">
                                    Dif: R$ {Math.abs(asset.differenceValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                            {asset.needsAction ? (
                                <div className={`font-bold border ${actionColor} px-3 py-2 rounded-lg inline-flex items-center justify-between min-w-[120px] ${urgencyClass} transition-all`}>
                                    <span className="mr-2 text-xs uppercase tracking-wider flex items-center">
                                        {asset.differenceValue > 0 ? 'Comprar' : 'Vender'}
                                        {asset.isUrgent && <Zap className="w-3 h-3 ml-1 fill-current animate-bounce" />}
                                    </span>
                                    <div className="flex items-center">
                                        {asset.differenceValue > 0 ? <ArrowUpCircle className="w-4 h-4 mr-1" /> : <ArrowDownCircle className="w-4 h-4 mr-1" />}
                                        <span className="text-lg">{Math.abs(Math.round(asset.differenceQty))}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-slate-500 text-sm flex items-center justify-end opacity-50">
                                    <CheckCircle2 className="w-5 h-5 mr-1" /> OK
                                </div>
                            )}
                        </td>
                        </tr>
                    );
                })}
            </tbody>
            </table>
        </div>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex items-start">
        <AlertCircle className="w-5 h-5 text-blue-400 mr-3 mt-0.5" />
        <div>
            <h4 className="text-blue-400 font-bold text-sm">Dica de Profissional</h4>
            <p className="text-slate-400 text-sm mt-1">
                O balanceamento inteligente ajuda você a "Comprar na Baixa e Vender na Alta". 
                Quando um ativo sobe muito, ele excede sua % ideal e o sistema sugere venda. 
                Quando cai, sugere compra para retomar o equilíbrio.
            </p>
        </div>
      </div>
    </div>
  );
};

export default Balancing;
