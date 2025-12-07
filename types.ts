export interface DonationProgram {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  donorCount: number;
  imageUrl: string;
}

export interface Transaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
}

export interface FinancialSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  chartData: { day: string; amount: number }[];
}

export enum ScreenName {
  HOME = 'HOME',
  DONATIONS = 'DONATIONS',
  REPORTS = 'REPORTS',
  PROFILE = 'PROFILE',
  PAYMENT = 'PAYMENT',
  CHAT = 'CHAT',
  PRAYER_TIMES = 'PRAYER_TIMES'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}