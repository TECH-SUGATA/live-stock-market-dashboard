// Static company metadata used by search, compare, screener and heatmap.
// Prices are produced by useStockData; swap that hook for a real feed
// (e.g. the Flask /api/stocks routes) without touching these pages.
export const UNIVERSE = [
  { symbol: 'AAPL',  name: 'Apple Inc.',            sector: 'Technology',    base: 189.3, mcap: 2950, pe: 30.1, div: 0.5,  beta: 1.28 },
  { symbol: 'MSFT',  name: 'Microsoft Corp.',       sector: 'Technology',    base: 415.2, mcap: 3080, pe: 36.4, div: 0.7,  beta: 0.90 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.',         sector: 'Technology',    base: 175.5, mcap: 2180, pe: 25.3, div: 0.0,  beta: 1.05 },
  { symbol: 'AMZN',  name: 'Amazon.com Inc.',       sector: 'Consumer',      base: 192.1, mcap: 1990, pe: 58.2, div: 0.0,  beta: 1.15 },
  { symbol: 'TSLA',  name: 'Tesla Inc.',            sector: 'Consumer',      base: 248.9, mcap: 790,  pe: 62.7, div: 0.0,  beta: 2.01 },
  { symbol: 'NVDA',  name: 'NVIDIA Corp.',          sector: 'Technology',    base: 875.4, mcap: 2160, pe: 71.5, div: 0.03, beta: 1.68 },
  { symbol: 'META',  name: 'Meta Platforms Inc.',   sector: 'Technology',    base: 504.2, mcap: 1280, pe: 27.9, div: 0.4,  beta: 1.22 },
  { symbol: 'NFLX',  name: 'Netflix Inc.',          sector: 'Consumer',      base: 628.8, mcap: 272,  pe: 44.8, div: 0.0,  beta: 1.24 },
  { symbol: 'JPM',   name: 'JPMorgan Chase & Co.',  sector: 'Finance',       base: 198.5, mcap: 570,  pe: 11.9, div: 2.3,  beta: 1.10 },
  { symbol: 'V',     name: 'Visa Inc.',             sector: 'Finance',       base: 275.3, mcap: 560,  pe: 29.6, div: 0.8,  beta: 0.96 },
  { symbol: 'MA',    name: 'Mastercard Inc.',       sector: 'Finance',       base: 462.0, mcap: 430,  pe: 34.0, div: 0.6,  beta: 1.04 },
  { symbol: 'BAC',   name: 'Bank of America',       sector: 'Finance',       base: 38.4,  mcap: 300,  pe: 12.4, div: 2.5,  beta: 1.32 },
  { symbol: 'JNJ',   name: 'Johnson & Johnson',     sector: 'Healthcare',    base: 156.2, mcap: 376,  pe: 15.8, div: 3.0,  beta: 0.55 },
  { symbol: 'PFE',   name: 'Pfizer Inc.',           sector: 'Healthcare',    base: 27.6,  mcap: 156,  pe: 14.1, div: 5.9,  beta: 0.62 },
  { symbol: 'UNH',   name: 'UnitedHealth Group',    sector: 'Healthcare',    base: 492.5, mcap: 455,  pe: 21.3, div: 1.5,  beta: 0.60 },
  { symbol: 'LLY',   name: 'Eli Lilly and Co.',     sector: 'Healthcare',    base: 770.0, mcap: 730,  pe: 118.0,div: 0.6,  beta: 0.38 },
  { symbol: 'XOM',   name: 'Exxon Mobil Corp.',     sector: 'Energy',        base: 118.9, mcap: 470,  pe: 14.0, div: 3.3,  beta: 0.95 },
  { symbol: 'CVX',   name: 'Chevron Corp.',         sector: 'Energy',        base: 158.3, mcap: 292,  pe: 15.2, div: 4.0,  beta: 1.02 },
  { symbol: 'KO',    name: 'Coca-Cola Co.',         sector: 'Consumer',      base: 61.2,  mcap: 264,  pe: 24.5, div: 3.0,  beta: 0.58 },
  { symbol: 'WMT',   name: 'Walmart Inc.',          sector: 'Consumer',      base: 60.1,  mcap: 485,  pe: 28.7, div: 1.3,  beta: 0.52 },
  { symbol: 'DIS',   name: 'Walt Disney Co.',       sector: 'Consumer',      base: 111.4, mcap: 204,  pe: 70.4, div: 0.0,  beta: 1.40 },
  { symbol: 'AMD',   name: 'Advanced Micro Devices',sector: 'Technology',    base: 164.8, mcap: 266,  pe: 340.0,div: 0.0,  beta: 1.75 },
  { symbol: 'INTC',  name: 'Intel Corp.',           sector: 'Technology',    base: 43.9,  mcap: 185,  pe: 38.0, div: 1.1,  beta: 1.05 },
  { symbol: 'CRM',   name: 'Salesforce Inc.',       sector: 'Technology',    base: 301.5, mcap: 292,  pe: 56.3, div: 0.0,  beta: 1.30 },
]

export const SECTOR_COLORS = {
  Technology: '#6366f1',
  Finance:    '#06b6d4',
  Healthcare: '#10b981',
  Consumer:   '#f59e0b',
  Energy:     '#f43f5e',
}

export const SECTORS = Object.keys(SECTOR_COLORS)
export const BY_SYMBOL = Object.fromEntries(UNIVERSE.map((u) => [u.symbol, u]))
