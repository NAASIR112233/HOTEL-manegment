import React, { useState, useRef } from 'react';
import { APARTMENT_GALLERY_PRESETS, getDefaultGalleryUrls } from '../data/apartmentGalleryAssets';
import {
  UploadCloud,
  Globe,
  Sparkles,
  Camera,
  Trash2,
  Star,
  ArrowLeft,
  ArrowRight,
  Images,
  Link as LinkIcon,
  Plus,
  RefreshCw,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

interface RoomGalleryManagerProps {
  images: string[];
  onChange: (newImages: string[]) => void;
  title?: string;
}

const MAX_GALLERY_IMAGES = 12;

export const RoomGalleryManager: React.FC<RoomGalleryManagerProps> = ({
  images,
  onChange,
  title = 'Sawirrada Apartment-ka (Sawirro Badan)',
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [isTestingUrl, setIsTestingUrl] = useState(false);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const multiFileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('Fadlan dooro fayl sawir ah (JPG, PNG, WEBP).'));
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        reject(new Error('Faylka sawirku aad buu u weyn yahay (ka yarow 20MB).'));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            // Compact high-clarity size so multiple uploaded photos easily stay within Firestore 1MB limit
            const maxW = 680;
            const scale = img.width > maxW ? maxW / img.width : 1;
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.min(Math.round(img.height * scale), 520);
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(e.target?.result as string);
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.72));
          } catch {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => reject(new Error('Sawirkan lama akhrin karo.'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Faylka lama furi karo.'));
      reader.readAsDataURL(file);
    });
  };

  const estimateTotalBytes = (list: string[]) =>
    list.reduce((sum, item) => sum + item.length, 0);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const remainingSlots = MAX_GALLERY_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`Waxaa la oggol yahay ilaa ${MAX_GALLERY_IMAGES} sawir qolkiiba. Ka saar mid ka mid ah si aad cusub ugu darto.`);
      return;
    }

    const selectedFiles = Array.from(fileList).slice(0, remainingSlots);
    setIsProcessingFiles(true);

    try {
      const compressedUrls: string[] = [];
      for (const file of selectedFiles) {
        const dataUrl = await compressImageFile(file);
        compressedUrls.push(dataUrl);
      }

      const nextList = Array.from(new Set([...images, ...compressedUrls]));
      // Protect Firestore 1MB doc ceiling
      if (estimateTotalBytes(nextList) > 780_000) {
        setErrorMsg(
          'Xajmiga sawirrada la soo geliyay wuu buuxsamay (~780KB). Isticmaal Link (URL) ama ka saar qaar ka mid ah sawirrada.'
        );
        return;
      }

      onChange(nextList);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Khalad ayaa ka dhacay soo gelinta sawirrada.');
    } finally {
      setIsProcessingFiles(false);
      if (multiFileInputRef.current) multiFileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleAddExternalUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('Fadlan geli link-ga sawirka (https://...).');
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setErrorMsg('Link-gu waa inuu ku bilowdo https:// ama http://');
      return;
    }
    if (images.includes(trimmed)) {
      setErrorMsg('Sawirkan mar hore ayuu ku jiraa liiska.');
      return;
    }
    if (images.length >= MAX_GALLERY_IMAGES) {
      setErrorMsg(`Ugu badnaan ${MAX_GALLERY_IMAGES} sawir ayaa lagu dari karaa.`);
      return;
    }

    setErrorMsg(null);
    setIsTestingUrl(true);
    const img = new Image();
    img.onload = () => {
      setIsTestingUrl(false);
      onChange([...images, trimmed]);
      setUrlInput('');
    };
    img.onerror = () => {
      setIsTestingUrl(false);
      setErrorMsg('Link-ga la geliyay lama soo dejin karo. Hubi inuu yahay link sawir sax ah.');
    };
    img.src = trimmed;
  };

  const handleTogglePreset = (url: string) => {
    setErrorMsg(null);
    if (images.includes(url)) {
      if (images.length <= 1) {
        setErrorMsg('Ugu yaraan 1 sawir waa inuu ku haraa qolka.');
        return;
      }
      onChange(images.filter((u) => u !== url));
    } else {
      if (images.length >= MAX_GALLERY_IMAGES) {
        setErrorMsg(`Ugu badnaan ${MAX_GALLERY_IMAGES} sawir ayaa la oggol yahay.`);
        return;
      }
      onChange([...images, url]);
    }
  };

  const handleRemoveAt = (index: number) => {
    setErrorMsg(null);
    if (images.length <= 1) {
      setErrorMsg('Ugu yaraan 1 sawir waa inuu u yaallaa qolka.');
      return;
    }
    onChange(images.filter((_, i) => i !== index));
  };

  const handleMakePrimary = (index: number) => {
    if (index === 0) return;
    const target = images[index];
    const reordered = [target, ...images.filter((_, i) => i !== index)];
    onChange(reordered);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    onChange(copy);
  };

  const handleResetDefaults = () => {
    setErrorMsg(null);
    onChange(getDefaultGalleryUrls(images[0]));
  };

  return (
    <div className="space-y-3.5 p-4 rounded-2xl bg-stone-900/90 border border-stone-800">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
          <Images className="w-4 h-4" />
          <span>{title}</span>
          <span className="text-stone-300 font-mono">({images.length}/{MAX_GALLERY_IMAGES})</span>
        </label>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="text-[11px] font-bold text-stone-300 hover:text-amber-300 bg-stone-950 border border-stone-700 px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
          title="Ku celi sawirradii caadiga ahaa ee hotelka"
        >
          <RotateCcw className="w-3 h-3 text-amber-400" />
          <span>Soo Celi Sawirrada Hotelka</span>
        </button>
      </div>

      {/* Current Gallery Grid */}
      <div className="space-y-2">
        <p className="text-[11px] text-stone-400">
          Sawirka #1 waa sawirka weyn ee kaarka qolka. Guji xiddigta (<Star className="w-3 h-3 inline text-amber-400" />) si aad sawir uga dhigto midka koowaad, ama fallaadho si aad u kala beddesho.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {images.map((url, idx) => (
            <div
              key={`${url.slice(0, 40)}-${idx}`}
              className={`relative rounded-xl overflow-hidden border bg-stone-950 group ${
                idx === 0 ? 'border-amber-400 ring-1 ring-amber-400/40' : 'border-stone-800'
              }`}
            >
              <div className="h-24 w-full overflow-hidden">
                <img
                  src={url}
                  alt={`Sawirka ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Index & Primary Tag */}
              <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-stone-950/90 text-[10px] font-black text-stone-100 border border-stone-700">
                {idx === 0 ? '★ #1 Cover' : `#${idx + 1}`}
              </div>

              {/* Delete Button */}
              <button
                type="button"
                onClick={() => handleRemoveAt(idx)}
                className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-red-600/90 hover:bg-red-500 text-white shadow cursor-pointer transition-colors"
                title="Ka saar sawirkan"
              >
                <Trash2 className="w-3 h-3" />
              </button>

              {/* Controls Row */}
              <div className="flex items-center justify-between gap-1 p-1 bg-stone-950/95 border-t border-stone-800">
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="p-1 rounded hover:bg-stone-800 text-stone-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    title="U dhaqaaji bidix"
                  >
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="p-1 rounded hover:bg-stone-800 text-stone-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    title="U dhaqaaji midig"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {idx !== 0 && (
                  <button
                    type="button"
                    onClick={() => handleMakePrimary(idx)}
                    className="px-1.5 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                    title="Ka dhig sawirka #1 (Cover)"
                  >
                    <Star className="w-2.5 h-2.5" />
                    <span>#1</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add More Photos Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-950 rounded-xl border border-stone-800">
        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'upload'
              ? 'bg-amber-500 text-stone-950 font-black shadow-md'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <UploadCloud className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Upload Badan</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'url'
              ? 'bg-amber-500 text-stone-950 font-black shadow-md'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Ku dar Link (URL)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('presets')}
          className={`py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'presets'
              ? 'bg-amber-500 text-stone-950 font-black shadow-md'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Sawirro Diyaar ah</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-2.5 bg-red-500/10 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: MULTI-FILE UPLOAD */}
      {activeTab === 'upload' && (
        <div className="space-y-2.5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            onClick={() => multiFileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-4 text-center transition-all cursor-pointer ${
              isDragOver
                ? 'border-amber-400 bg-amber-500/10'
                : 'border-stone-700 bg-stone-950/60 hover:border-amber-500/60 hover:bg-stone-950'
            }`}
          >
            {isProcessingFiles ? (
              <div className="py-2 flex items-center justify-center gap-2 text-xs text-amber-300 font-bold">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Sawirrada waa la diyaarinayaa...</span>
              </div>
            ) : (
              <div className="space-y-1">
                <UploadCloud className="w-6 h-6 text-amber-400 mx-auto" />
                <p className="text-xs font-extrabold text-stone-200">
                  Guji si aad mar qura u soo geliso sawirro badan (Multi-Upload)
                </p>
                <p className="text-[11px] text-stone-400">
                  Waxaad xulan kartaa dhowr sawir oo isku mar ah (qolka jiifka, musqusha, fadhiga, dhismaha)
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => multiFileInputRef.current?.click()}
              className="py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Images className="w-4 h-4 text-amber-400" />
              <span>Xulo Sawirro Badan</span>
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-amber-400" />
              <span>Ka Qaad Camera</span>
            </button>
          </div>

          <input
            ref={multiFileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
        </div>
      )}

      {/* TAB 2: ADD URL */}
      {activeTab === 'url' && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <LinkIcon className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="url"
              placeholder="https://example.com/apartment-photo.jpg"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setErrorMsg(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddExternalUrl();
                }
              }}
              className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={isTestingUrl || !urlInput.trim()}
            onClick={handleAddExternalUrl}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {isTestingUrl ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>Ku dar</span>
          </button>
        </div>
      )}

      {/* TAB 3: HOTEL GALLERY PRESETS */}
      {activeTab === 'presets' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
          {APARTMENT_GALLERY_PRESETS.map((preset, idx) => {
            const isSelected = images.includes(preset.url);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleTogglePreset(preset.url)}
                className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                  isSelected
                    ? 'border-amber-400 bg-amber-500/20'
                    : 'border-stone-800 bg-stone-950/70 hover:border-stone-700'
                }`}
              >
                <div className="relative h-16 w-full rounded-lg overflow-hidden bg-stone-900">
                  <img
                    src={preset.url}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {isSelected && (
                    <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[9px] font-black">
                      Ku jira
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-stone-200 line-clamp-1">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
