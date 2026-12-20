import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/navbar/Navbar';
import { Footer } from '../components/footer/Footer';
import { GlobalBeeSystem } from '../components/bee-animations/GlobalBeeSystem';
import { BeeControlWidget } from '../components/bee-animations/BeeControlWidget';
import { HoneyRingCursor } from '../components/common/HoneyRingCursor';

export const MainLayout: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F3] text-[#1C3317] dark:bg-[#0D160B] dark:text-[#EEF4E9] relative transition-colors duration-200">
      <HoneyRingCursor />
      <GlobalBeeSystem />
      <Navbar />
      <main className="flex-1 relative z-10">
        <Outlet />
      </main>
      <Footer />
      <BeeControlWidget />
    </div>
  );
};
