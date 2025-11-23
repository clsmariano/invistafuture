
import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Plus, Calendar, TrendingUp, DollarSign, Trash2, Filter, X, Banknote, Percent, Target, BarChart3, PieChart as PieIcon } from 'lucide-react';
import { Asset, Payment, PaymentType } from '../types';

interface DividendsProps {
  assets: Asset[];
  payments: Payment[];
  onAddPaymentClick: () => void;
  onDeletePayment: (id: string) => void;
}

const Dividends: React.FC<DividendsProps> = ({ assets, payments, onAddPaymentClick, onDeletePayment }) => {
  
  // --- FILTERS STATE ---
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Sort payments by date desc
  const sortedPayments = useMemo(() => {
      return [...payments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [payments]);

  // --- FILTER LOGIC (Hoisted to affect charts) ---
  const filteredPayments = useMemo(() => {
    return sortedPayments.filter(p => {
      if (startDate && p.date < startDate) return false;
      if (endDate && p.date > endDate) return false;
      return true;
    });
  }, [sortedPayments, startDate, endDate]);

  // --- STATISTICS (Global KPIs - Unaffected by filter for context) ---
  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let totalYear = 0;
    let totalMonth = 0;
    let totalLast12Months = 0;

    // Date for 12 months ago
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(now.getFullYear() - 1);

    payments.forEach(p => {
      const date = new Date(p.date + 'T12:00:00');
      
      if (date.getFullYear() === currentYear) {
        totalYear += p.totalAmount;
        if (date.getMonth() === currentMonth) {
          totalMonth += p.totalAmount;
        }
      }

      if (date >= oneYearAgo && date <= now) {
          totalLast12Months += p.totalAmount;
      }
    });

    const averageMonthly = totalLast12Months / 12;
    const projectedMonth = Math.max(totalMonth, averageMonthly);
    const progressToProjection = projectedMonth > 0 ? (totalMonth / projectedMonth) * 100 : 0;

    return { 
        totalYear, 
        totalMonth, 
        averageMonthly, 
        projectedMonth,
        progressToProjection
    };
  }, [payments]);

  // --- VISUAL SUMMARY (Dynamic based on filter) ---
  const typeBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {};
    let periodTotal = 0;

    // Uses filteredPayments to reflect the user selection
    filteredPayments.forEach(p => {
      breakdown[p.type] = (breakdown[p.type] || 0) + p.totalAmount;
      periodTotal += p.totalAmount;
    });

    return Object.entries(breakdown)
      .map(([type, amount]) => ({
        type: type as PaymentType,
        amount,
        percentage: periodTotal > 0 ? (amount / periodTotal) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredPayments]);

  // --- CHART DATA (Dynamic based on filter) ---
  const chartData = useMemo(() => {
    // Helper to format date key
    const getKey = (date: Date) => {
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        return `${months[date.getMonth()]}/${date.getFullYear().toString().slice(-2)}`;
    };

    // If no filter, show standard Current Year View (Jan-Dec)
    if (!startDate && !endDate) {
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        const currentYear = new Date().getFullYear();
        
        const data = Array.from({ length: 12 }, (_, i) => ({
            name: months[i],
            order: i,
            value: 0
        }));

        payments.forEach(p => {
            const date = new Date(p.date + 'T12:00:00');
            if (date.getFullYear() === currentYear) {
                data[date.getMonth()].value += p.totalAmount;
            }
        });
        return data;
    } else {
        // If filtered, show dynamic aggregation
        const grouped: Record<string, { name: string, value: number, dateObj: number }> = {};
        
        filteredPayments.forEach(p => {
            const date = new Date(p.date + 'T12:00:00');
            const key = getKey(date); // Group by Month/Year
            
            if (!grouped[key]) {
                grouped[key] = { name: key, value: 0, dateObj: date.getTime() };
            }
            grouped[key].value += p.totalAmount;
        });

        return Object.values(grouped).sort((a, b) => a.dateObj - b.dateObj);
    }
  }, [filteredPayments, payments, startDate, endDate]);

  const getAssetSymbol = (id: string) => assets.find(a => a.id === id)?.symbol || 'Desconhecido';

  const clearFilters = () => {
      setStartDate('');
      setEndDate('');
  };

  // Helper para ícones e cores do breakdown
  const getTypeConfig = (type: PaymentType) => {
      switch (type) {
          case PaymentType.DIVIDENDO:
              return { icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500', border: 'border-emerald-500/20', bgLight: 'bg-emerald-500/10' };
          case PaymentType.JCP:
              return { icon: Percent, color: 'text-blue-400', bg: 'bg-blue-500', border: 'border-blue-500/20', bgLight: 'bg-blue-500/10' };
          case PaymentType.RENDIMENTO:
              return { icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500', border: 'border-amber-500/20', bgLight: 'bg-amber-500/10' };
          default:
              return { icon: Banknote, color: 'text-slate-400', bg: 'bg-slate-500', border: 'border-slate-500/20', bgLight: 'bg-slate-500/10' };
      }
  };

  const isFiltered = !!(startDate || endDate);
  const currentMonthName = new Date().toLocaleString('pt-BR', { month: 'long' });
  const currentYear = new Date().getFullYear();

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-white flex items-center">
             <DollarSign className="w-7 h-7 text-emerald-400 mr-2" />
             Proventos Recebidos
           </h2>
           <p className="text-slate-400 text-sm">Gerenciamento de Dividendos, JCP e Rendimentos.</p>
        </div>
        <button 
          onClick={onAddPaymentClick}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center shadow-lg shadow-emerald-900/20 transition-all hover:scale-105"
        >
          <Plus className="w-5 h-5 mr-1" /> Lançar Novo
        </button>
      </div>

      {/* SUMMARY BANNER CARD */}
      <div className="bg-gradient-to-r from-emerald-900/40 to-slate-900 border border-emerald-500/20 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
            <Banknote className="w-32 h-32 text-emerald-500" />
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4">
                <div className="bg-emerald-500/20 p-3 rounded-full hidden sm:block">
                    <Banknote className="w-8 h-8 text-emerald-400" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white mb-1">Resumo de Rendimentos</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">
                        Em <span className="text-emerald-400 font-bold capitalize">{currentMonthName}</span>, você recebeu <span className="text-white font-bold bg-emerald-500/10 px-1 rounded">R$ {stats.totalMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>.
                        <br className="hidden md:block" />
                        O total acumulado em <span className="text-slate-300 font-medium">{currentYear}</span> já soma <span className="text-white font-bold bg-emerald-500/10 px-1 rounded">R$ {stats.totalYear.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>.
                    </p>
                </div>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 min-w-[150px] text-center md:text-right">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">Média Mensal</p>
                <p className="text-slate-200 font-mono font-bold text-lg">R$ {stats.averageMonthly.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
        </div>
      </div>

      {/* Stats Cards - KPIs Globais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* 1. Recebido Mês Atual */}
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 text-sm font-medium">Recebido (Mês Atual)</h3>
            <div className="bg-emerald-500/10 p-2 rounded-lg">
              <Calendar className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">R$ {stats.totalMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>

        {/* 2. Projeção Mês Atual */}
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl backdrop-blur-sm relative overflow-hidden">
           <div className="absolute bottom-0 left-0 h-1 bg-blue-500/20 w-full">
               <div className="h-full bg-blue-500" style={{ width: `${Math.min(stats.progressToProjection, 100)}%` }}></div>
           </div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 text-sm font-medium">Projeção (Mês Atual)</h3>
            <div className="bg-blue-500/10 p-2 rounded-lg">
              <Target className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">R$ {stats.projectedMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          <p className="text-[10px] text-slate-500 mt-1">Baseado na média histórica</p>
        </div>

        {/* 3. Média Mensal */}
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 text-sm font-medium">Média Mensal (12m)</h3>
            <div className="bg-violet-500/10 p-2 rounded-lg">
              <BarChart3 className="w-5 h-5 text-violet-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">R$ {stats.averageMonthly.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>

        {/* 4. Acumulado Ano */}
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 text-sm font-medium">Acumulado {new Date().getFullYear()}</h3>
            <div className="bg-amber-500/10 p-2 rounded-lg">
              <TrendingUp className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">R$ {stats.totalYear.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>
      </div>

      {/* Filters & Chart & Breakdown Section */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
             <h3 className="text-lg font-semibold text-slate-200">
                 {isFiltered ? 'Evolução (Período Selecionado)' : `Evolução Mensal (${new Date().getFullYear()})`}
             </h3>
             
             {/* Date Filters */}
            <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-lg border border-slate-700 self-start md:self-auto">
                <div className="flex items-center">
                    <Filter className="w-4 h-4 text-slate-500 ml-2 mr-2" />
                    <input 
                        type="date" 
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-transparent text-xs text-white border-none focus:ring-0 p-1 w-28 [&::-webkit-calendar-picker-indicator]:invert"
                    />
                </div>
                <span className="text-slate-600 text-xs">-</span>
                <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-transparent text-xs text-white border-none focus:ring-0 p-1 w-28 [&::-webkit-calendar-picker-indicator]:invert"
                />
                {isFiltered && (
                    <button 
                        onClick={clearFilters}
                        className="ml-1 p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-rose-400 transition-colors"
                        title="Limpar filtros"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>

        {/* Chart */}
        <div className="h-[300px] w-full mb-8">
          {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis 
                    stroke="#64748b" 
                    tickFormatter={(value) => `R$${value}`} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <Tooltip 
                    cursor={{fill: '#334155', opacity: 0.2}}
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
                    formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Valor']}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#10b981' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
          ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                  Nenhum dado para o período selecionado.
              </div>
          )}
        </div>

        {/* Breakdown by Type Section (Visual Summary) - MOVED HERE */}
        {typeBreakdown.length > 0 && (
          <div className="pt-6 border-t border-slate-800">
             <div className="flex items-center mb-4">
                <PieIcon className="w-4 h-4 text-slate-500 mr-2" />
                <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                    Distribuição por Tipo {isFiltered ? '(Filtro Ativo)' : `(Geral)`}
                </h4>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {typeBreakdown.map((item) => {
                    const config = getTypeConfig(item.type);
                    return (
                        <div key={item.type} className={`border ${config.border} bg-slate-900/40 p-3 rounded-xl backdrop-blur-sm hover:bg-slate-800/60 transition-colors`}>
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">{item.type}</p>
                                    <p className={`text-base font-bold ${config.color}`}>R$ {item.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className={`p-1.5 rounded-lg ${config.bgLight}`}>
                                    <config.icon className={`w-3.5 h-3.5 ${config.color}`} />
                                </div>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
                                <div 
                                    className={`h-1.5 rounded-full ${config.bg}`} 
                                    style={{ width: `${item.percentage}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between mt-1.5">
                                <span className="text-[10px] text-slate-600">Representatividade</span>
                                <span className="text-[10px] text-slate-400 font-mono">{item.percentage.toFixed(1)}%</span>
                            </div>
                        </div>
                    );
                })}
             </div>
          </div>
        )}
      </div>

      {/* List Table */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
            <h3 className="font-semibold text-slate-200">Detalhamento de Pagamentos</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="bg-slate-900/80 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="px-6 py-3 font-medium">Data</th>
                        <th className="px-6 py-3 font-medium">Ativo</th>
                        <th className="px-6 py-3 font-medium">Tipo</th>
                        <th className="px-6 py-3 font-medium text-right">Valor Total</th>
                        <th className="px-6 py-3 font-medium text-center">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                    {filteredPayments.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="text-center py-8 text-slate-500 text-sm">
                                {payments.length === 0 ? 'Nenhum pagamento registrado.' : 'Nenhum pagamento encontrado neste período.'}
                            </td>
                        </tr>
                    ) : (
                        filteredPayments.map(pay => (
                            <tr key={pay.id} className="hover:bg-slate-800/50 transition-colors group">
                                <td className="px-6 py-4 text-slate-300 text-sm font-mono">
                                    {new Date(pay.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="font-bold text-white bg-slate-800 px-2 py-1 rounded border border-slate-700">
                                        {getAssetSymbol(pay.assetId)}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full 
                                        ${pay.type === PaymentType.DIVIDENDO ? 'bg-emerald-500/10 text-emerald-400' : 
                                          pay.type === PaymentType.JCP ? 'bg-blue-500/10 text-blue-400' : 
                                          'bg-amber-500/10 text-amber-400'}`}>
                                        {pay.type}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right text-emerald-400 font-bold font-mono">
                                    + R$ {pay.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <button 
                                        onClick={() => onDeletePayment(pay.id)}
                                        className="text-slate-600 hover:text-rose-500 transition-colors p-1.5 rounded hover:bg-rose-500/10 opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Dividends;
