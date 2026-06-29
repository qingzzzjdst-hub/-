import React, { useState, useRef } from 'react';
import { Location, ViewState, Language, Plan } from '../types';
import { BookMarked, User, Settings, MapPin, ChevronRight, CheckCircle2, ChevronLeft, Plus, Circle, CheckCircle, Trash2, ArchiveRestore } from 'lucide-react';

export function ProfileView({ 
  locations, 
  onNavigate, 
  language, 
  setLanguage,
  plans = [],
  setPlans,
  planDate,
  setPlanDate,
  planLocations,
  onRemovePlanLocation,
  onClearPlanSelection,
  isPlanModalOpen,
  setIsPlanModalOpen
}: { 
  locations: Location[], 
  onNavigate: (view: ViewState) => void, 
  language: Language, 
  setLanguage: (lang: Language) => void,
  plans?: Plan[],
  setPlans?: (plans: Plan[]) => void,
  planDate?: string,
  setPlanDate?: (d: string) => void,
  planLocations?: Location[],
  onRemovePlanLocation?: (id: string) => void,
  onClearPlanSelection?: () => void,
  isPlanModalOpen?: boolean,
  setIsPlanModalOpen?: (isOpen: boolean) => void
}) {
  const [username, setUsername] = useState('Haha');
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(username);
  
  const [statusText, setStatusText] = useState(language === 'zh' ? '地球online探索中' : 'Exploring Earth Online');
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [statusInput, setStatusInput] = useState(statusText);
  
  const [avatar, setAvatar] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showSettings, setShowSettings] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);

  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  
  const upcomingPlans = plans?.filter(p => p.status === 'upcoming') || [];
  const archivedPlans = plans?.filter(p => p.status === 'archived') || [];

  const handleArchivePlan = (id: string) => {
    if (setPlans && plans) {
      setPlans(plans.map(p => p.id === id ? { ...p, status: 'archived' } : p));
    }
  };

  const handleUnarchivePlan = (id: string) => {
    if (setPlans && plans) {
      setPlans(plans.map(p => p.id === id ? { ...p, status: 'upcoming' } : p));
    }
  };

  const handleDeletePlan = (id: string) => {
    if (setPlans && plans) {
      setPlans(plans.filter(p => p.id !== id));
    }
  };

  const handleNameSave = () => {
    if (nameInput.trim()) {
      setUsername(nameInput.trim());
    }
    setIsEditingName(false);
  };

  const handleStatusSave = () => {
    if (statusInput.trim()) {
      setStatusText(statusInput.trim());
    }
    setIsEditingStatus(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const visitedCount = locations.filter(l => l.visited).length || 3; // mock visited count
  const recentLocations = locations.slice(0, 5);

  return (
    <div className="flex-1 flex flex-col bg-soft-bg overflow-y-auto pb-32 custom-scrollbar [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {/* Hero Header Area */}
      <div className="relative h-72 shrink-0 rounded-[40px] mx-6 mt-2 overflow-hidden mb-6 bg-gradient-to-b from-blue-50 to-blue-100 shadow-sm">
        <img 
          src={avatar || "https://picsum.photos/seed/italy/800/600"} 
          alt="Profile Background" 
          className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-50"
        />
        
        {/* Back Button */}
        <div className="absolute top-6 left-6 z-10">
          <button className="w-10 h-10 flex items-center justify-center bg-white rounded-full text-soft-text shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:shadow-md transition-all">
            <ChevronLeft size={24} />
          </button>
        </div>
        
        {/* Settings Button */}
        <div className="absolute top-6 right-2 z-10">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="w-10 h-10 flex items-center justify-center bg-white rounded-[16px] text-soft-text shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-md transition-all"
          >
            <Settings size={20} />
          </button>
          
          {/* Settings Dropdown */}
          {showSettings && (
            <div className="absolute top-12 right-0 w-32 bg-white rounded-[16px] shadow-lg py-1 z-20 animate-in fade-in slide-in-from-top-2 border border-soft-accent">
              <button className="w-full text-center px-2 py-2.5 text-xs font-semibold text-soft-text hover:bg-soft-bg transition-colors">
                {language === 'zh' ? '数据同步' : 'Sync Data'}
              </button>
              <button className="w-full text-center px-2 py-2.5 text-xs font-semibold text-soft-text hover:bg-soft-bg transition-colors">
                {language === 'zh' ? '地图偏好' : 'Map Settings'}
              </button>
              <div className="h-[1px] bg-soft-accent my-0.5"></div>
              <div className="w-full text-center px-2 py-2.5 text-xs font-semibold text-soft-text flex items-center justify-center gap-1">
                <span>{language === 'zh' ? '语言:' : 'Language:'}</span>
                <span 
                  className={`cursor-pointer ${language === 'zh' ? 'text-[#306D29]' : 'hover:text-[#306D29] transition-colors'}`}
                  onClick={() => setLanguage('zh')}
                >
                  CN
                </span>
                <span className="text-soft-text-light/30">|</span>
                <span 
                  className={`cursor-pointer ${language === 'en' ? 'text-[#306D29]' : 'text-soft-text-light hover:text-soft-text transition-colors'}`}
                  onClick={() => setLanguage('en')}
                >
                  EN
                </span>
              </div>
              <div className="h-[1px] bg-soft-accent my-0.5"></div>
              <button className="w-full text-center px-2 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors">
                {language === 'zh' ? '退出登录' : 'Logout'}
              </button>
            </div>
          )}
        </div>

        {/* User Info (Middle Left) */}
        <div className="absolute top-24 left-8 z-10 max-w-[70%]">
          {isEditingName ? (
             <input 
               type="text" 
               value={nameInput}
               onChange={(e) => setNameInput(e.target.value)}
               className="bg-white/50 backdrop-blur-sm rounded-[12px] px-3 py-1 font-bold text-4xl text-soft-text outline-none w-full mb-2 placeholder:text-soft-text/50"
               autoFocus
               onBlur={handleNameSave}
               onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
             />
          ) : (
            <h2 
              className="text-[42px] font-bold text-soft-text mb-2 cursor-pointer leading-none tracking-tight truncate"
              onClick={() => {
                setNameInput(username);
                setIsEditingName(true);
              }}
            >
              {username}
            </h2>
          )}
          
          <div className="flex items-center gap-2 max-w-full">
            <img src="https://flagcdn.com/w20/cn.png" alt="flag" className="w-4 h-3 rounded-sm object-cover shrink-0" />
            {isEditingStatus ? (
              <input 
                type="text" 
                value={statusInput}
                onChange={(e) => setStatusInput(e.target.value)}
                className="bg-white/50 backdrop-blur-sm rounded-[8px] px-2 py-1 text-xs font-semibold text-soft-text outline-none w-48 placeholder:text-soft-text/50"
                autoFocus
                onBlur={handleStatusSave}
                onKeyDown={(e) => e.key === 'Enter' && handleStatusSave()}
              />
            ) : (
              <p 
                className="text-sm font-bold text-soft-text/80 cursor-pointer truncate"
                onClick={() => {
                  setStatusInput(statusText);
                  setIsEditingStatus(true);
                }}
              >
                {statusText}
              </p>
            )}
          </div>
        </div>
        
        {/* Hidden File Input for Image Upload */}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleAvatarChange} 
        />
      </div>

      <div className="px-6 flex flex-col gap-6 pb-8">
        {/* Stats & Actions Row */}
        <div className="flex gap-4 h-48">
          {/* Main Library Button (Tall Card) */}
          <button 
            onClick={() => onNavigate('library')}
            className="flex-1 bg-white rounded-[24px] p-5 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex flex-col justify-end gap-3 hover:-translate-y-1 hover:shadow-md transition-all group border border-soft-accent/30 relative overflow-hidden text-left"
          >
            <div className="absolute top-4 left-4 w-14 h-14 bg-[#306D29]/10 rounded-[12px] flex items-center justify-center text-[#306D29]">
               <BookMarked size={28} />
            </div>
            <div>
              <span className="font-bold text-lg text-soft-text leading-tight block">
                {language === 'zh' ? (
                  <>我的<br/>收藏</>
                ) : (
                  <>My<br/>Library</>
                )}
              </span>
            </div>
          </button>
          
          {/* Stats Stack (Short Cards) */}
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex-1 bg-white rounded-[24px] border border-soft-accent/30 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex flex-col justify-center px-5 relative overflow-hidden">
               <div className="absolute right-3 top-3 opacity-10">
                 <BookMarked size={40} />
               </div>
               <span className="text-[10px] font-bold text-soft-text-light mb-1 uppercase tracking-wider">{language === 'zh' ? '已收藏' : 'Saved'}</span>
               <span className="text-2xl font-bold text-soft-text leading-none">{locations.length}</span>
            </div>
            <div className="flex-1 bg-white rounded-[24px] border border-soft-accent/30 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex flex-col justify-center px-5 relative overflow-hidden">
               <div className="absolute right-3 top-3 opacity-10">
                 <CheckCircle2 size={40} />
               </div>
               <span className="text-[10px] font-bold text-soft-text-light mb-1 uppercase tracking-wider">{language === 'zh' ? '已打卡' : 'Visited'}</span>
               <div className="flex items-baseline gap-1">
                 <span className="text-2xl font-bold text-soft-text leading-none">{visitedCount}</span>
                 <span className="text-sm font-bold text-soft-text-light">/{locations.length}</span>
               </div>
            </div>
          </div>
        </div>

        {/* Upcoming Trips Section */}
        <div>
          <div className="flex items-center justify-between mb-3 mt-2">
            <span className="text-[11px] font-bold text-soft-text-light uppercase tracking-wide flex items-center">
              {language === 'zh' ? '待出行' : 'Upcoming'} <ChevronRight size={12} className="ml-1" />
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  onClearPlanSelection?.();
                  setPlanDate?.('');
                  setIsPlanModalOpen?.(true);
                }}
                className="w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-soft-text transition-colors"
              >
                <Plus size={14} />
              </button>
              <button 
                onClick={() => setShowArchiveModal(true)}
                className="w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-soft-text transition-colors relative"
              >
                <ArchiveRestore size={14} />
                {archivedPlans.length > 0 && (
                  <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border border-white" />
                )}
              </button>
            </div>
          </div>
          
          <div className="relative -mx-6">
            <div id="upcoming-locations-scroll" className="flex gap-4 overflow-x-auto pb-4 px-6 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-black/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-black/20">
              
              {upcomingPlans.map((plan) => (
                <div 
                  key={plan.id}
                  className="w-[180px] h-[130px] shrink-0 rounded-[24px] overflow-hidden relative shadow-sm cursor-pointer hover:-translate-y-1 transition-all"
                  onClick={() => setIsDemoModalOpen(true)}
                >
                  <img src={`https://picsum.photos/seed/${plan.id}/400/300`} alt="plan" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="absolute bottom-2 left-2 bg-[#1B5E20] text-white rounded-full px-2.5 py-1 flex items-center gap-1.5 text-xs font-bold shadow-md">
                    <CheckCircle2 size={12} strokeWidth={3} />
                    {plan.date.split('-').slice(1).join('.')}
                  </div>
                  
                  {/* Archive Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleArchivePlan(plan.id);
                    }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center hover:bg-[#306D29] text-white transition-colors"
                    title={language === 'zh' ? '归档' : 'Archive'}
                  >
                    <CheckCircle2 size={14} />
                  </button>
                </div>
              ))}

              {upcomingPlans.length === 0 && (
                <div 
                  onClick={() => {
                    onClearPlanSelection?.();
                    setPlanDate?.('');
                    setIsPlanModalOpen?.(true);
                  }}
                  className="w-[180px] h-[130px] shrink-0 rounded-[24px] border border-dashed border-[#306D29]/40 bg-white/40 flex flex-col items-center justify-center text-[#306D29]/70 hover:border-[#306D29] hover:text-[#306D29] hover:bg-[#306D29]/5 transition-all shadow-sm cursor-pointer backdrop-blur-sm"
                >
                  <div className="text-4xl mb-1 leading-none font-light">+</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Plan Generation Modal */}
      {isPlanModalOpen && (
        <div className="absolute inset-0 z-[100] flex flex-col">
          <div 
            className="absolute inset-0 bg-black/20 backdrop-blur-sm" 
            onClick={() => setIsPlanModalOpen?.(false)}
          />
          
          <div className="flex-1 flex items-center justify-center p-6 w-full max-w-md mx-auto z-10 pointer-events-none">
            <div className="bg-soft-bg rounded-[32px] p-6 w-full animate-in zoom-in-95 shadow-[0_16px_48px_rgba(0,0,0,0.2)] border border-white/60 pointer-events-auto">
              <div className="bg-white/60 backdrop-blur-xl border border-white/80 rounded-[24px] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.05)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                
                {/* Date Row */}
                <div className="flex items-center justify-between mb-4 relative z-10">
                  <span className="font-bold text-soft-text text-lg">{language === 'zh' ? '时间' : 'Date'}</span>
                  <input 
                    type="date" 
                    value={planDate || ''}
                    onChange={e => setPlanDate?.(e.target.value)}
                    className="bg-white/80 backdrop-blur-md border border-white/60 rounded-[12px] px-3 py-1.5 text-sm font-semibold outline-none text-soft-text focus:border-[#306D29]/50 transition-colors shadow-sm" 
                  />
                </div>
                
                {/* Locations */}
                <div className="font-bold text-soft-text text-lg mb-3 relative z-10">{language === 'zh' ? '地点' : 'Locations'}</div>
                
                <div className="flex flex-col gap-3 relative z-10">
                  {planLocations && planLocations.map((loc) => (
                    <div key={loc.id} className="flex items-center justify-between bg-white/80 backdrop-blur-md border border-white/60 p-3 rounded-[16px] shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-[12px] bg-soft-accent overflow-hidden shrink-0">
                          <img src={`https://picsum.photos/seed/${loc.id}/100/100`} alt={loc.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-bold text-soft-text text-sm line-clamp-1">{loc.name}</div>
                          <div className="text-[10px] text-soft-text-light">{loc.city}</div>
                        </div>
                      </div>
                      <button 
                        onClick={() => onRemovePlanLocation?.(loc.id)}
                        className="w-6 h-6 rounded-full bg-black/5 flex items-center justify-center text-soft-text-light hover:bg-[#306D29] hover:text-white transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  
                  <button 
                    onClick={() => {
                      setIsPlanModalOpen?.(false);
                      onNavigate('plan-library');
                    }}
                    className="w-full py-4 rounded-[16px] border border-dashed border-[#306D29]/40 bg-white/40 flex items-center justify-center text-[#306D29]/70 hover:border-[#306D29] hover:text-[#306D29] hover:bg-[#306D29]/5 transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] pointer-events-auto"
                  >
                    <div className="text-2xl leading-none font-light">+</div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 pb-32 relative z-10 mt-auto pointer-events-none">
            <button 
              onClick={() => {
                if (planDate && planLocations && planLocations.length > 0) {
                  const newPlan: Plan = {
                    id: Math.random().toString(36).substr(2, 9),
                    date: planDate,
                    locationIds: planLocations.map(l => l.id),
                    status: 'upcoming'
                  };
                  if (setPlans && plans) {
                    setPlans([newPlan, ...plans]);
                  }
                }
                onClearPlanSelection?.();
                setPlanDate?.('');
                setIsPlanModalOpen?.(false);
              }}
              className="w-full h-12 bg-[#306D29] text-white rounded-[20px] font-bold text-lg shadow-[0_8px_32px_rgba(0,0,0,0.2)] hover:bg-[#306D29]/90 transition-colors pointer-events-auto"
            >
              {language === 'zh' ? '确认' : 'Confirm'}
            </button>
          </div>
        </div>
      )}

      {/* Demo Modal */}
      {isDemoModalOpen && (
        <div className="absolute inset-0 z-[100] flex flex-col">
          <div 
            className="absolute inset-0 bg-black/20 backdrop-blur-sm" 
            onClick={() => setIsDemoModalOpen(false)}
          />
          
          <div className="flex-1 flex items-center justify-center p-6 w-full max-w-md mx-auto z-10 pointer-events-none">
            <div className="bg-soft-bg rounded-[32px] p-6 w-full animate-in zoom-in-95 shadow-[0_16px_48px_rgba(0,0,0,0.2)] border border-white/60 pointer-events-auto">
              <div className="bg-white/60 backdrop-blur-xl border border-white/80 rounded-[24px] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.05)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                
                {/* Date Row */}
                <div className="flex items-center justify-between mb-4 relative z-10">
                  <span className="font-bold text-soft-text text-lg">{language === 'zh' ? '时间' : 'Date'}</span>
                  <div className="bg-white/80 backdrop-blur-md border border-white/60 rounded-[12px] px-3 py-1.5 text-sm font-semibold text-soft-text shadow-sm">
                    2026-01-30
                  </div>
                </div>
                
                {/* Locations */}
                <div className="font-bold text-soft-text text-lg mb-3 relative z-10">{language === 'zh' ? '地点' : 'Locations'}</div>
                
                <div className="flex flex-col gap-3 relative z-10">
                  <div className="flex items-center justify-between bg-white/80 backdrop-blur-md border border-white/60 p-3 rounded-[16px] shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-[12px] bg-soft-accent overflow-hidden shrink-0">
                        <img src="https://picsum.photos/seed/1/100/100" alt="Demo Location" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="font-bold text-soft-text text-sm line-clamp-1">%Arabica (武康路店)</div>
                        <div className="text-[10px] text-soft-text-light">上海</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 relative z-10 mt-3">
                  <button 
                    onClick={() => {
                      setIsDemoModalOpen(false);
                    }}
                    className="w-full py-4 rounded-[16px] border border-dashed border-[#306D29]/40 bg-white/40 flex items-center justify-center text-[#306D29]/70 hover:border-[#306D29] hover:text-[#306D29] hover:bg-[#306D29]/5 transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] pointer-events-auto"
                  >
                    <div className="text-2xl leading-none font-light">+</div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 pb-32 relative z-10 mt-auto pointer-events-none">
            <button 
              onClick={() => setIsDemoModalOpen(false)}
              className="w-full h-12 bg-[#306D29] text-white rounded-[20px] font-bold text-lg shadow-[0_8px_32px_rgba(0,0,0,0.2)] hover:bg-[#306D29]/90 transition-colors pointer-events-auto"
            >
              {language === 'zh' ? '确认' : 'Confirm'}
            </button>
          </div>
        </div>
      )}

      {/* Archive Modal */}
      {showArchiveModal && (
        <div className="absolute inset-0 z-[100] flex flex-col">
          <div 
            className="absolute inset-0 bg-black/20 backdrop-blur-sm" 
            onClick={() => setShowArchiveModal(false)}
          />
          
          <div className="flex-1 flex items-center justify-center p-6 w-full max-w-md mx-auto z-10 pointer-events-none">
            <div className="bg-soft-bg rounded-[32px] p-6 w-full max-h-[80vh] overflow-y-auto scrollbar-hide animate-in zoom-in-95 shadow-[0_16px_48px_rgba(0,0,0,0.2)] border border-white/60 pointer-events-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-soft-text">{language === 'zh' ? '归档文件夹' : 'Archive'}</h2>
              </div>
              
              <div className="flex flex-col gap-4">
                {archivedPlans.length === 0 ? (
                  <div className="py-8 text-center text-soft-text-light text-sm">
                    {language === 'zh' ? '暂无归档行程' : 'No archived trips'}
                  </div>
                ) : (
                  archivedPlans.map((plan) => (
                    <div key={plan.id} className="bg-white/60 backdrop-blur-xl border border-white/80 rounded-[24px] p-4 shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-[12px] overflow-hidden shrink-0">
                          <img src={`https://picsum.photos/seed/${plan.id}/200/200`} alt="plan" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-bold text-soft-text text-sm mb-1">{plan.date.split('-').slice(1).join('.')}</div>
                          <div className="text-[11px] text-soft-text-light">{plan.locationIds.length} {language === 'zh' ? '个地点' : 'locations'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUnarchivePlan(plan.id)}
                          className="w-8 h-8 rounded-full bg-[#306D29]/10 text-[#306D29] flex items-center justify-center hover:bg-[#306D29]/20 transition-colors"
                          title={language === 'zh' ? '恢复' : 'Restore'}
                        >
                          <ArchiveRestore size={14} />
                        </button>
                        <button
                          onClick={() => handleDeletePlan(plan.id)}
                          className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500/20 transition-colors"
                          title={language === 'zh' ? '删除' : 'Delete'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

