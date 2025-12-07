import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, QrCode, Calendar, BookOpen, Wallet, 
  TrendingUp, TrendingDown, ChevronRight, Filter, Share2, MessageSquare, Send,
  MapPin, Sun, Moon, Sunrise, Clock, BellOff, RefreshCw, ChevronDown
} from 'lucide-react';
import { LineChart, Line, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';
import { DonationProgram, FinancialSummary, Transaction, ScreenName, ChatMessage } from './types';
import { ProgressBar, formatRupiah, Header, ActionButton } from './components';
import { initializeChat, sendMessageToGemini } from './services/gemini';
import { Chat } from '@google/genai';

// --- MOCK DATA ---

export const MOCK_PROGRAMS: DonationProgram[] = [
  {
    id: '1',
    title: 'Renovasi Kubah Masjid',
    description: 'Perbaikan struktur dan pengecatan ulang kubah agar lebih indah dan aman.',
    targetAmount: 150000000,
    currentAmount: 75500000,
    donorCount: 1513,
    imageUrl: 'https://picsum.photos/400/200?random=1'
  },
  {
    id: '2',
    title: 'Santunan Anak Yatim',
    description: 'Program rutin bulanan untuk membantu kebutuhan pendidikan dan pangan.',
    targetAmount: 20000000,
    currentAmount: 12500000,
    donorCount: 1300,
    imageUrl: 'https://picsum.photos/400/200?random=2'
  },
  {
    id: '3',
    title: 'Pengadaan Karpet Baru',
    description: 'Mengganti karpet ruang sholat utama yang sudah usang demi kenyamanan jamaah.',
    targetAmount: 45000000,
    currentAmount: 38250000,
    donorCount: 850,
    imageUrl: 'https://picsum.photos/400/200?random=3'
  }
];

export const MOCK_FINANCIALS: FinancialSummary = {
  totalBalance: 150450000,
  monthlyIncome: 25100000,
  monthlyExpense: 8200000,
  chartData: [
    { day: 'Sen', amount: 12000000 },
    { day: 'Sel', amount: 18000000 },
    { day: 'Rab', amount: 15000000 },
    { day: 'Kam', amount: 25000000 },
    { day: 'Jum', amount: 35000000 },
    { day: 'Sab', amount: 28000000 },
    { day: 'Min', amount: 45800000 },
  ]
};

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', title: 'Donasi Program Renovasi', date: '25 Okt', amount: 5000000, type: 'income', category: 'Donasi' },
  { id: '2', title: 'Pembayaran Listrik', date: '24 Okt', amount: 1200000, type: 'expense', category: 'Operasional' },
  { id: '3', title: 'Infaq Jumat', date: '23 Okt', amount: 3500000, type: 'income', category: 'Infaq' },
  { id: '4', title: 'Operasional Kebersihan', date: '22 Okt', amount: 800000, type: 'expense', category: 'Operasional' },
];

// --- SCREENS ---

interface ScreenProps {
  onNavigate: (screen: ScreenName, params?: any) => void;
}

