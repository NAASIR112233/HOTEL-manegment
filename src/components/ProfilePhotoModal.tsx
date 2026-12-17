import React, { useState, useRef, useEffect } from 'react';
import { WaiterProfile } from '../types';
import { 
  Camera, 
  Upload, 
  Image as ImageIcon, 
  Check, 
  X, 
  Sparkles, 
  Smartphone,
  Laptop,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Link as LinkIcon,
  ShieldCheck,
  UploadCloud
} from 'lucide-react';

interface ProfilePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetWaiter: WaiterProfile | null;
  onSaveAvatar: (waiterId: string, newAvatarUrl: string) => void;
}

export const ProfilePhotoModal: React.FC<ProfilePhotoModalProps> = ({
  isOpen,
  onClose,
  targetWaiter,
  onSaveAvatar
}) => {
  if (!isOpen || !targetWaiter) return null;

  const [avatarPreview, setAvatarPreview] = useState<string>(targetWaiter.avatar);
  const [customUrl, setCustomUrl] = useState<string>('');
  const [mode, setMode] = useState<'upload' | 'presets' | 'url'>('upload');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [uploadStats, setUploadStats] = useState<{
    fileName: string;
    originalSize: string;
    source: 'mobile' | 'laptop' | 'camera';
  } | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Sync avatar when target changes
  useEffect(() => {
    if (targetWaiter) {
      setAvatarPreview(targetWaiter.avatar);
      setCustomUrl('');
      setUploadStats(null);
      setErrorMessage(null);
    }
  }, [targetWaiter]);

  // Professional avatar presets
  const avatarPresets = [
    {
      label: 'Professional 1 (Somali Male Host)',
      url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
    },
    {
      label: 'Professional 2 (Executive Female)',
      url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
    },
    {
      label: 'Professional 3 (Ahmed Nur Style)',
      url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    },
    {
      label: 'Professional 4 (Friendly Waiter)',
      url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
    },
    {
      label: 'Professional 5 (VIP Specialist)',
      url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80'
    },
    {
      label: 'Professional 6 (Dining Specialist)',
      url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80'
    },
    {
      label: 'Professional 7 (Hospitality Staff)',
      url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'
    },
    {
      label: 'Professional 8 (Culinary Specialist)',
      url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80'
    }
  ];

  /**
   * Optimizes and crops any uploaded photo (from mobile or laptop) into a crisp 480x480 square avatar.
   * This prevents exceeding browser localStorage limits while ensuring high visual clarity.
   */
  const processImageFile = (file: File, source: 'mobile' | 'laptop' | 'camera') => {
    setErrorMessage(null);
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Fadlan soo dooro fayl sawir ah (JPG, PNG, WEBP, GIF).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Sawirku wuu weyn yahay (kabadan 15MB). Fadlan soo qaado sawir ka yar.');
      return;
    }

    setIsProcessing(true);

    const sizeFormatted = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
      : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          // Create square canvas with center crop
          const canvas = document.createElement('canvas');
          const targetDim = 480; // optimal avatar dimension
          canvas.width = targetDim;
          canvas.height = targetDim;
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            setAvatarPreview(e.target?.result as string);
            setIsProcessing(false);
            return;
          }

          // Center crop calculation
          const minSide = Math.min(img.width, img.height);
          const startX = (img.width - minSide) / 2;
          const startY = (img.height - minSide) / 2;

          ctx.drawImage(img, startX, startY, minSide, minSide, 0, 0, targetDim, targetDim);
          const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.88);

          setAvatarPreview(optimizedDataUrl);
          setUploadStats({
            fileName: file.name || 'sawirka-profile-ka.jpg',
            originalSize: sizeFormatted,
            source
          });
        } catch {
          // Fallback to raw data url if canvas security or memory issue occurs
          if (e.target?.result) {
            setAvatarPreview(e.target.result as string);
          }
        } finally {
          setIsProcessing(false);
        }
      };
      img.onerror = () => {
        setErrorMessage('Khalad ayaa ka dhacay akhrinta sawirka. Fadlan isku day mid kale.');
        setIsProcessing(false);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setErrorMessage('Faylka lama furi karin.');
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, source: 'mobile' | 'laptop' | 'camera') => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file, source);
    }
    // Reset value so same file can be re-selected if desired
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file, 'laptop');
    }
  };

  const handleSave = () => {
    if (avatarPreview && avatarPreview.trim() !== '') {
      onSaveAvatar(targetWaiter.id, avatarPreview);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-amber-500/40 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
          title="Xidh daaqadda"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
            <Camera className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-stone-100 flex items-center gap-2">
              <span>Saar Sawirkaaga Profile-ka</span>
            </h3>
            <p className="text-xs text-stone-400">
              Ka soo export garee mobile-kaaga ama laptop-kaaga si aad ugu soo muuqato profile-kaaga ({targetWaiter.name})
            </p>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800/90 flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={avatarPreview}
              alt="Preview"
              className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-xl shadow-amber-500/20"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
              }}
            />
            <span className="absolute -bottom-1 -right-1 p-1 rounded-full bg-amber-500 text-stone-950 shadow-md">
              <Sparkles className="w-3 h-3" />
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-black text-stone-100 truncate">{targetWaiter.name}</h4>
              {targetWaiter.isSuperAdmin && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black border border-amber-400/40">
                  Super Admin
                </span>
              )}
            </div>
            <p className="text-xs text-amber-400 font-bold">{targetWaiter.role}</p>
            <p className="text-[11px] text-stone-400 mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Sawirkani wuxuu si toos ah uga soo muuqanayaa liiska shaqaalaha iyo dhammaan dalabaadka.</span>
            </p>
          </div>
        </div>

        {/* Upload Success Badge if user just loaded an image */}
        {uploadStats && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 truncate">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="truncate">
                <span className="font-bold">{uploadStats.fileName}</span>
                <span className="text-stone-400 text-[11px] ml-1">({uploadStats.originalSize})</span>
              </div>
            </div>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 shrink-0">
              Waa Diyaar!
            </span>
          </div>
        )}

        {/* Error message if any */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Method Switcher Tabs */}
        <div className="flex rounded-xl bg-stone-950 p-1 border border-stone-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'upload'
                ? 'bg-amber-500 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Mobile / Laptop Upload</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('presets')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'presets'
                ? 'bg-amber-500 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Dooro Diyaar</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'url'
                ? 'bg-amber-500 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Geli Link</span>
          </button>
        </div>

        {/* TAB 1: MOBILE OR LAPTOP UPLOAD */}
        {mode === 'upload' && (
          <div className="space-y-3">
            {/* Hidden file inputs for Mobile Camera and Laptop/Mobile Files */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e, 'laptop')}
            />
            <input
              type="file"
              ref={cameraInputRef}
              accept="image/*"
              capture="user"
              className="hidden"
              onChange={(e) => handleFileChange(e, 'camera')}
            />

            {/* Drag and drop / Click container */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer space-y-3 group ${
                isDragOver 
                  ? 'border-amber-400 bg-amber-500/10' 
                  : 'border-stone-700 hover:border-amber-400/80 bg-stone-900/40 hover:bg-stone-900/70'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 group-hover:bg-amber-500/25 text-amber-400 flex items-center justify-center mx-auto transition-transform group-hover:scale-110 shadow-lg">
                {isProcessing ? (
                  <RefreshCw className="w-7 h-7 animate-spin text-amber-400" />
                ) : (
                  <UploadCloud className="w-7 h-7" />
                )}
              </div>

              <div>
                <p className="text-sm font-bold text-stone-100">
                  {isProcessing ? 'Sawirka waa la habeeyaa...' : 'Ka soo Export garee Mobile-kaaga ama Laptop-kaaga'}
                </p>
                <p className="text-xs text-stone-400 mt-1">
                  Guji halkan ama soo jiid sawirka (Drag & Drop)
                </p>
                <p className="text-[10px] text-amber-400/80 mt-1">
                  PNG, JPG, JPEG, WEBP ama GIF (Toos ayaa loogu cabbirayaa profile-ka)
                </p>
              </div>
            </div>

            {/* Quick Action Buttons for Mobile & Laptop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-300 border border-stone-700 hover:border-amber-500/50 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Laptop className="w-4 h-4 text-amber-400" />
                <span>📁 Dooro Sawir (Laptop / Files)</span>
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-amber-300 border border-stone-700 hover:border-amber-500/50 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-amber-400" />
                <span>📷 Ka Qaad Sawir (Mobile Camera)</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: PRESETS GALLERY */}
        {mode === 'presets' && (
          <div className="space-y-2">
            <p className="text-xs text-stone-400 font-medium">Dooro sawir profile oo diyaar ah:</p>
            <div className="grid grid-cols-4 gap-2.5 max-h-52 overflow-y-auto pr-1">
              {avatarPresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setAvatarPreview(preset.url);
                    setUploadStats(null);
                  }}
                  className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer group ${
                    avatarPreview === preset.url
                      ? 'border-amber-400 ring-2 ring-amber-400/40 scale-105'
                      : 'border-stone-800 hover:border-stone-600'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                  />
                  {avatarPreview === preset.url && (
                    <div className="absolute inset-0 bg-amber-500/30 flex items-center justify-center">
                      <span className="p-1 rounded-full bg-amber-400 text-stone-950 font-black">
                        <Check className="w-3 h-3" />
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CUSTOM URL */}
        {mode === 'url' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-stone-300 mb-1">
                Geli Link-ga Sawirka (Image URL):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customUrl.trim()) {
                      setAvatarPreview(customUrl.trim());
                      setUploadStats(null);
                    }
                  }}
                  className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-100 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  Tijaabi
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-stone-800">
          <p className="text-[11px] text-stone-400 hidden sm:block">
            Riix keydi si uu ugu muuqdo nidaamka.
          </p>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-800 hover:bg-stone-900 text-stone-300 text-xs font-bold transition-all cursor-pointer"
            >
              Ka Noqo (Cancel)
            </button>
            <button
              type="button"
              id="save-profile-avatar-btn"
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 text-xs font-black shadow-lg shadow-amber-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Keydi Sawirka Profile-ka</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
