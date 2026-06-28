import { useState } from 'react';
import { Location } from '../types';
import { MapPin, ArrowRight, Tag, Globe2 } from 'lucide-react';

export function LibraryView({ locations, onSelect }: { locations: Location[], onSelect: (loc: Location) => void }) {
  const [filterCountry, setFilterCountry] = useState<string>('all');
  const [filterCity, setFilterCity] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  
  const countries = ['all', ...Array.from(new Set(locations.map(l => l.country || '未分类')))];
  
  const availableCities = filterCountry === 'all' 
    ? []
    : ['all', ...Array.from(new Set(locations.filter(l => (l.country || '未分类') === filterCountry).map(l => l.city)))];
  
  const allTypesInOrder = ['all', '美食', '咖啡', '景点', '露营'];
  const dataTypes = Array.from(new Set(locations.map(l => l.type)));
  // ensure order, then append others
  const types = Array.from(new Set([...allTypesInOrder, ...dataTypes]));

  const filteredLocations = locations.filter(l => {
    const countryMatch = filterCountry === 'all' || (l.country || '未分类') === filterCountry;
    const cityMatch = filterCountry === 'all' || filterCity === 'all' || l.city === filterCity;
    const typeMatch = filterType === 'all' || l.type === filterType;
    return countryMatch && cityMatch && typeMatch;
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-6 pt-5 pb-4 shrink-0 border-b-[3px] border-aether-green bg-aether-light z-10">
        <h2 className="text-4xl font-black mb-4 leading-none uppercase text-aether-green">Archive</h2>
        
        {/* City Filter */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide text-aether-green">
          <Globe2 size={16} className="shrink-0" />
          <span className="text-[10px] font-black uppercase tracking-widest shrink-0">区域:</span>
          
          <select
            value={filterCountry}
            onChange={(e) => {
              setFilterCountry(e.target.value);
              setFilterCity('all');
            }}
            className="border-[2px] border-aether-green rounded-xl p-1 text-xs font-bold font-sans uppercase tracking-widest outline-none bg-aether-light text-aether-green cursor-pointer"
          >
            <option value="all">全部国家</option>
            {countries.filter(c => c !== 'all').map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {filterCountry !== 'all' && (
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="border-[2px] border-aether-green rounded-xl p-1 text-xs font-bold font-sans uppercase tracking-widest outline-none bg-aether-yellow text-aether-green cursor-pointer shadow-[2px_2px_0_0_#113f1e]"
            >
              {availableCities.map(c => (
                <option key={c} value={c}>{c === 'all' ? '全部地区' : c}</option>
              ))}
            </select>
          )}
        </div>
        
        {/* Type Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide text-aether-green">
          <span className="text-[10px] font-black uppercase tracking-widest shrink-0">分类:</span>
          {types.map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-1 border-[3px] border-aether-green rounded-xl font-black text-xs uppercase tracking-widest whitespace-nowrap transition-colors ${
                filterType === t ? 'bg-aether-yellow text-aether-green shadow-[2px_2px_0_0_#113f1e]' : 'bg-aether-light text-aether-green hover:bg-aether-yellow/50'
              }`}
            >
              {t === 'all' ? '全部' : t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-aether-bg">
        {filteredLocations.length === 0 ? (
          <div className="text-center p-8 border-[3px] border-aether-green bg-aether-light rounded-2xl border-dashed">
             <p className="font-black uppercase tracking-widest text-[#5e81ac]">该区域/分类下暂无地点</p>
          </div>
        ) : (
          filteredLocations.map(loc => (
            <div 
              key={loc.id} 
              onClick={() => onSelect(loc)}
              className="border-[3px] border-aether-green rounded-2xl bg-aether-light p-4 cursor-pointer hover:-translate-y-1 hover:shadow-[4px_4px_0_0_#fde84d] transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="bg-aether-yellow px-2 py-1 rounded-lg text-[10px] font-black uppercase border-2 border-aether-green text-aether-green">
                  {loc.type}
                </span>
                <span className={`text-[10px] font-black uppercase ${loc.status === '待确认' ? 'text-aether-orange' : 'text-[#5e81ac]'}`}>
                  {loc.status}
                </span>
              </div>
              <h3 className="text-xl font-black mb-1 text-aether-green truncate">{loc.name}</h3>
              <div className="flex items-center text-xs font-bold text-[#5e81ac] mb-3">
                <MapPin size={12} className="mr-1" />
                <span className="truncate">{loc.city} · {loc.address}</span>
              </div>
              
              <p className="text-sm font-serif italic text-aether-green line-clamp-2 mb-4">"{loc.reason}"</p>
  
              <div className="flex items-center justify-between border-t-[2px] border-aether-green/20 pt-3 text-aether-green">
                <div className="flex gap-2">
                  {loc.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="flex items-center text-[10px] font-bold text-[#5e81ac] uppercase">
                      <Tag size={10} className="mr-1" />{tag}
                    </span>
                  ))}
                </div>
                <ArrowRight size={16} className="group-hover:text-aether-orange transition-colors" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
