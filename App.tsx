import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HashRouter, Routes, Route, useNavigate, Link, useLocation, useParams } from 'react-router-dom';
import { 
  Home, Search, User, TrendingUp, TrendingDown, Activity, 
  ArrowUpRight, Wallet, BrainCircuit, X,
  ChevronLeft, Menu, MessageSquare, Settings, LogOut, Send, RefreshCw, CheckCircle, AlertCircle,
  BarChart2, DollarSign, Layers, ArrowDown, ArrowUp, Info, Zap, Grid, Eye
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, AreaChart, Area } from 'recharts';
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { AppProvider, useStore } from './store';
import { getMarketData, analyzeCrypto, getCoinDetails } from './services/api';
import { CryptoCoin, TradePosition, AIAnalysis, ChatMessage } from './types';

// --- Shared Types & Helpers ---
const NAV_ITEMS = [
  { icon: <Home size={20} />, path: '/', label: 'Home' },
  { icon: <Activity size={20} />, path: '/trade', label: 'Trade' },
  { icon: <MessageSquare size={20} />, path: '/chat', label: 'Chat' },
  { icon: <User size={20} />, path: '/profile', label: 'Profile' },
];

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val);
};

// --- Layout & Navigation ---

const Sidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { user, updateUser } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    updateUser({ onboardingStep: 'username', apiKey: '', username: '' });
    onClose();
    navigate('/onboarding');
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 z-50 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div className={`fixed top-0 left-0 h-full w-72 bg-slate-900 border-r border-slate-700 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center h-16">
          <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            CryptoMind
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition">
            <X size={24} />
          </button>
        </div>
        <div className="p-4 space-y-2">
          {NAV_ITEMS.map((item) => (
             <Link 
               key={item.path}
               to={item.path} 
               onClick={onClose} 
               className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition group"
             >
               <span className="text-slate-400 group-hover:text-primary transition">{item.icon}</span> 
               <span className="font-medium">{item.label}</span>
             </Link>
          ))}
        </div>
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-800 bg-slate-900">
          <div className="flex items-center gap-3 p-3 mb-2 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="w-10 h-10 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-sm text-white truncate">{user.username}</p>
              <p className="text-xs text-success flex items-center gap-1">
                 <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></span> Online
              </p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 p-3 w-full rounded-xl hover:bg-red-500/10 text-red-400 hover:text-red-300 transition font-medium">
            <LogOut size={20} /> Logout
          </button>
        </div>
      </div>
    </>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, clearAllData } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (user.onboardingStep !== 'complete') {
      navigate('/onboarding', { replace: true });
    }
  }, [user.onboardingStep, navigate]);

  if (user.onboardingStep !== 'complete') return null;

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col">
       <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
       <header className="fixed top-0 w-full bg-surface/95 backdrop-blur-md border-b border-slate-700 h-16 flex items-center justify-between px-4 md:px-8 z-40 shadow-sm">
         <div className="flex items-center gap-4">
           <button onClick={() => setSidebarOpen(true)} className="md:hidden text-slate-300 hover:text-white p-1 active:scale-95 transition">
             <Menu size={24} />
           </button>
           <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold md:hidden">CM</div>
              <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                CryptoMind <span className="hidden md:inline text-slate-500 font-normal text-sm">Trade Pro</span>
              </h1>
           </div>
           <nav className="hidden md:flex items-center gap-1 ml-8">
              {NAV_ITEMS.map((item) => (
                <Link key={item.path} to={item.path} className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${location.pathname === item.path ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                  {item.icon} {item.label}
                </Link>
              ))}
           </nav>
         </div>
         <div className="flex items-center gap-3">
            <div className="bg-slate-800 px-4 py-2 rounded-xl border border-slate-700 text-sm font-mono text-white flex items-center gap-2 shadow-inner">
              <Wallet size={16} className="text-success" />
              <span>${user.balanceUSD.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
            </div>
            <Link to="/profile" className="hidden md:flex w-9 h-9 rounded-full bg-slate-700 items-center justify-center hover:bg-primary transition text-white">
               {user.username.charAt(0).toUpperCase()}
            </Link>
            <button onClick={() => {
              clearAllData();
              navigate('/onboarding');
            }} className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition font-medium text-sm">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
         </div>
       </header>
      <main className="flex-1 overflow-y-auto pt-16 pb-20 md:pb-0">
        <div className="animate-fade-in">{children}</div>
      </main>
      <nav className="fixed bottom-0 w-full bg-surface/95 backdrop-blur-lg border-t border-slate-700 flex justify-around p-2 md:hidden z-40 h-20 pb-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        {NAV_ITEMS.map((item) => (
          <Link key={item.path} to={item.path} className={`flex flex-col items-center justify-center w-16 h-full rounded-xl transition-all duration-200 active:scale-95 ${location.pathname === item.path ? 'text-primary' : 'text-slate-400 hover:text-slate-200'}`}>
            {item.icon}
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

// --- Trading Components ---

const OrderBook = ({ price }: { price: number }) => {
  const asks = useMemo(() => Array.from({length: 6}, (_, i) => ({
    price: price + (i + 1) * (price * 0.0002),
    size: Math.random() * 2.5 + 0.1,
    total: 0 
  })).reverse(), [price]);

  const bids = useMemo(() => Array.from({length: 6}, (_, i) => ({
    price: price - (i + 1) * (price * 0.0002),
    size: Math.random() * 2.5 + 0.1,
    total: 0
  })), [price]);

  const maxSize = Math.max(...asks.map(a => a.size), ...bids.map(b => b.size));

  return (
    <div className="text-[10px] md:text-xs font-mono">
       <div className="grid grid-cols-3 text-slate-500 mb-1 px-1">
          <span>Price</span>
          <span className="text-right">Amount</span>
          <span className="text-right">Total</span>
       </div>
       <div className="space-y-0.5">
          {asks.map((ask, i) => (
             <div key={i} className="grid grid-cols-3 relative px-1 py-0.5 hover:bg-slate-800 cursor-pointer">
                <span className="text-danger z-10">{ask.price.toFixed(2)}</span>
                <span className="text-right text-slate-300 z-10">{ask.size.toFixed(3)}</span>
                <span className="text-right text-slate-400 z-10">{(ask.size * ask.price).toLocaleString()}</span>
                <div className="absolute right-0 top-0 bottom-0 bg-danger/10" style={{ width: `${(ask.size / maxSize) * 100}%` }}></div>
             </div>
          ))}
          <div className="py-2 text-center font-bold text-lg text-white border-y border-slate-700 my-1 bg-slate-800/50">
             ${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
             <span className="text-[10px] text-slate-400 ml-2 font-normal">Mark Price</span>
          </div>
          {bids.map((bid, i) => (
             <div key={i} className="grid grid-cols-3 relative px-1 py-0.5 hover:bg-slate-800 cursor-pointer">
                <span className="text-success z-10">{bid.price.toFixed(2)}</span>
                <span className="text-right text-slate-300 z-10">{bid.size.toFixed(3)}</span>
                <span className="text-right text-slate-400 z-10">{(bid.size * bid.price).toLocaleString()}</span>
                <div className="absolute right-0 top-0 bottom-0 bg-success/10" style={{ width: `${(bid.size / maxSize) * 100}%` }}></div>
             </div>
          ))}
       </div>
    </div>
  );
};

const FuturesScreen = ({ coin, onClose }: { coin: CryptoCoin, onClose: () => void }) => {
  const { user, openPosition, positions } = useStore();
  const [leverage, setLeverage] = useState(5);
  const [amount, setAmount] = useState<number>(0); // Margin
  const [lotSize, setLotSize] = useState<number>(0); // Units
  const [side, setSide] = useState<'LONG' | 'SHORT'>('LONG');
  
  // Mock Real-time chart data
  const chartData = useMemo(() => {
    let price = coin.current_price;
    return Array.from({length: 40}, (_, i) => {
        price = price * (1 + (Math.random() - 0.5) * 0.005);
        return { time: i, price };
    });
  }, [coin]);

  const activePosition = positions.find(p => p.coinId === coin.id && p.type === 'FUTURES');

  const handleTrade = () => {
     if (amount <= 0 || amount > user.balanceUSD) return;
     openPosition({
        id: Date.now().toString(),
        coinId: coin.id,
        coinSymbol: coin.symbol,
        type: 'FUTURES',
        direction: side,
        entryPrice: coin.current_price,
        amount,
        leverage,
        timestamp: Date.now(),
        status: 'OPEN'
     });
     onClose(); // Or stay on screen and show toast
  };

  const handleAmountChange = (val: number) => {
    setAmount(val);
    setLotSize((val * leverage) / coin.current_price);
  };

  const handleLotSizeChange = (val: number) => {
    setLotSize(val);
    setAmount((val * coin.current_price) / leverage);
  };

  // Recalculate derived values when leverage changes to keep Margin constant
  useEffect(() => {
     setLotSize((amount * leverage) / coin.current_price);
  }, [leverage]);

  return (
    <div className="fixed inset-0 bg-background z-[60] flex flex-col md:flex-row overflow-y-auto md:overflow-hidden animate-fade-in">
       {/* Header */}
       <div className="md:hidden flex items-center justify-between p-4 bg-surface border-b border-slate-700 sticky top-0 z-20">
          <div className="flex items-center gap-2">
             <button onClick={onClose}><ChevronLeft size={24} className="text-slate-400"/></button>
             <div>
                <h2 className="font-bold text-white text-lg">{coin.symbol.toUpperCase()}/USD</h2>
                <span className="text-xs text-slate-400 bg-slate-800 px-1 rounded">Perpetual</span>
             </div>
          </div>
          <div className={`font-mono font-bold ${coin.price_change_percentage_24h >= 0 ? 'text-success' : 'text-danger'}`}>
             ${coin.current_price.toLocaleString()}
          </div>
       </div>

       {/* Main Chart Area */}
       <div className="flex flex-col bg-background relative border-r border-slate-800 md:flex-1 md:h-full h-[350px] shrink-0">
           <div className="hidden md:flex items-center justify-between p-4 border-b border-slate-700 bg-surface">
              <div className="flex items-center gap-4">
                 <button onClick={onClose} className="hover:bg-slate-700 p-1 rounded"><ChevronLeft /></button>
                 <div className="flex items-center gap-2">
                    <img src={coin.image} className="w-6 h-6 rounded-full"/>
                    <h1 className="text-xl font-bold text-white">{coin.symbol.toUpperCase()} Perpetual</h1>
                 </div>
              </div>
              <div className="flex gap-6 text-sm">
                 <div>
                    <span className="block text-slate-400 text-xs">Mark Price</span>
                    <span className={`font-mono font-bold ${coin.price_change_percentage_24h >= 0 ? 'text-success' : 'text-danger'}`}>
                        ${coin.current_price.toLocaleString()}
                    </span>
                 </div>
                 <div>
                    <span className="block text-slate-400 text-xs">24h Change</span>
                    <span className={coin.price_change_percentage_24h >= 0 ? 'text-success' : 'text-danger'}>
                        {coin.price_change_percentage_24h.toFixed(2)}%
                    </span>
                 </div>
                 <div>
                    <span className="block text-slate-400 text-xs">24h Volume</span>
                    <span className="text-slate-200">{(coin.total_volume / 1000000).toFixed(2)}M</span>
                 </div>
              </div>
           </div>
           
           <div className="flex-1 p-4 h-full relative">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" hide />
                    <YAxis domain={['auto', 'auto']} hide />
                    <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px'}} itemStyle={{color: '#fff'}} formatter={(val: number) => val.toFixed(2)} />
                    <Area type="monotone" dataKey="price" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
           
           {/* Active Position Banner (Mobile/Desktop) */}
           {activePosition && (
              <div className="bg-slate-800 p-3 mx-4 mb-4 rounded-xl border border-slate-700 flex justify-between items-center shadow-lg">
                 <div>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded mr-2 ${activePosition.direction === 'LONG' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                        {activePosition.direction} {activePosition.leverage}x
                    </span>
                    <span className="text-white text-sm font-mono">${activePosition.amount}</span>
                 </div>
                 <div className="text-right">
                    <span className="block text-[10px] text-slate-400">Entry: {activePosition.entryPrice}</span>
                 </div>
              </div>
           )}
       </div>

       {/* Order Interface */}
       <div className="w-full md:w-[320px] bg-surface border-l border-slate-700 flex flex-col shrink-0 md:h-full">
           {/* Order Book Section */}
           <div className="p-3 border-b border-slate-700 h-[250px] md:flex-1 md:h-auto overflow-hidden">
               <div className="text-xs font-bold text-slate-400 mb-2 flex justify-between">
                  <span>Order Book</span>
                  <span>Size (USD)</span>
               </div>
               <OrderBook price={coin.current_price} />
           </div>

           {/* Trade Controls */}
           <div className="p-4 space-y-4 bg-slate-900/50">
               <div className="flex p-1 bg-slate-800 rounded-lg">
                  <button onClick={() => setSide('LONG')} className={`flex-1 py-2 rounded font-bold text-sm transition ${side === 'LONG' ? 'bg-success text-white shadow' : 'text-slate-400 hover:text-white'}`}>Long</button>
                  <button onClick={() => setSide('SHORT')} className={`flex-1 py-2 rounded font-bold text-sm transition ${side === 'SHORT' ? 'bg-danger text-white shadow' : 'text-slate-400 hover:text-white'}`}>Short</button>
               </div>
               
               <div className="space-y-2">
                   <div className="flex justify-between text-xs text-slate-400">
                      <span>Leverage</span>
                      <span className="text-white font-mono">{leverage}x</span>
                   </div>
                   <input type="range" min="1" max="20" step="1" value={leverage} onChange={e => setLeverage(Number(e.target.value))} className="w-full accent-primary h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                   <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                      <span>1x</span><span>10x</span><span>20x</span>
                   </div>
               </div>

               <div className="grid grid-cols-2 gap-3">
                   <div className="space-y-1">
                       <label className="text-[10px] text-slate-400 uppercase font-bold">Margin (USD)</label>
                       <input 
                          type="number" 
                          value={amount || ''} 
                          onChange={e => handleAmountChange(Number(e.target.value))} 
                          className="w-full bg-slate-800 border border-slate-600 rounded-lg px-2 py-2 text-white font-mono text-sm focus:border-primary focus:outline-none" 
                          placeholder="0.00"
                       />
                   </div>
                   <div className="space-y-1">
                       <label className="text-[10px] text-slate-400 uppercase font-bold">Lot Size ({coin.symbol.toUpperCase()})</label>
                       <input 
                          type="number" 
                          value={lotSize ? parseFloat(lotSize.toFixed(4)) : ''} 
                          onChange={e => handleLotSizeChange(Number(e.target.value))} 
                          className="w-full bg-slate-800 border border-slate-600 rounded-lg px-2 py-2 text-white font-mono text-sm focus:border-primary focus:outline-none" 
                          placeholder="0.0000"
                       />
                   </div>
               </div>
               <div className="text-right text-[10px] text-slate-500">
                  Balance: ${user.balanceUSD.toFixed(0)}
               </div>

               <div className="bg-slate-800 p-3 rounded-lg space-y-1">
                   <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Position Size</span>
                      <span className="text-white font-mono">${(amount * leverage).toFixed(2)}</span>
                   </div>
                   <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Est. Liquidation</span>
                      <span className="text-orange-400 font-mono">
                         ${(side === 'LONG' ? coin.current_price * (1 - 1/leverage) : coin.current_price * (1 + 1/leverage)).toFixed(2)}
                      </span>
                   </div>
                   <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Fees (0.05%)</span>
                      <span className="text-slate-400 font-mono">${(amount * leverage * 0.0005).toFixed(2)}</span>
                   </div>
               </div>

               <button 
                  onClick={handleTrade}
                  disabled={amount <= 0 || amount > user.balanceUSD}
                  className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition active:scale-95 flex items-center justify-center gap-2 ${side === 'LONG' ? 'bg-success hover:bg-green-600 shadow-green-900/20' : 'bg-danger hover:bg-red-600 shadow-red-900/20'}`}
               >
                  {side === 'LONG' ? <TrendingUp size={18}/> : <TrendingDown size={18}/>}
                  {side === 'LONG' ? 'Buy / Long' : 'Sell / Short'}
               </button>
           </div>
       </div>
    </div>
  );
};

