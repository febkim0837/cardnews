/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Download, 
  Image as ImageIcon, 
  Type, 
  Layout, 
  ChevronLeft, 
  ChevronRight,
  Move,
  Settings2
} from 'lucide-react';
import { toPng } from 'html-to-image';
import html2canvas from 'html2canvas';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type SlideType = 'cover' | 'product';
type TextPosition = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'center';
type OverlayType = 'full' | 'bottom-gradient';
type AppMode = 'card-news' | 'description';
type LayoutType = 'single' | 'split-3' | 'detail';
type TextAlign = 'left' | 'center' | 'right';
type DetailPos = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

interface Slide {
  id: string;
  type: SlideType;
  image?: string;
  imageScale: number;
  imageX: number;
  imageY: number;
  title?: string;
  productName?: string;
  price?: string;
  description?: string;
  descriptionAlign: TextAlign;
  headerTag?: string;
  modelInfo?: string;
  textPosition: TextPosition;
  fontSize: number;
  overlayOpacity: number;
  overlayType: OverlayType;
  layoutType: LayoutType;
  detailPos: DetailPos;
  secondaryImages?: string[];
}

const INITIAL_SLIDE: Slide = {
  id: '1',
  type: 'cover',
  title: '단 2만원대로 모아본\n봄에 필수인\n윈드자켓 모음ZIP.',
  productName: '상품명을 입력하세요',
  price: '29,800원',
  description: '여기에 상품에 대한 설명을 입력하세요.\n중요한 내용은 **굵게** 표시할 수 있습니다.',
  descriptionAlign: 'center',
  headerTag: '#Kicul',
  modelInfo: '* 179 / 67, S size',
  imageScale: 1,
  imageX: 0,
  imageY: 0,
  textPosition: 'bottom-left',
  fontSize: 36,
  overlayOpacity: 0.2,
  overlayType: 'bottom-gradient',
  layoutType: 'single',
  detailPos: 'bottom-right',
  secondaryImages: [],
};

