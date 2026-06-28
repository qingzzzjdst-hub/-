import { useEffect, useState } from 'react';
import { Location } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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

// Custom bold icon for our brutalist theme
const boldIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="width: 24px; height: 24px; background-color: #fde84d; border: 3px solid #113f1e; transform: rotate(45deg); display: flex; align-items: center; justify-content: center; border-radius: 4px;">
           <div style="width: 6px; height: 6px; background-color: #113f1e; transform: rotate(-45deg);"></div>
         </div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

// Component to handle map re-centering
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export function MapView({ locations, onSelect }: { locations: Location[], onSelect: (loc: Location) => void }) {
  const [filterCountry, setFilterCountry] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [filterCity, setFilterCity] = useState<string>('all');

  const countries = Array.from(new Set(locations.map(l => l.country || '未分类')));
  
  // Filter available regions and cities based on selected country/region
  // Assuming region might not be in our current data, we fallback gracefully
  const availableRegions = filterCountry === 'all' 
    ? [] 
    : ['华东', '华北', '华南']; // Placeholder for regions, normally derived from data

  const availableCities = filterCountry === 'all'
    ? []
    : Array.from(new Set(locations.filter(l => (l.country || '未分类') === filterCountry).map(l => l.city)));

  const filteredLocations = locations.filter(l => {
    const countryMatch = filterCountry === 'all' || (l.country || '未分类') === filterCountry;
    const cityMatch = filterCity === 'all' || l.city === filterCity;
    // Region match ignored for now since we don't have region in data, or mock it if needed
    return countryMatch && cityMatch;
  });

  // Default to Shanghai or first location
  const center: [number, number] = filteredLocations.length > 0 
    ? [filteredLocations[0].lat, filteredLocations[0].lng] 
    : [31.2304, 121.4737];

  return (
    <div className="flex-1 relative">
      {/* Map Header Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[1000] pointer-events-none">
        <div className="bg-aether-light border-[3px] border-aether-green rounded-2xl p-4 shadow-[4px_4px_0_0_#113f1e] flex flex-col gap-3 pointer-events-auto">
          <div>
            <h2 className="text-2xl font-black leading-none uppercase text-aether-green">Map View 地图视图</h2>
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterCountry}
              onChange={(e) => {
                setFilterCountry(e.target.value);
                setFilterRegion('all');
                setFilterCity('all');
              }}
              className="flex-1 border-[2px] border-aether-green rounded-xl p-1.5 text-xs font-bold font-sans uppercase tracking-widest outline-none bg-aether-light text-aether-green cursor-pointer"
            >
              <option value="all">国家</option>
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
              className="flex-1 border-[2px] border-aether-green rounded-xl p-1.5 text-xs font-bold font-sans uppercase tracking-widest outline-none bg-aether-light text-aether-green cursor-pointer disabled:opacity-50"
              disabled={filterCountry === 'all'}
            >
              <option value="all">地区</option>
              {availableRegions.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="flex-1 border-[2px] border-aether-green rounded-xl p-1.5 text-xs font-bold font-sans uppercase tracking-widest outline-none bg-aether-light text-aether-green cursor-pointer disabled:opacity-50 disabled:bg-aether-light disabled:shadow-none"
              disabled={filterCountry === 'all'}
            >
              <option value="all">城市</option>
              {availableCities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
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
        <MapUpdater center={center} />
        {filteredLocations.map(loc => (
          <Marker 
            key={loc.id} 
            position={[loc.lat, loc.lng]} 
            icon={boldIcon}
            eventHandlers={{
              click: () => onSelect(loc)
            }}
          >
            <Popup className="brutalist-popup">
              <div className="font-sans">
                <h3 className="font-black text-sm uppercase mb-1">{loc.name}</h3>
                <p className="text-xs font-bold text-gray-500 mb-2">{loc.type}</p>
                <button 
                  onClick={() => onSelect(loc)}
                  className="w-full bg-black text-white text-[10px] font-black uppercase py-1 hover:bg-[#ffef00] hover:text-black transition-colors"
                >
                  View Detail
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Points Counter floating at bottom */}
      <div className="absolute bottom-6 left-4 z-[1000] pointer-events-none">
        <div className="text-[12px] font-black uppercase tracking-widest px-4 py-2 bg-aether-green rounded-xl text-aether-light border-[3px] border-aether-green shadow-[4px_4px_0_0_#fde84d] pointer-events-auto">
          {filteredLocations.length} POINTS
        </div>
      </div>

      {/* Adding custom css for leaflet popup to match theme */}
      <style>{`
        .leaflet-popup-content-wrapper {
          border: 3px solid #113f1e;
          border-radius: 12px;
          box-shadow: 4px 4px 0 0 #113f1e;
          background-color: #fdfdf9;
          color: #113f1e;
        }
        .leaflet-popup-tip {
          border: 3px solid #113f1e;
          border-top: none;
          border-left: none;
          background-color: #fdfdf9;
        }
        .leaflet-popup-content .bg-black {
          background-color: #113f1e;
        }
        .leaflet-popup-content .hover\\:bg-\\[\\#ffef00\\]:hover {
          background-color: #fde84d;
          color: #113f1e;
        }
        .leaflet-popup-content .text-gray-500 {
          color: #4c81c1;
        }
      `}</style>
    </div>
  );
}
