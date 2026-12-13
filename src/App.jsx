import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import HomeHub from './components/HomeHub';
import MerchantPortal from './components/MerchantPortal';
import CustomerPortal from './components/CustomerPortal';
import QueueDisplay from './components/QueueDisplay';
import AdminPortal from './components/AdminPortal';

function MainContent() {
  const { activePortal } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <Navbar />
      <main>
        {activePortal === 'home' && <HomeHub />}
        {activePortal === 'merchant' && <MerchantPortal />}
        {activePortal === 'customer' && <CustomerPortal />}
        {activePortal === 'queue' && <QueueDisplay />}
        {activePortal === 'admin' && <AdminPortal />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
