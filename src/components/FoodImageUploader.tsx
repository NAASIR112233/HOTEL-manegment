import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  Globe, 
  Sparkles, 
  Camera, 
  Check, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw, 
  Link as LinkIcon, 
  FileImage,
  Laptop,
  Smartphone,
  Eye
} from 'lucide-react';

interface FoodImageUploaderProps {
  value: string;
  onChange: (newImageUrl: string) => void;
  itemType?: 'food' | 'drink' | 'room' | 'hall' | 'wedding';
  title?: string;
}

export const FoodImageUploader: React.FC<FoodImageUploaderProps> = ({
  value,
  onChange,
  itemType = 'food',
  title = 'Sawirka Cuntada'
}) => {
  const [activeSourceTab, setActiveSourceTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [externalUrlInput, setExternalUrlInput] = useState<string>('');
  const [isTestingUrl, setIsTestingUrl] = useState<boolean>(false);
  const [urlTestStatus, setUrlTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
  const [fileStats, setFileStats] = useState<{
    fileName: string;
    originalSize: string;
    source: 'device' | 'camera';
  } | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Preset food images curated for hotel dining
  const foodPresets = [
    {
      label: 'Bariis & Hilib Geel Qayil',
      url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Baasto Salbuko & Suqaar',
      url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Suqaar Digaag & Chapati',
      url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Canjeero, Beer & Shaah',
      url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Somali Sambusa & Bajiyo',
      url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Gourmet Beef Burger & Fries',
      url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Pizza Margherita Deluxe',
      url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Kaluun Shiilan / Malaay & Basal',
      url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Steak & Khudaar Macaan',
      url: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Xalwo & Macmacaan Somali',
      url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80'
    }
  ];

  // Preset drink images
  const drinkPresets = [
    {
      label: 'Casiir Qaraha Dabiiciga ah',
      url: 'https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Liin Macaan & Naanac Qabow',
      url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Casiir Cambe & Cananaas',
      url: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Shaah Caleen & Hayl Somali ah',
      url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Qaxwo Carbeed / Somali Coffee',
      url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Caano Geel / Caano Boor',
      url: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=800&q=80'
    }
  ];

  const roomPresets = [
    {
      label: 'VIP Royal Oceanfront Suite',
      url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Deluxe Ocean View Apartment',
      url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Presidential Penthouse & Jacuzzi',
      url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Executive Business Suite',
      url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Family Comfort Apartment',
      url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Ambassador Luxury Suite',
      url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80'
    }
  ];

  const hallPresets = [
    {
      label: 'Lido Royal Dining Hall',
      url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Banadir VIP Lounge',
      url: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Shabelle Riverview Pavilion',
      url: 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=800&q=80'
    },
    {
      label: 'Grand Gold Banquet Hall',
      url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
    }
  ];

  const weddingPresets = [
    {
      label: 'Crystal Royal Wedding Ballroom',
      url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80'
    },
    {
      label: 'Diamond Oceanfront Wedding Palace',
      url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80'
    },
    {
      label: 'Golden Crown VIP Celebration Hall',
      url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'
    },
    {
      label: 'Pearl of Banadir Wedding & Event Center',
      url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80'
    },
    {
      label: 'Shabelle Sunset Grand Banquet Arena',
      url: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80'
    },
    {
      label: 'Grand Presidential Wedding Arena',
      url: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80'
    }
  ];

  const presets = itemType === 'drink' 
    ? drinkPresets 
    : itemType === 'room' 
      ? roomPresets 
      : itemType === 'hall' 
        ? hallPresets 
        : itemType === 'wedding'
          ? weddingPresets
          : foodPresets;

  /**
   * Resizes & compresses user uploaded image via Canvas into optimal high-res 800x533 JPEG.
   * This guarantees fast loading, crisp food rendering, and ensures storage stays super light.
   */
  const processImageFile = (file: File, source: 'device' | 'camera') => {
    setErrorMessage(null);
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Fadlan soo dooro fayl sawir ah (JPG, PNG, WEBP, GIF, SVG).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setErrorMessage('Faylka sawirku aad buu u weyn yahay (kabadan 20MB). Fadlan soo qaado sawir ka yar.');
      return;
    }

    setIsProcessingFile(true);

    const sizeFormatted = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
      : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          // Standard high-definition landscape food aspect ratio 3:2 (800x533)
          const targetW = 800;
          const targetH = Math.round((img.height / img.width) * targetW) || 533;
          
          canvas.width = targetW;
          canvas.height = Math.min(targetH, 600);
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            onChange(e.target?.result as string);
            setIsProcessingFile(false);
            return;
          }

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.86);

          onChange(optimizedDataUrl);
          setFileStats({
            fileName: file.name || 'food-photo.jpg',
            originalSize: sizeFormatted,
            source
          });
        } catch {
          if (e.target?.result) {
            onChange(e.target.result as string);
          }
        } finally {
          setIsProcessingFile(false);
        }
      };
      img.onerror = () => {
        setErrorMessage('Khalad ayaa ku dhacay akhrinta sawirka. Fadlan isku day fayl kale.');
        setIsProcessingFile(false);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setErrorMessage('Faylka lama akhrin karo.');
      setIsProcessingFile(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file, 'device');
    }
  };

  const handleCameraCaptureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file, 'camera');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file, 'device');
    }
  };

  // Handle external image link testing and applying
  const handleApplyExternalUrl = () => {
    const trimmed = externalUrlInput.trim();
    if (!trimmed) {
      setErrorMessage('Fadlan geli link-ga tooska ah ee sawirka (URL).');
      return;
    }

    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setErrorMessage('Link-gu waa inuu ku bilowdo https:// ama http://');
      return;
    }

    setIsTestingUrl(true);
    setErrorMessage(null);
    setUrlTestStatus('idle');

    const testImg = new Image();
    testImg.onload = () => {
      setIsTestingUrl(false);
      setUrlTestStatus('success');
      onChange(trimmed);
      setFileStats({
        fileName: 'External Web Image',
        originalSize: 'Online URL',
        source: 'device'
      });
    };
    testImg.onerror = () => {
      setIsTestingUrl(false);
      setUrlTestStatus('error');
      setErrorMessage('Link-ga la geliyay lama soo dejin karo ama sawir sax ah ma aha. Fadlan hubi URL-ka.');
    };
    testImg.src = trimmed;
  };

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-stone-900/90 border border-stone-800">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
          <FileImage className="w-4 h-4" />
          <span>{title}</span>
        </label>
        <span className="text-[10px] text-stone-400 font-medium">
          Ka keen faylkaaga ama internet-ka
        </span>
      </div>

      {/* Tabs: Upload from Device vs External URL vs Presets */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-950 rounded-xl border border-stone-800">
        <button
          type="button"
          onClick={() => setActiveSourceTab('upload')}
          className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSourceTab === 'upload'
              ? 'bg-amber-500 text-stone-950 font-black shadow-md'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <UploadCloud className="w-3.5 h-3.5" />
          <span className="truncate">Faylkaaga (Upload)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSourceTab('url')}
          className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSourceTab === 'url'
              ? 'bg-amber-500 text-stone-950 font-black shadow-md'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span className="truncate">Link Dibadda ah (URL)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSourceTab('presets')}
          className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSourceTab === 'presets'
              ? 'bg-amber-500 text-stone-950 font-black shadow-md'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="truncate">Sawirro Diyaar ah</span>
        </button>
      </div>

      {/* Error alert if any */}
      {errorMessage && (
        <div className="p-3 bg-red-500/10 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-start gap-2 animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* TAB 1: UPLOAD FROM DEVICE / MOBILE GALLERY / CAMERA */}
      {activeSourceTab === 'upload' && (
        <div className="space-y-3">
          {/* Drag & Drop Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-4 sm:p-5 text-center transition-all cursor-pointer relative overflow-hidden ${
              isDragOver
                ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
                : 'border-stone-700 bg-stone-950/60 hover:border-amber-500/60 hover:bg-stone-950'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            {isProcessingFile ? (
              <div className="py-4 space-y-2">
                <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
                <p className="text-xs text-amber-300 font-bold">
                  Sawirka waa la habeeyaa tayadiisana waa la dhimayaa...
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-stone-200">
                    Guji si aad sawir uga soo doorato qalabkaaga
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    ama halkan ku soo jiid sawirka cuntada (Drag & Drop)
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 text-[10px] text-stone-500">
                  <span className="flex items-center gap-1">
                    <Laptop className="w-3 h-3 text-stone-400" /> Laptop/PC
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-stone-400" /> Mobile Gallery
                  </span>
                  <span>•</span>
                  <span>JPG, PNG, WEBP</span>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons: Pick File / Open Camera */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <FileImage className="w-4 h-4 text-amber-400" />
              <span>Soo Xulo Faylka Sawirka</span>
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4 text-amber-400" />
              <span>Ka Qaad Sawir (Camera)</span>
            </button>
          </div>

          {/* Hidden File inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileInputChange}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleCameraCaptureChange}
          />
        </div>
      )}

      {/* TAB 2: EXTERNAL WEB URL (GOOGLE, FACEBOOK, PINTEREST, ETC.) */}
      {activeSourceTab === 'url' && (
        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-bold text-stone-300 block mb-1.5">
              Geli Link-ga Sawirka ee Internet-ka (Image URL):
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="url"
                  placeholder="https://example.com/sawirka-cuntada.jpg"
                  value={externalUrlInput}
                  onChange={(e) => {
                    setExternalUrlInput(e.target.value);
                    setUrlTestStatus('idle');
                    setErrorMessage(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyExternalUrl();
                    }
                  }}
                  className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyExternalUrl}
                disabled={isTestingUrl || !externalUrlInput.trim()}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  !externalUrlInput.trim()
                    ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-black shadow-md'
                }`}
              >
                {isTestingUrl ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Tijaabinayaa...</span>
                  </>
                ) : urlTestStatus === 'success' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Waa Sax</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5" />
                    <span>Keen Sawirka</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[10px] text-stone-400 mt-1.5">
              💡 <strong>Talo:</strong> Waxaad Google Images ama website kasta ku riixi kartaa "Copy image address", kadibna halkan ku dhaji.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: PRESETS (CURATED RESTAURANT DISHES) */}
      {activeSourceTab === 'presets' && (
        <div className="space-y-2">
          <p className="text-[11px] text-stone-400">
            Guji mid ka mid ah sawirrada diyaarinta ah ee maqaayadda:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
            {presets.map((preset, idx) => {
              const isSelected = value === preset.url;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onChange(preset.url);
                    setFileStats({
                      fileName: preset.label,
                      originalSize: 'Preset HD',
                      source: 'device'
                    });
                  }}
                  className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 relative group ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/20 shadow-md'
                      : 'border-stone-800 bg-stone-950/70 hover:border-stone-700 hover:bg-stone-900'
                  }`}
                >
                  <div className="relative h-16 w-full rounded-lg overflow-hidden bg-stone-900">
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shadow-md">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold line-clamp-1 ${
                    isSelected ? 'text-amber-300' : 'text-stone-300'
                  }`}>
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* LIVE PREVIEW OF CURRENTLY SELECTED FOOD IMAGE */}
      {value && (
        <div className="pt-2 border-t border-stone-800">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sawirka Hadda La Doortay (Live Preview)</span>
            </span>
            {fileStats && (
              <span className="text-[10px] text-stone-400 font-mono">
                {fileStats.originalSize}
              </span>
            )}
          </div>

          <div className="relative h-36 sm:h-40 w-full rounded-2xl overflow-hidden border-2 border-amber-500/50 shadow-lg group bg-stone-950">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent pointer-events-none" />
            
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-stone-950/80 backdrop-blur-md text-[11px] font-bold text-amber-300 border border-amber-500/30">
                {value.startsWith('data:') 
                  ? '📁 Faylka Qalabkaaga (Device Upload)' 
                  : value.includes('unsplash') 
                  ? '✨ Sawir HD Diyaar ah' 
                  : '🌐 Link Dibadda ah (External URL)'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setFileStats(null);
                }}
                className="px-2 py-1 rounded-lg bg-red-600/90 hover:bg-red-500 text-white text-[10px] font-bold shadow transition-all cursor-pointer"
              >
                Ka Saar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