export default function App() {
  const [appMode, setAppMode] = useState<AppMode>('card-news');
  const [slides, setSlides] = useState<Slide[]>([INITIAL_SLIDE]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const initialImagePos = useRef({ x: 0, y: 0 });

  const currentSlide = slides[currentIndex];

  const addSlide = (type: SlideType) => {
    const newSlide: Slide = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      imageScale: 1,
      imageX: 0,
      imageY: 0,
      productName: type === 'product' ? '상품명을 입력하세요' : undefined,
      price: type === 'product' ? '29,800원' : undefined,
      description: type === 'product' ? '여기에 상품에 대한 설명을 입력하세요.\n중요한 내용은 **굵게** 표시할 수 있습니다.' : undefined,
      descriptionAlign: 'center',
      headerTag: '#Kicul',
      modelInfo: '* 179 / 67, S size',
      textPosition: 'bottom-left',
      fontSize: type === 'cover' ? 36 : (appMode === 'description' ? 14 : 24),
      overlayOpacity: 0.1,
      overlayType: 'bottom-gradient',
      layoutType: 'single',
      detailPos: 'bottom-right',
      secondaryImages: [],
    };
    setSlides([...slides, newSlide]);
    setCurrentIndex(slides.length);
  };

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;
      const newX = initialImagePos.current.x + dx;
      const newY = initialImagePos.current.y + dy;
      
      if (imageRef.current) {
        try {
          imageRef.current.style.transition = 'none';
          imageRef.current.style.transform = `translate(calc(-50% + ${newX}px), calc(-50% + ${newY}px)) scale(${currentSlide.imageScale})`;
        } catch (err) {
          console.error('Dragging error:', err);
        }
      }
    };

    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;
      
      const finalX = initialImagePos.current.x + dx;
      const finalY = initialImagePos.current.y + dy;
      
      updateSlide({ 
        imageX: finalX, 
        imageY: finalY 
      });
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleGlobalMouseMove);
      window.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, currentSlide.imageScale, currentIndex]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!currentSlide.image) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    initialImagePos.current = { x: currentSlide.imageX, y: currentSlide.imageY };
  };

  const removeSlide = (index: number) => {
    if (slides.length === 1) return;
    const newSlides = slides.filter((_, i) => i !== index);
    setSlides(newSlides);
    setCurrentIndex(Math.max(0, index - 1));
  };

  const updateSlide = (updates: Partial<Slide>) => {
    const newSlides = [...slides];
    newSlides[currentIndex] = { ...currentSlide, ...updates };
    setSlides(newSlides);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSlide({ image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const exportImage = async () => {
    if (previewRef.current) {
      try {
        const dataUrl = await toPng(previewRef.current, { quality: 0.95 });
        const link = document.createElement('a');
        link.download = `card-news-${currentIndex + 1}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Export failed', err);
      }
    }
  };

  const downloadImage = async () => {
    if (!previewRef.current) return;
    try {
      const canvas = await html2canvas(previewRef.current, {
        useCORS: true,
        scale: 2,
        backgroundColor: '#ffffff'
      });
      const link = document.createElement('a');
      link.download = `instacard-${currentIndex + 1}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Download error:', err);
      alert('이미지 저장 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#1C1917] font-sans selection:bg-orange-200">
      {/* Header */}
      <header className="h-16 border-b border-stone-200 bg-white flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold">I</div>
            <h1 className="font-bold text-lg tracking-tight">InstaCard Creator</h1>
          </div>
          
          <div className="flex bg-stone-100 p-1 rounded-full">
            {(['card-news', 'description'] as AppMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setAppMode(mode)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold transition-all",
                  appMode === mode 
                    ? "bg-white text-stone-900 shadow-sm" 
                    : "text-stone-400 hover:text-stone-600"
                )}
              >
                {mode === 'card-news' ? '카드뉴스형' : '설명형'}
              </button>
            ))}
          </div>
        </div>
        <button 
          onClick={exportImage}
          className="flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-stone-800 transition-colors shadow-sm"
        >
          <Download size={16} />
          현재 슬라이드 저장
        </button>
      </header>

      <main className="flex h-[calc(100vh-64px)] overflow-hidden">
        {/* Left Sidebar: Slide List & Editor */}
        <div className="w-96 border-r border-stone-200 bg-white flex flex-col">
          <div className="p-4 border-b border-stone-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-stone-400">Slides</h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => addSlide('cover')}
                  className="p-1.5 rounded-md hover:bg-stone-100 text-stone-600 transition-colors"
                  title="표지 추가"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    "relative flex-shrink-0 w-16 h-20 rounded-md border-2 overflow-hidden transition-all",
                    currentIndex === idx ? "border-orange-500 shadow-md scale-105" : "border-stone-200 hover:border-stone-300"
                  )}
                >
                  {slide.image ? (
                    <img src={slide.image} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-stone-100 flex items-center justify-center text-stone-400">
                      <ImageIcon size={16} />
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 bg-black/50 text-white text-[10px] px-1 rounded-tl-md">
                    {idx + 1}
                  </div>
                </button>
              ))}
              <button 
                onClick={() => addSlide('product')}
                className="flex-shrink-0 w-16 h-20 rounded-md border-2 border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-400 hover:border-stone-400 hover:text-stone-500 transition-all"
              >
                <Plus size={20} />
                <span className="text-[10px] mt-1">내용</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* Editor Section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Settings2 size={16} className="text-orange-600" />
                  슬라이드 설정
                </h3>
                <button 
                  onClick={() => removeSlide(currentIndex)}
                  className="text-stone-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">배경 이미지</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative h-32 w-full rounded-xl border-2 border-dashed border-stone-200 bg-stone-50 flex flex-col items-center justify-center cursor-pointer hover:border-orange-300 hover:bg-orange-50 transition-all overflow-hidden"
                  >
                    {currentSlide.image ? (
                      <>
                        <img src={currentSlide.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-40" alt="" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <ImageIcon className="text-orange-600" />
                        </div>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="text-stone-300 mb-2" />
                        <span className="text-xs text-stone-400">이미지 업로드</span>
                      </>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                    />
                  </div>
                </div>

                {appMode === 'card-news' ? (
                  currentSlide.type === 'cover' ? (
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">메인 타이틀</label>
                      <textarea 
                        value={currentSlide.title}
                        onChange={(e) => updateSlide({ title: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 min-h-[100px] resize-none"
                        placeholder="제목을 입력하세요..."
                      />
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">상품명</label>
                        <input 
                          type="text"
                          value={currentSlide.productName}
                          onChange={(e) => updateSlide({ productName: e.target.value })}
                          className="w-full bg-stone-50 border border-stone-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                          placeholder="상품명을 입력하세요..."
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">가격</label>
                        <input 
                          type="text"
                          value={currentSlide.price}
                          onChange={(e) => updateSlide({ price: e.target.value })}
                          className="w-full bg-stone-50 border border-stone-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                          placeholder="가격을 입력하세요..."
                        />
                      </div>
                    </>
                  )
                ) : (
                  // Description Mode Editor
                  <div className="space-y-4">
                    {currentSlide.type === 'cover' ? (
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">메인 타이틀</label>
                        <textarea 
                          value={currentSlide.title}
                          onChange={(e) => updateSlide({ title: e.target.value })}
                          className="w-full bg-stone-50 border border-stone-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 min-h-[100px] resize-none"
                          placeholder="제목을 입력하세요..."
                        />
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">상단 태그</label>
                            <input 
                              type="text"
                              value={currentSlide.headerTag}
                              onChange={(e) => updateSlide({ headerTag: e.target.value })}
                              className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                              placeholder="#Kicul"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">레이아웃</label>
                            <select 
                              value={currentSlide.layoutType}
                              onChange={(e) => updateSlide({ layoutType: e.target.value as LayoutType })}
                              className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            >
                              <option value="single">기본 (1장)</option>
                              <option value="split-3">3분할</option>
                              <option value="detail">디테일 컷</option>
                            </select>
                          </div>
                        </div>

                        {currentSlide.layoutType === 'detail' && (
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">디테일 컷 위치</label>
                            <div className="grid grid-cols-4 gap-1">
                              {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as DetailPos[]).map((pos) => (
                                <button
                                  key={pos}
                                  onClick={() => updateSlide({ detailPos: pos })}
                                  className={cn(
                                    "h-8 rounded-md border text-[9px] font-bold flex items-center justify-center transition-all",
                                    currentSlide.detailPos === pos 
                                      ? "bg-stone-900 text-white border-stone-900" 
                                      : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                                  )}
                                >
                                  {pos.split('-').map(p => p[0].toUpperCase()).join('')}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">헤더 제목</label>
                          <input 
                            type="text"
                            value={currentSlide.productName}
                            onChange={(e) => updateSlide({ productName: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            placeholder="Aged Denim Jacket"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">헤더 서브 (가격 등)</label>
                          <input 
                            type="text"
                            value={currentSlide.price}
                            onChange={(e) => updateSlide({ price: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            placeholder="115,000KRW -> 92,000KRW"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">모델 정보 (우측)</label>
                          <input 
                            type="text"
                            value={currentSlide.modelInfo}
                            onChange={(e) => updateSlide({ modelInfo: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            placeholder="* 179 / 67, S size"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">하단 설명</label>
                          <textarea 
                            value={currentSlide.description}
                            onChange={(e) => updateSlide({ description: e.target.value })}
                            className="w-full bg-stone-50 border border-stone-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 min-h-[100px] resize-none"
                            placeholder="설명을 입력하세요..."
                          />
                          <p className="text-[10px] text-stone-400 mt-1">**단어** 형식으로 입력하면 볼드 처리됩니다.</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">설명 정렬</label>
                          <div className="flex bg-stone-100 p-1 rounded-lg">
                            {(['left', 'center', 'right'] as TextAlign[]).map((align) => (
                              <button
                                key={align}
                                onClick={() => updateSlide({ descriptionAlign: align })}
                                className={cn(
                                  "flex-1 py-1.5 rounded-md text-[10px] font-bold transition-all",
                                  currentSlide.descriptionAlign === align 
                                    ? "bg-white text-stone-900 shadow-sm" 
                                    : "text-stone-400 hover:text-stone-600"
                                )}
                              >
                                {align === 'left' ? '좌측' : align === 'center' ? '중앙' : '우측'}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        {(currentSlide.layoutType === 'split-3' || currentSlide.layoutType === 'detail') && (
                          <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                              추가 이미지 ({currentSlide.layoutType === 'split-3' ? '2개' : '1개'})
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              {(currentSlide.layoutType === 'split-3' ? [0, 1] : [0]).map((i) => (
                                <div 
                                  key={i}
                                  onClick={() => {
                                    const input = document.createElement('input');
                                    input.type = 'file';
                                    input.accept = 'image/*';
                                    input.onchange = (e) => {
                                      const file = (e.target as HTMLInputElement).files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (re) => {
                                          const newSecondary = [...(currentSlide.secondaryImages || [])];
                                          newSecondary[i] = re.target?.result as string;
                                          updateSlide({ secondaryImages: newSecondary });
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    };
                                    input.click();
                                  }}
                                  className="aspect-square bg-stone-100 rounded-lg flex items-center justify-center cursor-pointer overflow-hidden border-2 border-dashed border-stone-200 hover:border-orange-300"
                                >
                                  {currentSlide.secondaryImages?.[i] ? (
                                    <img src={currentSlide.secondaryImages[i]} className="w-full h-full object-cover" alt="" />
                                  ) : (
                                    <Plus size={16} className="text-stone-400" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                <div className="space-y-1.5 pt-4 border-t border-stone-100">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">글꼴 크기</label>
                    <span className="text-[10px] text-stone-400">{currentSlide.fontSize}px</span>
                  </div>
                  <input 
                    type="range" 
                    min="12" 
                    max="120" 
                    step="1" 
                    value={currentSlide.fontSize}
                    onChange={(e) => updateSlide({ fontSize: parseInt(e.target.value) })}
                    className="w-full accent-orange-600"
                  />
                </div>

                <div className="space-y-4 pt-4 border-t border-stone-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400">이미지 조정</h4>
                    <button 
                      onClick={() => updateSlide({ imageScale: 1, imageX: 0, imageY: 0 })}
                      className="text-[10px] text-orange-600 font-bold hover:underline"
                    >
                      초기화
                    </button>
                  </div>
                  
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">확대/축소</label>
                      <span className="text-[10px] text-stone-400">{Math.round(currentSlide.imageScale * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="5" 
                      step="0.01" 
                      value={currentSlide.imageScale}
                      onChange={(e) => updateSlide({ imageScale: parseFloat(e.target.value) })}
                      className="w-full accent-orange-600"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-4 border-t border-stone-100">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">오버레이 타입</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['full', 'bottom-gradient'] as OverlayType[]).map((type) => (
                      <button
                        key={type}
                        onClick={() => updateSlide({ overlayType: type })}
                        className={cn(
                          "h-10 rounded-md border text-[10px] font-medium flex items-center justify-center transition-all",
                          currentSlide.overlayType === type 
                            ? "bg-stone-900 text-white border-stone-900" 
                            : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                        )}
                      >
                        {type === 'full' ? '전체 어둡게' : '하단 그라데이션'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">텍스트 위치</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'] as TextPosition[]).map((pos) => (
                      <button
                        key={pos}
                        onClick={() => updateSlide({ textPosition: pos })}
                        className={cn(
                          "h-10 rounded-md border text-[10px] font-medium flex items-center justify-center transition-all",
                          currentSlide.textPosition === pos 
                            ? "bg-stone-900 text-white border-stone-900" 
                            : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                        )}
                      >
                        {pos.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">오버레이 어둡기</label>
                    <span className="text-[10px] text-stone-400">{Math.round(currentSlide.overlayOpacity * 100)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="0.8" 
                    step="0.05" 
                    value={currentSlide.overlayOpacity}
                    onChange={(e) => updateSlide({ overlayOpacity: parseFloat(e.target.value) })}
                    className="w-full accent-orange-600"
                  />
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Preview Area */}
        <div className="flex-1 bg-[#E7E5E4] flex items-center justify-center p-8 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:20px_20px]" />
          </div>

          <div className="relative group">
            {/* Download Button */}
            <div className="absolute -top-12 right-0 flex gap-2">
              <button 
                onClick={downloadImage}
                className="bg-white px-4 py-2 rounded-lg shadow-sm border border-stone-200 text-xs font-bold text-stone-600 hover:text-orange-600 flex items-center gap-2 transition-all"
              >
                <Download size={14} />
                이미지로 저장
              </button>
            </div>

            {/* Navigation Buttons */}
            <button 
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="absolute -left-16 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center text-stone-600 hover:text-orange-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all z-10"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={() => setCurrentIndex(prev => Math.min(slides.length - 1, prev + 1))}
              disabled={currentIndex === slides.length - 1}
              className="absolute -right-16 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center text-stone-600 hover:text-orange-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all z-10"
            >
              <ChevronRight size={24} />
            </button>

            {/* Main Preview Container (3:4 Ratio) */}
            <div 
              ref={previewRef}
              className={cn(
                "w-[450px] h-[600px] bg-white shadow-2xl relative overflow-hidden select-none",
                isDragging ? "cursor-grabbing" : "cursor-grab"
              )}
              onMouseDown={handleMouseDown}
              id="preview-canvas"
            >
              {appMode === 'card-news' ? (
                <>
                  {currentSlide.image ? (
                    <img 
                      ref={imageRef}
                      src={currentSlide.image} 
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full w-auto h-auto pointer-events-none transform-gpu will-change-transform transition-none" 
                      style={{
                        transform: `translate(calc(-50% + ${currentSlide.imageX}px), calc(-50% + ${currentSlide.imageY}px)) scale(${currentSlide.imageScale})`
                      }}
                      alt="" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-stone-100 flex flex-col items-center justify-center text-stone-300 pointer-events-none">
                      <ImageIcon size={64} strokeWidth={1} />
                      <p className="mt-4 text-sm font-medium">이미지를 업로드하세요</p>
                    </div>
                  )}

                  {/* Overlay */}
                  <div 
                    className={cn(
                      "absolute inset-0 transition-opacity duration-300 pointer-events-none",
                      currentSlide.overlayType === 'full' ? "bg-black" : "bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                    )} 
                    style={{ opacity: currentSlide.overlayOpacity }} 
                  />

                  {/* Content Overlay */}
                  <div className={cn(
                    "absolute inset-0 p-10 flex flex-col pointer-events-none",
                    currentSlide.textPosition === 'bottom-left' && "justify-end items-start text-left",
                    currentSlide.textPosition === 'bottom-right' && "justify-end items-end text-right",
                    currentSlide.textPosition === 'top-left' && "justify-start items-start text-left",
                    currentSlide.textPosition === 'top-right' && "justify-start items-end text-right",
                    currentSlide.textPosition === 'center' && "justify-center items-center text-center",
                  )}>
                    <AnimatePresence mode="wait">
                      {currentSlide.type === 'cover' ? (
                        <motion.div 
                          key={`${currentSlide.id}-cover`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          className="relative w-full"
                        >
                          <div className="w-12 h-1 bg-white mb-6 opacity-80" />
                          <h2 
                            className="text-white font-black leading-[1.1] whitespace-pre-line tracking-tight drop-shadow-lg"
                            style={{ fontSize: `${currentSlide.fontSize}px` }}
                          >
                            {currentSlide.title}
                          </h2>
                        </motion.div>
                      ) : (
                        <motion.div 
                          key={`${currentSlide.id}-product`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="w-full"
                        >
                          <h3 
                            className="text-white font-bold mb-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                            style={{ fontSize: `${currentSlide.fontSize}px` }}
                          >
                            {currentSlide.productName}
                          </h3>
                          <p 
                            className="text-white/90 font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                            style={{ fontSize: `${currentSlide.fontSize * 0.8}px` }}
                          >
                            {currentSlide.price}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                // Description Mode Preview
                <div className="absolute inset-0 bg-white flex flex-col font-sans">
                  {currentSlide.type === 'cover' ? (
                    <div className="relative w-full h-full overflow-hidden">
                      {currentSlide.image && (
                        <img 
                          ref={imageRef}
                          src={currentSlide.image} 
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full w-auto h-auto pointer-events-none transform-gpu will-change-transform transition-none" 
                          style={{
                            transform: `translate(calc(-50% + ${currentSlide.imageX}px), calc(-50% + ${currentSlide.imageY}px)) scale(${currentSlide.imageScale})`
                          }}
                          alt="" 
                        />
                      )}
                      {/* Overlay */}
                      <div 
                        className={cn(
                          "absolute inset-0 transition-opacity duration-300 pointer-events-none",
                          currentSlide.overlayType === 'full' ? "bg-black" : "bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                        )} 
                        style={{ opacity: currentSlide.overlayOpacity }} 
                      />
                      <div className={cn(
                        "absolute inset-0 p-10 flex flex-col pointer-events-none",
                        currentSlide.textPosition === 'bottom-left' && "justify-end items-start text-left",
                        currentSlide.textPosition === 'bottom-right' && "justify-end items-end text-right",
                        currentSlide.textPosition === 'top-left' && "justify-start items-start text-left",
                        currentSlide.textPosition === 'top-right' && "justify-start items-end text-right",
                        currentSlide.textPosition === 'center' && "justify-center items-center text-center",
                      )}>
                        <div className="w-12 h-1 bg-white mb-6 opacity-80" />
                        <h2 
                          className="text-white font-black leading-[1.1] whitespace-pre-line tracking-tight drop-shadow-lg"
                          style={{ fontSize: `${currentSlide.fontSize}px` }}
                        >
                          {currentSlide.title}
                        </h2>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col p-8">
                      {/* Header */}
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-3">
                          <span className="text-xl font-black tracking-tighter">{currentSlide.headerTag || '#Kicul'}</span>
                          <div className="w-[1px] h-6 bg-stone-300" />
                          <div className="flex flex-col">
                            <span className="text-[13px] font-bold text-stone-800 leading-tight">{currentSlide.productName}</span>
                            <span className="text-[11px] font-medium text-stone-500 leading-tight">{currentSlide.price}</span>
                          </div>
                        </div>
                        <span className="text-[9px] text-stone-400 mt-1">{currentSlide.modelInfo}</span>
                      </div>

                      {/* Main Image Area */}
                      <div className="aspect-square w-full relative mb-6">
                        {currentSlide.layoutType === 'single' && (
                          <div className="w-full h-full bg-stone-50 rounded-sm overflow-hidden border border-stone-100 relative">
                            {currentSlide.image && (
                              <img 
                                ref={imageRef}
                                src={currentSlide.image} 
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full w-auto h-auto pointer-events-none transform-gpu will-change-transform transition-none" 
                                style={{
                                  transform: `translate(calc(-50% + ${currentSlide.imageX}px), calc(-50% + ${currentSlide.imageY}px)) scale(${currentSlide.imageScale})`
                                }}
                                alt="" 
                              />
                            )}
                          </div>
                        )}

                        {currentSlide.layoutType === 'split-3' && (
                          <div className="grid grid-cols-3 gap-2 h-full">
                            <div className="bg-stone-50 rounded-sm overflow-hidden border border-stone-100 relative">
                              {currentSlide.image && (
                                <img 
                                  ref={imageRef}
                                  src={currentSlide.image} 
                                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full w-auto h-auto pointer-events-none transform-gpu will-change-transform transition-none" 
                                  style={{
                                    transform: `translate(calc(-50% + ${currentSlide.imageX}px), calc(-50% + ${currentSlide.imageY}px)) scale(${currentSlide.imageScale})`
                                  }}
                                  alt="" 
                                />
                              )}
                            </div>
                            <div className="bg-stone-50 rounded-sm overflow-hidden border border-stone-100">
                              {currentSlide.secondaryImages?.[0] && <img src={currentSlide.secondaryImages[0]} className="w-full h-full object-cover transform-gpu transition-none" alt="" />}
                            </div>
                            <div className="bg-stone-50 rounded-sm overflow-hidden border border-stone-100">
                              {currentSlide.secondaryImages?.[1] && <img src={currentSlide.secondaryImages[1]} className="w-full h-full object-cover transform-gpu transition-none" alt="" />}
                            </div>
                          </div>
                        )}

                        {currentSlide.layoutType === 'detail' && (
                          <div className="relative w-full h-full">
                            <div className="w-full h-full bg-stone-50 rounded-sm overflow-hidden border border-stone-100 relative">
                              {currentSlide.image && (
                                <img 
                                  ref={imageRef}
                                  src={currentSlide.image} 
                                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full w-auto h-auto pointer-events-none transform-gpu will-change-transform transition-none" 
                                  style={{
                                    transform: `translate(calc(-50% + ${currentSlide.imageX}px), calc(-50% + ${currentSlide.imageY}px)) scale(${currentSlide.imageScale})`
                                  }}
                                  alt="" 
                                />
                              )}
                            </div>
                            <div className={cn(
                              "absolute w-32 aspect-square bg-stone-50 overflow-hidden border border-stone-950 shadow-lg z-10 transition-none",
                              currentSlide.detailPos === 'top-left' && "top-4 left-4",
                              currentSlide.detailPos === 'top-right' && "top-4 right-4",
                              currentSlide.detailPos === 'bottom-left' && "bottom-4 left-4",
                              currentSlide.detailPos === 'bottom-right' && "bottom-4 right-4",
                            )}>
                              {currentSlide.secondaryImages?.[0] && <img src={currentSlide.secondaryImages[0]} className="w-full h-full object-cover transition-none" alt="" />}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      <div className={cn(
                        "px-4",
                        currentSlide.descriptionAlign === 'left' && "text-left",
                        currentSlide.descriptionAlign === 'center' && "text-center",
                        currentSlide.descriptionAlign === 'right' && "text-right",
                      )}>
                        <p 
                          className="leading-[1.3] text-stone-700 whitespace-pre-line font-medium"
                          style={{ fontSize: `${currentSlide.fontSize}px` }}
                        >
                          {currentSlide.description?.split('**').map((part, i) => 
                            i % 2 === 1 ? <strong key={i} className="font-bold text-stone-900">{part}</strong> : part
                          )}
                        </p>
                      </div>

                      {/* Footer Logo */}
                      <div className="mt-auto pt-4 flex justify-center">
                        <span className="text-[10px] font-black text-stone-300 tracking-widest uppercase">knockin</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
