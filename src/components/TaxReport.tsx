
import React, { useMemo } from 'react';
import { FileSpreadsheet, Copy, Info, Landmark } from 'lucide-react';
import { Asset, AssetCategory } from '../types';

interface TaxReportProps {
  assets: Asset[];
}

const TaxReport: React.FC<TaxReportProps> = ({ assets }) => {
  
  // Agrupa ativos por categoria para facilitar a declaração
  const categorizedAssets = useMemo(() => {
      const groups: Record<string, Asset[]> = {};
      assets.forEach(asset => {
          if (!groups[asset.category]) {
              groups[asset.category] = [];
          }
          groups[asset.category].push(asset);
      });
      return groups;
  }, [assets]);

  // Helper para gerar o texto "Discriminação"
  const generateDescription = (asset: Asset) => {
      const totalCost = asset.quantity * asset.averagePrice;
      return `${asset.category}: ${asset.quantity} de ${asset.symbol} - ${asset.name}. Custo médio de aquisição R$ ${asset.averagePrice.toFixed(2)}. Valor Total R$ ${totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`;
  };

  // Helper para obter código sugerido (Exemplo simplificado 2024)
  const getTaxCode = (category: AssetCategory) => {
      switch (category) {
          case AssetCategory.ACAO: return 'Grupo 03 - Código 01 (Ações)';
          case AssetCategory.FII: return 'Grupo 07 - Código 03 (FII)';
          case AssetCategory.ETF: return 'Grupo 07 - Código 09 (ETF)';
          case AssetCategory.CRIPTO: return 'Grupo 08 - Código 01 (Bitcoin) ou 99';
          case AssetCategory.RENDA_FIXA: return 'Grupo 04 - Código 02 (Títulos Públicos/Privados)';
          default: return 'Consultar Manual';
      }
  };

  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
      alert('Texto copiado para a área de transferência!');
  };

  const totalInvested = assets.reduce((acc, a) => acc + (a.quantity * a.averagePrice), 0);

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-white flex items-center">
                    <Landmark className="w-7 h-7 text-amber-500 mr-2" />
                    Imposto de Renda: Bens e Direitos
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                    Relatório auxiliar para preenchimento da ficha "Bens e Direitos" do Programa IRPF.
                </p>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
                <p className="text-[10px] text-slate-500 uppercase tracking-wide">Total em Custo de Aquisição</p>
                <p className="text-xl font-bold text-slate-200">R$ {totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
       </div>

       <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex items-start">
            <Info className="w-5 h-5 text-blue-400 mr-3 mt-0.5" />
            <div>
                <h4 className="text-blue-400 font-bold text-sm">Atenção Legal</h4>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                    Este relatório é uma ferramenta auxiliar e não substitui a consultoria de um contador. 
                    Para "Bens e Direitos", deve-se declarar sempre o <strong>Custo de Aquisição</strong> (quanto você pagou), e não o valor atual de mercado.
                    A posição apresentada abaixo refere-se à sua carteira atual neste aplicativo.
                </p>
            </div>
       </div>

       <div className="grid gap-6">
           {Object.keys(categorizedAssets).length === 0 && (
               <div className="text-center py-12 bg-slate-900/50 rounded-xl border border-slate-800 text-slate-500">
                   Nenhum ativo cadastrado para gerar relatório.
               </div>
           )}

           {Object.entries(categorizedAssets).map(([category, items]) => (
               <div key={category} className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                   <div className="bg-slate-800/80 px-6 py-3 border-b border-slate-700 flex justify-between items-center">
                       <h3 className="font-bold text-white text-sm uppercase tracking-wider">{category}</h3>
                       <span className="text-xs text-slate-400 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-700">
                           {getTaxCode(items[0].category)}
                       </span>
                   </div>
                   
                   <div className="divide-y divide-slate-800">
                       {items.map(asset => {
                           const description = generateDescription(asset);
                           const totalCost = asset.quantity * asset.averagePrice;
                           
                           return (
                               <div key={asset.id} className="p-6 hover:bg-slate-800/30 transition-colors">
                                   <div className="flex flex-col md:flex-row justify-between gap-4 mb-3">
                                       <div>
                                           <p className="font-bold text-emerald-400 text-lg">{asset.symbol}</p>
                                           <p className="text-xs text-slate-500">{asset.name}</p>
                                       </div>
                                       <div className="text-right">
                                           <p className="text-[10px] text-slate-400 uppercase">Situação em 31/12 (Custo)</p>
                                           <p className="font-bold text-white font-mono">R$ {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                       </div>
                                   </div>
                                   
                                   <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 relative group">
                                       <p className="text-xs text-slate-400 font-mono leading-relaxed pr-8">
                                           {description}
                                       </p>
                                       <button 
                                            onClick={() => copyToClipboard(description)}
                                            className="absolute top-2 right-2 text-slate-500 hover:text-white bg-slate-800 p-1.5 rounded transition-colors"
                                            title="Copiar Discriminação"
                                       >
                                           <Copy className="w-4 h-4" />
                                       </button>
                                   </div>
                               </div>
                           );
                       })}
                   </div>
               </div>
           ))}
       </div>
    </div>
  );
};

export default TaxReport;
