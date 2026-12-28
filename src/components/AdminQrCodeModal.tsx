import React, { useRef, useState } from 'react';
import { 
  X, 
  QrCode, 
  Download, 
  Printer, 
  ShieldCheck
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface AdminQrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast?: (title: string, desc: string) => void;
}

const QR_IMAGE_SRC = '/assets/aistudio/qr_code_only.png';

export const AdminQrCodeModal: React.FC<AdminQrCodeModalProps> = ({
  isOpen,
  onClose,
  showToast
}) => {
  const printAreaRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  if (!isOpen) return null;

  const handleDownloadPng = async () => {
    try {
      setDownloading(true);
      sounds.playAddChime();

      const response = await fetch(QR_IMAGE_SRC);
      if (!response.ok) throw new Error('Failed to fetch QR image');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.download = 'hotel-restaurant-qr-code.png';
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);

      if (showToast) {
        showToast("Sawirka QR Code Waa La Soo Dejiyay! 📥", "Faylka PNG ee taleefanka ku shaqeynaya waxaa lagu keydiyay aaladdaada.");
      }
    } catch (e) {
      console.error(e);
      const link = document.createElement('a');
      link.download = 'hotel-restaurant-qr-code.png';
      link.href = QR_IMAGE_SRC;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    sounds.playAddChime();
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.setAttribute('aria-hidden', 'true');
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        const absoluteImgUrl = new URL(QR_IMAGE_SRC, window.location.origin).href;
        iframeDoc.open();
        iframeDoc.write(`
          <!DOCTYPE html>
          <html lang="so">
          <head>
            <meta charset="UTF-8">
            <title>Hotel &amp; Restaurant QR Code</title>
            <style>
              @page { size: auto; margin: 12mm; }
              body {
                margin: 0;
                padding: 24px;
                background: #ffffff;
                color: #000000;
                font-family: system-ui, -apple-system, sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 90vh;
                text-align: center;
              }
              .card {
                border: 3px solid #f59e0b;
                border-radius: 24px;
                padding: 24px;
                max-width: 420px;
                width: 100%;
                background: #ffffff;
              }
              img {
                width: 100%;
                max-width: 340px;
                height: auto;
                display: block;
                margin: 0 auto;
              }
            </style>
          </head>
          <body>
            <div class="card">
              <img id="qr-print-img" src="${absoluteImgUrl}" alt="Hotel &amp; Restaurant QR Code" />
            </div>
          </body>
          </html>
        `);
        iframeDoc.close();

        const triggerPrint = () => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch (err) {
            console.warn('Iframe QR print failed, falling back to window.print', err);
            window.print();
          } finally {
            setTimeout(() => {
              if (document.body.contains(iframe)) {
                document.body.removeChild(iframe);
              }
            }, 1000);
          }
        };

        const imgEl = iframeDoc.getElementById('qr-print-img') as HTMLImageElement | null;
        if (imgEl && !imgEl.complete) {
          imgEl.onload = () => setTimeout(triggerPrint, 100);
          imgEl.onerror = () => setTimeout(triggerPrint, 100);
        } else {
          setTimeout(triggerPrint, 200);
        }
      } else {
        window.print();
      }
    } catch (err) {
      console.warn('QR print error:', err);
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="glass-panel w-full max-w-lg rounded-3xl border-2 border-amber-500/50 bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 p-5 sm:p-7 shadow-2xl relative max-h-[94vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow accents */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-stone-100">
                  Universal Website QR Code
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-black uppercase flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Admin Only
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Koodhka Rasmiga ah ee Taleefanka lagu Sawiro (Scannable QR)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-white bg-stone-800/80 hover:bg-stone-700 rounded-xl transition-colors cursor-pointer"
            title="Xir"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pure QR Code Display Card - Printable Section */}
        <div className="py-5 flex flex-col items-center text-center relative z-10">
          <div 
            ref={printAreaRef}
            className="bg-white p-4 rounded-3xl border-4 border-amber-500/90 shadow-2xl shadow-amber-500/10 flex flex-col items-center max-w-[340px] w-full"
          >
            {/* Pure Official QR Code Image (No text) */}
            <img
              src={QR_IMAGE_SRC}
              alt="QR Code"
              className="w-full max-w-[300px] h-auto rounded-xl object-contain"
            />
          </div>
        </div>

        {/* Action Buttons: Download PNG and Print */}
        <div className="pt-4 border-t border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Soo Dejinaya...' : 'Soo Deji Sawirka PNG'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black text-sm rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Daabac (Print QR)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
