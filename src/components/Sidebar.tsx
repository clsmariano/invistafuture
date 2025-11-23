
import React from 'react';
import { LayoutDashboard, PieChart, TrendingUp, FileText, Settings, Wallet, Scale, X, Banknote, LogOut, Landmark, CreditCard } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, onClose, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'carteira', icon: Wallet, label: 'Minha Carteira' },
    { id: 'financas', icon: CreditCard, label: 'Finanças Pessoais' },
    { id: 'balanceamento', icon: Scale, label: 'Balanceamento' },
    { id: 'dividendos', icon: Banknote, label: 'Proventos' },
    { id: 'rentabilidade', icon: TrendingUp, label: 'Rentabilidade' },
    { id: 'imposto-renda', icon: Landmark, label: 'Imposto de Renda' },
    { id: 'relatorios', icon: FileText, label: 'Relatórios IA' },
    { id: 'config', icon: Settings, label: 'Configurações' },
  ];

  return (
    <>
      {/* Mobile Overlay Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-30 md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed top-0 left-0 z-40 h-screen w-64 bg-slate-900 border-r border-slate-800 
        transition-transform duration-300 ease-in-out transform
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:block flex flex-col
      `}>
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <PieChart className="w-8 h-8 text-emerald-500" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              InvistaPro
            </h1>
          </div>
          {/* Close button mobile only */}
          <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose();
              }}
              className={`flex items-center w-full p-3 rounded-lg transition-all duration-200 group ${
                activeTab === item.id
                  ? 'bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 mt-auto">
          <button 
            onClick={onLogout}
            className="flex items-center w-full p-3 mb-4 rounded-lg text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Sair do Sistema</span>
          </button>

          <div className="bg-slate-800/50 rounded-xl p-4 text-xs text-slate-400">
            <p>Cotações via simulação B3</p>
            <p className="mt-1 text-slate-500">v1.6.1 • React + Gemini</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;