import React, { useState, useEffect } from 'react';
import { X, TrendingUp, TrendingDown, Calendar, Activity, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Asset, ChartDataPoint } from '../types';
import { getAssetHistoricalData } from '../services/marketDataService';

interface QuoteHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-2xl text-xs">
          <p className="text-slate-400 mb-1 font-medium">{label}</p>
          <p className="text-white text-lg font-bold">
              R$ {payload[0].value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      );
    }
    return null;
};

const QuoteHistoryModal: React.FC<QuoteHistoryModalProps> = ({ isOpen, onClose, asset }) => {
  const [period, setPeriod] = useState<'1M' | '6M' | '1Y'>('1M');
  const [data, setData] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    if (isOpen && asset) {
        const history = getAssetHistoricalData(asset.symbol, period);
        setData(history);
    }
  }, [isOpen, asset, period]);

  if (!isOpen || !asset) return null;

  // Estatísticas do período
  const minVal = Math.min(...data.map(d => d.value));
  const maxVal = Math.max(...data.map(d => d.value));
  const startVal = data.length > 0 ? data[0].value : 0;
  const endVal = data.length > 0 ? data[data.length - 1].value : 0;
  const changePct = startVal > 0 ? ((endVal - startVal) / startVal) * 100 : 0;
  
  const isPositive = changePct >= 0;
  const lineColor = isPositive ? '#10b981' : '#f43f5e'; // Emerald or Rose

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-800">
          <div className="flex items-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg mr-4 shadow-lg ${
                 asset.symbol === 'BTC' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              }`}>
                {asset.symbol.substring(0, 2)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center tracking-tight">
                    {asset.symbol}
                </h2>
                <p className="text-sm text-slate-400 font-medium">{asset.name}</p>
              </div>
          </div>
          <button onClick={onClose} className="bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white p-2 rounded-lg transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-slate-800/20 border-b border-slate-800">
             <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Preço Atual</p>
                 <p className="text-xl font-mono font-bold text-white">R$ {asset.currentPrice.toFixed(2)}</p>
             </div>
             <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Mínima ({period})</p>
                 <p className="text-xl font-mono font-bold text-slate-300">R$ {minVal.toFixed(2)}</p>
             </div>
             <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Máxima ({period})</p>
                 <p className="text-xl font-mono font-bold text-slate-300">R$ {maxVal.toFixed(2)}</p>
             </div>
             <div className={`bg-slate-900/50 p-3 rounded-lg border ${isPositive ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-rose-500/20 bg-rose-500/5'}`}>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Desempenho ({period})</p>
                 <p className={`text-xl font-bold flex items-center font-mono ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                     {isPositive ? <TrendingUp className="w-5 h-5 mr-1" /> : <TrendingDown className="w-5 h-5 mr-1" />}
                     {changePct.toFixed(2)}%
                 </p>
             </div>
        </div>

        {/* Chart Container */}
        <div className="p-6 flex-1 min-h-[400px] flex flex-col">
           <div className="flex justify-between items-center mb-6">
               <h3 className="text-slate-200 font-semibold flex items-center">
                   <Activity className="w-5 h-5 mr-2 text-indigo-400" />
                   Evolução de Preço
               </h3>
               <div className="bg-slate-800 p-1 rounded-lg flex space-x-1">
                   {(['1M', '6M', '1Y'] as const).map(p => (
                       <button 
                         key={p}
                         onClick={() => setPeriod(p)}
                         className={`text-xs px-4 py-1.5 rounded-md transition-all font-medium ${
                             period === p 
                             ? 'bg-indigo-600 text-white shadow-lg' 
                             : 'text-slate-400 hover:text-white hover:bg-slate-700'
                         }`}
                       >
                           {p}
                       </button>
                   ))}
               </div>
           </div>
           
           <div className="flex-1 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.5} />
                        <XAxis 
                            dataKey="date" 
                            stroke="#64748b" 
                            tick={{ fontSize: 11, fill: '#64748b' }} 
                            tickLine={false} 
                            axisLine={false} 
                            interval={period === '1Y' ? 30 : period === '6M' ? 15 : 4}
                            dy={10}
                        />
                        <YAxis 
                            stroke="#64748b" 
                            tick={{ fontSize: 11, fill: '#64748b' }} 
                            tickLine={false} 
                            axisLine={false}
                            domain={['auto', 'auto']}
                            tickFormatter={(val) => `R$${val}`}
                            dx={-10}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#64748b', strokeWidth: 1, strokeDasharray: '4 4' }} />
                        <ReferenceLine y={asset.averagePrice} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: 'PM', fill: '#94a3b8', fontSize: 10, position: 'right' }} />
                        <Line 
                            type="monotone" 
                            dataKey="value" 
                            stroke={lineColor} 
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }}
                            animationDuration={1500}
                        />
                    </LineChart>
                </ResponsiveContainer>
           </div>
           
           <div className="mt-4 flex items-center justify-center text-xs text-slate-500 gap-6">
               <div className="flex items-center">
                   <div className="w-3 h-0.5 bg-[#94a3b8] mr-2"></div>
                   <span>Preço Médio (Seu)</span>
               </div>
               <div className="flex items-center">
                   <div className={`w-3 h-0.5 ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'} mr-2`}></div>
                   <span>Cotação de Mercado</span>
               </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default QuoteHistoryModal;