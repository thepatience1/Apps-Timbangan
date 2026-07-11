import React, { useState } from 'react';
import { TopNav, SideNav, BottomNav } from './Navigation';
import { ViewState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onViewChange }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      <div className="flex flex-1 overflow-hidden">
        <SideNav currentView={currentView} onViewChange={onViewChange} isOpen={isSidebarOpen} />
        <main className="flex-1 overflow-y-auto w-full pb-24 md:pb-8 transition-all duration-300">
          {children}
        </main>
      </div>
      <BottomNav currentView={currentView} onViewChange={onViewChange} />
    </div>
  );
};
