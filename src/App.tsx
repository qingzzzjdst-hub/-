/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Map as MapIcon, PlusSquare, BookMarked, User } from 'lucide-react';
import { ViewState, Location, Language, Plan } from './types';
import { initialLocations } from './data';
import { ImportView } from './components/ImportView';
import { LibraryView } from './components/LibraryView';
import { MapView } from './components/MapView';
import { ProfileView } from './components/ProfileView';
import { LocationDetail } from './components/LocationDetail';
import { LoginView } from './components/LoginView';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('map');
  const [locations, setLocations] = useState<Location[]>(initialLocations);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [language, setLanguage] = useState<Language>('zh');
  const [customTypes, setCustomTypes] = useState<string[]>([]);
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [plans, setPlans] = useState<Plan[]>([
    {
      id: '1',
      date: '2026-01-30',
      locationIds: ['1'],
      status: 'upcoming'
    },
    {
      id: '2',
      date: '2026-06-05',
      locationIds: ['2'],
      status: 'upcoming'
    }
  ]);
  const [planSelectedLocationIds, setPlanSelectedLocationIds] = useState<string[]>([]);
  const [planDate, setPlanDate] = useState<string>('');
  const [showPlanModal, setShowPlanModal] = useState<boolean>(false);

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

  const NavItem = ({ view, icon: Icon, labelZh, labelEn }: { view: ViewState, icon: any, labelZh: string, labelEn: string }) => {
    const isActive = currentView === view && !selectedLocation;
    return (
      <button 
        onClick={() => {
          setCurrentView(view);
          setSelectedLocation(null);
          setShowPlanModal(false);
        }}
        className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
          isActive ? 'text-soft-green' : 'text-soft-text-light hover:text-soft-text-light'
        }`}
      >
        <div className={`p-2 rounded-full mb-1 transition-all ${isActive ? 'bg-soft-green/10' : ''}`}>
          <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
        </div>
        <span className="text-[10px] font-semibold tracking-wide">{language === 'zh' ? labelZh : labelEn}</span>
      </button>
    );
  };

  return (
    <div className="w-full h-screen bg-soft-bg text-soft-text font-sans flex flex-col overflow-hidden select-none max-w-md mx-auto relative sm:rounded-[40px] sm:my-4 sm:h-[calc(100vh-2rem)] sm:shadow-2xl">
      {/* Mobile Status Bar (Simulated) */}
      <div className={`h-10 px-8 flex items-center justify-between text-soft-text font-medium text-[13px] shrink-0 sm:rounded-t-[40px] pt-3 relative z-30 ${isAuthenticated ? 'bg-soft-bg' : 'bg-transparent absolute top-0 left-0 right-0'}`}>
        <span>9:41</span>
        <div className="flex items-center gap-1.5">
          {/* Signal */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M2 22h20V2L2 22Z"/></svg>
          {/* Wifi */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C7.5 3 3.3 5.4.5 9l11.5 13L23.5 9C20.7 5.4 16.5 3 12 3Z"/></svg>
          {/* Battery */}
          <div className="flex items-center">
            <div className="w-5 h-[10px] rounded-[3px] border border-current p-[1px]">
              <div className="w-[80%] h-full bg-current rounded-[1px]"></div>
            </div>
            <div className="w-[3px] h-[4px] bg-current rounded-r-[1px] ml-[1px]"></div>
          </div>
        </div>
      </div>

      {!isAuthenticated ? (
        <LoginView onLogin={() => setIsAuthenticated(true)} language={language} />
      ) : (
        <>
          {/* Main Content Area */}
          <main className="flex-1 flex overflow-hidden relative bg-soft-bg custom-scrollbar">
            {selectedLocation ? (
              <LocationDetail 
                location={selectedLocation} 
                onClose={() => setSelectedLocation(null)}
                onUpdate={handleUpdateLocation}
                onDelete={handleDeleteLocation}
                language={language}
                customTypes={customTypes}
                onAddCustomType={(t) => setCustomTypes([...customTypes, t])}
                customTags={customTags}
                onAddCustomTag={(t) => setCustomTags([...customTags, t])}
                allLocations={locations}
              />
            ) : (
              <>
                {currentView === 'import' && <ImportView onAdd={handleAddLocation} language={language} />}
                {(currentView === 'library' || currentView === 'plan-library') && (
                  <LibraryView 
                    locations={locations} 
                    onSelect={setSelectedLocation} 
                    onBack={() => setCurrentView('profile')} 
                    language={language} 
                    customTypes={customTypes} 
                    onAddCustomType={(t) => setCustomTypes([...customTypes, t])} 
                    customTags={customTags} 
                    onAddCustomTag={(t) => setCustomTags([...customTags, t])} 
                    isSelectionMode={currentView === 'plan-library'}
                    selectedIds={planSelectedLocationIds}
                    onToggleSelection={(id) => {
                      setPlanSelectedLocationIds(prev => 
                        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
                      );
                    }}
                    onNavigate={setCurrentView}
                    onUpdate={handleUpdateLocation}
                    onDelete={handleDeleteLocation}
                  />
                )}
                {currentView === 'map' && <MapView locations={locations} onSelect={setSelectedLocation} language={language} customTypes={customTypes} onAddCustomType={(t) => setCustomTypes([...customTypes, t])} customTags={customTags} onAddCustomTag={(t) => setCustomTags([...customTags, t])} />}
                {currentView === 'profile' && (
                  <ProfileView 
                    locations={locations} 
                    onNavigate={setCurrentView} 
                    language={language} 
                    setLanguage={setLanguage}
                    plans={plans}
                    setPlans={setPlans}
                    planDate={planDate}
                    setPlanDate={setPlanDate}
                    planLocations={locations.filter(l => planSelectedLocationIds.includes(l.id))}
                    onRemovePlanLocation={(id) => setPlanSelectedLocationIds(prev => prev.filter(x => x !== id))}
                    onClearPlanSelection={() => setPlanSelectedLocationIds([])}
                    isPlanModalOpen={showPlanModal}
                    setIsPlanModalOpen={setShowPlanModal}
                  />
                )}
              </>
            )}
          </main>

          {/* Bottom Navigation */}
          {currentView === 'plan-library' ? (
            <footer className="absolute bottom-6 left-6 right-6 h-20 px-6 flex items-center justify-center bg-white/60 backdrop-blur-2xl border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.1)] z-50 rounded-[32px]">
              <button 
                onClick={() => {
                  setShowPlanModal(true);
                  setCurrentView('profile');
                }}
                className="w-full h-12 bg-[#306D29] text-white rounded-[20px] font-bold text-lg shadow-md hover:bg-[#306D29]/90 transition-colors"
              >
                {language === 'zh' ? '确认' : 'Confirm'}
              </button>
            </footer>
          ) : (
            <footer className="absolute bottom-6 left-6 right-6 h-20 px-6 flex items-center justify-between bg-white/60 backdrop-blur-2xl border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.1)] z-50 rounded-[32px]">
              <NavItem view="import" icon={PlusSquare} labelZh="添加" labelEn="Add" />
              <NavItem view="map" icon={MapIcon} labelZh="地图" labelEn="Map" />
              <NavItem view="profile" icon={User} labelZh="我的" labelEn="Profile" />
            </footer>
          )}
        </>
      )}
    </div>
  );
}
