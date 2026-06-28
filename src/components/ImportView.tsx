import { useState } from 'react';
import { Location } from '../types';
import { Upload, Link2, Edit3, Loader2 } from 'lucide-react';

export function ImportView({ onAdd }: { onAdd: (loc: Location) => void }) {
  const [link, setLink] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const [showScreenshotSuccess, setShowScreenshotSuccess] = useState(false);
  const [showLinkSuccess, setShowLinkSuccess] = useState(false);

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setShowScreenshotSuccess(false);
    // Simulate OCR and AI extraction delay
    setTimeout(() => {
      const newLoc: Location = {
        id: Math.random().toString(36).substring(7),
        name: 'Petit George Cafe 小乔治咖啡馆',
        country: '中国',
        city: '上海',
        address: '延安西路1782弄1-4号底层101、2层',
        type: '咖啡',
        reason: '日式复古咖啡屋，安静舒缓，适合独自学习、办公、发呆。物价也很复古，一杯冰美式+mini pizza一共不到40，这个环境和物价真的很感人！',
        source: '截图',
        status: '待确认',
        lat: 31.2085, // Approximate coord for Yan'an West Road
        lng: 121.4116,
        tags: ['日式', '复古', 'i人友好', '性价比'],
        createdAt: new Date().toISOString(),
      };
      
      onAdd(newLoc);
      setIsUploading(false);
      // Reset input
      e.target.value = '';
      setShowScreenshotSuccess(true);
      setTimeout(() => setShowScreenshotSuccess(false), 3000);
    }, 1500);
  };

  const handleLinkImport = () => {
    if (!link) return;
    setIsParsing(true);
    setShowLinkSuccess(false);
    // Simulate AI parsing delay
    setTimeout(() => {
      let parsedName = '未命名地点 ' + Math.floor(Math.random() * 100);
      let parsedCity = '未知城市';
      let parsedType = '未知';
      let parsedReason = '从链接提取...';
      let originalUrl = link;

      if (link.includes('上海') && link.includes('复古咖啡屋')) {
        parsedName = '复古咖啡屋';
        parsedCity = '上海';
        parsedType = '咖啡';
        parsedReason = '花30r可以坐一下午的复古咖啡屋';
        const match = link.match(/http:\/\/xhslink\.com\/[^\s]+/);
        if (match) originalUrl = match[0];
      }

      const newLoc: Location = {
        id: Math.random().toString(36).substring(7),
        name: parsedName,
        country: '中国',
        city: parsedCity,
        address: '待补充地址',
        type: parsedType,
        reason: parsedReason,
        source: '小红书',
        originalLink: originalUrl,
        status: '待确认',
        lat: 31.2200 + (Math.random() - 0.5) * 0.05,
        lng: 121.4500 + (Math.random() - 0.5) * 0.05,
        tags: parsedType === '咖啡' ? ['复古', '性价比', '咖啡'] : [],
        createdAt: new Date().toISOString(),
      };
      onAdd(newLoc);
      setIsParsing(false);
      setLink('');
      setShowLinkSuccess(true);
      setTimeout(() => setShowLinkSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-4xl font-black leading-none uppercase text-aether-green">Import<br/>Location 导入位置</h2>
      </div>

      <div className="space-y-6">
        {/* Link Import */}
        <div className="border-[3px] border-aether-green rounded-2xl p-5 bg-aether-light shadow-[4px_4px_0_0_#113f1e]">
          <div className="flex items-center gap-2 mb-4 text-aether-green">
            <Link2 size={20} />
            <h3 className="font-black uppercase tracking-wider">小红书链接提取</h3>
          </div>
          <p className="text-xs text-[#5e81ac] font-bold mb-4">自动识别链接中的地点、地址、推荐理由</p>
          <div className="flex flex-col gap-3">
            <input 
              type="text" 
              placeholder="粘贴小红书笔记链接..." 
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full border-[3px] border-aether-green rounded-xl p-3 font-mono text-sm outline-none focus:bg-aether-yellow/20 text-aether-green"
            />
            <button 
              onClick={handleLinkImport}
              disabled={isParsing || !link}
              className="w-full bg-aether-green text-aether-light font-black uppercase tracking-widest py-3 rounded-xl border-[3px] border-aether-green hover:bg-aether-yellow hover:text-aether-green transition-colors disabled:opacity-50 disabled:hover:bg-aether-green disabled:hover:text-aether-light flex justify-center items-center gap-2"
            >
              {isParsing ? <Loader2 size={18} className="animate-spin" /> : null}
              {isParsing ? '解析中...' : '解析链接'}
            </button>
            {showLinkSuccess && (
              <div className="bg-aether-yellow border-[2px] border-aether-green rounded-lg p-2 text-center text-xs font-black uppercase tracking-widest text-aether-green animate-in fade-in slide-in-from-top-2">
                已解析完成，请在待确认列表查看
              </div>
            )}
          </div>
        </div>

        {/* Screenshot Import */}
        <div className="border-[3px] border-aether-green rounded-2xl p-5 bg-aether-light relative shadow-[4px_4px_0_0_#113f1e]">
          <div className="flex items-center gap-2 mb-4 text-aether-green">
            <Upload size={20} />
            <h3 className="font-black uppercase tracking-wider">截图/图片识别</h3>
          </div>
          <p className="text-xs text-[#5e81ac] font-bold mb-4">OCR自动提取截图内的地点与地址信息 (Demo)</p>
          <div className="relative">
            <input 
              type="file" 
              accept="image/*"
              onChange={handleScreenshotUpload}
              disabled={isUploading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
            />
            <button 
              disabled={isUploading}
              className="w-full bg-aether-light text-aether-green font-black uppercase tracking-widest py-3 border-[3px] border-aether-green rounded-xl hover:bg-aether-green hover:text-aether-light transition-colors border-dashed disabled:opacity-50 flex items-center justify-center gap-2 relative z-0"
            >
              {isUploading ? <Loader2 size={18} className="animate-spin" /> : null}
              {isUploading ? '识别中...' : '上传截图'}
            </button>
          </div>
          {showScreenshotSuccess && (
            <div className="mt-3 bg-aether-yellow border-[2px] border-aether-green rounded-lg p-2 text-center text-xs font-black uppercase tracking-widest text-aether-green animate-in fade-in slide-in-from-top-2">
              已识别完成，请在待确认列表查看
            </div>
          )}
        </div>

        {/* Manual Import */}
        <div className="border-[3px] border-aether-green rounded-2xl p-5 bg-aether-light shadow-[4px_4px_0_0_#113f1e]">
          <div className="flex items-center gap-2 mb-4 text-aether-green">
            <Edit3 size={20} />
            <h3 className="font-black uppercase tracking-wider">手动添加</h3>
          </div>
          <p className="text-xs text-[#5e81ac] font-bold mb-4">未找到链接？手动记录一个地点。</p>
          <button className="w-full bg-aether-light text-aether-green font-black uppercase tracking-widest py-3 rounded-xl border-[3px] border-aether-green hover:bg-aether-green hover:text-aether-light transition-colors">
            录入信息
          </button>
        </div>
      </div>
    </div>
  );
}
