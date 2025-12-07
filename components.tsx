import React from 'react';
import { Home, Heart, FileText, User, ChevronLeft, ArrowRight } from 'lucide-react';
import { ScreenName } from './types';

// --- Utility Components ---

export const ProgressBar: React.FC<{ current: number; total: number; colorClass?: string }> = ({ current, total, colorClass = "bg-emerald-500" }) => {
  const percentage = Math.min(100, Math.max(0, (current / total) * 100));
  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
      <div 
        className={`h-2.5 rounded-full transition-all duration-500 ${colorClass}`} 
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
  );
};

export const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// --- Layout Components ---

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, showBack, onBack, rightAction }) => (
  <div className="sticky top-0 z-50 bg-white shadow-sm px-4 py-4 flex items-center justify-between">
    <div className="flex items-center gap-3">
      {showBack && (
        <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded-full">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
      )}
      <h1 className="text-lg font-bold text-gray-800 line-clamp-1">{title}</h1>
    </div>
    {rightAction && <div>{rightAction}</div>}
  </div>
);

interface BottomNavProps {
  activeTab: ScreenName;
  onTabChange: (tab: ScreenName) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const navItems = [
    { id: ScreenName.HOME, label: 'Beranda', icon: Home },
    { id: ScreenName.DONATIONS, label: 'Donasi', icon: Heart },
    { id: ScreenName.REPORTS, label: 'Laporan', icon: FileText },
    { id: ScreenName.PROFILE, label: 'Akun', icon: User }, // Profile usually acts as account/settings/chat entry
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe pt-2 px-6 pb-2 z-50">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
                isActive ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// --- Widget Components ---

export const ActionButton: React.FC<{ onClick?: () => void; children: React.ReactNode; className?: string, variant?: 'primary' | 'outline' }> = ({ onClick, children, className = '', variant = 'primary' }) => {
  const baseStyle = "w-full py-3 rounded-xl font-semibold transition-all active:scale-95 flex items-center justify-center gap-2";
  const styles = variant === 'primary' 
    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700" 
    : "bg-transparent border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50";
  
  return (
    <button onClick={onClick} className={`${baseStyle} ${styles} ${className}`}>
      {children}
    </button>
  );
};
