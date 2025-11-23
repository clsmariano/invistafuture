
import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, Trash2, Filter, Activity, ArrowUp, ArrowDown, Plus, Minus, LineChart, Crown } from 'lucide-react';
import { Asset, AssetCategory } from '../types';
import { db } from '../services/dbService';

interface AssetTableProps {
  assets: Asset[];
  onAddAsset: () => void;
  onDeleteAsset: (id: string) => void;
  onTransaction: (assetId: string, type: 'BUY' | 'SELL') => void;
  onViewHistory?: (asset: Asset) => void;
}

// --- HELPER FUNCTIONS ---
const renderChange = (change: number) => (
  <span className={`text-xs flex items-center font-medium ${change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
    {change >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
    {Math.abs(change).toFixed(2)}%
  </span>
);

// --- COMPONENTE DE LINHA (DESKTOP) ---
const AssetRow: React.FC<{ 
    asset: Asset; 
    isHighestYield: boolean;
    onDelete: (id: string) => void;
    onTransaction: (id: string, type: 'BUY' | 'SELL') => void;
    onHistory: (asset: Asset) => void;
}> = ({ asset, isHighestYield, onDelete, onTransaction, onHistory }) => {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevPriceRef = useRef(asset.currentPrice);

  // Detecta mudança de preço e dispara animação
  useEffect(() => {
    if (asset.currentPrice !== prevPriceRef.current) {
      const direction = asset.currentPrice > prevPriceRef.current ? 'up' : 'down';
      setFlash(direction);
      prevPriceRef.current = asset.currentPrice;

      // Flash mais rápido para acompanhar o tick de 3s
      const timer = setTimeout(() => setFlash(null), 600);
      return () => clearTimeout(timer);
    }
  }, [asset.currentPrice]);

  const total = asset.quantity * asset.currentPrice;
  const profit = (asset.currentPrice - asset.averagePrice) / asset.averagePrice * 100;
  const isPositive = profit >= 0;

  // Classes dinâmicas baseadas no flash (Transições suaves)
  const rowClass = flash === 'up' 
    ? 'bg-emerald-500/10 border-l-2 border-emerald-500/50 transition-colors duration-100' 
    : flash === 'down' 
    ? 'bg-rose-500/10 border-l-2 border-rose-500/50 transition-colors duration-100' 
    : 'hover:bg-slate-800/50 border-l-2 border-transparent transition-colors duration-700 ease-out';

  const priceClass = flash === 'up' 
    ? 'text-emerald-400 scale-105 transform' 
    : flash === 'down' 
    ? 'text-rose-400 scale-105 transform' 
    : 'text-slate-200';

  return (
    <tr className={rowClass}>
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs mr-3 transition-transform duration-300 ${
            asset.symbol === 'BTC' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'
          }`}>
            {asset.symbol.substring(0, 2)}
          </div>
          <div>
            <div className="font-bold text-slate-200">{asset.symbol}</div>
            <div className="text-xs text-slate-500">{asset.name}</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 hidden lg:table-cell">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
          {asset.category}
        </span>
      </td>
      <td className="px-6 py-4 text-right text-slate-300 font-mono">
        {asset.quantity.toLocaleString('pt-BR')}
      </td>
      <td className="px-6 py-4 text-right text-slate-400 font-mono hidden sm:table-cell">
        R$ {asset.averagePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
      </td>
      <td className="px-6 py-4 text-right font-medium font-mono">
        <div className="flex flex-col items-end">
          <span className={`flex items-center justify-end transition-all duration-300 ${priceClass}`}>
             <span className={`mr-1 transition-opacity duration-300 ${flash ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>
                {flash === 'up' && <ArrowUp className="w-3 h-3 animate-bounce" />}
                {flash === 'down' && <ArrowDown className="w-3 h-3 animate-bounce" />}
             </span>
             R$ {asset.currentPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
          {renderChange(asset.change24h)}
          
          {/* Botões de Ação Rápida Abaixo do Preço */}
          <div className="flex gap-2 mt-2 opacity-80 hover:opacity-100 transition-opacity">
             <button 
                onClick={(e) => { e.stopPropagation(); onTransaction(asset.id, 'BUY'); }}
                className="text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 transition-colors flex items-center"
                title="Comprar"
             >
                <Plus className="w-3 h-3 mr-1" /> Cp
             </button>
             <button 
                onClick={(e) => { e.stopPropagation(); onTransaction(asset.id, 'SELL'); }}
                className="text-[10px] bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded border border-rose-500/20 transition-colors flex items-center"
                title="Vender"
             >
                <Minus className="w-3 h-3 mr-1" /> Vd
             </button>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-right text-slate-400 font-mono text-xs hidden lg:table-cell">
         <div className="flex justify-end">
            {isHighestYield ? (
                <span className="flex items-center bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold px-2 py-1 rounded shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                    <Crown className="w-3 h-3 mr-1.5 fill-current animate-pulse" />
                    {asset.dividendYield?.toFixed(2)}%
                </span>
            ) : (
                <span className={`${asset.dividendYield > 10 ? 'text-emerald-400 font-semibold' : 'text-slate-400'}`}>
                    {asset.dividendYield ? `${asset.dividendYield.toFixed(2)}%` : '-'}
                </span>
            )}
         </div>
      </td>
      <td className="px-6 py-4 text-right text-slate-200 font-bold font-mono hidden md:table-cell">
        R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
      </td>
      <td className="px-6 py-4 text-right font-medium hidden sm:table-cell">
        <span className={`flex items-center justify-end ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isPositive ? '+' : ''}{profit.toFixed(2)}%
        </span>
      </td>
      <td className="px-6 py-4 text-center">
         <div className="flex items-center justify-center gap-2">
            <button
                onClick={(e) => { e.stopPropagation(); onHistory(asset); }}
                className="bg-slate-500/10 hover:bg-slate-500/20 text-slate-400 hover:text-slate-300 p-2 rounded-lg transition-colors border border-slate-500/20"
                title="Histórico de Cotações"
            >
                <LineChart className="w-4 h-4" />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); onDelete(asset.id); }}
                className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 hover:text-rose-400 p-2 rounded-lg transition-colors border border-rose-500/20"
                title="Excluir Ativo"
            >
            <Trash2 className="w-4 h-4" />
            </button>
         </div>
      </td>
    </tr>
  );
};

