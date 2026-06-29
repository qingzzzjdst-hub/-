import { useEffect, useState, useMemo } from 'react';
import { Location, Language } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ChevronDown, ChevronUp, Plus, Filter, Tag } from 'lucide-react';

// Fix leaflet marker icon
// @ts-expect-error - Leaflet images are imported via vite
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-expect-error - Leaflet images are imported via vite
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const getMarkerIcon = (name: string, zoom: number) => {
  const showText = zoom >= 14;
  
  if (showText) {
    return L.divIcon({
      className: 'custom-marker-with-text',
      html: `
        <div style="position: relative; width: 32px; height: 38px;">
          <div style="position: absolute; bottom: 42px; left: 50%; transform: translateX(-50%); background-color: white; padding: 4px 10px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); font-size: 13px; font-weight: bold; white-space: nowrap; color: #333; pointer-events: none;">
            ${name}
          </div>
          <div style="width: 32px; height: 32px; background-color: white; border-radius: 50%; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center; position: absolute; bottom: 6px; left: 0;">
             <div style="width: 14px; height: 14px; background-color: #306D29; border-radius: 50%;"></div>
             <div style="position: absolute; bottom: -6px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid white;"></div>
          </div>
        </div>
      `,
      iconSize: [32, 38],
      iconAnchor: [16, 38]
    });
  } else {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="width: 32px; height: 32px; background-color: white; border-radius: 50%; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center; position: relative;">
               <div style="width: 14px; height: 14px; background-color: #306D29; border-radius: 50%;"></div>
               <div style="position: absolute; bottom: -6px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid white;"></div>
             </div>`,
      iconSize: [32, 38],
      iconAnchor: [16, 38]
    });
  }
};

// Component to handle map re-centering and zoom tracking
function MapUpdater({ center, onZoomChange }: { center: [number, number], onZoomChange: (zoom: number) => void }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  
  useEffect(() => {
    const handleZoom = () => {
      onZoomChange(map.getZoom());
    };
    map.on('zoomend', handleZoom);
    return () => {
      map.off('zoomend', handleZoom);
    }
  }, [map, onZoomChange]);

  return null;
}

export function MapView({ locations, onSelect, language, customTypes = [], onAddCustomType, customTags = [], onAddCustomTag }: { locations: Location[], onSelect: (loc: Location) => void, language: Language, customTypes?: string[], onAddCustomType?: (t: string) => void, customTags?: string[], onAddCustomTag?: (t: string) => void }) {
  const [filterCountry, setFilterCountry] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [filterCity, setFilterCity] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'visited' | 'unvisited'>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(12);
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  const dataTags = Array.from(new Set(locations.flatMap(l => l.tags || [])));
  const tags = ['all', ...Array.from(new Set([...customTags, ...dataTags]))];

  const countries = Array.from(new Set(locations.map(l => l.country || (language === 'zh' ? '未分类' : 'Uncategorized'))));
  
  // Filter available regions and cities based on selected country/region
  // Assuming region might not be in our current data, we fallback gracefully
  const availableRegions = filterCountry === 'all' 
    ? [] 
    : (language === 'zh' ? ['华东', '华北', '华南'] : ['East', 'North', 'South']); // Placeholder for regions, normally derived from data

  const availableCities = filterCountry === 'all'
    ? []
    : Array.from(new Set(locations.filter(l => (l.country || (language === 'zh' ? '未分类' : 'Uncategorized')) === filterCountry).map(l => l.city)));

  const filteredLocations = locations.filter(l => {
    const countryMatch = filterCountry === 'all' || (l.country || (language === 'zh' ? '未分类' : 'Uncategorized')) === filterCountry;
    const cityMatch = filterCity === 'all' || l.city === filterCity;
    const catMatch = filterCategory === 'all' || l.type === filterCategory;
    const tagMatch = filterTag === 'all' || (l.tags || []).includes(filterTag);
    const statusMatch = filterStatus === 'all' || (filterStatus === 'visited' ? l.visited : !l.visited);
    // Region match ignored for now since we don't have region in data, or mock it if needed
    return countryMatch && cityMatch && catMatch && tagMatch && statusMatch;
  });

  const allTypesInOrder = [
    { id: 'all', label: language === 'zh' ? '全部' : 'All' },
    { id: '美食', label: language === 'zh' ? '美食' : 'Food' },
    { id: '咖啡', label: language === 'zh' ? '咖啡' : 'Coffee' },
    { id: '景点', label: language === 'zh' ? '景点' : 'Attraction' },
    { id: '露营', label: language === 'zh' ? '露营' : 'Camping' },
  ];
  const defaultTypeIds = allTypesInOrder.map(t => t.id);
  const dataTypes = Array.from(new Set(locations.map(l => l.type))).filter(t => t && !defaultTypeIds.includes(t));
  
  const customTypeObjs = Array.from(new Set([...customTypes, ...dataTypes])).map(t => ({ id: t, label: t }));

  const filterCategories = [
    ...allTypesInOrder,
    ...customTypeObjs
  ];

  // Default to Shanghai or first location
  const center: [number, number] = filteredLocations.length > 0 
    ? [filteredLocations[0].lat, filteredLocations[0].lng] 
    : [31.2304, 121.4737];

  return (
    <div className="flex-1 relative">
      {/* Map Header Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[1000] pointer-events-none">
        <div className="bg-[#f7f6f2]/90 backdrop-blur-2xl rounded-[24px] p-4 shadow-[0_8px_32px_rgba(0,0,0,0.1)] border border-white/60 flex flex-col gap-3 pointer-events-auto">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold text-soft-text-light uppercase tracking-wider mb-1 block">
                {language === 'zh' ? '路集' : 'Library'}
              </span>
              <h2 className="text-[32px] font-bold leading-tight text-soft-text">{language === 'zh' ? '地图视图' : 'Map View'}</h2>
            </div>
            
            <div className="relative">
              <div 
                className={`w-8 h-8 rounded-full shadow-sm flex items-center justify-center text-soft-text cursor-pointer transition-colors mt-2 ${showFilterMenu ? 'bg-soft-text text-white' : 'bg-white/60 hover:bg-white/90 border border-white/60'}`}
                onClick={() => setShowFilterMenu(!showFilterMenu)}
              >
                <Filter size={16} />
              </div>
              
              {showFilterMenu && (
                <div className="absolute top-full right-0 mt-3 bg-white/90 backdrop-blur-2xl rounded-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.1)] py-2 z-[9999] min-w-[160px] max-h-[70vh] overflow-y-auto border border-white/60 animate-in fade-in slide-in-from-top-2 text-sm font-medium">
                  <div className="px-4 py-2 text-soft-text-light/70 text-xs font-bold uppercase">{language === 'zh' ? '状态' : 'Status'}</div>
                  <button 
                    className={`w-full text-left px-4 py-2.5 hover:bg-black/5 transition-colors ${filterStatus === 'all' ? 'text-soft-green font-bold' : 'text-soft-text'}`}
                    onClick={() => { setFilterStatus('all'); setShowFilterMenu(false); }}
                  >{language === 'zh' ? '全部' : 'All'}</button>
                  <button 
                    className={`w-full text-left px-4 py-2.5 hover:bg-black/5 transition-colors ${filterStatus === 'visited' ? 'text-soft-green font-bold' : 'text-soft-text'}`}
                    onClick={() => { setFilterStatus('visited'); setShowFilterMenu(false); }}
                  >{language === 'zh' ? '已打卡' : 'Visited'}</button>
                  <button 
                    className={`w-full text-left px-4 py-2.5 hover:bg-black/5 transition-colors ${filterStatus === 'unvisited' ? 'text-soft-green font-bold' : 'text-soft-text'}`}
                    onClick={() => { setFilterStatus('unvisited'); setShowFilterMenu(false); }}
                  >{language === 'zh' ? '未打卡' : 'Unvisited'}</button>

                  <div className="my-1 border-t border-soft-text/10"></div>
                  
                  <div className="px-4 py-2 text-soft-text-light/70 text-xs font-bold uppercase">{language === 'zh' ? '标签' : 'Tags'}</div>
                  {tags.map(t => (
                    <button 
                      key={t}
                      className={`w-full text-left px-4 py-2.5 hover:bg-black/5 transition-colors ${filterTag === t ? 'text-soft-green font-bold' : 'text-soft-text'}`}
                      onClick={() => { setFilterTag(t); setShowFilterMenu(false); }}
                    >
                      <div className="flex items-center gap-2">
                        {t !== 'all' && <Tag size={12} className="opacity-70" />}
                        {t === 'all' ? (language === 'zh' ? '全标签' : 'All Tags') : t}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterCountry}
              onChange={(e) => {
                setFilterCountry(e.target.value);
                setFilterRegion('all');
                setFilterCity('all');
              }}
              className="flex-1 bg-white/70 border border-white/60 shadow-sm rounded-[12px] p-2 text-xs font-semibold text-soft-text outline-none cursor-pointer appearance-none"
            >
              <option value="all">{language === 'zh' ? '国家' : 'Country'}</option>
              {countries.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            
            <select
              value={filterRegion}
              onChange={(e) => {
                setFilterRegion(e.target.value);
                setFilterCity('all');
              }}
              className="flex-1 bg-white/70 border border-white/60 shadow-sm rounded-[12px] p-2 text-xs font-semibold text-soft-text outline-none cursor-pointer appearance-none disabled:opacity-50"
              disabled={filterCountry === 'all'}
            >
              <option value="all">{language === 'zh' ? '地区' : 'Region'}</option>
              {availableRegions.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="flex-1 bg-white/70 border border-white/60 shadow-sm rounded-[12px] p-2 text-xs font-semibold text-soft-text outline-none cursor-pointer appearance-none disabled:opacity-50"
              disabled={filterCountry === 'all'}
            >
              <option value="all">{language === 'zh' ? '城市' : 'City'}</option>
              {availableCities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          
          <div className="relative mt-1">
            <div className={`flex flex-wrap gap-2 transition-all duration-300 pr-8 ${isCategoriesExpanded ? 'max-h-[200px] overflow-y-auto' : 'max-h-[36px] overflow-hidden'}`}>
              {filterCategories.map(cat => (
                 <button
                   key={cat.id}
                   onClick={() => setFilterCategory(cat.id)}
                   className={`shrink-0 px-4 py-2 rounded-[16px] text-xs font-bold transition-colors shadow-sm ${filterCategory === cat.id ? 'bg-[#333] text-white' : 'bg-white text-soft-text hover:bg-white/80'}`}
                 >
                   {cat.label}
                 </button>
              ))}
              
              {isAddingCategory ? (
                <div className="flex items-center gap-2 bg-white/60 rounded-[16px] p-1 shadow-sm h-[32px] shrink-0">
                  <input 
                    type="text" 
                    autoFocus
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && newCategory.trim()) {
                        onAddCustomType?.(newCategory.trim());
                        setFilterCategory(newCategory.trim());
                        setNewCategory('');
                        setIsAddingCategory(false);
                      } else if (e.key === 'Escape') {
                        setIsAddingCategory(false);
                      }
                    }}
                    onBlur={() => {
                      if (newCategory.trim()) {
                        onAddCustomType?.(newCategory.trim());
                        setFilterCategory(newCategory.trim());
                      }
                      setNewCategory('');
                      setIsAddingCategory(false);
                    }}
                    placeholder={language === 'zh' ? '新类别...' : 'New type...'}
                    className="w-24 px-2 py-0.5 text-xs font-bold bg-transparent outline-none text-soft-text"
                  />
                </div>
              ) : (
                <button
                  onClick={() => { setIsAddingCategory(true); setIsCategoriesExpanded(true); }}
                  className="w-[42px] h-[32px] shrink-0 rounded-[16px] bg-white text-soft-text hover:bg-white/80 shadow-sm flex items-center justify-center transition-all mt-[2px]"
                >
                  <Plus size={16} strokeWidth={2.5} />
                </button>
              )}
            </div>
            {(filterCategories.length > 4 || isAddingCategory) && (
              <button 
                onClick={() => setIsCategoriesExpanded(!isCategoriesExpanded)}
                className="absolute right-0 top-0 h-[36px] w-8 flex items-center justify-center bg-gradient-to-l from-[#f7f6f2] via-[#f7f6f2] to-transparent text-soft-text-light hover:text-soft-text transition-colors"
              >
                {isCategoriesExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            )}
          </div>
        </div>
      </div>

      <MapContainer 
        center={center} 
        zoom={12} 
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        <MapUpdater center={center} onZoomChange={setZoomLevel} />
        {filteredLocations.map(loc => (
          <Marker 
            key={loc.id} 
            position={[loc.lat, loc.lng]} 
            icon={getMarkerIcon(loc.name, zoomLevel)}
            eventHandlers={{
              click: () => onSelect(loc)
            }}
          >
            <Popup className="soft-popup">
              <div className="font-sans px-1">
                <h3 className="font-bold text-sm mb-1 text-soft-text">{loc.name}</h3>
                <p className="text-xs font-semibold text-soft-text-light mb-3">{loc.type}</p>
                <button 
                  onClick={() => onSelect(loc)}
                  className="w-full bg-soft-bg text-soft-text text-xs font-semibold rounded-lg py-2 hover:bg-soft-text hover:text-white transition-colors"
                >
                  {language === 'zh' ? '查看详情' : 'View Detail'}
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Points Counter floating at bottom */}
      <div className="absolute bottom-[132px] left-6 z-[1000] pointer-events-none">
        <div className="text-xs font-semibold px-4 py-2 bg-white/90 backdrop-blur-md rounded-full text-soft-text shadow-sm pointer-events-auto border border-white" style={{ marginTop: '0px', marginLeft: '0px', paddingTop: '8px' }}>
          {filteredLocations.length} {language === 'zh' ? '个地点' : 'locations'}
        </div>
      </div>

      {/* Adding custom css for leaflet popup to match theme */}
      <style>{`
        .leaflet-popup-content-wrapper {
          border: none;
          border-radius: 20px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          background-color: var(--color-brand-cream);
          color: var(--color-brand-dark);
        }
        .leaflet-popup-tip {
          background-color: var(--color-brand-cream);
          box-shadow: none;
        }
      `}</style>
    </div>
  );
}