export const HomeScreen: React.FC<ScreenProps> = ({ onNavigate }) => {
  return (
    <div className="pb-24">
      {/* Header Area */}
      <div className="bg-white p-6 pb-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="font-bold text-xl text-gray-900">Masjid An-Nabawi</h2>
            <p className="text-gray-500 text-sm font-medium">Parung Panjang</p>
          </div>
          <button className="p-2 relative">
            <Bell className="w-6 h-6 text-emerald-900" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
          </button>
        </div>

        {/* Real-Time Report Card */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-white shadow-xl mb-4 relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-slate-100">Laporan Real-Time</h3>
            </div>
            <p className="text-sm text-slate-300 mb-4">Total Saldo Kas Masjid</p>
            
            <div className="h-24 w-full mb-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_FINANCIALS.chartData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-between items-end border-t border-slate-700 pt-3 mt-1">
               <div>
                  <p className="text-xs text-slate-400 mb-1">Total Saldo</p>
                  <p className="font-bold text-xl">{formatRupiah(45800000)}</p>
               </div>
               <TrendingUp className="text-emerald-400 w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Monthly Financial Summary */}
        <div className="grid grid-cols-2 gap-3 mb-8">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                    <div className="bg-emerald-100 p-1.5 rounded-lg">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-500">Pemasukan</span>
                </div>
                <p className="font-bold text-gray-900">{formatRupiah(MOCK_FINANCIALS.monthlyIncome)}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                 <div className="flex items-center gap-2 mb-2">
                    <div className="bg-red-100 p-1.5 rounded-lg">
                        <TrendingDown className="w-4 h-4 text-red-500" />
                    </div>
                    <span className="text-xs font-medium text-gray-500">Pengeluaran</span>
                </div>
                <p className="font-bold text-gray-900">{formatRupiah(MOCK_FINANCIALS.monthlyExpense)}</p>
            </div>
        </div>

        {/* Quick Access */}
        <div className="mb-8">
            <h3 className="font-bold text-gray-800 mb-4">Akses Cepat</h3>
            <div className="grid grid-cols-4 gap-4">
                {[
                    { icon: QrCode, label: 'Infaq QRIS', color: 'bg-emerald-900', nav: ScreenName.PAYMENT },
                    { icon: Calendar, label: 'Jadwal Sholat', color: 'bg-emerald-600', nav: ScreenName.PRAYER_TIMES },
                    { icon: BookOpen, label: 'Kajian', color: 'bg-slate-800', nav: null },
                    { icon: Wallet, label: 'Laporan', color: 'bg-yellow-600', nav: ScreenName.REPORTS }
                ].map((item, idx) => (
                    <button key={idx} onClick={() => item.nav && onNavigate(item.nav)} className="flex flex-col items-center gap-2 group">
                        <div className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center shadow-lg group-active:scale-95 transition-transform`}>
                            <item.icon className="text-white w-7 h-7" />
                        </div>
                        <span className="text-xs font-medium text-center text-gray-700 leading-tight">{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
        
        {/* Active Donations */}
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">Program Donasi Aktif</h3>
                <button onClick={() => onNavigate(ScreenName.DONATIONS)} className="text-xs font-semibold text-emerald-600">Lihat Semua</button>
            </div>
            <div className="space-y-4">
                {MOCK_PROGRAMS.slice(0, 2).map((program) => (
                    <div key={program.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
                        <div className="h-32 bg-gray-200 relative">
                             <img src={program.imageUrl} alt={program.title} className="w-full h-full object-cover" />
                             <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4">
                                <div className="w-full">
                                    <h4 className="text-white font-bold mb-1">{program.title}</h4>
                                    <div className="flex justify-between text-xs text-gray-300 mb-2">
                                        <span>{formatRupiah(program.currentAmount)} / {formatRupiah(program.targetAmount)}</span>
                                    </div>
                                    <ProgressBar current={program.currentAmount} total={program.targetAmount} />
                                </div>
                             </div>
                        </div>
                        <div className="p-3 flex justify-between items-center bg-emerald-900/5 backdrop-blur-sm">
                             <div className="text-xs text-emerald-800 font-medium">
                                {program.donorCount} donatur telah berpartisipasi
                             </div>
                             <button onClick={() => onNavigate(ScreenName.PAYMENT, { program })} className="bg-emerald-600 text-white text-xs px-4 py-2 rounded-lg font-semibold shadow-md shadow-emerald-200 active:scale-95 transition-all">
                                Donasi
                             </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export const DonationListScreen: React.FC<ScreenProps> = ({ onNavigate }) => {
  return (
    <div className="pb-24 bg-gray-50 min-h-screen">
      <Header title="Program Donasi Masjid" showBack onBack={() => onNavigate(ScreenName.HOME)} rightAction={<Filter className="w-5 h-5 text-gray-600"/>} />
      
      <div className="p-4 space-y-4">
        {MOCK_PROGRAMS.map((program) => (
          <div key={program.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
             <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-gray-900 text-lg leading-snug flex-1">{program.title}</h3>
                <ChevronRight className="text-gray-400 w-5 h-5 flex-shrink-0 mt-1" />
             </div>
             <p className="text-gray-500 text-sm mb-4 line-clamp-2">{program.description}</p>
             
             <div className="mb-2">
                <ProgressBar current={program.currentAmount} total={program.targetAmount} />
             </div>
             
             <div className="flex justify-between items-end mt-3">
                <div>
                    <p className="text-xs text-gray-400 mb-0.5">Terkumpul</p>
                    <p className="font-bold text-emerald-600">{formatRupiah(program.currentAmount)} <span className="text-gray-400 font-normal text-xs">({Math.round(program.currentAmount/program.targetAmount*100)}%)</span></p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-gray-400 mb-0.5">Target</p>
                    <p className="font-bold text-gray-700">{formatRupiah(program.targetAmount)}</p>
                </div>
             </div>
             <button onClick={() => onNavigate(ScreenName.PAYMENT, { program })} className="w-full mt-4 bg-emerald-50 text-emerald-700 font-semibold py-2.5 rounded-xl text-sm hover:bg-emerald-100 transition-colors">
                Donasi Sekarang
             </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReportScreen: React.FC<ScreenProps> = ({ onNavigate }) => {
  return (
    <div className="pb-24 bg-gray-50 min-h-screen">
      <Header title="Laporan Keuangan Terperinci" showBack onBack={() => onNavigate(ScreenName.HOME)} rightAction={<Share2 className="w-5 h-5 text-gray-600"/>} />
      
      <div className="p-4">
        <div className="mb-6">
            <p className="text-sm text-gray-500 mb-1">Total Saldo Saat Ini</p>
            <h2 className="text-3xl font-bold text-gray-900">{formatRupiah(MOCK_FINANCIALS.totalBalance)}</h2>
            <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">Update Real-time <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span></p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <p className="text-xs text-gray-500 mb-2">Total Pemasukan Bulan Ini</p>
                <p className="font-bold text-lg text-gray-900">{formatRupiah(MOCK_FINANCIALS.monthlyIncome)}</p>
                <TrendingUp className="w-4 h-4 text-emerald-500 mt-2" />
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <p className="text-xs text-gray-500 mb-2">Total Pengeluaran Bulan Ini</p>
                <p className="font-bold text-lg text-gray-900">{formatRupiah(MOCK_FINANCIALS.monthlyExpense)}</p>
                <TrendingDown className="w-4 h-4 text-red-500 mt-2" />
            </div>
        </div>

        {/* Chart Section */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-800">Tren Keuangan</h3>
            </div>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_FINANCIALS.chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} dy={10} />
                        <RechartsTooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            formatter={(value: number) => [formatRupiah(value), 'Jumlah']}
                        />
                        <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Transactions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Riwayat Transaksi Terbaru</h3>
                <button className="p-2 bg-gray-50 rounded-lg text-gray-600 hover:bg-gray-100">
                    <Calendar className="w-4 h-4" />
                </button>
            </div>
            <div className="divide-y divide-gray-50">
                {MOCK_TRANSACTIONS.map((trx) => (
                    <div key={trx.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                        <div>
                            <p className="text-sm font-semibold text-gray-800 mb-1">{trx.title}</p>
                            <p className="text-xs text-gray-400">{trx.date} • {trx.category}</p>
                        </div>
                        <div className={`text-sm font-bold ${trx.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                             {trx.type === 'income' ? '+' : '-'} {formatRupiah(trx.amount)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export const PrayerTimesScreen: React.FC<ScreenProps> = ({ onNavigate }) => {
  const prayers = [
    { name: 'Imsak', time: '04:15', type: 'sunnah', icon: Moon },
    { name: 'Subuh', time: '04:25', type: 'fardhu', icon: Sunrise },
    { name: 'Terbit', time: '05:40', type: 'sunnah', icon: Sun },
    { name: 'Dhuha', time: '06:00', type: 'sunnah', icon: Sun },
    { name: 'Dzuhur', time: '11:48', type: 'fardhu', icon: Sun },
    { name: 'Ashar', time: '15:08', type: 'fardhu', icon: Sun },
    { name: 'Maghrib', time: '17:58', type: 'fardhu', icon: Moon },
    { name: 'Isya', time: '19:09', type: 'fardhu', icon: Moon },
  ];

  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    'Subuh': true,
    'Dzuhur': true,
    'Ashar': true,
    'Maghrib': true,
    'Isya': true,
  });

  const [locationName, setLocationName] = useState('Parung Panjang');
  const [isLocating, setIsLocating] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleNotification = (name: string) => {
    setNotifications(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  const handleUpdateLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation tidak didukung oleh browser ini.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setTimeout(() => {
          setLocationName("Jakarta Pusat"); 
          setIsLocating(false);
        }, 1500);
      },
      (error) => {
        setIsLocating(false);
        alert("Gagal mendapatkan lokasi. Pastikan izin lokasi diberikan.");
      }
    );
  };

  // Logic to find next prayer and countdown
  const getNextPrayerInfo = () => {
    const now = currentTime;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const toMinutes = (t: string) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
    }

    let nextIdx = prayers.findIndex(p => toMinutes(p.time) > currentMinutes);
    let targetDate = new Date(now);

    if (nextIdx === -1) {
      // All prayers passed for today, next is tomorrow's first prayer
      nextIdx = 0;
      targetDate.setDate(targetDate.getDate() + 1);
    }

    const nextPrayer = prayers[nextIdx];
    const [h, m] = nextPrayer.time.split(':').map(Number);
    targetDate.setHours(h, m, 0, 0);

    const diffMs = targetDate.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);

    const countdownStr = `${diffHours.toString().padStart(2, '0')}:${diffMinutes.toString().padStart(2, '0')}:${diffSeconds.toString().padStart(2, '0')}`;
    
    return { nextPrayerName: nextPrayer.name, countdownStr, nextIdx };
  };

  const { nextPrayerName, countdownStr, nextIdx } = getNextPrayerInfo();

  // Date Formatting
  const gregDateStr = currentTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  let hijriDateStr = "";
  try {
      hijriDateStr = new Intl.DateTimeFormat('id-ID-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(currentTime);
      if (!hijriDateStr.includes("H")) hijriDateStr += " H";
      // Remove default "Tahun" if present
      hijriDateStr = hijriDateStr.replace('Tahun ', '');
  } catch (e) {
      hijriDateStr = "1445 H";
  }

  return (
    <div className="pb-24 bg-gray-50 min-h-screen">
      <Header title="Jadwal Sholat" showBack onBack={() => onNavigate(ScreenName.HOME)} />
      
      <div className="bg-emerald-700 text-white p-6 rounded-b-3xl shadow-lg relative overflow-hidden -mt-1">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-xl -ml-8 -mb-8 pointer-events-none"></div>
        
        <div className="flex justify-between items-start mb-6 relative z-10">
           <div>
              <div className="flex items-center gap-2 mb-2">
                  <div className="flex items-center gap-1.5 text-emerald-50 text-sm font-medium bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                     <MapPin className="w-3.5 h-3.5" /> 
                     {locationName}
                  </div>
                  <button 
                    onClick={handleUpdateLocation}
                    disabled={isLocating}
                    className="p-1.5 rounded-full bg-white/10 text-emerald-50 hover:bg-white/20 transition-all border border-white/10 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                  </button>
              </div>
              <h2 className="text-2xl font-bold">{hijriDateStr}</h2>
              <p className="text-emerald-100 text-sm">{gregDateStr}</p>
           </div>
           <div className="bg-white/10 backdrop-blur-md p-2 rounded-xl text-center min-w-[60px]">
              <span className="block text-xl font-bold font-mono leading-none mb-1">
                  {currentTime.getDate()}
              </span>
              <span className="block text-[10px] uppercase text-emerald-200">
                  {currentTime.toLocaleDateString('id-ID', { month: 'short' })}
              </span>
           </div>
        </div>

        <div className="text-center relative z-10 mb-2">
           <p className="text-emerald-200 text-sm uppercase tracking-widest mb-1">Menuju Waktu</p>
           <h1 className="text-4xl font-bold mb-2">{nextPrayerName}</h1>
           <div className="inline-flex items-center gap-2 bg-emerald-800/50 px-4 py-2 rounded-full border border-emerald-600/30">
               <Clock className="w-4 h-4 text-emerald-300" />
               <span className="font-mono text-xl font-semibold text-emerald-100">{countdownStr}</span>
           </div>
        </div>
      </div>

      <div className="p-4 -mt-4 relative z-20 space-y-3">
         {prayers.map((prayer, idx) => {
           const isActive = idx === nextIdx;
           const Icon = prayer.icon;
           const isNotifOn = notifications[prayer.name];

           return (
             <div 
               key={prayer.name} 
               className={`flex items-center justify-between p-4 rounded-2xl transition-all ${
                 isActive 
                  ? 'bg-white border-l-4 border-emerald-500 shadow-md transform scale-[1.02]' 
                  : 'bg-white border border-gray-100 hover:bg-gray-50'
               }`}
             >
                <div className="flex items-center gap-4">
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isActive ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-400'
                   }`}>
                      <Icon className="w-5 h-5" />
                   </div>
                   <div>
                      <h4 className={`font-bold ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>{prayer.name}</h4>
                      <p className="text-xs capitalize text-gray-400">{prayer.type}</p>
                   </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className={`text-lg font-bold ${isActive ? 'text-emerald-600' : 'text-gray-400'}`}>
                        {prayer.time}
                    </div>
                    <button 
                        onClick={() => toggleNotification(prayer.name)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 ${
                            isNotifOn 
                            ? 'bg-emerald-100 text-emerald-600 shadow-sm' 
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                        aria-label={`Toggle notification for ${prayer.name}`}
                    >
                        {isNotifOn 
                            ? <Bell className="w-5 h-5" fill="currentColor" /> 
                            : <BellOff className="w-5 h-5" />
                        }
                    </button>
                </div>
             </div>
           );
         })}
      </div>
      
      <div className="p-4 text-center">
        <p className="text-xs text-gray-400">
           * Jadwal sholat disesuaikan dengan lokasi Anda dan ketetapan Kemenag RI.
        </p>
      </div>
    </div>
  );
};

export const PaymentScreen: React.FC<ScreenProps & { initialProgram?: DonationProgram }> = ({ onNavigate, initialProgram }) => {
    const [amount, setAmount] = useState<number>(0);
    const [customAmount, setCustomAmount] = useState<string>('');
    const [selectedProgram, setSelectedProgram] = useState<DonationProgram>(initialProgram || MOCK_PROGRAMS[0]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handlePreset = (val: number) => {
        setAmount(val);
        setCustomAmount('');
    };

    const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, '');
        setCustomAmount(val);
        setAmount(Number(val));
    };

    return (
        <div className="pb-32 bg-gray-50 min-h-screen">
             <Header title="Detail Donasi & Pembayaran" showBack onBack={() => onNavigate(ScreenName.HOME)} />
             <div className="p-4 space-y-6">
                {/* Program Info */}
                <div className="relative">
                    <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-full bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center text-left transition-all active:scale-[0.99]"
                    >
                        <div>
                            <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-semibold">Program Donasi</p>
                            <h3 className="font-bold text-gray-900 pr-4">{selectedProgram.title}</h3>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isDropdownOpen && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)}></div>
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 z-20 overflow-hidden max-h-60 overflow-y-auto">
                                {MOCK_PROGRAMS.map((prog) => (
                                    <button
                                        key={prog.id}
                                        onClick={() => {
                                            setSelectedProgram(prog);
                                            setIsDropdownOpen(false);
                                        }}
                                        className={`w-full p-4 text-left border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors ${selectedProgram.id === prog.id ? 'bg-emerald-50' : ''}`}
                                    >
                                        <p className={`text-sm font-bold ${selectedProgram.id === prog.id ? 'text-emerald-700' : 'text-gray-800'}`}>{prog.title}</p>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Amount Selection */}
                <div>
                    <label className="text-sm font-semibold text-gray-700 mb-3 block">Pilih Nominal Donasi</label>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        {[50000, 100000, 250000, 500000].map((val) => (
                            <button 
                                key={val}
                                onClick={() => handlePreset(val)}
                                className={`py-3 px-4 rounded-xl border font-medium transition-all ${
                                    amount === val 
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-200' 
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300'
                                }`}
                            >
                                {formatRupiah(val)}
                            </button>
                        ))}
                    </div>
                    
                    <label className="text-xs text-gray-500 mb-2 block">Nominal Lainnya</label>
                    <div className="relative">
                        <span className="absolute left-4 top-3.5 text-gray-400 font-medium">Rp</span>
                        <input 
                            type="text" 
                            value={customAmount}
                            onChange={handleCustomChange}
                            placeholder="0"
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-semibold text-gray-800"
                        />
                    </div>
                </div>

                {/* Summary */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                     <div className="flex justify-between items-center mb-4">
                        <span className="text-sm font-semibold text-gray-800">Ringkasan Pembayaran</span>
                     </div>
                     <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-500 text-sm">Total Donasi</span>
                        <span className="font-bold text-lg text-gray-900">{formatRupiah(amount)}</span>
                     </div>
                     <div className="mt-4">
                        <p className="text-xs font-semibold text-gray-800 mb-3 flex items-center gap-2">
                             <Wallet className="w-4 h-4 text-emerald-600" /> Metode Pembayaran Utama
                        </p>
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
                             <QrCode className="w-8 h-8 text-gray-800" />
                             <div>
                                 <p className="font-bold text-sm text-gray-900">QRIS Instant</p>
                                 <p className="text-xs text-gray-500">Scan & Bayar otomatis</p>
                             </div>
                        </div>
                     </div>
                </div>
             </div>

             <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 z-40">
                <div className="max-w-md mx-auto">
                    <ActionButton onClick={() => alert("Simulasi: Redirect ke Payment Gateway")}>
                        Konfirmasi & Bayar {formatRupiah(amount)}
                    </ActionButton>
                </div>
             </div>
        </div>
    );
};

export const ChatScreen: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', text: 'Assalamu\'alaikum! Saya asisten AI E-Masjid. Ada yang bisa saya bantu mengenai program donasi atau laporan keuangan masjid?' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const chatSessionRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Initialize Gemini Chat Session on mount
        if (!process.env.API_KEY) {
            setMessages(prev => [...prev, {id: 'err', role: 'model', text: 'API Key belum diset. Fitur chat tidak dapat digunakan.'}]);
            return;
        }
        try {
            chatSessionRef.current = initializeChat(MOCK_PROGRAMS, MOCK_FINANCIALS);
        } catch (e) {
            console.error(e);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !chatSessionRef.current) return;
        
        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        const replyText = await sendMessageToGemini(chatSessionRef.current, userMsg.text);
        
        const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: replyText };
        setMessages(prev => [...prev, aiMsg]);
        setIsTyping(false);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-80px)] bg-gray-50">
            <Header title="Tanya Ustadz AI" />
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${
                            msg.role === 'user' 
                            ? 'bg-emerald-600 text-white rounded-br-none' 
                            : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-sm'
                        }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-bl-none shadow-sm">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 bg-white border-t border-gray-200">
                <div className="flex gap-2">
                    <input 
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Tulis pesan..."
                        className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    />
                    <button onClick={handleSend} disabled={!input.trim() || isTyping} className="bg-emerald-600 text-white p-2.5 rounded-full hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};