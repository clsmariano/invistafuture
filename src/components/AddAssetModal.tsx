
import React, { useState } from 'react';
import { X, Save, DollarSign, Search, Loader2 } from 'lucide-react';
import { AssetCategory, Asset } from '../types';
import { db } from '../services/dbService';
import { searchSymbol } from '../services/marketDataService';

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newAsset: Asset) => void;
}

const AddAssetModal: React.FC<AddAssetModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    symbol: '',
    name: '',
    category: AssetCategory.ACAO,
    quantity: '',
    averagePrice: '',
    idealPercentage: ''
  });
  const [isSearching, setIsSearching] = useState(false);
  const [currentQuote, setCurrentQuote] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleSearch = async () => {
    if (!formData.symbol) return;
    setIsSearching(true);
    setCurrentQuote(null);
    
    try {
      const result = await searchSymbol(formData.symbol);
      if (result) {
        setFormData(prev => {
            // Lógica para nome: Se a API retornou um nome, usamos ele.
            // Se o usuário já digitou algo, só sobrescreve se o nome atual for vazio ou genérico.
            let newName = result.name;
            const currentName = prev.name;
            
            // Se o usuário já digitou algo manualmente e é diferente do resultado,
            // perguntamos se quer substituir? Por simplificação, aqui damos prioridade ao que veio da busca
            // se o campo estiver vazio ou se o nome retornado parecer "oficial".
            if (currentName && currentName !== newName && !currentName.includes('Ativo ')) {
                 // Mantém o do usuário se ele já digitou algo específico
                 newName = currentName;
            }

            return {
                ...prev,
                name: newName
            };
        });
        setCurrentQuote(result.price);
      } else {
        alert('Ativo não encontrado na base simulada ou online.');
      }
    } catch (error) {
        console.error(error);
    } finally {
        setIsSearching(false);
    }
  };

  const fillPrice = () => {
      if (currentQuote) {
          setFormData(prev => ({ ...prev, averagePrice: currentQuote.toFixed(2) }));
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Inserção no banco de dados
    const initialPrice = currentQuote 
        ? currentQuote 
        : Number(formData.averagePrice) * (1 + (Math.random() * 0.04 - 0.02));
    
    const finalName = formData.name || `Ativo ${formData.symbol.toUpperCase()}`;

    const newAsset = db.add({
      symbol: formData.symbol.toUpperCase(),
      name: finalName,
      category: formData.category,
      quantity: Number(formData.quantity),
      averagePrice: Number(formData.averagePrice),
      idealPercentage: Number(formData.idealPercentage) || 0
    });

    onSuccess(newAsset);
    handleClose();
  };

  const handleClose = () => {
    setFormData({ symbol: '', name: '', category: AssetCategory.ACAO, quantity: '', averagePrice: '', idealPercentage: '' });
    setCurrentQuote(null);
    onClose();
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl shadow-indigo-500/20 animate-in fade-in zoom-in duration-200">
        
        <div className="flex justify-between items-center p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center">
            <DollarSign className="w-6 h-6 text-emerald-500 mr-2" />
            Adicionar Novo Ativo
          </h2>
          <button onClick={handleClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-xs font-medium text-slate-400 mb-1">Código (Ticker)</label>
              <div className="flex">
                <input
                    required
                    type="text"
                    name="symbol"
                    value={formData.symbol}
                    onChange={handleChange}
                    placeholder="Ex: PETR4"
                    className="w-full bg-slate-800 border border-slate-700 rounded-l-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 uppercase placeholder-slate-600"
                />
                <button 
                    type="button"
                    onClick={handleSearch}
                    disabled={!formData.symbol || isSearching}
                    className="bg-slate-700 hover:bg-slate-600 border border-l-0 border-slate-700 rounded-r-lg px-3 flex items-center justify-center disabled:opacity-50 transition-colors"
                    title="Buscar Cotação e Nome"
                >
                    {isSearching ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Search className="w-4 h-4 text-white" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Categoria</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
              >
                {Object.values(AssetCategory).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Nome da Empresa / Fundo</label>
            <input
              required
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ex: Petrobras PN"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 placeholder-slate-600"
            />
            <p className="text-[10px] text-slate-500 mt-1">
               {formData.name ? 'Nome preenchido automaticamente.' : 'Use a lupa para buscar o nome oficial.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Quantidade</label>
              <input
                required
                type="number"
                step="any"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="0.00"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 placeholder-slate-600"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-medium text-slate-400">Preço Médio</label>
                  {currentQuote && (
                      <button 
                        type="button"
                        onClick={fillPrice}
                        className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 rounded border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                        title="Clique para usar este preço"
                      >
                        Cot: {currentQuote.toFixed(2)}
                      </button>
                  )}
              </div>
              <input
                required
                type="number"
                step="0.01"
                name="averagePrice"
                value={formData.averagePrice}
                onChange={handleChange}
                placeholder="0.00"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 placeholder-slate-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-emerald-400 mb-1">% Ideal na Carteira</label>
              <input
                type="number"
                step="0.1"
                name="idealPercentage"
                value={formData.idealPercentage}
                onChange={handleChange}
                placeholder="0%"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 placeholder-slate-600"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors shadow-lg shadow-emerald-500/20 flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Ativo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAssetModal;
