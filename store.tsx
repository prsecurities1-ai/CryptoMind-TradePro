import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserState, TradePosition, CryptoCoin, ChatMessage } from './types';

interface AppContextType {
  user: UserState;
  positions: TradePosition[];
  coins: CryptoCoin[];
  chatHistory: ChatMessage[];
  updateUser: (updates: Partial<UserState>) => void;
  addFunds: (amount: number, currency: 'USD' | 'INR') => void;
  openPosition: (position: TradePosition) => void;
  closePosition: (id: string, exitPrice: number) => void;
  setCoins: (coins: CryptoCoin[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  clearAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_USER: UserState = {
  username: '',
  apiKey: '',
  model: 'gemini-2.5-flash',
  balanceUSD: 0,
  balanceINR: 0,
  onboardingStep: 'username',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load from local storage or default
  const [user, setUser] = useState<UserState>(() => {
    const saved = localStorage.getItem('gemini_trade_user');
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [positions, setPositions] = useState<TradePosition[]>(() => {
    const saved = localStorage.getItem('gemini_trade_positions');
    return saved ? JSON.parse(saved) : [];
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('gemini_trade_chat');
    return saved ? JSON.parse(saved) : [{ 
      role: 'model', 
      text: 'Hello! I am your AI trading assistant. Ask me about market strategies, technical analysis, or specific coins.', 
      timestamp: Date.now() 
    }];
  });

  const [coins, setCoins] = useState<CryptoCoin[]>([]);

  useEffect(() => {
    localStorage.setItem('gemini_trade_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('gemini_trade_positions', JSON.stringify(positions));
  }, [positions]);

  useEffect(() => {
    localStorage.setItem('gemini_trade_chat', JSON.stringify(chatHistory));
  }, [chatHistory]);

  const updateUser = (updates: Partial<UserState>) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  const addFunds = (amount: number, currency: 'USD' | 'INR') => {
    setUser(prev => ({
      ...prev,
      balanceUSD: currency === 'USD' ? prev.balanceUSD + amount : prev.balanceUSD,
      balanceINR: currency === 'INR' ? prev.balanceINR + amount : prev.balanceINR,
    }));
  };

  const openPosition = (position: TradePosition) => {
    // Deduct margin from balance
    setUser(prev => ({
      ...prev,
      balanceUSD: prev.balanceUSD - position.amount
    }));
    setPositions(prev => [position, ...prev]);
  };

  const closePosition = (id: string, exitPrice: number) => {
    const position = positions.find(p => p.id === id);
    if (!position) return;

    let pnl = 0;
    const isLong = position.direction === 'LONG' || position.direction === 'CALL';
    const totalSize = position.amount * position.leverage;
    
    if (position.type === 'FUTURES') {
      const diff = isLong ? (exitPrice - position.entryPrice) : (position.entryPrice - exitPrice);
      const percentageDiff = diff / position.entryPrice;
      pnl = position.amount * percentageDiff * position.leverage;
    } else {
      // Options Logic
      const strike = position.strikePrice || 0;
      const quantity = totalSize / position.entryPrice; // entryPrice here effectively acts as the entry premium
      
      // Determine Option Type (Call vs Put)
      // Legacy support: direction might be CALL/PUT. New support: optionType is CALL/PUT.
      const isCall = position.optionType === 'CALL' || position.direction === 'CALL';
      
      // Calculate Intrinsic Value at Exit (Theoretical Current Premium)
      const intrinsicPerUnit = isCall 
        ? Math.max(0, exitPrice - strike)
        : Math.max(0, strike - exitPrice);
      
      // PnL Calculation
      // Long: (ExitPremium - EntryPremium) * Quantity
      // Short: (EntryPremium - ExitPremium) * Quantity
      
      // We assume exitPrice passed to this function is the Underlying Price.
      // We approximate Exit Premium as Intrinsic Value.
      const currentPremium = intrinsicPerUnit;
      const entryPremium = position.entryPrice;

      if (isLong) {
         pnl = (currentPremium - entryPremium) * quantity;
      } else {
         pnl = (entryPremium - currentPremium) * quantity;
      }
    }

    // Return margin + PNL to balance
    const returnedAmount = position.amount + pnl;

    setUser(prev => ({
      ...prev,
      balanceUSD: prev.balanceUSD + returnedAmount
    }));

    setPositions(prev => prev.filter(p => p.id !== id));
  };

  const addChatMessage = (message: ChatMessage) => {
    setChatHistory(prev => [...prev, message]);
  };

  const clearChat = () => {
    setChatHistory([]);
  };

  const clearAllData = () => {
    setUser(INITIAL_USER);
    setPositions([]);
    setChatHistory([{ 
      role: 'model', 
      text: 'Hello! I am your AI trading assistant. Ask me about market strategies, technical analysis, or specific coins.', 
      timestamp: Date.now() 
    }]);
    localStorage.removeItem('gemini_trade_user');
    localStorage.removeItem('gemini_trade_positions');
    localStorage.removeItem('gemini_trade_chat');
  };

  return (
    <AppContext.Provider value={{ 
      user, positions, coins, chatHistory,
      updateUser, addFunds, openPosition, closePosition, setCoins, addChatMessage, clearChat, clearAllData 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useStore must be used within AppProvider');
  return context;
};