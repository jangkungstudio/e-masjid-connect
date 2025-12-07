import React, { useState } from 'react';
import { BottomNav } from './components';
import { HomeScreen, DonationListScreen, ReportScreen, PaymentScreen, ChatScreen, PrayerTimesScreen } from './screens';
import { ScreenName, DonationProgram } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<ScreenName>(ScreenName.HOME);
  const [navHistory, setNavHistory] = useState<ScreenName[]>([]);
  const [currentScreen, setCurrentScreen] = useState<ScreenName>(ScreenName.HOME);
  const [navParams, setNavParams] = useState<any>(null);

  const handleNavigate = (screen: ScreenName, params?: any) => {
    setNavHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(screen);
    setNavParams(params);
    // Sync bottom nav if applicable
    if ([ScreenName.HOME, ScreenName.DONATIONS, ScreenName.REPORTS, ScreenName.PROFILE].includes(screen)) {
      setActiveTab(screen);
    }
  };

  const handleTabChange = (tab: ScreenName) => {
    setActiveTab(tab);
    setCurrentScreen(tab);
    setNavHistory([]);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case ScreenName.HOME:
        return <HomeScreen onNavigate={handleNavigate} />;
      case ScreenName.DONATIONS:
        return <DonationListScreen onNavigate={handleNavigate} />;
      case ScreenName.REPORTS:
        return <ReportScreen onNavigate={handleNavigate} />;
      case ScreenName.PAYMENT:
        return <PaymentScreen onNavigate={handleNavigate} initialProgram={navParams?.program as DonationProgram} />;
      case ScreenName.PROFILE:
        // Using Profile tab as the Chat entry point for this demo
        // Or we could make a dedicated profile screen that links to chat
        // For now, let's just render the ChatScreen directly for the "Akun" tab to show off the AI
        return <ChatScreen />; 
      case ScreenName.CHAT:
        return <ChatScreen />;
      case ScreenName.PRAYER_TIMES:
        return <PrayerTimesScreen onNavigate={handleNavigate} />;
      default:
        return <HomeScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl overflow-hidden relative">
      {renderScreen()}
      
      {/* Show BottomNav only on main tabs */}
      {[ScreenName.HOME, ScreenName.DONATIONS, ScreenName.REPORTS, ScreenName.PROFILE].includes(currentScreen) && (
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      )}
    </div>
  );
}

export default App;