const OptionChainScreen = ({ coin, onClose }: { coin: CryptoCoin, onClose: () => void }) => {
  const { openPosition, user } = useStore();
  const [selectedExpiry, setSelectedExpiry] = useState('28 SEP');
  const [selectedOption, setSelectedOption] = useState<any | null>(null);

  // View States
  const [viewMode, setViewMode] = useState<'LTP' | 'OI' | 'GREEKS'>('LTP');
  const [greeksSide, setGreeksSide] = useState<'CALL' | 'PUT'>('CALL');

  // Modal State
  const [lotSize, setLotSize] = useState(1);
  const [leverage, setLeverage] = useState(1);
  const [side, setSide] = useState<'LONG' | 'SHORT'>('LONG');

  // Reset modal state
  useEffect(() => {
    setLotSize(1);
    setLeverage(1);
    setSide('LONG');
  }, [selectedOption?.strike, selectedOption?.type]);

  // Generate Chain Data with Greeks
  const chainData = useMemo(() => {
    const step = coin.current_price > 1000 ? 100 : coin.current_price > 100 ? 10 : 0.5;
    const rounded = Math.floor(coin.current_price / step) * step;
    const strikes = [];
    
    for (let i = -8; i <= 8; i++) {
        const strike = rounded + (i * step);
        const dist = (coin.current_price - strike) / strike;
        const absDist = Math.abs(dist);
        
        // Mock Black-Scholes approximations
        const atmVol = 50; 
        const iv = atmVol + Math.pow(absDist * 10, 2); // Smile curve
        
        // Call Greeks
        const callDelta = 0.5 + (0.5 * Math.tanh(dist * 20));
        const callTheta = -1 * (coin.current_price * 0.005 * Math.exp(-absDist * 10));
        const callVega = coin.current_price * 0.002 * Math.exp(-absDist * 10);
        
        // Put Greeks
        const putDelta = callDelta - 1;
        const putTheta = callTheta; // Simplified
        const putVega = callVega;

        // Prices
        const callPrice = Math.max(0, coin.current_price - strike) + (strike * 0.02 * Math.exp(-absDist * 10));
        const putPrice = Math.max(0, strike - coin.current_price) + (strike * 0.02 * Math.exp(-absDist * 10));

        strikes.push({
            strike,
            call: { 
                price: callPrice, 
                oi: Math.floor(Math.random() * 50000), 
                vol: Math.floor(Math.random() * 10000),
                greeks: { delta: callDelta, theta: callTheta, vega: callVega, iv: iv }
            },
            put: { 
                price: putPrice, 
                oi: Math.floor(Math.random() * 50000), 
                vol: Math.floor(Math.random() * 10000),
                greeks: { delta: putDelta, theta: putTheta, vega: putVega, iv: iv }
            }
        });
    }
    return strikes;
  }, [coin.current_price]);

  const handleOrder = (type: 'CALL' | 'PUT', strike: number, premium: number) => {
    setSelectedOption({ type, strike, premium });
  };

  const confirmTrade = () => {
     if (!selectedOption) return;
     const totalContractValue = selectedOption.premium * 100 * lotSize;
     const requiredMargin = totalContractValue / leverage;
     if (requiredMargin > user.balanceUSD) return;

     openPosition({
        id: Date.now().toString(),
        coinId: coin.id,
        coinSymbol: coin.symbol,
        type: 'OPTIONS',
        direction: side,
        optionType: selectedOption.type,
        entryPrice: coin.current_price, // Used as underlying price reference
        amount: requiredMargin, // This is technically premium paid/received in simple model
        leverage: leverage,
        strikePrice: selectedOption.strike,
        premium: selectedOption.premium, // Store the actual premium per unit
        timestamp: Date.now(),
        status: 'OPEN'
     });
     setSelectedOption(null);
  };

  const totalPremium = selectedOption ? selectedOption.premium * 100 * lotSize : 0;
  const requiredMargin = selectedOption ? totalPremium / leverage : 0;
  
  // Breakeven analysis
  let breakEven = 0;
  if (selectedOption) {
      if (selectedOption.type === 'CALL') {
          breakEven = side === 'LONG' 
            ? selectedOption.strike + selectedOption.premium
            : selectedOption.strike + selectedOption.premium; // Short call BE is same point, but profitability flips
      } else {
          breakEven = side === 'LONG'
            ? selectedOption.strike - selectedOption.premium
            : selectedOption.strike - selectedOption.premium;
      }
  }

  return (
    <div className="fixed inset-0 bg-background z-[60] flex flex-col animate-fade-in">
        {/* Header */}
        <div className="bg-surface border-b border-slate-700 p-4 shadow-lg pb-2">
           <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                 <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded"><ChevronLeft size={24}/></button>
                 <div>
                    <h1 className="text-lg font-bold text-white flex items-center gap-2">
                       {coin.symbol.toUpperCase()} Chain
                    </h1>
                    <span className="text-[10px] text-slate-400 font-mono">${coin.current_price.toLocaleString()}</span>
                 </div>
              </div>
              <div className="flex bg-slate-800 rounded-lg p-1">
                  {['28 SEP', '05 OCT'].map(d => (
                      <button key={d} onClick={() => setSelectedExpiry(d)} className={`px-3 py-1 text-xs rounded font-medium transition ${selectedExpiry === d ? 'bg-primary text-white' : 'text-slate-400'}`}>{d}</button>
                  ))}
              </div>
           </div>
           
           {/* Main View Toggle */}
           <div className="flex bg-slate-900 p-1 rounded-xl mb-2 relative overflow-hidden">
               <div 
                 className="absolute top-1 bottom-1 bg-primary rounded-lg transition-all duration-300 ease-in-out opacity-20"
                 style={{ 
                     left: viewMode === 'LTP' ? '0.25rem' : viewMode === 'OI' ? '33.33%' : '66.66%', 
                     width: '32%' 
                 }}
               />
               {(['LTP', 'OI', 'GREEKS'] as const).map(m => (
                   <button 
                     key={m} 
                     onClick={() => setViewMode(m)} 
                     className={`flex-1 py-2 text-xs font-bold rounded-lg transition z-10 ${viewMode === m ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
                   >
                     {m}
                   </button>
               ))}
           </div>

           {/* Table Headers */}
           <div className={`grid text-[10px] text-slate-500 font-bold uppercase tracking-wider text-center py-2 border-t border-slate-700/50 items-center ${
               viewMode === 'LTP' ? 'grid-cols-3' : 
               viewMode === 'OI' ? 'grid-cols-5' : 
               'grid-cols-[60px_1fr_1fr_1fr_1fr_1fr]'
           }`}>
               {viewMode === 'LTP' && (
                   <><div>Call LTP</div><div>Strike</div><div>Put LTP</div></>
               )}
               {viewMode === 'OI' && (
                   <><div>Call OI</div><div>LTP</div><div>Strike</div><div>LTP</div><div>Put OI</div></>
               )}
               {viewMode === 'GREEKS' && (
                   <>
                     <div>Strike</div>
                     <div>LTP</div>
                     <div>IV %</div>
                     <div>Delta</div>
                     <div>Theta</div>
                     <div>Vega</div>
                   </>
               )}
           </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto bg-slate-900/50">
            {/* Greeks View Side Toggle */}
            {viewMode === 'GREEKS' && (
                <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-800 p-2 flex justify-center">
                    <div className="flex bg-slate-800 rounded-lg p-0.5 w-48">
                        <button onClick={() => setGreeksSide('CALL')} className={`flex-1 py-1 text-xs font-bold rounded transition ${greeksSide === 'CALL' ? 'bg-success/20 text-success shadow' : 'text-slate-400'}`}>Calls</button>
                        <button onClick={() => setGreeksSide('PUT')} className={`flex-1 py-1 text-xs font-bold rounded transition ${greeksSide === 'PUT' ? 'bg-danger/20 text-danger shadow' : 'text-slate-400'}`}>Puts</button>
                    </div>
                </div>
            )}

            {chainData.map((row, i) => {
                const isAtm = Math.abs(row.strike - coin.current_price) < (coin.current_price * 0.005);
                const bgClass = isAtm ? 'bg-slate-800/80 ring-1 ring-slate-700 z-10' : 'hover:bg-slate-800/30';
                
                return (
                    <div key={i} className={`text-xs border-b border-slate-800/50 transition-colors ${bgClass} ${
                        viewMode === 'GREEKS' ? 'grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr]' : 
                        viewMode === 'OI' ? 'grid grid-cols-5' : 'grid grid-cols-3'
                    } py-3 items-center text-center`}>
                        
                        {/* --- LTP VIEW --- */}
                        {viewMode === 'LTP' && (
                            <>
                                <div onClick={() => handleOrder('CALL', row.strike, row.call.price)} className="cursor-pointer group">
                                    <span className="text-success font-mono font-bold group-hover:bg-success/10 px-2 py-1 rounded transition">${row.call.price.toFixed(2)}</span>
                                </div>
                                <div className="font-bold text-white font-mono bg-slate-800 py-0.5 rounded border border-slate-700 mx-2">{row.strike}</div>
                                <div onClick={() => handleOrder('PUT', row.strike, row.put.price)} className="cursor-pointer group">
                                    <span className="text-danger font-mono font-bold group-hover:bg-danger/10 px-2 py-1 rounded transition">${row.put.price.toFixed(2)}</span>
                                </div>
                            </>
                        )}

                        {/* --- OI VIEW --- */}
                        {viewMode === 'OI' && (
                            <>
                                <div className="text-slate-400 font-mono text-[10px]">{(row.call.oi/1000).toFixed(1)}K</div>
                                <div onClick={() => handleOrder('CALL', row.strike, row.call.price)} className="text-success cursor-pointer font-bold">${row.call.price.toFixed(2)}</div>
                                <div className="font-bold text-white font-mono bg-slate-800 py-0.5 rounded border border-slate-700 mx-1">{row.strike}</div>
                                <div onClick={() => handleOrder('PUT', row.strike, row.put.price)} className="text-danger cursor-pointer font-bold">${row.put.price.toFixed(2)}</div>
                                <div className="text-slate-400 font-mono text-[10px]">{(row.put.oi/1000).toFixed(1)}K</div>
                            </>
                        )}

                        {/* --- GREEKS VIEW --- */}
                        {viewMode === 'GREEKS' && (
                            <>
                                <div className="font-bold text-white font-mono bg-slate-800 py-1 border-r border-slate-700 sticky left-0 z-10">{row.strike}</div>
                                {greeksSide === 'CALL' ? (
                                    <>
                                        <div onClick={() => handleOrder('CALL', row.strike, row.call.price)} className="text-success cursor-pointer font-bold hover:underline">${row.call.price.toFixed(2)}</div>
                                        <div className="text-slate-400">{row.call.greeks.iv.toFixed(1)}%</div>
                                        <div className="text-slate-300">{row.call.greeks.delta.toFixed(2)}</div>
                                        <div className="text-slate-500">{row.call.greeks.theta.toFixed(2)}</div>
                                        <div className="text-slate-500">{row.call.greeks.vega.toFixed(2)}</div>
                                    </>
                                ) : (
                                    <>
                                        <div onClick={() => handleOrder('PUT', row.strike, row.put.price)} className="text-danger cursor-pointer font-bold hover:underline">${row.put.price.toFixed(2)}</div>
                                        <div className="text-slate-400">{row.put.greeks.iv.toFixed(1)}%</div>
                                        <div className="text-slate-300">{row.put.greeks.delta.toFixed(2)}</div>
                                        <div className="text-slate-500">{row.put.greeks.theta.toFixed(2)}</div>
                                        <div className="text-slate-500">{row.put.greeks.vega.toFixed(2)}</div>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                );
            })}
        </div>
        
        {/* Advanced Option Order Modal */}
        {selectedOption && (
            <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedOption(null)}>
                <div className="bg-surface w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-scale-up" onClick={e => e.stopPropagation()}>
                    <div className="bg-slate-900 p-4 border-b border-slate-800 flex justify-between items-center">
                         <div>
                             <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                {selectedOption.type === 'CALL' ? <TrendingUp size={18} className="text-success"/> : <TrendingDown size={18} className="text-danger"/>}
                                {selectedOption.type} Option
                             </h3>
                             <p className="text-slate-400 text-xs">Strike ${selectedOption.strike} • Exp {selectedExpiry}</p>
                         </div>
                         <button onClick={() => setSelectedOption(null)} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="flex p-1 bg-slate-800 rounded-lg">
                           <button onClick={() => setSide('LONG')} className={`flex-1 py-2 rounded font-bold text-sm transition ${side === 'LONG' ? 'bg-success text-white shadow' : 'text-slate-400 hover:text-white'}`}>Long (Buy)</button>
                           <button onClick={() => setSide('SHORT')} className={`flex-1 py-2 rounded font-bold text-sm transition ${side === 'SHORT' ? 'bg-danger text-white shadow' : 'text-slate-400 hover:text-white'}`}>Short (Sell)</button>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                <div className="flex justify-between items-center mb-2">
                                   <label className="text-xs font-bold text-slate-400 uppercase">Lot Size</label>
                                   <span className="text-white font-mono font-bold">{lotSize}</span>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <button onClick={() => setLotSize(Math.max(1, lotSize - 1))} className="w-8 h-8 rounded bg-slate-700 text-white flex items-center justify-center hover:bg-slate-600">-</button>
                                    <input type="range" min="1" max="10" value={lotSize} onChange={e => setLotSize(Number(e.target.value))} className="flex-1 accent-primary h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                                    <button onClick={() => setLotSize(lotSize + 1)} className="w-8 h-8 rounded bg-slate-700 text-white flex items-center justify-center hover:bg-slate-600">+</button>
                                </div>
                            </div>
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                <div className="flex justify-between items-center mb-2">
                                   <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1"><Zap size={12} className="text-yellow-500"/> Leverage</label>
                                   <span className="text-yellow-400 font-mono font-bold">{leverage}x</span>
                                </div>
                                <input type="range" min="1" max="5" step="1" value={leverage} onChange={e => setLeverage(Number(e.target.value))} className="w-full accent-yellow-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                             <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                 <p className="text-[10px] text-slate-500 uppercase font-bold">Total Premium</p>
                                 <p className="text-slate-200 font-mono font-bold">${totalPremium.toFixed(2)}</p>
                             </div>
                             <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 relative overflow-hidden">
                                 <div className="absolute top-0 right-0 w-8 h-8 bg-primary/10 rounded-bl-xl"></div>
                                 <p className="text-[10px] text-primary uppercase font-bold">Margin</p>
                                 <p className="text-white font-mono font-bold text-lg">${requiredMargin.toFixed(2)}</p>
                             </div>
                             <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                 <p className="text-[10px] text-slate-500 uppercase font-bold">Break-Even</p>
                                 <p className="text-purple-300 font-mono font-bold">${breakEven.toFixed(2)}</p>
                             </div>
                             <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                 <p className="text-[10px] text-slate-500 uppercase font-bold">Balance</p>
                                 <p className="text-slate-400 font-mono">${user.balanceUSD.toFixed(0)}</p>
                             </div>
                        </div>
                        <button onClick={confirmTrade} disabled={requiredMargin > user.balanceUSD} className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition flex items-center justify-center gap-2 ${requiredMargin > user.balanceUSD ? 'bg-slate-700 cursor-not-allowed' : side === 'LONG' ? 'bg-success hover:bg-green-600 shadow-green-900/30' : 'bg-danger hover:bg-red-600 shadow-red-900/30'}`}>
                            {requiredMargin > user.balanceUSD ? 'Insufficient Funds' : side === 'LONG' ? 'Buy (Open Long)' : 'Sell (Open Short)'}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

// --- Screens ---

const Onboarding = () => {
  const { user, updateUser } = useStore();
  const navigate = useNavigate();
  const [input, setInput] = useState('');

  // Redirect if already completed
  useEffect(() => {
    if (user.onboardingStep === 'complete') {
      navigate('/', { replace: true });
    }
  }, [user.onboardingStep, navigate]);

  const handleSubmit = () => {
    if (!input.trim()) return;
    if (user.onboardingStep === 'username') {
      updateUser({ username: input, onboardingStep: 'api' });
      setInput('');
    }
  };

  // If complete, return null to avoid flash before redirect
  if (user.onboardingStep === 'complete') return null;

  if (user.onboardingStep === 'username') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white shadow-xl shadow-blue-900/20">
              <Activity size={48} />
            </div>
            <h1 className="text-4xl font-bold mb-2 text-white">CryptoMind</h1>
            <p className="text-slate-400">Master crypto trading with AI</p>
          </div>
          <div className="space-y-4 bg-surface p-6 rounded-2xl border border-slate-700 shadow-xl">
             <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 ml-1">Create Username</label>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="e.g. Satoshi"
                  autoFocus
                  className="w-full p-4 bg-slate-900 rounded-xl border border-slate-700 focus:border-primary focus:outline-none text-white text-lg placeholder:text-slate-600"
                />
             </div>
             <button
              onClick={handleSubmit}
              disabled={!input.trim()}
              className="w-full bg-primary hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition shadow-lg shadow-blue-900/50 mt-4"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <ApiSetupScreen />;
};

const ApiSetupScreen = () => {
  const { updateUser } = useStore();
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemini-2.5-flash');

  const handleSubmit = () => {
    if (!apiKey.trim()) return;
    updateUser({ apiKey, model, onboardingStep: 'complete' });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="w-full max-w-md space-y-6 animate-fade-in">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Connect Intelligence</h1>
          <p className="text-slate-400 text-sm mt-2">
            Enter your Google Gemini API key to enable AI features.
          </p>
        </div>
        
        <div className="bg-surface p-6 rounded-2xl border border-slate-700 shadow-xl space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300 ml-1">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full p-4 bg-slate-900 rounded-xl border border-slate-700 focus:border-primary focus:outline-none text-white font-mono text-sm"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300 ml-1">Model ID</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full p-4 bg-slate-900 rounded-xl border border-slate-700 focus:border-primary focus:outline-none text-white font-mono text-sm"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!apiKey.trim()}
            className="w-full bg-primary hover:bg-blue-600 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-blue-900/50"
          >
            Launch Dashboard
          </button>
        </div>
        
        <div className="text-center">
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:text-blue-400 transition hover:underline">
            Get a free API Key <ArrowUpRight size={12}/>
          </a>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { coins, setCoins } = useStore();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (coins.length === 0) {
      getMarketData().then(setCoins);
    }
  }, [coins.length, setCoins]);

  const filteredCoins = coins.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Search */}
      <div className="sticky top-0 z-30 pt-2 pb-2 bg-background/95 backdrop-blur md:static md:bg-transparent">
        <div className="relative group">
          <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-primary transition" size={20} />
          <input
            type="text"
            placeholder="Search coins (BTC, ETH...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 p-3.5 bg-surface rounded-2xl border border-slate-700 focus:border-primary focus:outline-none text-white shadow-sm transition-all"
          />
        </div>
      </div>

      {/* Tickers */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {coins.slice(0, 4).map(coin => (
           <div key={coin.id} onClick={() => navigate(`/coin/${coin.id}`)} className="bg-surface p-4 rounded-2xl border border-slate-700 hover:border-slate-500 cursor-pointer transition hover:bg-slate-800">
              <div className="flex justify-between items-start mb-2">
                 <img src={coin.image} className="w-6 h-6 rounded-full" alt={coin.symbol} />
                 <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${coin.price_change_percentage_24h >= 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                   {coin.price_change_percentage_24h.toFixed(1)}%
                 </span>
              </div>
              <span className="font-bold text-sm text-slate-400 block">{coin.symbol.toUpperCase()}</span>
              <div className="font-mono font-bold text-white text-lg">${coin.current_price.toLocaleString()}</div>
           </div>
        ))}
      </div>

      {/* List */}
      <div className="bg-surface rounded-3xl border border-slate-700 overflow-hidden shadow-lg">
        <div className="p-5 border-b border-slate-700 font-bold text-lg flex items-center justify-between bg-slate-800/30">
           <span className="text-white">Market</span>
           <span className="text-xs text-slate-400 font-normal bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">Ranked by Cap</span>
        </div>
        {filteredCoins.length === 0 ? (
           <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3">
             <div className="w-8 h-8 border-2 border-slate-600 border-t-primary rounded-full animate-spin"></div>
             {coins.length === 0 ? 'Connecting to Exchange...' : 'No coins found'}
           </div>
        ) : (
          filteredCoins.map(coin => (
            <div 
              key={coin.id}
              onClick={() => navigate(`/coin/${coin.id}`)}
              className="flex items-center justify-between p-4 border-b border-slate-700/50 hover:bg-slate-800/50 cursor-pointer active:bg-slate-700 transition-colors last:border-0"
            >
              <div className="flex items-center gap-4">
                <span className="text-slate-600 font-mono text-xs w-4 text-center hidden md:block">{coin.market_cap_rank}</span>
                <img src={coin.image} alt={coin.name} className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-bold text-white text-base">{coin.symbol.toUpperCase()}</p>
                  <p className="text-xs text-slate-400">{coin.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-white text-base font-medium">${coin.current_price.toLocaleString()}</p>
                <p className={`text-xs font-medium ${coin.price_change_percentage_24h >= 0 ? 'text-success' : 'text-danger'}`}>
                  {coin.price_change_percentage_24h >= 0 ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}%
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const TradeScreen = () => {
  const { positions, closePosition } = useStore();
  const [selectedPosition, setSelectedPosition] = useState<TradePosition | null>(null);
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    const updatePrices = async () => {
      const data = await getMarketData();
      const map: Record<string, number> = {};
      data.forEach(c => map[c.id] = c.current_price);
      setCurrentPrices(map);
    };
    updatePrices();
    const interval = setInterval(updatePrices, 10000); 
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto h-full">
      <h1 className="text-2xl font-bold text-white">Active Positions</h1>
      
      {positions.length === 0 ? (
         <div className="flex flex-col items-center justify-center h-64 bg-surface/50 rounded-2xl border border-slate-700 border-dashed">
            <Activity size={48} className="text-slate-600 mb-4" />
            <p className="text-slate-400">No active trades.</p>
            <Link to="/" className="text-primary mt-2 hover:underline">Go to Market</Link>
         </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {positions.map(pos => {
             const currentPrice = currentPrices[pos.coinId] || pos.entryPrice;
             let pnl = 0;
             const isLong = pos.direction === 'LONG' || pos.direction === 'CALL';
             
             if (pos.type === 'FUTURES') {
                const diffPercent = (isLong ? (currentPrice - pos.entryPrice) : (pos.entryPrice - currentPrice)) / pos.entryPrice;
                pnl = pos.amount * diffPercent * pos.leverage;
             } else {
                // Approximate PnL for display
                const strike = pos.strikePrice || 0;
                // Use entryPrice as 'premium paid' approximation for display PnL
                const isCall = pos.optionType === 'CALL' || pos.direction === 'CALL';
                const intrinsicPerUnit = isCall 
                    ? Math.max(0, currentPrice - strike) 
                    : Math.max(0, strike - currentPrice);
                
                const quantity = (pos.amount * pos.leverage) / pos.entryPrice;
                
                if (isLong) {
                   pnl = (intrinsicPerUnit - pos.entryPrice) * quantity;
                } else {
                   pnl = (pos.entryPrice - intrinsicPerUnit) * quantity;
                }
             }

             return (
               <div 
                 key={pos.id} 
                 onClick={() => setSelectedPosition(pos)}
                 className="bg-surface p-5 rounded-2xl border border-slate-700 active:scale-[0.99] transition-all cursor-pointer shadow-lg hover:shadow-xl hover:border-slate-500 relative overflow-hidden"
               >
                 <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl opacity-10 rounded-bl-full -mr-10 -mt-10 pointer-events-none ${pnl >= 0 ? 'from-success to-transparent' : 'from-danger to-transparent'}`}></div>
                 
                 <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold border ${isLong ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20'}`}>
                        {pos.direction.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg">{pos.coinSymbol.toUpperCase()}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">{pos.type}</span>
                          <span className="text-xs text-slate-400">
                             {pos.type === 'FUTURES' ? `${pos.leverage}x` : `${pos.optionType || pos.direction}`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right z-10">
                       <p className={`font-mono font-bold text-xl ${pnl >= 0 ? 'text-success' : 'text-danger'}`}>
                         {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}
                       </p>
                       <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">PnL (USD)</p>
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 mt-2 pt-3 border-t border-slate-700/50">
                    <div>
                      <span className="block text-[10px] text-slate-500 uppercase">Entry</span>
                      <span className="text-slate-200 font-mono">${pos.entryPrice.toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-500 uppercase">Current</span>
                      <span className="text-slate-200 font-mono">${currentPrice.toLocaleString()}</span>
                    </div>
                 </div>
               </div>
             );
          })}
        </div>
      )}

      {selectedPosition && (
        <PositionDetailModal 
          position={selectedPosition} 
          currentPrice={currentPrices[selectedPosition.coinId] || selectedPosition.entryPrice}
          onClose={() => setSelectedPosition(null)}
          onClosePosition={(price) => {
            closePosition(selectedPosition.id, price);
            setSelectedPosition(null);
          }}
        />
      )}
    </div>
  );
};

const PositionDetailModal = ({ position, currentPrice, onClose, onClosePosition }: any) => {
  const isLong = position.direction === 'LONG' || position.direction === 'CALL';
  let pnl = 0;
  
  if (position.type === 'FUTURES') {
     const diffPercent = (isLong ? (currentPrice - position.entryPrice) : (position.entryPrice - currentPrice)) / position.entryPrice;
     pnl = position.amount * diffPercent * position.leverage;
  } else {
     const strike = position.strikePrice || 0;
     const isCall = position.optionType === 'CALL' || position.direction === 'CALL';
     const intrinsicPerUnit = isCall
        ? Math.max(0, currentPrice - strike) 
        : Math.max(0, strike - currentPrice);
    
     const quantity = (position.amount * position.leverage) / position.entryPrice;
     
     if (isLong) {
        pnl = (intrinsicPerUnit - position.entryPrice) * quantity;
     } else {
        pnl = (position.entryPrice - intrinsicPerUnit) * quantity;
     }
  }
  
  const liqPrice = position.type === 'FUTURES' 
    ? (isLong ? position.entryPrice * (1 - 1/position.leverage) : position.entryPrice * (1 + 1/position.leverage))
    : null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-end md:items-center justify-center z-50 p-0 md:p-4 backdrop-blur-sm" onClick={onClose}>
       <div className="bg-surface w-full md:max-w-md md:rounded-2xl rounded-t-3xl border-t md:border border-slate-700 overflow-hidden shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
          <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900">
             <h3 className="font-bold text-white text-lg">Trade Details</h3>
             <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={20} /></button>
          </div>
          <div className="p-6 space-y-6">
             <div className="text-center py-2">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Unrealized PnL</p>
                <h2 className={`text-5xl font-mono font-bold tracking-tighter ${pnl >= 0 ? 'text-success' : 'text-danger'}`}>
                  {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}<span className="text-lg text-slate-500 ml-2 align-baseline">USD</span>
                </h2>
             </div>

             <div className="grid grid-cols-2 gap-3 bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                <div className="p-2">
                   <p className="text-[10px] text-slate-500 uppercase font-bold">Invested (Margin)</p>
                   <p className="text-white font-mono text-lg">${position.amount.toFixed(2)}</p>
                </div>
                <div className="p-2">
                   <p className="text-[10px] text-slate-500 uppercase font-bold">Total Size</p>
                   <p className="text-white font-mono text-lg">${(position.amount * position.leverage).toFixed(2)}</p>
                </div>
                <div className="p-2">
                   <p className="text-[10px] text-slate-500 uppercase font-bold">Entry Price</p>
                   <p className="text-slate-300 font-mono">${position.entryPrice.toLocaleString()}</p>
                </div>
                <div className="p-2">
                   <p className="text-[10px] text-slate-500 uppercase font-bold">Mark Price</p>
                   <p className="text-slate-300 font-mono">${currentPrice.toLocaleString()}</p>
                </div>
                {liqPrice && (
                  <div className="col-span-2 pt-3 mt-1 border-t border-slate-800 flex justify-between items-center">
                     <p className="text-xs text-orange-500 font-bold">Liquidation Price</p>
                     <p className="text-orange-400 font-mono font-bold">${liqPrice.toLocaleString()}</p>
                  </div>
                )}
             </div>

             <button 
               onClick={() => onClosePosition(currentPrice)}
               className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-xl transition border border-slate-600 hover:border-slate-500"
             >
               Close Position
             </button>
          </div>
       </div>
    </div>
  );
};

// --- Chat Screen with AI Trading Context ---

const ChatScreen = () => {
  const { user, chatHistory, addChatMessage, positions, coins, openPosition, closePosition } = useStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  
  // Helper for loading state of specific trade button
  const [executionId, setExecutionId] = useState<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  // Dynamic system instruction based on app state
  const systemInstruction = `
    You are an advanced crypto trading AI assistant named CryptoMind Agent.
    User: ${user.username}
    Capital Available: $${user.balanceUSD.toFixed(2)}
    
    Current Market Data (Top Coins):
    ${coins.map(c => `${c.name} (${c.symbol.toUpperCase()}): $${c.current_price}`).join('\n')}
    
    Current Open Positions:
    ${positions.length > 0 ? positions.map(p => `- ID:${p.id} ${p.direction} ${p.coinSymbol.toUpperCase()} ${p.type} Entry: $${p.entryPrice}`).join('\n') : "No open positions."}
    
    Your Goal:
    1. Analyze market conditions based on available data.
    2. Discuss trading strategies (Day trading, Swing trading, Hedging).
    3. If the user wants to trade, use the "propose_trade" tool. DO NOT confirm in text, just call the tool. The app will ask for confirmation.
    4. If the user wants to close a position, use "propose_close" tool.
    5. Be concise and professional.
  `;

  const tradeTools: FunctionDeclaration[] = [
    {
      name: "propose_trade",
      description: "Propose a new trade (Long/Short Futures or Call/Put Options). Note: Leverage is available for Options as well.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          symbol: { type: Type.STRING, description: "Coin symbol (e.g., BTC, ETH)" },
          type: { type: Type.STRING, enum: ["FUTURES", "OPTIONS"] },
          direction: { type: Type.STRING, enum: ["LONG", "SHORT", "CALL", "PUT"] },
          amount: { type: Type.NUMBER, description: "Investment amount in USD (Margin)" },
          leverage: { type: Type.NUMBER, description: "Leverage (1-20), default 1. Works for Options too." },
          strike: { type: Type.NUMBER, description: "Strike price for options" }
        },
        required: ["symbol", "type", "direction", "amount"]
      }
    },
    {
      name: "propose_close",
      description: "Propose closing an existing position.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          positionId: { type: Type.STRING, description: "The ID of the position to close" }
        },
        required: ["positionId"]
      }
    }
  ];

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    addChatMessage(userMsg);
    setInput('');
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: user.apiKey });
      
      const contextMessages = chatHistory.slice(-10).map(m => {
        if (m.text) return `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`;
        if (m.toolCall) return `AI proposed trade: ${m.toolCall.name}`;
        if (m.toolResponse) return `System: Trade execution result: ${JSON.stringify(m.toolResponse.result)}`;
        return '';
      }).join('\n');

      const response = await ai.models.generateContent({
        model: user.model,
        contents: [
            { role: 'user', parts: [{ text: systemInstruction }]},
            { role: 'user', parts: [{ text: `Conversation History:\n${contextMessages}\n\nUser Input: ${input}` }]}
        ],
        config: {
            tools: [{ functionDeclarations: tradeTools }]
        }
      });

      const call = response.functionCalls?.[0];
      
      if (call) {
         // AI wants to perform an action
         addChatMessage({
           role: 'model',
           toolCall: {
             id: call.id || 'unknown',
             name: call.name,
             args: call.args
           },
           timestamp: Date.now()
         });
      } else {
         // Standard text response
         const text = response.text || "I couldn't process that.";
         addChatMessage({ role: 'model', text, timestamp: Date.now() });
      }

    } catch (e) {
      addChatMessage({ role: 'model', text: "Error connecting to AI. Please check your API key.", timestamp: Date.now() });
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteTool = (msg: ChatMessage) => {
    if (!msg.toolCall) return;
    setExecutionId(msg.timestamp.toString()); 
    
    setTimeout(() => {
        let result = "Failed";
        const args = msg.toolCall!.args;
        
        if (msg.toolCall!.name === "propose_trade") {
            const coin = coins.find(c => c.symbol.toLowerCase() === args.symbol.toLowerCase());
            if (coin) {
                // Map AI directions to internal types
                let direction: any = args.direction;
                let optionType: any = undefined;

                if (args.type === 'OPTIONS') {
                   // AI usually proposes CALL or PUT
                   if (direction === 'CALL' || direction === 'PUT') {
                      optionType = direction;
                      direction = 'LONG'; // AI defaults to Buying options
                   } else {
                      // If AI specifies LONG/SHORT for options, we assume it's valid if tool allows,
                      // but typically for options we need to know type.
                      // Fallback: If AI says LONG/SHORT but we need CALL/PUT, we might fail or default.
                      // For now assuming AI uses CALL/PUT for options as per enum in tool.
                      // If user asks to "Short a Call", AI might send SHORT and CALL? 
                      // Current tool struct is one direction field.
                      // So we treat CALL/PUT as Long Call/Put.
                      // If we want AI to short, we need to update tool definition or prompt.
                      // Leaving AI behavior "as is" for now, just mapping legacy AI output to new struct.
                      optionType = 'CALL'; // Default fallback
                   }
                }

                openPosition({
                    id: Date.now().toString(),
                    coinId: coin.id,
                    coinSymbol: coin.symbol,
                    type: args.type,
                    direction: direction,
                    optionType: optionType,
                    entryPrice: coin.current_price,
                    amount: args.amount,
                    leverage: args.leverage || 1, 
                    strikePrice: args.strike || coin.current_price,
                    premium: args.type === 'OPTIONS' ? args.amount * 0.05 : 0, 
                    timestamp: Date.now(),
                    status: 'OPEN'
                });
                result = "Success: Position Opened";
            } else {
                result = "Error: Coin not found";
            }
        } else if (msg.toolCall!.name === "propose_close") {
            const pos = positions.find(p => p.id === args.positionId);
            if (pos) {
                const coin = coins.find(c => c.id === pos.coinId);
                const currentPrice = coin ? coin.current_price : pos.entryPrice;
                closePosition(pos.id, currentPrice);
                result = "Success: Position Closed";
            } else {
                result = "Error: Position not found";
            }
        }

        // Add system response to chat so AI knows what happened next turn (simulated)
        addChatMessage({
            role: 'model',
            toolResponse: {
                id: msg.toolCall!.id,
                name: msg.toolCall!.name,
                result: result
            },
            text: `✅ Action Confirmed: ${result}`,
            timestamp: Date.now()
        });
        setExecutionId(null);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-5rem)] max-w-4xl mx-auto">
      <div className="p-4 border-b border-slate-700 flex items-center gap-2 bg-surface/50 backdrop-blur sticky top-0 z-10">
        <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
           <BrainCircuit size={18} />
        </div>
        <div>
           <h2 className="font-bold text-white leading-tight">CryptoMind Strategy</h2>
           <p className="text-[10px] text-slate-400">Powered by {user.model}</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {chatHistory.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] md:max-w-[70%] ${
              msg.toolCall ? 'w-full md:w-80' : ''
            }`}>
              
              {/* Standard Text Message */}
              {msg.text && (
                  <div className={`p-4 rounded-2xl shadow-sm ${
                    msg.role === 'user' 
                        ? 'bg-primary text-white rounded-br-none' 
                        : msg.toolResponse 
                            ? 'bg-green-900/20 border border-green-500/30 text-green-200'
                            : 'bg-surface border border-slate-700 text-slate-200 rounded-bl-none'
                  }`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    <p className={`text-[10px] mt-2 opacity-50 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </div>
              )}

              {/* Action Card (Tool Call) */}
              {msg.toolCall && !msg.toolResponse && (
                  <div className="bg-slate-800 border border-slate-600 rounded-xl overflow-hidden shadow-2xl mt-2 animate-slide-up">
                      <div className="bg-slate-900 p-3 border-b border-slate-700 flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                              <AlertCircle size={14} className="text-yellow-500"/> Trade Proposal
                          </span>
                      </div>
                      <div className="p-4 space-y-3">
                          {msg.toolCall.name === 'propose_trade' ? (
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                  <div className="text-slate-400">Symbol</div>
                                  <div className="text-white font-bold">{msg.toolCall.args.symbol}</div>
                                  <div className="text-slate-400">Action</div>
                                  <div className={`font-bold ${['LONG', 'CALL'].includes(msg.toolCall.args.direction) ? 'text-success' : 'text-danger'}`}>
                                      {msg.toolCall.args.direction}
                                  </div>
                                  <div className="text-slate-400">Type</div>
                                  <div className="text-white">{msg.toolCall.args.type}</div>
                                  <div className="text-slate-400">Amount</div>
                                  <div className="text-white font-mono">${msg.toolCall.args.amount}</div>
                                  {msg.toolCall.args.leverage > 1 && (
                                     <>
                                        <div className="text-slate-400">Leverage</div>
                                        <div className="text-yellow-400 font-bold">{msg.toolCall.args.leverage}x</div>
                                     </>
                                  )}
                              </div>
                          ) : (
                              <div className="text-sm text-slate-300">
                                  Close Position ID: <span className="font-mono text-white">{msg.toolCall.args.positionId}</span>
                              </div>
                          )}
                          
                          <button 
                             onClick={() => handleExecuteTool(msg)}
                             disabled={executionId === msg.timestamp.toString()}
                             className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2 mt-2"
                          >
                             {executionId === msg.timestamp.toString() ? <RefreshCw size={16} className="animate-spin"/> : <CheckCircle size={16}/>}
                             Confirm Execution
                          </button>
                      </div>
                  </div>
              )}

            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
             <div className="bg-surface border border-slate-700 p-4 rounded-2xl rounded-bl-none flex gap-2 items-center">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
             </div>
          </div>
        )}
        <div ref={bottomRef}></div>
      </div>

      <div className="p-4 bg-surface border-t border-slate-700">
         <div className="relative flex items-center">
            <input 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask strategies or 'Buy $500 BTC'..."
              className="w-full bg-slate-900 border border-slate-700 rounded-full pl-5 pr-12 py-3.5 focus:outline-none focus:border-primary text-white shadow-inner transition-colors focus:bg-slate-800"
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute right-2 p-2.5 bg-primary rounded-full text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-90"
            >
              <Send size={18} />
            </button>
         </div>
      </div>
    </div>
  );
};

const ProfileScreen = () => {
  const { user, addFunds } = useStore();
  const [fundAmount, setFundAmount] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  
  const handleAddFunds = () => {
    const val = Number(fundAmount);
    if (val > 0) {
      addFunds(val, currency);
      setFundAmount('');
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 flex items-center gap-6 shadow-lg">
         <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg ring-4 ring-slate-800">
            {user.username.charAt(0).toUpperCase()}
         </div>
         <div>
            <h1 className="text-2xl font-bold text-white">{user.username}</h1>
            <p className="text-slate-400 flex items-center gap-1.5 text-sm mt-1">
               <span className="w-2 h-2 bg-success rounded-full"></span> Pro Trader • Level 1
            </p>
         </div>
      </div>

      {/* Wallet Management */}
      <div className="bg-surface rounded-2xl border border-slate-700 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6 text-white border-b border-slate-700 pb-4">
          <Wallet className="text-primary" size={24} /> <h2 className="font-bold text-xl">Wallet & Funds</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700/50">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2 font-bold">Total Balance (USD)</p>
            <p className="text-3xl font-mono text-white tracking-tight">${user.balanceUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700/50">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2 font-bold">Total Balance (INR)</p>
            <p className="text-3xl font-mono text-white tracking-tight">₹{user.balanceINR.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
        
        <div className="bg-slate-800/30 p-5 rounded-2xl border border-slate-700/50">
          <label className="text-sm font-bold text-slate-300 mb-3 block">Top Up Paper Account</label>
          <div className="flex gap-3">
            <div className="relative flex-1">
               <span className="absolute left-4 top-3.5 text-slate-500">$</span>
               <input 
                type="number" 
                placeholder="10000" 
                value={fundAmount}
                onChange={e => setFundAmount(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-primary text-white font-mono"
              />
            </div>
            <select 
              value={currency} 
              onChange={e => setCurrency(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-4 text-white focus:outline-none font-bold"
            >
              <option value="USD">USD</option>
              <option value="INR">INR</option>
            </select>
            <button 
              onClick={handleAddFunds}
              className="bg-success hover:bg-green-600 text-white font-bold px-6 rounded-xl transition shadow-lg shadow-green-900/20"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Settings / Info */}
      <div className="bg-surface rounded-2xl border border-slate-700 p-6 space-y-4">
         <h3 className="font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-4"><Settings size={20} /> App Settings</h3>
         <div className="space-y-1">
             <div className="flex justify-between items-center p-3 hover:bg-slate-800 rounded-lg transition">
                <span className="text-slate-300">AI Model</span>
                <span className="text-slate-500 text-sm font-mono bg-slate-900 px-2 py-1 rounded">{user.model}</span>
             </div>
             <div className="flex justify-between items-center p-3 hover:bg-slate-800 rounded-lg transition">
                <span className="text-slate-300">Version</span>
                <span className="text-slate-500 text-sm">v1.2.0 (Beta)</span>
             </div>
         </div>
      </div>
    </div>
  );
};

// --- Coin Details ---

const CoinDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, coins } = useStore();
  const [coin, setCoin] = useState<CryptoCoin | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [error, setError] = useState<string>('');
  
  const [overlay, setOverlay] = useState<'FUTURES' | 'OPTIONS' | null>(null);

  useEffect(() => {
    if (!id) return;
    const existingCoin = coins.find(c => c.id === id);
    if (existingCoin) {
      setCoin(existingCoin);
    } else {
      getCoinDetails(id).then(c => {
        if (c) setCoin(c);
        else setError('Coin not found.');
      }).catch(() => setError('Failed to load coin data.'));
    }
  }, [id, coins]);

  useEffect(() => {
    if (coin && !analysis && !loadingAI && !error) {
      setLoadingAI(true);
      analyzeCrypto(coin.name, coin.current_price, coin.price_change_percentage_24h, user.apiKey, user.model)
        .then(setAnalysis)
        .finally(() => setLoadingAI(false));
    }
  }, [coin, user.apiKey, user.model, analysis, loadingAI, error]);

  if (error) return <div className="p-8 text-center"><p className="text-danger mb-4">{error}</p><button onClick={() => navigate('/')} className="text-primary">Return Home</button></div>;
  if (!coin) return <div className="p-8 text-center flex items-center justify-center h-full"><div className="animate-pulse text-xl font-bold text-slate-400">Loading Coin Data...</div></div>;

  const chartData = [
    { date: '00:00', price: coin.current_price * 0.95 },
    { date: '04:00', price: coin.current_price * 0.98 },
    { date: '08:00', price: coin.current_price * 0.96 },
    { date: '12:00', price: coin.current_price * 1.02 },
    { date: '16:00', price: coin.current_price * 1.01 },
    { date: '20:00', price: coin.current_price * 1.05 },
    { date: '24:00', price: coin.current_price },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6 pb-24 max-w-7xl mx-auto">
      <button onClick={() => navigate('/')} className="flex items-center gap-1 text-slate-400 hover:text-white mb-2">
        <ChevronLeft size={20} /> Back
      </button>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img src={coin.image} alt={coin.name} className="w-12 h-12 rounded-full bg-white p-1" />
          <div>
            <h1 className="text-2xl font-bold text-white">{coin.name}</h1>
            <p className="text-slate-400 font-mono">{coin.symbol.toUpperCase()}</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-mono text-white font-bold">${coin.current_price.toLocaleString()}</h2>
          <p className={`flex items-center justify-end gap-1 font-bold ${coin.price_change_percentage_24h >= 0 ? 'text-success' : 'text-danger'}`}>
             {coin.price_change_percentage_24h >= 0 ? <TrendingUp size={16}/> : <TrendingDown size={16}/>}
             {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
          </p>
        </div>
      </div>

      <div className="h-72 bg-surface rounded-2xl border border-slate-700 p-2 md:p-4 shadow-lg">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="date" hide />
            <YAxis domain={['auto', 'auto']} hide />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
            <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{r: 6, fill: '#3b82f6'}} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-surface rounded-2xl border border-slate-700 p-6 space-y-4 relative overflow-hidden shadow-lg">
        <div className="flex items-center gap-2 text-purple-400 mb-2 border-b border-slate-700 pb-2">
          <BrainCircuit size={20} />
          <h3 className="font-bold">Gemini 2.5 Market Analysis</h3>
        </div>
        {loadingAI ? (
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-slate-700 rounded w-full"></div>
            <div className="h-4 bg-slate-700 rounded w-5/6"></div>
            <div className="h-4 bg-slate-700 rounded w-4/6"></div>
          </div>
        ) : analysis ? (
          <>
            <p className="text-sm text-slate-300 leading-relaxed font-medium">{analysis.summary}</p>
            <div className="grid grid-cols-2 gap-4 mt-2">
               <div className="bg-slate-800/50 p-3 rounded-xl">
                  <p className="text-xs text-slate-400 mb-1">Sentiment Score</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full" style={{ width: `${analysis.sentimentScore}%`}}></div>
                    </div>
                    <span className="text-xs font-bold">{analysis.sentimentScore}/100</span>
                  </div>
               </div>
               <div className="bg-slate-800/50 p-3 rounded-xl">
                  <p className="text-xs text-slate-400 mb-1">Risk Rating</p>
                  <span className={`text-sm font-bold px-2 py-0.5 rounded ${analysis.riskRating === 'HIGH' ? 'bg-danger/20 text-danger' : analysis.riskRating === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-success/20 text-success'}`}>{analysis.riskRating}</span>
               </div>
            </div>
            <div className="bg-slate-800/80 p-3 rounded-xl text-xs border border-slate-700/50 flex gap-2">
               <span className="font-bold text-slate-400 shrink-0">Outlook:</span>
               <span className="text-slate-200">{analysis.outlook}</span>
            </div>
          </>
        ) : (
          <div className="text-sm text-red-300 bg-red-900/20 p-3 rounded-xl border border-red-900/50">Analysis unavailable. Please check API Key.</div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 fixed bottom-24 md:bottom-8 left-4 right-4 max-w-md mx-auto z-30 md:relative md:max-w-none md:mx-0">
        <button onClick={() => setOverlay('FUTURES')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-blue-900/50 transition transform active:scale-95">
          <Activity size={20} /> Futures
        </button>
        <button onClick={() => setOverlay('OPTIONS')} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-purple-900/50 transition transform active:scale-95">
          <ArrowUpRight size={20} /> Options
        </button>
      </div>

      {overlay === 'FUTURES' && <FuturesScreen coin={coin} onClose={() => setOverlay(null)} />}
      {overlay === 'OPTIONS' && <OptionChainScreen coin={coin} onClose={() => setOverlay(null)} />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/" element={<Layout><Dashboard /></Layout>} />
          <Route path="/trade" element={<Layout><TradeScreen /></Layout>} />
          <Route path="/chat" element={<Layout><ChatScreen /></Layout>} />
          <Route path="/profile" element={<Layout><ProfileScreen /></Layout>} />
          <Route path="/coin/:id" element={<Layout><CoinDetail /></Layout>} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}