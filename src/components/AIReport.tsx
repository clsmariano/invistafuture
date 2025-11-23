import React, { useState } from 'react';
import { Sparkles, AlertTriangle, CheckCircle, TrendingUp, Loader2 } from 'lucide-react';
import { Asset, GeminiAnalysisResponse } from '../types';
import { analyzePortfolio } from '../services/geminiService';

interface AIReportProps {
  assets: Asset[];
}

const AIReport: React.FC<AIReportProps> = ({ assets }) => {
  const [analysis, setAnalysis] = useState<GeminiAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzePortfolio(assets);
    setAnalysis(result);
    setLoading(false);
  };

  if (!analysis && !loading) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-500/20">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Consultor IA Profissional</h3>
        <p className="text-slate-400 max-w-md mb-8">
          Utilize a inteligência artificial Gemini para analisar sua carteira, identificar riscos e sugerir rebalanceamentos focados em dividendos ou crescimento.
        </p>
        <button
          onClick={handleAnalyze}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-8 py-3 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-purple-500/25 flex items-center"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          Gerar Relatório Completo
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 min-h-[400px] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-300 font-medium animate-pulse">Analisando ativos na B3 e mercados globais...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-bold text-white flex items-center">
          <Sparkles className="w-6 h-6 text-indigo-400 mr-2" />
          Relatório de Inteligência Artificial
        </h2>
        <button onClick={handleAnalyze} className="text-indigo-400 text-sm hover:text-indigo-300">
          Atualizar Análise
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Summary Card */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-xl border border-slate-700 col-span-1 md:col-span-2">
          <h3 className="text-lg font-semibold text-indigo-400 mb-3">Resumo Executivo</h3>
          <p className="text-slate-300 leading-relaxed">{analysis?.summary}</p>
        </div>

        {/* Risk Card */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <AlertTriangle className="w-24 h-24 text-white" />
            </div>
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-1">Risco da Carteira</h3>
          <div className="text-3xl font-bold text-white mb-2">{analysis?.riskAssessment}</div>
          <div className="w-full bg-slate-800 h-2 rounded-full mt-2">
            <div 
                className={`h-full rounded-full ${
                    analysis?.riskAssessment.includes('Alto') ? 'bg-rose-500 w-3/4' : 
                    analysis?.riskAssessment.includes('Médio') ? 'bg-yellow-500 w-1/2' : 'bg-emerald-500 w-1/4'
                }`}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Rebalancing */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center">
            <CheckCircle className="w-5 h-5 mr-2" />
            Sugestões de Rebalanceamento
          </h3>
          <ul className="space-y-3">
            {analysis?.rebalancingSuggestions.map((sug, idx) => (
              <li key={idx} className="flex items-start bg-slate-800/50 p-3 rounded-lg">
                <div className="bg-emerald-500/20 text-emerald-400 p-1 rounded mt-0.5 mr-3 text-xs font-bold">
                  {idx + 1}
                </div>
                <p className="text-slate-300 text-sm">{sug}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Dividend Outlook */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-cyan-400 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Projeção de Dividendos
          </h3>
          <div className="bg-cyan-500/5 border border-cyan-500/10 rounded-lg p-4">
            <p className="text-slate-300 italic">"{analysis?.dividendOutlook}"</p>
          </div>
          <div className="mt-4 flex items-center justify-center">
             <div className="text-center">
                 <p className="text-xs text-slate-500 mb-1">Yield Estimado (12m)</p>
                 <p className="text-2xl font-bold text-slate-200">~8.5%</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIReport;
