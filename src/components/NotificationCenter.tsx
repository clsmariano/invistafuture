import React from 'react';
import { Bell, Settings, Check, Trash2, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onOpenSettings: () => void;
  onMarkAllRead: () => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose, notifications, onOpenSettings, onMarkAllRead }) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
      switch(type) {
          case 'success': return <CheckCircle className="w-5 h-5 text-emerald-400" />;
          case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-400" />;
          case 'error': return <XCircle className="w-5 h-5 text-rose-400" />;
          default: return <Info className="w-5 h-5 text-blue-400" />;
      }
  };

  return (
    <>
        <div className="fixed inset-0 z-20" onClick={onClose}></div>
        <div className="absolute right-0 mt-2 w-80 md:w-96 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-30 overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top-right">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/95 backdrop-blur">
                <h3 className="font-semibold text-slate-200">Notificações</h3>
                <div className="flex gap-2">
                    {unreadCount > 0 && (
                        <button 
                            onClick={onMarkAllRead}
                            className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center px-2 py-1 hover:bg-emerald-500/10 rounded"
                            title="Marcar todas como lidas"
                        >
                            <Check className="w-3 h-3 mr-1" /> Lidas
                        </button>
                    )}
                    <button 
                        onClick={() => { onClose(); onOpenSettings(); }}
                        className="text-xs text-slate-400 hover:text-white flex items-center px-2 py-1 hover:bg-slate-800 rounded transition-colors"
                    >
                        <Settings className="w-3 h-3 mr-1" /> Configurar
                    </button>
                </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto custom-scrollbar bg-slate-900/50">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">Nenhuma notificação recente.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-800">
                        {notifications.map(notif => (
                            <div key={notif.id} className={`p-4 hover:bg-slate-800/50 transition-colors ${!notif.read ? 'bg-emerald-500/5' : ''}`}>
                                <div className="flex items-start">
                                    <div className="mt-0.5 mr-3 flex-shrink-0">
                                        {getIcon(notif.type)}
                                    </div>
                                    <div>
                                        <h4 className={`text-sm font-medium ${!notif.read ? 'text-slate-100' : 'text-slate-400'}`}>
                                            {notif.title}
                                        </h4>
                                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                            {notif.message}
                                        </p>
                                        <p className="text-[10px] text-slate-600 mt-2">
                                            {new Date(notif.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    {!notif.read && (
                                        <div className="ml-auto w-2 h-2 rounded-full bg-emerald-500"></div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    </>
  );
};

export default NotificationCenter;