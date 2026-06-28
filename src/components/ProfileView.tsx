import { useState, useRef } from 'react';
import { Location, ViewState } from '../types';
import { BookMarked, Edit3 } from 'lucide-react';

export function ProfileView({ locations, onNavigate }: { locations: Location[], onNavigate: (view: ViewState) => void }) {
  const [username, setUsername] = useState('User_1042');
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(username);
  
  const [statusText, setStatusText] = useState('Free Tier / MVP Beta');
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [statusInput, setStatusInput] = useState(statusText);
  
  const [avatar, setAvatar] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-4xl font-black leading-none uppercase text-aether-green">Profile</h2>
      </div>

      <div className="border-[3px] border-aether-green rounded-2xl p-6 bg-aether-light shadow-[4px_4px_0_0_#113f1e] mb-8 relative">
        <div 
          className="w-16 h-16 bg-aether-green rounded-full mb-4 cursor-pointer overflow-hidden relative group"
          onClick={() => fileInputRef.current?.click()}
        >
          {avatar ? (
            <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-black"></div>
          )}
          <div className="absolute inset-0 bg-aether-green/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-aether-light text-[10px] font-black">更换</span>
          </div>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleAvatarChange} 
        />
        
        {isEditingName ? (
          <div className="flex items-center gap-2 mb-1">
            <input 
              type="text" 
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="border-[2px] border-aether-green rounded-lg px-2 py-1 font-black uppercase text-2xl text-aether-green outline-none focus:bg-aether-yellow/20 w-48"
              autoFocus
              onBlur={handleNameSave}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
            />
          </div>
        ) : (
          <div 
            className="flex items-center gap-2 cursor-pointer w-fit"
            onClick={() => {
              setNameInput(username);
              setIsEditingName(true);
            }}
          >
            <h3 className="text-2xl font-black uppercase text-aether-green">{username}</h3>
          </div>
        )}
        {isEditingStatus ? (
          <input 
            type="text" 
            value={statusInput}
            onChange={(e) => setStatusInput(e.target.value)}
            className="text-xs font-bold text-[#4c81c1] uppercase tracking-widest mt-1 border-[2px] border-aether-green rounded-lg px-2 py-0.5 outline-none focus:bg-aether-yellow/20 w-64"
            autoFocus
            onBlur={handleStatusSave}
            onKeyDown={(e) => e.key === 'Enter' && handleStatusSave()}
          />
        ) : (
          <p 
            className="text-xs font-bold text-[#4c81c1] uppercase tracking-widest mt-1 cursor-pointer w-fit transition-colors"
            onClick={() => {
              setStatusInput(statusText);
              setIsEditingStatus(true);
            }}
          >
            {statusText}
          </p>
        )}
      </div>

      <button 
        onClick={() => onNavigate('library')}
        className="w-full mb-8 flex items-center justify-between p-5 border-[3px] border-aether-green rounded-2xl bg-aether-yellow text-aether-green transition-colors shadow-[4px_4px_0_0_#113f1e]"
      >
        <div className="flex items-center gap-3">
          <BookMarked size={24} />
          <span className="font-black uppercase tracking-widest text-lg">我的收藏库</span>
        </div>
        <div className="w-8 h-8 rounded-full border-2 border-aether-green flex items-center justify-center font-black text-xs">
          {locations.length}
        </div>
      </button>

      <div className="space-y-4">
        <button className="w-full text-left p-4 border-[3px] border-aether-green rounded-2xl bg-aether-light font-black uppercase tracking-widest text-xs text-aether-green hover:bg-aether-yellow/50 transition-colors">
          数据同步设置
        </button>
        <button className="w-full text-left p-4 border-[3px] border-aether-green rounded-2xl bg-aether-green font-black uppercase tracking-widest text-xs text-aether-light hover:bg-aether-green/90 transition-colors">
          默认地图偏好
        </button>
        <button className="w-full text-left p-4 border-[3px] border-aether-green rounded-2xl bg-aether-light font-black uppercase tracking-widest text-xs text-aether-green hover:bg-aether-yellow/50 transition-colors">
          退出登录
        </button>
      </div>
    </div>
  );
}
