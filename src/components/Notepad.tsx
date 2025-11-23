
import React, { useState, useEffect, useRef } from 'react';
import { FileEdit, Save, Check } from 'lucide-react';
import { db } from '../services/dbService';

const Notepad: React.FC = () => {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Carrega nota salva
    const savedNote = db.getNote();
    setContent(savedNote);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setContent(newVal);
    setIsSaved(false);
    setIsSaving(true);

    // Debounce para auto-save (1 segundo após parar de digitar)
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      db.saveNote(newVal);
      setIsSaving(false);
      setIsSaved(true);
      
      // Remove o status de "Salvo" após 2 segundos
      setTimeout(() => setIsSaved(false), 2000);
    }, 1000);
  };

  const handleManualSave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    db.saveNote(content);
    setIsSaving(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 backdrop-blur-sm flex flex-col h-full min-h-[300px]">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-slate-200 flex items-center">
          <FileEdit className="w-5 h-5 mr-2 text-amber-400" />
          Bloco de Notas
        </h3>
        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-500">
             {content.length} caracteres
          </span>
          <button 
             onClick={handleManualSave}
             className={`flex items-center px-3 py-1 rounded text-xs font-bold transition-all ${
                isSaved 
                  ? 'bg-emerald-500/20 text-emerald-400' 
                  : isSaving 
                  ? 'bg-amber-500/20 text-amber-400 animate-pulse'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
             }`}
          >
             {isSaved ? <Check className="w-3 h-3 mr-1" /> : <Save className="w-3 h-3 mr-1" />}
             {isSaved ? 'Salvo' : isSaving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
      
      <textarea 
        className="flex-1 w-full bg-slate-950/50 border border-slate-800 rounded-lg p-4 text-slate-300 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 resize-none custom-scrollbar transition-all font-mono text-sm leading-relaxed placeholder-slate-700"
        placeholder="Escreva suas anotações, estratégias ou lembretes de mercado aqui..."
        value={content}
        onChange={handleChange}
      />
      <div className="mt-2 flex justify-between items-center">
          <p className="text-[10px] text-slate-600">
             * Suas anotações são salvas automaticamente no navegador.
          </p>
      </div>
    </div>
  );
};

export default Notepad;
