/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Map as MapIcon, PlusSquare, BookMarked, User } from 'lucide-react';
import { ViewState, Location } from './types';
import { initialLocations } from './data';
import { ImportView } from './components/ImportView';
import { LibraryView } from './components/LibraryView';
import { MapView } from './components/MapView';
import { ProfileView } from './components/ProfileView';
import { LocationDetail } from './components/LocationDetail';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('library');
  const [locations, setLocations] = useState<Location[]>(initialLocations);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const handleAddLocation = (newLoc: Location) => {
    setLocations(prev => [newLoc, ...prev]);
  };

  const handleUpdateLocation = (updatedLoc: Location) => {
    setLocations(prev => prev.map(loc => loc.id === updatedLoc.id ? updatedLoc : loc));
  };

  const handleDeleteLocation = (id: string) => {
    setLocations(prev => prev.filter(loc => loc.id !== id));
    setSelectedLocation(null);
  };

  // Nav item helper
  const NavItem = ({ view, icon: Icon, label }: { view: ViewState, icon: any, label: string }) => {
    const isActive = currentView === view && !selectedLocation;
    return (
      <button 
        onClick={() => {
          setCurrentView(view);
          setSelectedLocation(null);
        }}
        className={`flex flex-col items-center justify-center w-full h-full border-r-[3px] border-aether-green last:border-r-0 transition-colors ${
          isActive ? 'bg-aether-yellow text-aether-green' : 'bg-aether-light text-aether-green hover:bg-aether-yellow/50'
        }`}
      >
        <Icon size={24} className="mb-1" strokeWidth={isActive ? 3 : 2} />
        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      </button>
    );
  };

  return (
    <div className="w-full h-screen bg-aether-bg text-aether-green font-sans flex flex-col overflow-hidden select-none max-w-md mx-auto relative border-x-[3px] border-aether-green sm:rounded-3xl sm:border-[3px] sm:my-4 sm:h-[calc(100vh-2rem)] sm:shadow-[8px_8px_0_0_#113f1e]">
      {/* Header */}
      <header className="h-16 border-b-[3px] border-aether-green flex items-center justify-between px-4 bg-aether-light z-20 shrink-0 sm:rounded-t-3xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#f1e5d1] rounded-lg relative flex items-center justify-center border border-black/5 shrink-0 overflow-hidden">
            {/* Vertical orange lines */}
            <div className="absolute h-[85%] w-[10px] flex justify-between z-10">
              <div className="w-1 h-full bg-[#dfa052]"></div>
              <div className="w-1 h-full bg-[#dfa052]"></div>
            </div>
            {/* Horizontal blue lines */}
            <div className="absolute w-[85%] h-[10px] flex flex-col justify-between z-20">
              <div className="h-1 w-full bg-[#5fa1cd] opacity-90"></div>
              <div className="h-1 w-full bg-[#5fa1cd] opacity-90"></div>
            </div>
            {/* Center circle */}
            <div className="absolute w-[10px] h-[10px] bg-[#f1e5d1] rounded-full z-30"></div>
          </div>
          <span className="font-black text-2xl tracking-widest text-aether-green">路集</span>
        </div>
        <div className="text-xs font-bold tracking-widest bg-aether-green text-white px-3 py-1.5 rounded-lg cursor-pointer hover:opacity-90 transition-opacity">
          用户指南
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative bg-aether-bg custom-scrollbar">
        {selectedLocation ? (
          <LocationDetail 
            location={selectedLocation} 
            onClose={() => setSelectedLocation(null)}
            onUpdate={handleUpdateLocation}
            onDelete={handleDeleteLocation}
          />
        ) : (
          <>
            {currentView === 'import' && <ImportView onAdd={handleAddLocation} />}
            {currentView === 'library' && <LibraryView locations={locations} onSelect={setSelectedLocation} />}
            {currentView === 'map' && <MapView locations={locations} onSelect={setSelectedLocation} />}
            {currentView === 'profile' && <ProfileView locations={locations} onNavigate={setCurrentView} />}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <footer className="h-20 border-t-[3px] border-aether-green flex items-center justify-between bg-aether-light shrink-0 z-20 sm:rounded-b-3xl overflow-hidden">
        <NavItem view="import" icon={PlusSquare} label="收藏" />
        <NavItem view="map" icon={MapIcon} label="地图" />
        <NavItem view="profile" icon={User} label="我的" />
      </footer>
    </div>
  );
}
