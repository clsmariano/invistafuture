
import React, { useState, useEffect, useRef } from 'react';
import { Zap, Activity, TrendingUp, TrendingDown, Crosshair, XCircle, Play, Square } from 'lucide-react';
import { AreaChart, Area, YAxis, ResponsiveContainer, ReferenceLine } from 'recharts';
import { DayTradePosition } from '../types';

// Simulação de TICK rápido
const DayTrade: React.FC = () => {
  const [symbol] = useState('WINZ24'); // Mini Índice Futuro
  const [currentPrice, setCurrentPrice] = useState(128500);
  const [chartData, setChartData] = useState<{ time: string, value: number }[]>([]);
  const [position, setPosition] = useState<DayTradePosition | null>(null);
  const [qtyInput, setQtyInput] = useState(1); // Contratos
  const [marketStatus, setMarketStatus] = useState<'OPEN' | 'CLOSED'>('OPEN');
  const [dayPL, setDayPL] = useState(0); // P/L acumulado do dia
  
  const tickRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- SIMULAÇÃO DE PREÇO (Random Walk Rápido) ---
  useEffect(() => {
    const initialData = Array.from({ length: 50 }, (_, i) => ({
        time: i.toString(),
        value: 128500 + Math.random() * 100 - 50
    }));
    setChartData(initialData);
    setCurrentPrice(initialData[initialData.length - 1].value);

    tickRef.current = setInterval(() => {
        if (marketStatus === 'CLOSED') return;

        setCurrentPrice(prev => {
            // Volatilidade de 5 a 15 pontos (tick do índice é 5)
            const change = (Math.random() - 0.5) * 30;
            const rawPrice = prev + change;
            // Arredonda para tick de 5
            const newPrice = Math.round(rawPrice / 5) * 5;
            
            setChartData(prevData => {
                const newData = [...prevData.slice(1), { time: Date.now().toString(), value: newPrice }];
                return newData;
            });

            // Atualiza P/L da posição aberta
            setPosition(pos => {
                if (!pos) return null;
                const diff = newPrice - pos.entryPrice;
                // Cada 1 ponto no índice = R$ 0,20
                const result = diff * pos.quantity * 0.20; 
                return { ...pos, currentPrice: newPrice, pl: result };
            });

            return newPrice;
        });
    }, 800); // Atualiza a cada 800ms

    return () => {
        if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [marketStatus]);

  // --- OPERAÇÕES ---

  const handleBuy = () => {
      if (position) {
          // Se já comprado, aumenta. Se vendido, zera ou vira mão.
          // Simplificação: Só permite aumentar ou fechar.
          // Se estiver vendido e comprar: Zera
          if (position.quantity < 0) {
             closePosition();
          } else {
             // Aumenta
             const newQty = position.quantity + qtyInput;
             const newAvg = ((position.quantity * position.entryPrice) + (qtyInput * currentPrice)) / newQty;
             setPosition({ ...position, quantity: newQty, entryPrice: newAvg });
          }
      } else {
          setPosition({
              id: crypto.randomUUID(),
              symbol,
              quantity: qtyInput,
              entryPrice: currentPrice,
              currentPrice,
              pl: 0
          });
      }
  };

  const handleSell = () => {
    if (position) {
        // Se comprado e vender: Zera
        if (position.quantity > 0) {
           closePosition();
        } else {
           // Aumenta venda
           const newQty = position.quantity - qtyInput; // negativo
           // PMP na venda é similar
           const totalQ = Math.abs(position.quantity) + qtyInput;
           const newAvg = ((Math.abs(position.quantity) * position.entryPrice) + (qtyInput * currentPrice)) / totalQ;
           setPosition({ ...position, quantity: newQty, entryPrice: newAvg });
        }
    } else {
        setPosition({
            id: crypto.randomUUID(),
            symbol,
            quantity: -qtyInput, // Short
            entryPrice: currentPrice,
            currentPrice,
            pl: 0
        });
    }
  };

  const closePosition = () => {
      if (!position) return;
      setDayPL(prev => prev + position.pl);
      setPosition(null);
  };

  const zerar = () => closePosition();

  // Book Visual Simples
  const bookBuy = Array.from({length: 5}, (_, i) => ({ price: currentPrice - 5 * (i+1), qty: Math.floor(Math.random() * 50) + 1 }));
  const bookSell = Array.from({length: 5}, (_, i) => ({ price: currentPrice + 5 * (i+1), qty: Math.floor(Math.random() * 50) + 1 })).reverse();

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col lg:flex-row gap-4 p-2">
        
        {/* --- CHART AREA --- */}
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col relative overflow-hidden">
            <div className="flex justify-between items-center mb-4 z-10">
                <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-white tracking-wider">{symbol}</h2>
                    <div className={`px-2 py-1 rounded text-xs font-bold ${marketStatus === 'OPEN' ? 'bg-emerald-500/20 text-emerald-400 animate-pulse' : 'bg-rose-500/20 text-rose-400'}`}>
                        {marketStatus === 'OPEN' ? 'MERCADO ABERTO' : 'FECHADO'}
                    </div>
                </div>
                <div className="text-right">
                     <div className="text-3xl font-mono font-bold text-white">{currentPrice.toFixed(0)}</div>
                     <div className="text-xs text-slate-500">Mini Índice Futuro (pts)</div>
                </div>
            </div>

            <div className="flex-1 w-full min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorTrade" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <YAxis 
                            domain={['auto', 'auto']} 
                            orientation="right" 
                            tick={{fill: '#64748b', fontSize: 11}} 
                            axisLine={false}
                            tickLine={false}
                        />
                        <ReferenceLine y={position?.entryPrice} stroke="#eab308" strokeDasharray="3 3" label={{ value: 'Entrada', fill: '#eab308', fontSize: 10, position: 'left' }} />
                        <Area 
                            type="step" 
                            dataKey="value" 
                            stroke="#3b82f6" 
                            strokeWidth={2} 
                            fill="url(#colorTrade)" 
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* P/L Floating Badge */}
            <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur border border-slate-700 p-4 rounded-lg">
                <p className="text-xs text-slate-400 uppercase mb-1">Resultado do Dia</p>
                <p className={`text-xl font-bold ${dayPL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    R$ {dayPL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
            </div>
        </div>

        {/* --- TRADING PANEL (BOLETA) --- */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
            
            {/* BOOK DE OFERTAS */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex-1 max-h-[40%] flex flex-col">
                <h3 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center">
                    <Activity className="w-3 h-3 mr-1" /> Book de Ofertas
                </h3>
                <div className="flex-1 text-xs font-mono overflow-hidden flex flex-col justify-center">
                    {/* Venda */}
                    <div className="flex flex-col-reverse">
                        {bookSell.map((ord, i) => (
                            <div key={i} className="flex justify-between py-0.5 text-rose-400 hover:bg-slate-800 cursor-pointer">
                                <span>{ord.qty}</span>
                                <span>{ord.price}</span>
                            </div>
                        ))}
                    </div>
                    {/* Spread */}
                    <div className="border-y border-slate-700 my-1 py-1 text-center text-slate-500 text-[10px]">
                        Spread: 5 pts
                    </div>
                    {/* Compra */}
                    <div>
                        {bookBuy.map((ord, i) => (
                            <div key={i} className="flex justify-between py-0.5 text-emerald-400 hover:bg-slate-800 cursor-pointer">
                                <span>{ord.qty}</span>
                                <span>{ord.price}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CONTROLS */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                <div>
                    <label className="text-xs text-slate-400 block mb-1">Quantidade (Contratos)</label>
                    <div className="flex items-center bg-slate-800 rounded border border-slate-700">
                         <button onClick={() => setQtyInput(Math.max(1, qtyInput - 1))} className="px-3 py-2 text-slate-300 hover:bg-slate-700">-</button>
                         <input 
                            type="number" 
                            value={qtyInput} 
                            onChange={(e) => setQtyInput(Number(e.target.value))}
                            className="w-full bg-transparent text-center text-white font-bold focus:outline-none"
                         />
                         <button onClick={() => setQtyInput(qtyInput + 1)} className="px-3 py-2 text-slate-300 hover:bg-slate-700">+</button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <button 
                        onClick={handleBuy}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-lg font-bold shadow-lg shadow-emerald-900/20 flex flex-col items-center transition-transform active:scale-95"
                    >
                        <span className="text-xs uppercase opacity-80 mb-1">Comprar Mercado</span>
                        <span className="text-lg">{currentPrice}</span>
                    </button>
                    <button 
                        onClick={handleSell}
                        className="bg-rose-600 hover:bg-rose-500 text-white py-4 rounded-lg font-bold shadow-lg shadow-rose-900/20 flex flex-col items-center transition-transform active:scale-95"
                    >
                        <span className="text-xs uppercase opacity-80 mb-1">Vender Mercado</span>
                        <span className="text-lg">{currentPrice}</span>
                    </button>
                </div>

                <button 
                    onClick={zerar}
                    disabled={!position}
                    className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-30 disabled:cursor-not-allowed text-slate-900 py-3 rounded-lg font-bold flex items-center justify-center uppercase tracking-wider transition-colors"
                >
                    <XCircle className="w-5 h-5 mr-2" /> Zerar Posição
                </button>
            </div>

            {/* POSIÇÃO ATUAL */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex-1">
                <div className="flex justify-between items-center mb-2">
                     <h3 className="text-xs font-bold text-slate-400 uppercase">Posição Aberta</h3>
                     {position && (
                         <span className={`text-xs font-bold px-2 py-0.5 rounded ${position.quantity > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                             {position.quantity > 0 ? 'COMPRADO' : 'VENDIDO'}
                         </span>
                     )}
                </div>
                
                {position ? (
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Qtd:</span>
                            <span className="text-white font-mono">{Math.abs(position.quantity)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Médio:</span>
                            <span className="text-white font-mono">{position.entryPrice.toFixed(0)}</span>
                        </div>
                        <div className="pt-2 border-t border-slate-700">
                             <div className="flex justify-between items-end">
                                 <span className="text-xs text-slate-400">Lucro/Prejuízo</span>
                                 <span className={`text-2xl font-bold font-mono ${position.pl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                     R$ {position.pl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                 </span>
                             </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600">
                        <Crosshair className="w-8 h-8 mb-2 opacity-20" />
                        <p className="text-xs">Nenhuma posição aberta</p>
                    </div>
                )}
            </div>

        </div>
    </div>
  );
};

export default DayTrade;
