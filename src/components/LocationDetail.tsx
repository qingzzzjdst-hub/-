import { useState } from 'react';
import { Location } from '../types';
import { X, Navigation, ExternalLink, MapPin, Tag, Edit3 } from 'lucide-react';

export function LocationDetail({ 
  location, 
  onClose,
  onUpdate,
  onDelete
}: { 
  location: Location, 
  onClose: () => void,
  onUpdate: (loc: Location) => void,
  onDelete: (id: string) => void
}) {
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [linkInput, setLinkInput] = useState('');

  const openInGaode = () => {
    // Generate Amap URI scheme or web link
    const url = `https://uri.amap.com/marker?position=${location.lng},${location.lat}&name=${encodeURIComponent(location.name)}&coordinate=gaode&callnative=1`;
    window.open(url, '_blank');
  };

  const handleSaveLink = () => {
    if (linkInput.trim()) {
      onUpdate({ ...location, originalLink: linkInput.trim() });
      setIsEditingLink(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-aether-bg z-50 flex flex-col overflow-y-auto animate-in slide-in-from-bottom-4 duration-200">
      <header className="sticky top-0 bg-aether-light border-b-[3px] border-aether-green p-4 flex justify-between items-center z-10 shrink-0">
        <button 
          onClick={onClose}
          className="w-10 h-10 border-[3px] border-aether-green rounded-xl flex items-center justify-center hover:bg-aether-yellow text-aether-green transition-colors"
        >
          <X size={20} strokeWidth={3} />
        </button>
        <span className="font-black uppercase tracking-widest text-xs text-aether-green">Detail_View</span>
        <div className="w-10 h-10"></div> {/* Spacer for centering */}
      </header>

      <div className="p-6 space-y-6 flex-1">
        <div>
          <div className="flex justify-between items-start mb-2">
            <span className="bg-aether-yellow px-3 py-1 text-[10px] font-black uppercase border-[3px] border-aether-green rounded-lg text-aether-green">
              {location.type}
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest bg-aether-green text-aether-light rounded-lg px-2 py-1">
              {location.source}
            </span>
          </div>
          <h1 className="text-4xl font-black uppercase leading-tight mb-4 break-words text-aether-green">
            {location.name}
          </h1>
          <div className="flex items-start text-sm font-bold text-[#5e81ac]">
            <MapPin size={16} className="mr-2 mt-0.5 shrink-0" />
            <span>{location.city} · {location.address}</span>
          </div>
        </div>

        <div className="border-t-[3px] border-aether-green/20 pt-6">
          <span className="text-[10px] font-black uppercase tracking-widest text-aether-orange block mb-2">Reason 推荐理由</span>
          <p className="text-lg font-serif italic text-aether-green leading-relaxed border-l-4 border-aether-yellow pl-4">
            "{location.reason}"
          </p>
        </div>

        {location.tags.length > 0 && (
          <div className="border-t-[3px] border-aether-green/20 pt-6">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#5e81ac] block mb-3">Tags 标签</span>
            <div className="flex flex-wrap gap-2">
              {location.tags.map(tag => (
                <span key={tag} className="border-2 border-aether-green rounded-lg px-3 py-1 text-[10px] font-black uppercase flex items-center bg-aether-light text-aether-green">
                  <Tag size={12} className="mr-1" /> {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {location.originalLink ? (
          <div className="border-t-[3px] border-aether-green/20 pt-6">
            <a 
              href={location.originalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 border-[3px] border-aether-green rounded-2xl bg-aether-light hover:bg-aether-green hover:text-aether-light text-aether-green transition-colors group"
            >
              <span className="font-black uppercase text-xs tracking-widest">查看原始内容</span>
              <ExternalLink size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </a>
          </div>
        ) : (
          <div className="border-t-[3px] border-aether-green/20 pt-6">
            {isEditingLink ? (
              <div className="flex flex-col gap-3">
                <input 
                  type="text" 
                  placeholder="输入小红书笔记链接..." 
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  className="w-full border-[3px] border-aether-green rounded-xl p-3 font-mono text-sm outline-none focus:bg-aether-yellow/20 text-aether-green"
                />
                <div className="flex gap-3">
                  <button 
                    onClick={handleSaveLink}
                    className="flex-1 bg-aether-green text-aether-light font-black uppercase tracking-widest py-3 rounded-xl border-[3px] border-aether-green hover:bg-aether-yellow hover:text-aether-green transition-colors"
                  >
                    保存
                  </button>
                  <button 
                    onClick={() => setIsEditingLink(false)}
                    className="flex-1 bg-aether-light text-aether-green font-black uppercase tracking-widest py-3 rounded-xl border-[3px] border-aether-green hover:bg-aether-yellow/50 transition-colors"
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setIsEditingLink(true)}
                className="w-full flex items-center justify-between p-4 border-[3px] border-aether-green rounded-2xl bg-aether-light hover:bg-aether-yellow text-aether-green transition-colors group border-dashed"
              >
                <span className="font-black uppercase text-xs tracking-widest text-[#5e81ac] group-hover:text-aether-green">手动添加笔记链接</span>
                <Edit3 size={16} className="text-[#5e81ac] group-hover:text-aether-green" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-6 bg-aether-light border-t-[3px] border-aether-green shrink-0 flex gap-4">
        <button 
          onClick={openInGaode}
          className="flex-1 bg-aether-green text-aether-light py-4 rounded-2xl font-black uppercase tracking-widest border-[3px] border-aether-green hover:bg-aether-yellow hover:text-aether-green transition-colors flex items-center justify-center gap-2"
        >
          <Navigation size={18} />
          <span>打开高德地图</span>
        </button>
      </div>
    </div>
  );
}
