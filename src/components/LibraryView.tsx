import { useState } from 'react';
import { Location, Language, ViewState } from '../types';
import { MapPin, ArrowRight, Tag, Globe2, ArrowLeft, Search, Filter, Plus, ChevronDown, ChevronUp, ChevronLeft, Pin, Trash2, CheckCircle, Circle } from 'lucide-react';

export function LibraryView({ 
  locations, 
  onSelect, 
  onBack, 
  language, 
  customTypes = [], 
  onAddCustomType, 
  customTags = [], 
  onAddCustomTag,
  isSelectionMode,
  selectedIds,
  onToggleSelection,
  onNavigate,
  onUpdate,
  onDelete
}: { 
  locations: Location[], 
  onSelect: (loc: Location) => void, 
  onBack?: () => void, 
  language: Language, 
  customTypes?: string[], 
  onAddCustomType?: (t: string) => void, 
  customTags?: string[], 
  onAddCustomTag?: (t: string) => void,
  isSelectionMode?: boolean,
  selectedIds?: string[],
  onToggleSelection?: (id: string) => void,
  onNavigate?: (view: ViewState) => void,
  onUpdate?: (loc: Location) => void,
  onDelete?: (id: string) => void
}) {
  const [filterCountry, setFilterCountry] = useState<string>(language === 'zh' ? '中国' : 'China');
  const [filterCity, setFilterCity] = useState<string>(language === 'zh' ? '上海' : 'Shanghai');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'visited' | 'unvisited'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [activePinMenu, setActivePinMenu] = useState<string | null>(null);
  
  const [showSearch, setShowSearch] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  
  const [showCountrySelect, setShowCountrySelect] = useState(false);
  const [showCitySelect, setShowCitySelect] = useState(false);

  const [isAddingType, setIsAddingType] = useState(false);
  const [newType, setNewType] = useState('');
  const [isTypesExpanded, setIsTypesExpanded] = useState(false);
  
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [isTagsExpanded, setIsTagsExpanded] = useState(false);
  
  const countries = ['all', ...Array.from(new Set(locations.map(l => l.country || (language === 'zh' ? '未分类' : 'Uncategorized'))))];
  
  const availableCities = filterCountry === 'all' 
    ? []
    : ['all', ...Array.from(new Set(locations.filter(l => (l.country || (language === 'zh' ? '未分类' : 'Uncategorized')) === filterCountry).map(l => l.city)))];
  
  const allTypesInOrder = ['all', language === 'zh' ? '美食' : 'Food', language === 'zh' ? '咖啡' : 'Cafe', language === 'zh' ? '景点' : 'Attraction', language === 'zh' ? '露营' : 'Camping'];
  const dataTypes = Array.from(new Set(locations.map(l => l.type)));
  // ensure order, then append others
  const types = Array.from(new Set([...allTypesInOrder, ...customTypes, ...dataTypes]));

  const dataTags = Array.from(new Set(locations.flatMap(l => l.tags || [])));
  const tags = ['all', ...Array.from(new Set([...customTags, ...dataTags]))];

  const filteredLocations = locations.filter(l => {
    const countryMatch = filterCountry === 'all' || (l.country || (language === 'zh' ? '未分类' : 'Uncategorized')) === filterCountry;
    const cityMatch = filterCountry === 'all' || filterCity === 'all' || l.city === filterCity;
    const typeMatch = filterType === 'all' || l.type === filterType;
    const tagMatch = filterTag === 'all' || (l.tags || []).includes(filterTag);
    const statusMatch = filterStatus === 'all' || (filterStatus === 'visited' ? l.visited : !l.visited);
    const searchMatch = !searchQuery || l.name.toLowerCase().includes(searchQuery.toLowerCase());
    return countryMatch && cityMatch && typeMatch && tagMatch && statusMatch && searchMatch;
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-soft-bg relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' viewBox=\'0 0 20 20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'2\' cy=\'2\' r=\'1\' fill=\'%23000000\'/%3E%3C/svg%3E")' }}></div>
      
      <div className="px-6 pt-10 pb-2 shrink-0 z-20 relative">
        {/* Breadcrumb & Title */}
        <div className="mb-6 relative">
          {onBack && (
            <div className="mb-4 -ml-[6px] -mt-[17px]">
              <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white rounded-full text-soft-text shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:shadow-md transition-all">
                <ChevronLeft size={24} style={{ marginLeft: '-2px' }} />
              </button>
            </div>
          )}
          <h1 className="text-[36px] pt-[3px] font-bold leading-tight text-soft-text tracking-tight pl-[10px]">
            {language === 'zh' ? '收藏夹' : 'Library'}
          </h1>
        </div>

        {/* Search Bar */}
        <div className="mb-6 flex gap-3 relative">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-soft-text-light font-bold" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'zh' ? '搜索地点、城市或标签' : 'Search locations, cities or tags'}
              className="w-full bg-white/60 backdrop-blur-md border border-white/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] rounded-[12px] py-3.5 pl-11 pr-4 text-sm font-bold text-soft-text outline-none focus:ring-2 focus:ring-[#306D29]/20 -mt-[12px]"
            />
          </div>
          <button 
            onClick={() => setShowFilterMenu(!showFilterMenu)}
            className="w-[48px] h-[48px] shrink-0 bg-[#222222] text-white shadow-[0_4px_12px_rgba(0,0,0,0.1)] rounded-full flex items-center justify-center hover:bg-black transition-transform active:scale-95 -mt-[12px] ml-0"
            style={{ paddingTop: '-15px' }}
          >
            <Filter size={20} />
          </button>

          {/* Filter Popover */}
          {showFilterMenu && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-[180px] bg-white/95 backdrop-blur-2xl border border-white/80 shadow-[0_16px_48px_rgba(0,0,0,0.12)] rounded-[20px] p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                <div className="px-3 py-2 text-[10px] font-bold text-soft-text-light uppercase tracking-wide">
                  {language === 'zh' ? '状态' : 'Status'}
                </div>
                <button 
                  onClick={() => { setFilterStatus('all'); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2.5 rounded-[12px] text-sm font-bold transition-colors ${filterStatus === 'all' ? 'text-[#306D29] bg-[#306D29]/5' : 'text-soft-text hover:bg-black/5'}`}
                >
                  {language === 'zh' ? '全部' : 'All'}
                </button>
                <button 
                  onClick={() => { setFilterStatus('visited'); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2.5 rounded-[12px] text-sm font-bold transition-colors ${filterStatus === 'visited' ? 'text-[#306D29] bg-[#306D29]/5' : 'text-soft-text hover:bg-black/5'}`}
                >
                  {language === 'zh' ? '已打卡' : 'Visited'}
                </button>
                <button 
                  onClick={() => { setFilterStatus('unvisited'); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2.5 rounded-[12px] text-sm font-bold transition-colors ${filterStatus === 'unvisited' ? 'text-[#306D29] bg-[#306D29]/5' : 'text-soft-text hover:bg-black/5'}`}
                >
                  {language === 'zh' ? '未打卡' : 'Not visited'}
                </button>

                <div className="h-[1px] bg-soft-text-light/10 my-1 mx-3" />

                <div className="px-3 py-2 text-[10px] font-bold text-soft-text-light uppercase tracking-wide">
                  {language === 'zh' ? '标签' : 'Tags'}
                </div>
                <button 
                  onClick={() => { setFilterTag('all'); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2.5 rounded-[12px] text-sm font-bold transition-colors ${filterTag === 'all' ? 'text-[#306D29] bg-[#306D29]/5' : 'text-soft-text hover:bg-black/5'}`}
                >
                  {language === 'zh' ? '全标签' : 'All Tags'}
                </button>
                {tags.map(t => (
                  <button 
                    key={t}
                    onClick={() => { setFilterTag(t); setShowFilterMenu(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-[12px] text-sm font-bold transition-colors flex items-center gap-2 ${filterTag === t ? 'text-[#306D29] bg-[#306D29]/5' : 'text-soft-text hover:bg-black/5'}`}
                  >
                    <Tag size={14} className="shrink-0 opacity-60" />
                    <span className="truncate">{t}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Type Filter */}
        <div className="relative mb-6">
          <div className={`flex flex-wrap items-center gap-3 transition-all duration-300 pr-8 ${isTypesExpanded ? 'max-h-[200px] overflow-y-auto' : 'max-h-[36px] overflow-hidden'}`}>
            {types.map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-4 py-1.5 rounded-[12px] text-sm font-bold whitespace-nowrap transition-all backdrop-blur-md shrink-0 ${
                  filterType === t 
                    ? 'bg-soft-text/90 text-white shadow-[0_4px_12px_rgba(0,0,0,0.1)] border border-transparent' 
                    : 'bg-white/40 text-soft-text hover:bg-white/70 border border-white/60 shadow-[0_2px_8px_rgba(0,0,0,0.02)]'
                }`}
              >
                {t === 'all' ? (language === 'zh' ? '全部' : 'All') : t}
              </button>
            ))}
            
            {/* Custom Type Add */}
            {isAddingType ? (
              <div className="flex items-center gap-2 bg-white/60 rounded-[12px] p-1 shadow-sm border border-white/60 shrink-0 h-[32px]">
                <input 
                  type="text" 
                  autoFocus
                  value={newType}
                  onChange={e => setNewType(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && newType.trim()) {
                      onAddCustomType?.(newType.trim());
                      setFilterType(newType.trim());
                      setNewType('');
                      setIsAddingType(false);
                    } else if (e.key === 'Escape') {
                      setIsAddingType(false);
                    }
                  }}
                  onBlur={() => {
                    if (newType.trim()) {
                      onAddCustomType?.(newType.trim());
                      setFilterType(newType.trim());
                    }
                    setNewType('');
                    setIsAddingType(false);
                  }}
                  placeholder={language === 'zh' ? '新类别...' : 'New type...'}
                  className="w-24 px-2 py-0.5 text-sm font-bold bg-transparent outline-none text-soft-text"
                />
              </div>
            ) : (
              <button
                onClick={() => setIsAddingType(true)}
                className="w-[42px] h-[32px] shrink-0 rounded-[12px] bg-white/40 text-soft-text hover:bg-white/70 border border-white/60 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center justify-center transition-all"
              >
                <Plus size={18} strokeWidth={2.5} />
              </button>
            )}
          </div>
          
        </div>

        {/* Location Dropdowns */}
        <div className="flex items-center gap-3 mb-2">
          {/* Country Dropdown */}
          <div className="relative flex-1">
            <button 
              className="w-full flex items-center justify-between bg-white/60 backdrop-blur-md border border-white/80 rounded-xl px-4 py-2.5 text-sm font-bold text-soft-text shadow-sm -mt-[4px]"
              onClick={() => { setShowCountrySelect(!showCountrySelect); setShowCitySelect(false); }}
            >
              <span className="truncate">{filterCountry === 'all' ? (language === 'zh' ? '全部国家' : 'All Countries') : filterCountry}</span>
              <ChevronDown size={16} className="shrink-0 opacity-50" />
            </button>
            {showCountrySelect && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white/90 backdrop-blur-2xl rounded-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.1)] py-2 z-50 max-h-60 overflow-y-auto border border-white/60 animate-in fade-in slide-in-from-top-2 text-sm font-medium">
                <button 
                  className="w-full text-left px-4 py-2 hover:bg-black/5 transition-colors text-soft-text"
                  onClick={() => { setFilterCountry('all'); setShowCountrySelect(false); }}
                >{language === 'zh' ? '全部国家' : 'All Countries'}</button>
                {countries.filter(c => c !== 'all').map(c => (
                  <button 
                    key={c}
                    className="w-full text-left px-4 py-2 hover:bg-black/5 transition-colors text-soft-text"
                    onClick={() => { setFilterCountry(c); setFilterCity('all'); setShowCountrySelect(false); }}
                  >{c}</button>
                ))}
              </div>
            )}
          </div>

          {/* City Dropdown */}
          <div className="relative flex-1">
            <button 
              className="w-full flex items-center justify-between bg-white/60 backdrop-blur-md border border-white/80 rounded-xl px-4 py-2.5 text-sm font-bold text-soft-text shadow-sm -mt-[4px]"
              onClick={() => { 
                if (filterCountry !== 'all') {
                  setShowCitySelect(!showCitySelect); 
                  setShowCountrySelect(false);
                }
              }}
              style={{ opacity: filterCountry === 'all' ? 0.5 : 1, cursor: filterCountry === 'all' ? 'default' : 'pointer' }}
            >
              <span className="truncate">{filterCity === 'all' ? (language === 'zh' ? '全部地区' : 'All Regions') : filterCity}</span>
              <ChevronDown size={16} className="shrink-0 opacity-50" />
            </button>
            {showCitySelect && filterCountry !== 'all' && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white/90 backdrop-blur-2xl rounded-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.1)] py-2 z-50 max-h-60 overflow-y-auto border border-white/60 animate-in fade-in slide-in-from-top-2 text-sm font-medium">
                <button 
                  className="w-full text-left px-4 py-2 hover:bg-black/5 transition-colors text-soft-text"
                  onClick={() => { setFilterCity('all'); setShowCitySelect(false); }}
                >{language === 'zh' ? '全部地区' : 'All Regions'}</button>
                {availableCities.filter(c => c !== 'all').map(c => (
                  <button 
                    key={c}
                    className="w-full text-left px-4 py-2 hover:bg-black/5 transition-colors text-soft-text"
                    onClick={() => { setFilterCity(c); setShowCitySelect(false); }}
                  >{c}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-32 relative z-10 custom-scrollbar">
        {filteredLocations.length === 0 ? (
          <div className="grid grid-cols-2 gap-4" style={{ paddingTop: '8px', paddingBottom: '8px', marginBottom: '108px' }}>
            {/* Demo Card */}
            <div className="bg-white/60 backdrop-blur-2xl rounded-[24px] border border-white/80 p-0 flex flex-col relative overflow-hidden shadow-sm opacity-60 grayscale-[0.3]">
              <div className="w-full h-32 bg-soft-accent/30 relative shrink-0">
                 <img src="https://picsum.photos/seed/demo/600/300" alt="Demo" className="w-full h-full object-cover" />
              </div>
              <div className="p-3 flex flex-col flex-1 bg-white/40">
                <div className="bg-[#E7F0E6] text-[#306D29] rounded-[8px] px-2 py-0.5 text-[10px] font-bold shadow-sm mb-2 self-start -mt-6 relative z-10">
                  {language === 'zh' ? '示例类型' : 'Demo Type'}
                </div>
                <h3 className="text-sm font-bold text-soft-text mb-1 leading-tight line-clamp-2 pr-4 relative">
                  {language === 'zh' ? '示例地点 (演示)' : 'Demo Location'}
                </h3>
                <div className="flex items-center gap-1 text-soft-text-light text-[10px] font-medium w-full truncate mt-auto">
                  <MapPin size={10} className="shrink-0" />
                  <span className="truncate">{language === 'zh' ? '示例城市' : 'Demo City'}</span>
                </div>
              </div>
            </div>
            
            {/* Add New Card */}
            <div 
              onClick={() => onNavigate?.('import')}
              className="bg-white/40 backdrop-blur-2xl rounded-[24px] border-2 border-dashed border-soft-text-light/30 p-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/60 hover:border-soft-text-light/50 transition-all min-h-[220px]"
            >
              <div className="w-12 h-12 rounded-full bg-[#306D29]/10 text-[#306D29] flex items-center justify-center mb-2">
                <Plus size={24} />
              </div>
              <p className="text-sm font-bold text-soft-text-light">
                {language === 'zh' ? '添加待出行任务' : 'Add New Task'}
              </p>
            </div>
          </div>
        ) : (
          <div 
            className="flex flex-col gap-5"
            style={{
              paddingTop: '8px',
              paddingBottom: '8px',
              marginBottom: '108px',
            }}
          >
            {filteredLocations.map((loc, idx) => {
              const isSelected = selectedIds?.includes(loc.id);
              return (
                <div 
                  key={loc.id} 
                  onClick={() => isSelectionMode ? onToggleSelection?.(loc.id) : onSelect(loc)}
                  className={`backdrop-blur-2xl rounded-[24px] border p-0 flex flex-col cursor-pointer hover:-translate-y-1 transition-all relative overflow-hidden ${
                    isSelected ? 'bg-white/80 border-[#306D29] shadow-[0_12px_32px_rgba(48,109,41,0.1)]' : 'bg-white/40 border-white/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)]'
                  }`}
                >
                  {/* Image area */}
                  <div className="w-full h-48 bg-soft-accent/30 relative shrink-0">
                     <img src={`https://picsum.photos/seed/${loc.id}/600/300`} alt={loc.name} className="w-full h-full object-cover" />
                     
                     {/* Pin Menu Button */}
                     <button 
                       onClick={(e) => {
                         e.stopPropagation();
                         setActivePinMenu(activePinMenu === loc.id ? null : loc.id);
                       }}
                       className="absolute top-4 right-4 w-10 h-10 bg-black/30 hover:bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors z-20"
                     >
                       <Pin size={18} className={loc.visited ? 'fill-current text-[#306D29]' : ''} />
                     </button>
                     
                     {/* Pin Dropdown Menu */}
                     {activePinMenu === loc.id && (
                       <div 
                         className="absolute top-16 right-4 bg-white/95 backdrop-blur-xl rounded-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.15)] py-2 w-36 z-30 border border-white/60 animate-in fade-in slide-in-from-top-2"
                         onClick={(e) => e.stopPropagation()}
                       >
                         <button 
                           onClick={() => {
                             if (onUpdate) onUpdate({ ...loc, visited: true });
                             setActivePinMenu(null);
                           }}
                           className="w-full px-4 py-2.5 text-left text-sm font-bold flex items-center gap-2 hover:bg-black/5 transition-colors text-soft-text"
                         >
                           <CheckCircle size={16} className={loc.visited ? 'text-[#306D29]' : 'text-soft-text-light'} />
                           {language === 'zh' ? '已打卡' : 'Visited'}
                         </button>
                         <button 
                           onClick={() => {
                             if (onUpdate) onUpdate({ ...loc, visited: false });
                             setActivePinMenu(null);
                           }}
                           className="w-full px-4 py-2.5 text-left text-sm font-bold flex items-center gap-2 hover:bg-black/5 transition-colors text-soft-text"
                         >
                           <Circle size={16} className={!loc.visited ? 'text-soft-text-light' : 'text-soft-text-light'} />
                           {language === 'zh' ? '未打卡' : 'Unvisited'}
                         </button>
                         <div className="h-[1px] bg-black/5 my-1 mx-2" />
                         <button 
                           onClick={() => {
                             if (onDelete) onDelete(loc.id);
                             setActivePinMenu(null);
                           }}
                           className="w-full px-4 py-2.5 text-left text-sm font-bold flex items-center gap-2 hover:bg-red-50 transition-colors text-red-500"
                         >
                           <Trash2 size={16} />
                           {language === 'zh' ? '删除' : 'Delete'}
                         </button>
                       </div>
                     )}
                  </div>
                  
                  <div className="p-5 flex flex-col flex-1 bg-white/40">
                    {/* Top row */}
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div className="flex gap-2">
                        {isSelectionMode && (
                          <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-[#306D29] bg-[#306D29] text-white' : 'border-soft-text-light/30'}`}>
                            {isSelected && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4"><path d="M20 6L9 17l-5-5"/></svg>}
                          </div>
                        )}
                        <div className="bg-white/60 backdrop-blur-md text-soft-text border border-white/80 rounded-xl px-4 py-1 font-bold text-sm shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                          {loc.type}
                        </div>
                      </div>
                      {loc.visited && (
                        <span className="text-soft-text-light text-sm font-bold tracking-wide">
                          {language === 'zh' ? '已打卡' : 'Visited'}
                        </span>
                      )}
                    </div>
                  
                    {/* Title */}
                    <h3 className="text-2xl font-bold text-soft-text mb-2 relative z-10 drop-shadow-sm">{loc.name}</h3>
                    
                    {/* Address */}
                    <div className="flex items-start gap-1 text-soft-text-light text-sm font-medium mb-4 relative z-10">
                      <MapPin size={16} className="mt-0.5 shrink-0" />
                      <span className="leading-tight">{loc.city} · {loc.address || (language === 'zh' ? '地址未知' : 'Address unknown')}</span>
                    </div>
                    
                    {/* Quote */}
                    {loc.reason && (
                      <div className="italic text-soft-text-light font-medium leading-relaxed mb-4 relative z-10 bg-white/30 p-3 rounded-[16px] border border-white/40">
                        "{loc.reason}"
                      </div>
                    )}
                    
                    {/* Divider */}
                    <div className="h-[1px] w-full bg-soft-text-light/10 mb-4 relative z-10"></div>
                    
                    {/* Bottom row */}
                    <div className="flex items-center justify-between relative z-10 mt-auto">
                      <div className="flex items-center gap-3 text-soft-text-light text-sm font-bold">
                        <div className="flex items-center gap-1">
                          <Tag size={14} /> {language === 'zh' ? '出片' : 'Photogenic'}
                        </div>
                        <div className="flex items-center gap-1">
                          <Tag size={14} /> {language === 'zh' ? '庭院' : 'Courtyard'}
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/50 flex items-center justify-center border border-white/60 text-soft-text group-hover:bg-soft-text group-hover:text-white transition-colors">
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
}