// --- COMPONENTE DE CARD (MOBILE) ---
const AssetCard: React.FC<{ 
    asset: Asset; 
    isHighestYield: boolean;
    onDelete: (id: string) => void;
    onTransaction: (id: string, type: 'BUY' | 'SELL') => void;
    onHistory: (asset: Asset) => void;
}> = ({ asset, isHighestYield, onDelete, onTransaction, onHistory }) => {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevPriceRef = useRef(asset.currentPrice);

  useEffect(() => {
    if (asset.currentPrice !== prevPriceRef.current) {
      const direction = asset.currentPrice > prevPriceRef.current ? 'up' : 'down';
      setFlash(direction);
      prevPriceRef.current = asset.currentPrice;

      const timer = setTimeout(() => setFlash(null), 600);
      return () => clearTimeout(timer);
    }
  }, [asset.currentPrice]);

  const total = asset.quantity * asset.currentPrice;
  const profit = (asset.currentPrice - asset.averagePrice) / asset.averagePrice * 100;
  const isPositive = profit >= 0;

  const cardClass = flash === 'up' 
    ? 'border-emerald-500/50 bg-emerald-500/5 transition-colors duration-100' 
    : flash === 'down' 
    ? 'border-rose-500/50 bg-rose-500/5 transition-colors duration-100' 
    : 'border-slate-800 bg-slate-900 transition-colors duration-700 ease-out';

  const priceTextClass = flash === 'up' ? 'text-emerald-400' : flash === 'down' ? 'text-rose-400' : 'text-slate-200';

  return (
    <div className={`border rounded-xl p-4 shadow-md relative ${cardClass}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mr-3 ${
             asset.symbol === 'BTC' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'
          }`}>
            {asset.symbol.substring(0, 2)}
          </div>
          <div>
            <div className="font-bold text-white flex items-center">
                {asset.symbol}
                {isHighestYield && <Crown className="w-3 h-3 ml-1.5 text-emerald-400 fill-current animate-pulse" />}
            </div>
            <div className="text-xs text-slate-500">{asset.name}</div>
          </div>
        </div>
        <div className="text-right">
           <div className={`font-bold font-mono transition-all duration-300 ${priceTextClass}`}>
             R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
           </div>
           <div className="flex justify-end">{renderChange(asset.change24h)}</div>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-2 text-xs mb-4 border-t border-slate-800 pt-3">
        <div>
          <span className="block text-slate-500 mb-1">Qtd / DY</span>
          <span className="text-slate-300 font-mono">{asset.quantity} / </span>
          <span className={`${isHighestYield ? 'text-emerald-400 font-bold' : 'text-emerald-500/80'} font-mono`}>
            {asset.dividendYield?.toFixed(1)}%
          </span>
        </div>
        <div>
          <span className="block text-slate-500 mb-1">Preço Atual</span>
          <span className={`font-mono transition-colors duration-300 flex items-center ${priceTextClass}`}>
            {flash === 'up' && <ArrowUp className="w-3 h-3 mr-1 animate-bounce" />}
            {flash === 'down' && <ArrowDown className="w-3 h-3 mr-1 animate-bounce" />}
            R$ {asset.currentPrice.toFixed(2)}
          </span>
        </div>
         <div>
          <span className="block text-slate-500 mb-1">Rentab.</span>
          <span className={`${isPositive ? 'text-emerald-400' : 'text-rose-400'} font-bold`}>
            {isPositive ? '+' : ''}{profit.toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="flex gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onTransaction(asset.id, 'BUY'); }}
            className="flex-1 py-2 flex items-center justify-center text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-lg shadow-emerald-900/20"
          >
            <Plus className="w-3 h-3 mr-1" /> Comprar
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onTransaction(asset.id, 'SELL'); }}
            className="flex-1 py-2 flex items-center justify-center text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-lg shadow-rose-900/20"
          >
            <Minus className="w-3 h-3 mr-1" /> Vender
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onHistory(asset); }}
            className="px-3 py-2 flex items-center justify-center text-xs font-bold text-slate-400 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
            title="Histórico"
          >
            <LineChart className="w-4 h-4" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(asset.id); }}
            className="px-3 py-2 flex items-center justify-center text-xs font-bold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors border border-rose-500/20"
            title="Remover"
          >
            <Trash2 className="w-4 h-4" />
          </button>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---
