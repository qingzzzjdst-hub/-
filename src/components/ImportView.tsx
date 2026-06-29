import React, { useState } from 'react';
import { Location, Language } from '../types';
import { Upload, Link2, Edit3, Loader2, X } from 'lucide-react';

export function ImportView({ onAdd, language }: { onAdd: (loc: Location) => void, language: Language }) {
  const [link, setLink] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const [showScreenshotSuccess, setShowScreenshotSuccess] = useState(false);
  const [showLinkSuccess, setShowLinkSuccess] = useState(false);
  
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualForm, setManualForm] = useState({
    name: '',
    city: '',
    address: '',
    type: '',
    reason: '',
  });

  const handleManualSubmit = () => {
    if (!manualForm.name || !manualForm.city) return;
    
    const newLoc: Location = {
      id: Math.random().toString(36).substring(7),
      name: manualForm.name,
      country: language === 'zh' ? '中国' : 'China',
      city: manualForm.city,
      address: manualForm.address,
      type: manualForm.type || '未分类',
      reason: manualForm.reason,
      source: '手动录入',
      status: '待确认',
      lat: 31.2200 + (Math.random() - 0.5) * 0.05,
      lng: 121.4500 + (Math.random() - 0.5) * 0.05,
      tags: [],
      createdAt: new Date().toISOString(),
    };
    onAdd(newLoc);
    setShowManualForm(false);
    setManualForm({ name: '', city: '', address: '', type: '', reason: '' });
  };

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
    <div className="flex-1 flex flex-col p-6 pb-32 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-[36px] font-medium leading-tight text-soft-text">
          {language === 'zh' ? '地点收藏' : 'Save Location'}
        </h2>
      </div>

      <div className="space-y-6">
        {/* Link Import */}
        <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-none">
          <div className="flex items-center gap-2 mb-2 text-soft-text">
            <Link2 size={20} className="text-soft-text" />
            <h3 className="font-bold">{language === 'zh' ? '链接导入' : 'Import via Link'}</h3>
          </div>
          <p className="text-xs text-soft-text-light font-semibold mb-4">{language === 'zh' ? '自动从小红书笔记中提取位置信息。' : 'Auto-extract from Xiaohongshu notes.'}</p>
          <div className="flex flex-col gap-3">
            <input 
              type="text" 
              placeholder={language === 'zh' ? "在此处粘贴链接..." : "Paste link here..."}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full bg-soft-bg border border-soft-accent/30 rounded-[16px] p-4 text-sm font-medium outline-none text-soft-text placeholder:text-soft-text-light"
            />
            <button 
              onClick={handleLinkImport}
              disabled={isParsing || !link}
              className="w-full bg-soft-text text-white font-bold py-4 rounded-[16px] shadow-sm hover:shadow-md hover:opacity-90 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
            >
              {isParsing ? <Loader2 size={18} className="animate-spin" /> : null}
              {isParsing ? (language === 'zh' ? '解析中...' : 'Parsing...') : (language === 'zh' ? '开始解析' : 'Start Parsing')}
            </button>
            {showLinkSuccess && (
              <div className="bg-soft-bg text-soft-text rounded-lg p-2 text-center text-xs font-bold animate-in fade-in slide-in-from-top-2">
                {language === 'zh' ? '解析成功！已添加至待确认列表。' : 'Successfully parsed! Added to pending list.'}
              </div>
            )}
          </div>
        </div>

        {/* Screenshot Import */}
        <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-none relative">
          <div className="flex items-center gap-2 mb-2 text-soft-text">
            <Upload size={20} className="text-soft-text" />
            <h3 className="font-bold">{language === 'zh' ? '图片 / 截图' : 'Image / Screenshot'}</h3>
          </div>
          <p className="text-xs text-soft-text-light font-semibold mb-4">{language === 'zh' ? 'OCR 自动提取位置信息。' : 'OCR auto-extract location info.'}</p>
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
              className="w-full bg-soft-bg text-soft-text font-bold py-4 rounded-[16px] border-2 border-dashed border-soft-accent hover:border-soft-accent transition-colors disabled:opacity-50 flex items-center justify-center gap-2 relative z-0"
            >
              {isUploading ? <Loader2 size={18} className="animate-spin" /> : null}
              {isUploading ? (language === 'zh' ? '提取中...' : 'Extracting...') : (language === 'zh' ? '上传图片' : 'Upload Image')}
            </button>
          </div>
          {showScreenshotSuccess && (
            <div className="mt-3 bg-soft-bg text-soft-text rounded-lg p-2 text-center text-xs font-bold animate-in fade-in slide-in-from-top-2">
              {language === 'zh' ? '提取成功！已添加至待确认列表。' : 'Successfully extracted! Added to pending list.'}
            </div>
          )}
        </div>

        {/* Manual Import */}
        <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-none">
          <div className="flex items-center gap-2 mb-2 text-soft-text">
            <Edit3 size={20} className="text-soft-text-light" />
            <h3 className="font-bold">{language === 'zh' ? '手动录入' : 'Manual Entry'}</h3>
          </div>
          <p className="text-xs text-soft-text-light font-semibold mb-4">{language === 'zh' ? '手动添加没有链接的位置。' : 'Add a location manually without a link.'}</p>
          <button 
            onClick={() => setShowManualForm(true)}
            className="w-full bg-soft-green text-white font-bold py-4 rounded-[16px] hover:opacity-90 transition-colors shadow-sm"
          >
            {language === 'zh' ? '输入详情' : 'Enter Details'}
          </button>
        </div>
      </div>

      {/* Manual Entry Modal */}
      {showManualForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white rounded-[32px] w-full max-w-md p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowManualForm(false)}
              className="absolute top-6 right-6 text-soft-text-light hover:text-soft-text transition-colors"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-2xl font-bold text-soft-text mb-6">
              {language === 'zh' ? '手动录入' : 'Manual Entry'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-soft-text-light mb-1">{language === 'zh' ? '名称 *' : 'Name *'}</label>
                <input 
                  type="text" 
                  value={manualForm.name}
                  onChange={e => setManualForm({...manualForm, name: e.target.value})}
                  className="w-full bg-soft-bg border border-soft-accent/30 rounded-[12px] p-3 text-sm font-medium outline-none text-soft-text"
                  placeholder={language === 'zh' ? '例如: 复古咖啡馆' : 'e.g. Retro Cafe'}
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-soft-text-light mb-1">{language === 'zh' ? '城市 *' : 'City *'}</label>
                  <input 
                    type="text" 
                    value={manualForm.city}
                    onChange={e => setManualForm({...manualForm, city: e.target.value})}
                    className="w-full bg-soft-bg border border-soft-accent/30 rounded-[12px] p-3 text-sm font-medium outline-none text-soft-text"
                    placeholder={language === 'zh' ? '例如: 上海' : 'e.g. Shanghai'}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-soft-text-light mb-1">{language === 'zh' ? '类别' : 'Type'}</label>
                  <input 
                    type="text" 
                    value={manualForm.type}
                    onChange={e => setManualForm({...manualForm, type: e.target.value})}
                    className="w-full bg-soft-bg border border-soft-accent/30 rounded-[12px] p-3 text-sm font-medium outline-none text-soft-text"
                    placeholder={language === 'zh' ? '例如: 咖啡' : 'e.g. Cafe'}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-soft-text-light mb-1">{language === 'zh' ? '地址' : 'Address'}</label>
                <input 
                  type="text" 
                  value={manualForm.address}
                  onChange={e => setManualForm({...manualForm, address: e.target.value})}
                  className="w-full bg-soft-bg border border-soft-accent/30 rounded-[12px] p-3 text-sm font-medium outline-none text-soft-text"
                  placeholder={language === 'zh' ? '详细地址' : 'Detailed address'}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-soft-text-light mb-1">{language === 'zh' ? '推荐理由' : 'Reason'}</label>
                <textarea 
                  value={manualForm.reason}
                  onChange={e => setManualForm({...manualForm, reason: e.target.value})}
                  className="w-full bg-soft-bg border border-soft-accent/30 rounded-[12px] p-3 text-sm font-medium outline-none text-soft-text min-h-[80px]"
                  placeholder={language === 'zh' ? '为什么想去这里？' : 'Why do you want to go here?'}
                />
              </div>
              
              <button 
                onClick={handleManualSubmit}
                disabled={!manualForm.name || !manualForm.city}
                className="w-full mt-2 bg-[#306D29] text-white font-bold py-3.5 rounded-[16px] shadow-sm hover:bg-[#306D29]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {language === 'zh' ? '确认添加' : 'Confirm Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
