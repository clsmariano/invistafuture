
import React, { useState, useEffect } from 'react';
import { Calculator, Calendar, DollarSign, Percent, Database, Key, Save, Check, AlertTriangle } from 'lucide-react';
import { db } from '../services/dbService';
import Notepad from './Notepad';

const Tools: React.FC = () => {
  // Estado Calculadora Juros Compostos
  const [calcData, setCalcData] = useState({ initial: 1000, monthly: 500, rate: 10, years: 10 });
  const [calcResult, setCalcResult] = useState<{ totalInv: number, totalInterest: number, final: number } | null>(null);
  
  // Estado API Key
  const [apiKey, setApiKey] = useState('');
  const [keySaved, setKeySaved] = useState(false);

  useEffect(() => {
    const savedKey = db.getMarketApiKey();
    if (savedKey) setApiKey(savedKey);
    calculateCompoundInterest();
  }, []);

  // Calculadora
  const calculateCompoundInterest = () => {
    const r = calcData.rate / 100 / 12;
    const n = calcData.years * 12;
    
    // FV = P * (1+r)^n + PMT * (((1+r)^n - 1) / r)
    const fvInitial = calcData.initial * Math.pow(1 + r, n);
    const fvMonthly = calcData.monthly * ((Math.pow(1 + r, n) - 1) / r);
    const final = fvInitial + fvMonthly;
    const totalInv = calcData.initial + (calcData.monthly * n);
    
    setCalcResult({
      totalInv,
      totalInterest: final - totalInv,
      final
    });
  };

  const handleCalcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCalcData({ ...calcData, [e.target.name]: parseFloat(e.target.value) });
  };

  useEffect(() => { calculateCompoundInterest(); }, [calcData]);

  // API Key Handler
  const saveApiKey = () => {
    db.setMarketApiKey(apiKey);
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 3000);
  };

  return (
    <div className="space-y-6">
       <h2 className="text-2xl font-bold text-white flex items-center mb-6">
          <Calculator className="w-7 h-7 text-violet-500 mr-2" />
          Ferramentas & Configurações
       </h2>

       {/* Notepad Section (Moved here) */}
       <div className="mb-6">
          <Notepad />
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* API CONFIGURATION CARD */}
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-amber-400 flex items-center">
                      <Database className="w-5 h-5 mr-2" />
                      Integração de Dados de Mercado
                  </h3>
                  <span className="text-xs bg-amber-500/10 text-amber-300 px-2 py-1 rounded border border-amber-500/20">Alpha Vantage</span>
              </div>
              
              <p className="text-sm text-slate-400 mb-4">
                  Para obter cotações reais (ao invés de simuladas), insira sua chave de API gratuita da 
                  <a href="https://www.alphavantage.co/support/#api-key" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline ml-1">Alpha Vantage</a>.
              </p>

              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 mb-4">
                  <label className="block text-xs font-medium text-slate-400 mb-2">API Key (Chave de Acesso)</label>
                  <div className="flex gap-2">
                      <div className="relative flex-1">
                          <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input 
                              type="password" 
                              value={apiKey}
                              onChange={(e) => setApiKey(e.target.value)}
                              placeholder="Cole sua chave aqui..."
                              className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500 transition-all"
                          />
                      </div>
                      <button 
                          onClick={saveApiKey}
                          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg font-medium flex items-center transition-colors"
                      >
                          {keySaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                      </button>
                  </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-900 p-3 rounded border border-slate-800">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <p>
                      O plano gratuito da Alpha Vantage limita a <strong>5 requisições por minuto</strong>. 
                      O sistema alternará automaticamente entre dados reais e simulados para evitar bloqueios.
                  </p>
              </div>
          </div>

          {/* CALCULADORA CARD */}
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center">
                  <Percent className="w-5 h-5 mr-2" />
                  Simulador de Juros Compostos
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                      <label className="block text-xs text-slate-400 mb-1">Aporte Inicial</label>
                      <div className="relative">
                          <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
                          <input name="initial" type="number" value={calcData.initial} onChange={handleCalcChange} className="w-full bg-slate-800 border border-slate-700 rounded p-2 pl-7 text-sm text-white" />
                      </div>
                  </div>
                  <div>
                      <label className="block text-xs text-slate-400 mb-1">Aporte Mensal</label>
                      <div className="relative">
                          <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
                          <input name="monthly" type="number" value={calcData.monthly} onChange={handleCalcChange} className="w-full bg-slate-800 border border-slate-700 rounded p-2 pl-7 text-sm text-white" />
                      </div>
                  </div>
                  <div>
                      <label className="block text-xs text-slate-400 mb-1">Taxa Anual (%)</label>
                      <input name="rate" type="number" value={calcData.rate} onChange={handleCalcChange} className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white" />
                  </div>
                  <div>
                      <label className="block text-xs text-slate-400 mb-1">Período (Anos)</label>
                      <input name="years" type="number" value={calcData.years} onChange={handleCalcChange} className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white" />
                  </div>
              </div>

              {calcResult && (
                  <div className="bg-slate-800 rounded-lg p-4 space-y-2 border border-slate-700">
                      <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Total Investido:</span>
                          <span className="text-slate-200">R$ {calcResult.totalInv.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Juros Ganhos:</span>
                          <span className="text-emerald-400 font-bold">+ R$ {calcResult.totalInterest.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</span>
                      </div>
                      <div className="border-t border-slate-600 pt-2 mt-2 flex justify-between font-bold text-lg">
                          <span className="text-white">Total Final:</span>
                          <span className="text-emerald-400">R$ {calcResult.final.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</span>
                      </div>
                  </div>
              )}
          </div>

       </div>

       {/* CALENDARIO CARD */}
       <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
           <h3 className="text-lg font-semibold text-blue-400 mb-4 flex items-center">
               <Calendar className="w-5 h-5 mr-2" />
               Calendário de Mercado B3 (2024)
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                   <p className="text-xs text-rose-400 font-bold mb-1">Feriados Próximos</p>
                   <ul className="text-sm text-slate-300 space-y-1">
                       <li>29 Mar - Sexta-feira Santa</li>
                       <li>01 Mai - Dia do Trabalho</li>
                       <li>30 Mai - Corpus Christi</li>
                   </ul>
               </div>
               <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                   <p className="text-xs text-blue-400 font-bold mb-1">Horário de Pregão</p>
                   <ul className="text-sm text-slate-300 space-y-1">
                       <li>Abertura: 10:00</li>
                       <li>Fechamento: 17:00</li>
                       <li>After Market: 17:30 - 18:00</li>
                   </ul>
               </div>
               <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                   <p className="text-xs text-emerald-400 font-bold mb-1">Eventos Corporativos</p>
                   <ul className="text-sm text-slate-300 space-y-1">
                       <li>Temporada de Balanços (Trimestral)</li>
                       <li>Data Com Dividendos (Variável)</li>
                   </ul>
               </div>
           </div>
       </div>
    </div>
  );
};

export default Tools;
