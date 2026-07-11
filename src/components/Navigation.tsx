import React from 'react';
import { 
  Factory, 
  UserCircle, 
  LayoutDashboard, 
  PlusSquare, 
  ClipboardList, 
  Download,
  Menu
} from 'lucide-react';
import { ViewState } from '../types';

interface NavProps {
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
}

interface SideNavProps extends NavProps {
  isOpen: boolean;
}

export const TopNav: React.FC<{ onToggleSidebar: () => void }> = ({ onToggleSidebar }) => {
  return (
    <header className="bg-surface border-b border-outline-variant flex justify-between items-center w-full px-4 md:px-8 py-4 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <button onClick={onToggleSidebar} className="hidden md:flex hover:bg-surface-container-high active:scale-95 transition-transform p-2 rounded-full items-center justify-center text-on-surface-variant">
          <Menu className="w-6 h-6" />
        </button>
        <Factory className="text-primary w-6 h-6" />
        <h1 className="text-xl md:text-2xl text-primary font-bold tracking-tight">PT. Royal Cap Trading</h1>
      </div>
      <button className="hover:bg-surface-container-high active:scale-95 transition-transform p-2 rounded-full flex items-center justify-center text-on-surface-variant">
        <UserCircle className="w-6 h-6" />
      </button>
    </header>
  );
};

export const SideNav: React.FC<SideNavProps> = ({ currentView, onViewChange, isOpen }) => {
  return (
    <div 
      className={`hidden md:flex flex-col h-full bg-surface shadow-xl z-50 flex-shrink-0 sticky top-[73px] transition-all duration-300 ease-in-out w-72 ${isOpen ? 'ml-0 opacity-100' : '-ml-72 opacity-0'}`} 
      style={{ height: 'calc(100vh - 73px)' }}
    >
      <div className="w-72 h-full flex flex-col rounded-r-xl">
        <div className="p-6 border-b border-outline-variant flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center overflow-hidden font-bold text-xl">
            A
          </div>
          <div>
            <h2 className="text-lg font-semibold text-primary">Petugas Timbang</h2>
            <p className="text-sm text-on-surface-variant">Stasiun Pinang A</p>
            <span className="text-xs text-tertiary mt-1 block">v1.0.4</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2">
          <NavItem 
            icon={<LayoutDashboard />} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            onClick={() => onViewChange('dashboard')} 
          />
          <NavItem 
            icon={<PlusSquare />} 
            label="Tambah Timbangan" 
            active={currentView === 'input'} 
            onClick={() => onViewChange('input')} 
          />
          <NavItem 
            icon={<ClipboardList />} 
            label="Riwayat Transaksi" 
            active={currentView === 'history'} 
            onClick={() => onViewChange('history')} 
          />
          <NavItem 
            icon={<Download />} 
            label="Laporan Excel" 
            active={false} 
            onClick={() => {}} 
          />
        </div>
      </div>
    </div>
  );
};

export const BottomNav: React.FC<NavProps> = ({ currentView, onViewChange }) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center pb-safe bg-surface-container-lowest border-t border-outline-variant shadow-lg rounded-t-xl py-2 px-2 h-16">
      <BottomNavItem 
        icon={<LayoutDashboard className="w-5 h-5" />} 
        label="Dashboard" 
        active={currentView === 'dashboard'} 
        onClick={() => onViewChange('dashboard')} 
      />
      <BottomNavItem 
        icon={<PlusSquare className="w-5 h-5" />} 
        label="Tambah" 
        active={currentView === 'input'} 
        onClick={() => onViewChange('input')} 
      />
      <BottomNavItem 
        icon={<ClipboardList className="w-5 h-5" />} 
        label="Riwayat" 
        active={currentView === 'history'} 
        onClick={() => onViewChange('history')} 
      />
    </nav>
  );
};

const NavItem: React.FC<{icon: React.ReactNode, label: string, active: boolean, onClick: () => void}> = ({ icon, label, active, onClick }) => {
  const activeClasses = "bg-secondary-container text-on-secondary-container font-bold";
  const inactiveClasses = "text-on-surface-variant hover:bg-surface-container-high";
  
  return (
    <button 
      onClick={onClick}
      className={`w-[calc(100%-1rem)] mx-2 px-4 py-3 rounded-full flex items-center gap-3 transition-colors duration-200 ${active ? activeClasses : inactiveClasses}`}
    >
      {icon}
      <span className="text-base">{label}</span>
    </button>
  );
};

const BottomNavItem: React.FC<{icon: React.ReactNode, label: string, active: boolean, onClick: () => void}> = ({ icon, label, active, onClick }) => {
  const activeClasses = "bg-primary-container text-on-primary-container";
  const inactiveClasses = "text-on-surface-variant hover:bg-surface-container-high";

  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center active:scale-90 transition-all rounded-xl w-16 h-12 ${active ? activeClasses : inactiveClasses}`}
    >
      <div className="mb-1">{icon}</div>
      <span className="text-[10px] font-medium leading-none">{label}</span>
    </button>
  );
};