const AssetTable: React.FC<AssetTableProps> = ({ assets, onAddAsset, onDeleteAsset, onTransaction, onViewHistory }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const hasApiKey = !!db.getMarketApiKey();

  // Filter logic
  const filteredAssets = selectedCategory === 'ALL' 
    ? assets 
    : assets.filter(asset => asset.category === selectedCategory);

  const categories = ['ALL', ...Object.values(AssetCategory)];

  // Calculate Max Yield to Highlight
  const maxYield = Math.max(...assets.map(a => a.dividendYield || 0));

  const handleHistory = (asset: Asset) => {
      if (onViewHistory) onViewHistory(asset);
  };

  return (
    <div className="space-y-4">
      {/* Header Section with Filters */}
      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 backdrop-blur-sm space-y-4">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold text-slate-200 flex items-center">
              Meus Ativos
              <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
                {filteredAssets.length}
              </span>
            </h3>
            {/* Dynamic status indicator */}
            <div className={`hidden md:flex items-center text-xs px-2 py-1 rounded border animate-pulse ${hasApiKey ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20'}`}>
                <Activity className="w-3 h-3 mr-1" />
                {hasApiKey ? 'B3 Tempo Real' : 'Simulação Ativa'}
            </div>
          </div>
          
          <button 
            onClick={onAddAsset}
            className="text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors font-medium shadow-lg shadow-emerald-900/20 flex items-center justify-center w-full md:w-auto"
          >
            + Novo Ativo
          </button>
        </div>
        
        {/* Category Filters */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 custom-scrollbar">
          <Filter className="w-4 h-4 text-slate-500 flex-shrink-0 mr-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs whitespace-nowrap px-3 py-1.5 rounded-full transition-all border ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-white border-emerald-500 font-medium shadow-md shadow-emerald-900/20'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'Todos' : cat}
            </button>
          ))}
        </div>
      </div>

      {assets.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
            Nenhum ativo cadastrado. Adicione seu primeiro investimento!
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
            Nenhum ativo encontrado nesta categoria.
        </div>
      ) : (
        <>
          {/* MOBILE VIEW: CARDS (< md) */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredAssets.map((asset) => (
                <AssetCard 
                    key={asset.id} 
                    asset={asset} 
                    isHighestYield={asset.dividendYield > 0 && asset.dividendYield === maxYield}
                    onDelete={onDeleteAsset} 
                    onTransaction={onTransaction} 
                    onHistory={handleHistory}
                />
            ))}
          </div>

          {/* DESKTOP VIEW: TABLE (>= md) */}
          <div className="hidden md:block bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-900/80 text-slate-400 text-sm uppercase tracking-wider">
                    <th className="px-6 py-4 font-medium">Ativo</th>
                    <th className="px-6 py-4 font-medium hidden lg:table-cell">Categoria</th>
                    <th className="px-6 py-4 font-medium text-right">Qtd</th>
                    <th className="px-6 py-4 font-medium text-right hidden sm:table-cell">PM</th>
                    <th className="px-6 py-4 font-medium text-right">Atual</th>
                    <th className="px-6 py-4 font-medium text-right hidden lg:table-cell">DY (12m)</th>
                    <th className="px-6 py-4 font-medium text-right hidden md:table-cell">Total</th>
                    <th className="px-6 py-4 font-medium text-right hidden sm:table-cell">Rentab.</th>
                    <th className="px-6 py-4 font-medium text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredAssets.map((asset) => (
                    <AssetRow 
                        key={asset.id} 
                        asset={asset} 
                        isHighestYield={asset.dividendYield > 0 && asset.dividendYield === maxYield}
                        onDelete={onDeleteAsset} 
                        onTransaction={onTransaction} 
                        onHistory={handleHistory}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AssetTable;
