import { useState } from 'react';
import { Location, Language } from '../types';
import { X, Navigation, ExternalLink, MapPin, Tag, Edit3 } from 'lucide-react';

export function LocationDetail({ 
  location, 
  onClose,
  onUpdate,
  onDelete,
  language,
  customTypes = [],
  onAddCustomType,
  customTags = [],
  onAddCustomTag,
  allLocations = []
}: { 
  location: Location, 
  onClose: () => void,
  onUpdate: (loc: Location) => void,
  onDelete: (id: string) => void,
  language: Language,
  customTypes?: string[],
  onAddCustomType?: (t: string) => void,
  customTags?: string[],
  onAddCustomTag?: (t: string) => void,
  allLocations?: Location[]
}) {
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [linkInput, setLinkInput] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(location);

  const [showTypeSelect, setShowTypeSelect] = useState(false);
  const [isAddingType, setIsAddingType] = useState(false);
  const [newTypeInput, setNewTypeInput] = useState('');

  const [showTagsSelect, setShowTagsSelect] = useState(false);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');

  // Extract all existing types from locations
  const allTypesInOrder = ['all', language === 'zh' ? '美食' : 'Food', language === 'zh' ? '咖啡' : 'Cafe', language === 'zh' ? '景点' : 'Attraction', language === 'zh' ? '露营' : 'Camping'];
  const dataTypes = Array.from(new Set(allLocations.map(l => l.type)));
  const allAvailableTypes = Array.from(new Set([...allTypesInOrder.filter(t => t !== 'all'), ...customTypes, ...dataTypes]));

  // Extract all existing tags from locations
  const dataTags = Array.from(new Set(allLocations.flatMap(l => l.tags || [])));
  const allAvailableTags = Array.from(new Set([...customTags, ...dataTags]));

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
    <div className="absolute inset-0 bg-soft-bg z-50 flex flex-col animate-in slide-in-from-right-4 duration-300">
      <div className="relative h-72 rounded-b-[40px] shrink-0 overflow-hidden shadow-sm">
        <img src={`https://picsum.photos/seed/${location.id}/800/600`} className="absolute inset-0 w-full h-full object-cover" alt={location.name} />
        {/* Header inside the hero area */}
        <header className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center bg-black/40 backdrop-blur-md rounded-full transition-colors text-white hover:bg-black/60"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button 
            onClick={() => {
              if (isEditing) {
                onUpdate(editForm);
                setIsEditing(false);
              } else {
                setEditForm(location);
                setIsEditing(true);
              }
            }}
            className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center backdrop-blur-md hover:bg-black/60 transition-colors"
          >
             {isEditing ? (
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><polyline points="20 6 9 17 4 12"/></svg>
             ) : (
               <Edit3 size={18} className="text-white" />
             )}
          </button>
        </header>
      </div>

      <div className="flex-1 overflow-y-auto px-6 -mt-16 relative z-10 custom-scrollbar pb-32">
        {/* Liquid Glass Card */}
        <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[32px] p-6 shadow-sm mb-6 flex flex-col gap-6">
          
          {/* Tags Header */}
          <div className="flex justify-between items-center">
            {isEditing ? (
              <div className="relative">
                <button 
                  onClick={() => setShowTypeSelect(!showTypeSelect)}
                  className="bg-[#306D29] text-white px-4 py-1.5 rounded-[12px] text-xs font-bold border border-soft-text/20 flex items-center justify-between min-w-[80px]"
                >
                  {editForm.type || 'Select Type'}
                </button>
                
                {showTypeSelect && (
                  <div className="absolute top-full left-0 mt-2 bg-white/90 backdrop-blur-2xl rounded-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.1)] p-2 z-50 min-w-[140px] border border-white/60 text-sm font-medium">
                    {allAvailableTypes.map(t => (
                      <button 
                        key={t}
                        className={`w-full text-left px-3 py-2 rounded-lg hover:bg-black/5 transition-colors ${editForm.type === t ? 'text-[#306D29] bg-black/5' : 'text-soft-text'}`}
                        onClick={() => { setEditForm({...editForm, type: t}); setShowTypeSelect(false); }}
                      >
                        {t}
                      </button>
                    ))}
                    
                    <div className="mt-1 pt-1 border-t border-soft-text/10">
                      {isAddingType ? (
                        <input 
                          type="text" 
                          autoFocus
                          value={newTypeInput}
                          onChange={e => setNewTypeInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && newTypeInput.trim()) {
                              onAddCustomType?.(newTypeInput.trim());
                              setEditForm({...editForm, type: newTypeInput.trim()});
                              setNewTypeInput('');
                              setIsAddingType(false);
                              setShowTypeSelect(false);
                            } else if (e.key === 'Escape') {
                              setIsAddingType(false);
                            }
                          }}
                          placeholder={language === 'zh' ? '新类别...' : 'New type...'}
                          className="w-full px-3 py-1.5 text-sm bg-black/5 rounded-lg outline-none text-soft-text"
                        />
                      ) : (
                        <button
                          onClick={() => setIsAddingType(true)}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-black/5 transition-colors text-soft-text-light flex items-center gap-1"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                          {language === 'zh' ? '添加新类别' : 'Add new type'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#306D29] text-white px-4 py-1.5 rounded-[12px] text-xs font-bold border border-soft-text/5">
                {location.type}
              </div>
            )}
            
            {isEditing ? (
              <input 
                type="text" 
                value={editForm.source} 
                onChange={e => setEditForm({...editForm, source: e.target.value})}
                className="bg-soft-text text-white px-4 py-1.5 rounded-[12px] text-xs font-bold shadow-sm outline-none w-24 text-center border border-white/20"
                placeholder="Source"
              />
            ) : (
              <div className="bg-soft-text text-white px-4 py-1.5 rounded-[12px] text-xs font-bold shadow-sm">
                {location.source}
              </div>
            )}
          </div>

          {/* Title and Location */}
          <div className="flex flex-col gap-3">
            {isEditing ? (
              <input 
                type="text" 
                value={editForm.name} 
                onChange={e => setEditForm({...editForm, name: e.target.value})}
                className="text-[36px] font-black leading-[1.1] text-soft-text drop-shadow-sm tracking-tight outline-none bg-transparent border-b border-soft-text/20 w-full"
                placeholder="Name"
              />
            ) : (
              <h1 className="text-[36px] font-black leading-[1.1] text-soft-text drop-shadow-sm tracking-tight">
                {location.name}
              </h1>
            )}
            
            <div className="flex flex-col gap-1 w-full">
              <div className="flex items-center text-[13px] font-bold text-soft-text-light drop-shadow-sm w-full gap-2">
                <MapPin size={14} className="shrink-0 text-[#5C6B89]" />
                {isEditing ? (
                  <>
                    <input 
                      type="text" 
                      value={editForm.city} 
                      onChange={e => setEditForm({...editForm, city: e.target.value})}
                      className="outline-none bg-transparent border-b border-soft-text/20 w-16"
                      placeholder="City"
                    />
                    <span>·</span>
                    <input 
                      type="text" 
                      value={editForm.address} 
                      onChange={e => setEditForm({...editForm, address: e.target.value})}
                      className="outline-none bg-transparent border-b border-soft-text/20 flex-1 min-w-0"
                      placeholder="Address"
                    />
                  </>
                ) : (
                  <button onClick={openInGaode} className="text-left hover:text-[#5C6B89] transition-colors">
                    {location.city} · {location.address}
                  </button>
                )}
              </div>
              {!isEditing && (
                <button 
                  onClick={openInGaode}
                  className="text-[10px] text-[#5C6B89]/70 pl-6 text-left hover:text-[#5C6B89] transition-colors"
                >
                  {language === 'zh' ? '点击可以跳转至地图导航' : 'Click to navigate in map'}
                </button>
              )}
            </div>
          </div>

          <hr className="border-t-2 border-soft-text/10" />

          {/* Reason Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[11px] font-black uppercase tracking-[0.1em] text-[#FF5722]">
                Reason
              </span>
              <span className="text-[11px] font-black text-[#FF5722]">
                {language === 'zh' ? '推荐理由' : ''}
              </span>
            </div>
            
            <div className="flex">
              <div className="w-[3px] bg-[#306D29] rounded-full mr-4 shrink-0 shadow-sm"></div>
              {isEditing ? (
                <textarea 
                  value={editForm.reason} 
                  onChange={e => setEditForm({...editForm, reason: e.target.value})}
                  className="text-lg font-serif italic text-soft-text/90 leading-relaxed font-medium bg-transparent border border-soft-text/20 rounded-xl p-2 outline-none w-full min-h-[100px]"
                  placeholder="Reason"
                />
              ) : (
                <p className="text-lg font-serif italic text-soft-text/90 leading-relaxed font-medium">
                  "{location.reason}"
                </p>
              )}
            </div>
          </div>

          <hr className="border-t-2 border-soft-text/10" />

          {/* Tags Section */}
          {(isEditing || (location.tags && location.tags.length > 0)) && (
            <>
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[11px] font-black uppercase tracking-[0.1em] text-[#5C6B89]">
                    Tags
                  </span>
                  <span className="text-[11px] font-black text-[#5C6B89]">
                    {language === 'zh' ? '标签' : ''}
                  </span>
                </div>
                {isEditing ? (
                  <div className="flex flex-wrap gap-2 items-center">
                    {editForm.tags?.map(tag => (
                      <div key={tag} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-soft-text/50 text-xs font-bold text-soft-text bg-white/40">
                        {tag}
                        <button 
                          onClick={() => setEditForm({...editForm, tags: (editForm.tags || []).filter(t => t !== tag)})}
                          className="hover:text-red-500"
                        >
                          <X size={12} strokeWidth={3} />
                        </button>
                      </div>
                    ))}
                    
                    <div className="relative">
                      <button 
                        onClick={() => setShowTagsSelect(!showTagsSelect)}
                        className="w-[32px] h-[32px] rounded-full border-2 border-dashed border-soft-text/30 flex items-center justify-center text-soft-text/50 hover:border-soft-text/60 hover:text-soft-text/80 transition-colors"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                      </button>
                      
                      {showTagsSelect && (
                        <div className="absolute top-full left-0 mt-2 bg-white/90 backdrop-blur-2xl rounded-[16px] shadow-[0_8px_32px_rgba(0,0,0,0.1)] p-2 z-50 min-w-[140px] border border-white/60 text-sm font-medium">
                          {allAvailableTags.filter(t => !(editForm.tags || []).includes(t)).map(t => (
                            <button 
                              key={t}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-black/5 transition-colors text-soft-text"
                              onClick={() => { 
                                setEditForm({...editForm, tags: [...(editForm.tags || []), t]}); 
                                setShowTagsSelect(false); 
                              }}
                            >
                              {t}
                            </button>
                          ))}
                          
                          <div className="mt-1 pt-1 border-t border-soft-text/10">
                            {isAddingTag ? (
                              <input 
                                type="text" 
                                autoFocus
                                value={newTagInput}
                                onChange={e => setNewTagInput(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter' && newTagInput.trim()) {
                                    const t = newTagInput.trim();
                                    onAddCustomTag?.(t);
                                    if (!(editForm.tags || []).includes(t)) {
                                      setEditForm({...editForm, tags: [...(editForm.tags || []), t]});
                                    }
                                    setNewTagInput('');
                                    setIsAddingTag(false);
                                    setShowTagsSelect(false);
                                  } else if (e.key === 'Escape') {
                                    setIsAddingTag(false);
                                  }
                                }}
                                placeholder={language === 'zh' ? '新标签...' : 'New tag...'}
                                className="w-full px-3 py-1.5 text-sm bg-black/5 rounded-lg outline-none text-soft-text"
                              />
                            ) : (
                              <button
                                onClick={() => setIsAddingTag(true)}
                                className="w-full text-left px-3 py-2 rounded-lg hover:bg-black/5 transition-colors text-soft-text-light flex items-center gap-1"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                                {language === 'zh' ? '添加新标签' : 'Add new tag'}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {location.tags?.map(tag => (
                      <div key={tag} className="flex items-center gap-1.5 px-4 py-2 rounded-full border-2 border-soft-text text-xs font-bold text-soft-text bg-white/40 hover:bg-white/60 transition-colors shadow-sm">
                        <Tag size={12} className="opacity-70" />
                        {tag}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <hr className="border-t-2 border-soft-text/10" />
            </>
          )}

          {/* View Original Content Button */}
          {isEditing ? (
            <div className="w-full">
              <input 
                type="text" 
                value={editForm.originalLink || ''} 
                onChange={e => setEditForm({...editForm, originalLink: e.target.value})}
                className="w-full py-3 px-4 rounded-xl border border-soft-text/20 bg-transparent text-sm font-medium outline-none"
                placeholder={language === 'zh' ? '原链接 URL' : 'Original Link URL'}
              />
            </div>
          ) : location.originalLink ? (
            <a 
              href={location.originalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-5 rounded-[24px] border-2 border-soft-text flex justify-between items-center text-sm font-bold text-soft-text bg-white/40 hover:bg-soft-text hover:text-white transition-all shadow-sm"
            >
              <span>{language === 'zh' ? '查看原始内容' : 'View Original Content'}</span>
              <ExternalLink size={18} />
            </a>
          ) : isEditingLink ? (
            <div className="w-full flex gap-2">
              <input 
                type="text" 
                value={linkInput} 
                onChange={e => setLinkInput(e.target.value)}
                className="flex-1 py-3 px-4 rounded-[16px] border border-soft-text/20 bg-white/40 text-sm font-medium outline-none focus:border-soft-text/40 transition-colors"
                placeholder={language === 'zh' ? '粘贴原链接...' : 'Paste original link...'}
                autoFocus
              />
              <button 
                onClick={handleSaveLink}
                className="px-5 bg-soft-text text-white rounded-[16px] text-sm font-bold shrink-0 shadow-sm hover:opacity-90 transition-all"
              >
                {language === 'zh' ? '保存' : 'Save'}
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsEditingLink(true)}
              className="w-full py-4 px-5 rounded-[24px] border-2 border-dashed border-soft-text/30 flex justify-center items-center text-sm font-bold text-soft-text/60 bg-white/20 hover:bg-white/40 hover:border-soft-text/50 hover:text-soft-text transition-all shadow-sm"
            >
              <span>{language === 'zh' ? '+ 补充原始内容链接' : '+ Add Original Content Link'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Fixed Bottom Button */}
      <div className="absolute bottom-6 left-6 right-6 z-20">
        <button 
          onClick={openInGaode}
          className="w-full bg-soft-text text-white rounded-[24px] py-4 px-6 flex items-center justify-center gap-2 text-[15px] font-bold shadow-lg hover:opacity-90 hover:scale-[0.98] transition-all"
        >
          <Navigation size={18} className="rotate-45 -mt-1" />
          <span>{language === 'zh' ? '打开高德地图' : 'Open in Gaode Map'}</span>
        </button>
      </div>
    </div>
  );
}

