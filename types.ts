export interface CryptoCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_1h_in_currency: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency: number;
  sparkline_in_7d?: { price: number[] };
}

export interface UserState {
  username: string;
  apiKey: string;
  model: string;
  balanceUSD: number;
  balanceINR: number;
  onboardingStep: 'username' | 'api' | 'complete';
}

export interface TradePosition {
  id: string;
  coinId: string;
  coinSymbol: string;
  type: 'FUTURES' | 'OPTIONS';
  direction: 'LONG' | 'SHORT' | 'CALL' | 'PUT';
  optionType?: 'CALL' | 'PUT'; // Added to distinguish option type when direction is LONG/SHORT
  entryPrice: number;
  amount: number; // In USD
  leverage: number; // 1 for options
  strikePrice?: number; // Options only
  expiry?: string; // Options only
  premium?: number; // Options only
  timestamp: number;
  status: 'OPEN' | 'CLOSED';
  pnl?: number;
}

export interface AIAnalysis {
  summary: string;
  sentimentScore: number; // 0-100
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH';
  outlook: string;
}

export interface ChartDataPoint {
  date: string;
  price: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text?: string;
  toolCall?: {
    id: string;
    name: string;
    args: any;
  };
  toolResponse?: {
    id: string;
    name: string;
    result: any;
  };
  timestamp: number;
}