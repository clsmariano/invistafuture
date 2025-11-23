
import React, { useState, useEffect, useMemo } from 'react';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Plus, Trash2, Tag, Calendar, Filter } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { db } from '../services/dbService';
import { FinancialTransaction, TransactionType } from '../types';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#06b6d4'];

const FinancialControl: React.FC = () => {
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [form, setForm] = useState({
      description: '',
      amount: '',
      type: 'EXPENSE' as TransactionType,
      category: 'Alimentação',
      date: new Date().toISOString().split('T')[0]
  });

  const categories = {
      INCOME: ['Salário', 'Extra', 'Dividendos', 'Vendas', 'Outros'],
      EXPENSE: ['Moradia', 'Alimentação', 'Transporte', 'Contas', 'Lazer', 'Saúde', 'Educação', 'Outros']
  };

  useEffect(() => {
      setTransactions(db.getTransactions());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(!form.description || !form.amount) return;

      const newTx = db.addTransaction({
          description: form.description,
          amount: parseFloat(form.amount),
          type: form.type,
          category: form.category,
          date: form.date
      });

      setTransactions([newTx, ...transactions]);
      setForm({ ...form, description: '', amount: '' }); // Reset parcial
  };

  const handleDelete = (id: string) => {
      if(window.confirm('Remover este lançamento?')) {
          db.removeTransaction(id);
          setTransactions(prev => prev.filter(t => t.id !== id));
      }
  };

  const summary = useMemo(() => {
      const income = transactions.filter(t => t.type === 'INCOME').reduce((acc, t) => acc + t.amount, 0);
      const expense = transactions.filter(t => t.type === 'EXPENSE').reduce((acc, t) => acc + t.amount, 0);
      return { income, expense, balance: income - expense };
  }, [transactions]);

  const categoryData = useMemo(() => {
      const expenses = transactions.filter(t => t.type === 'EXPENSE');
      const groups: Record<string, number> = {};
      expenses.forEach(t => {
          groups[t.category] = (groups[t.category] || 0) + t.amount;
      });
      return Object.entries(groups).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-white flex items-center">
                    <Wallet className="w-7 h-7 text-blue-400 mr-2" />
                    Controle Financeiro
                </h2>
                <p className="text-slate-400 text-sm">Gerencie suas receitas e despesas pessoais.</p>
            </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-emerald-400 text-sm font-bold uppercase">Receitas</span>
                    <ArrowUpCircle className="w-5 h-5 text-emerald-500" />
                </div>
                <p className="text-2xl font-bold text-slate-100">R$ {summary.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-rose-400 text-sm font-bold uppercase">Despesas</span>
                    <ArrowDownCircle className="w-5 h-5 text-rose-500" />
                </div>
                <p className="text-2xl font-bold text-slate-100">R$ {summary.expense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-blue-400 text-sm font-bold uppercase">Saldo Mensal</span>
                    <Wallet className="w-5 h-5 text-blue-500" />
                </div>
                <p className={`text-2xl font-bold ${summary.balance >= 0 ? 'text-slate-100' : 'text-rose-400'}`}>
                    R$ {summary.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Section */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 h-fit">
                <h3 className="font-bold text-white mb-4 flex items-center">
                    <Plus className="w-4 h-4 mr-2 text-emerald-500" /> Novo Lançamento
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex gap-2 bg-slate-800 p-1 rounded-lg">
                        <button 
                            type="button" 
                            onClick={() => setForm({...form, type: 'INCOME', category: categories.INCOME[0]})}
                            className={`flex-1 py-2 text-xs font-bold rounded-md transition-colors ${form.type === 'INCOME' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
                        >
                            Receita
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setForm({...form, type: 'EXPENSE', category: categories.EXPENSE[0]})}
                            className={`flex-1 py-2 text-xs font-bold rounded-md transition-colors ${form.type === 'EXPENSE' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'}`}
                        >
                            Despesa
                        </button>
                    </div>

                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Descrição</label>
                        <input 
                            type="text" 
                            required
                            value={form.description}
                            onChange={e => setForm({...form, description: e.target.value})}
                            placeholder="Ex: Aluguel, Salário..."
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Valor (R$)</label>
                            <input 
                                type="number" 
                                required
                                step="0.01"
                                value={form.amount}
                                onChange={e => setForm({...form, amount: e.target.value})}
                                placeholder="0.00"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">Data</label>
                            <input 
                                type="date" 
                                required
                                value={form.date}
                                onChange={e => setForm({...form, date: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Categoria</label>
                        <select 
                            value={form.category}
                            onChange={e => setForm({...form, category: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
                        >
                            {categories[form.type].map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg shadow-lg shadow-blue-900/20 transition-all">
                        Adicionar
                    </button>
                </form>
            </div>

            {/* Charts Section */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                    <h3 className="font-bold text-white mb-4">Despesas por Categoria</h3>
                    <div className="h-[200px] w-full flex">
                        <ResponsiveContainer width="50%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={70}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }} 
                                    itemStyle={{ color: '#f1f5f9' }}
                                    formatter={(val: number) => `R$ ${val.toLocaleString()}`}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="w-1/2 flex flex-col justify-center text-xs space-y-2 pl-4 overflow-y-auto max-h-[200px] custom-scrollbar">
                            {categoryData.map((entry, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                        <span className="text-slate-300">{entry.name}</span>
                                    </div>
                                    <span className="font-mono text-slate-400">R$ {entry.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Transactions List */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                        <h3 className="font-bold text-white text-sm uppercase tracking-wide">Últimos Lançamentos</h3>
                        <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-full">{transactions.length} registros</span>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                        <table className="w-full text-left">
                            <thead className="bg-slate-900 text-slate-400 text-xs uppercase">
                                <tr>
                                    <th className="px-4 py-3">Descrição</th>
                                    <th className="px-4 py-3">Categoria</th>
                                    <th className="px-4 py-3 text-right">Valor</th>
                                    <th className="px-4 py-3 text-center"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {transactions.map(tx => (
                                    <tr key={tx.id} className="hover:bg-slate-800/30 group">
                                        <td className="px-4 py-3">
                                            <p className="text-sm text-white font-medium">{tx.description}</p>
                                            <p className="text-[10px] text-slate-500">{new Date(tx.date + 'T12:00:00').toLocaleDateString('pt-BR')}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">
                                                {tx.category}
                                            </span>
                                        </td>
                                        <td className={`px-4 py-3 text-right font-bold font-mono text-sm ${tx.type === 'INCOME' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {tx.type === 'INCOME' ? '+' : '-'} R$ {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button 
                                                onClick={() => handleDelete(tx.id)}
                                                className="text-slate-600 hover:text-rose-500 p-1.5 rounded hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default FinancialControl;
