
import React from 'react';
import { ArrowUpRight, ArrowDownRight, DollarSign, Percent, Wifi, CloudOff, Wallet } from 'lucide-react';
import { PortfolioSummary } from '../types';

interface DashboardCardsProps {
  summary: PortfolioSummary;
  hasApiKey: boolean; // Novo prop para indicar status da conexão
}

const DashboardCards: React.FC<DashboardCardsProps> = ({ summary, hasApiKey }) => {
  const cards = [
    {
      title: 'Patrimônio Total',
      value: `R$ ${summary.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-slate-100',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      subtext: 'Saldo atualizado',
      statusIcon: hasApiKey ? <Wifi className="w-3 h-3 text-emerald-400 animate-pulse" /> : <CloudOff className="w-3 h-3 text-amber-500" />,
      statusText: hasApiKey ? 'Conectado API' : 'Modo Simulado'
    },
    {
      title: 'Lucro/Prejuízo',
      value: `R$ ${Math.abs(summary.totalProfit).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: summary.totalProfit >= 0 ? ArrowUpRight : ArrowDownRight,
      color: summary.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400',
      bg: summary.totalProfit >= 0 ? 'bg-emerald-500/10' : 'bg-rose-500/10',
      border: summary.totalProfit >= 0 ? 'border-emerald-500/20' : 'border-rose-500/20',
      subtext: summary.totalProfit >= 0 ? 'Lucro acumulado' : 'Prejuízo acumulado'
    },
    {
      title: 'Rentabilidade',
      value: `${summary.totalProfitPercent.toFixed(2)}%`,
      icon: Percent,
      color: summary.totalProfitPercent >= 0 ? 'text-emerald-400' : 'text-rose-400',
      bg: 'bg-violet-500/10',
      border: 'border-violet-500/20',
      subtext: 'Sobre capital investido'
    },
    {
      title: 'Custo de Aquisição',
      value: `R$ ${summary.totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: Wallet,
      color: 'text-slate-300',
      bg: 'bg-slate-700/30',
      border: 'border-slate-600/30',
      subtext: 'Capital investido'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <div key={index} className={`rounded-xl border ${card.border} bg-slate-900/50 p-6 backdrop-blur-sm shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden`}>
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                 <p className="text-sm font-medium text-slate-400">{card.title}</p>
                 {card.statusIcon && (
                     <div className="flex items-center gap-1 bg-slate-800/80 px-1.5 py-0.5 rounded text-[10px] border border-slate-700">
                         {card.statusIcon}
                         <span className="text-slate-400">{card.statusText}</span>
                     </div>
                 )}
              </div>
              <h3 className={`text-2xl font-bold mt-2 ${card.color}`}>{card.value}</h3>
            </div>
            <div className={`p-2 rounded-lg ${card.bg}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">{card.subtext}</p>
        </div>
      ))}
    </div>
  );
};

export default DashboardCards;
