import React, { useState, useRef, useEffect } from 'react';
import { Order } from '../types';
import { 
  X, 
  Printer, 
  Receipt, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  User, 
  Calendar, 
  Clock, 
  Crown, 
  Sparkles,
  Share2,
  RotateCcw,
  Save,
  Sliders,
  Check,
  Loader2
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface ReceiptModalProps {
  order: Order | null;
  onClose: () => void;
  activeWaiterName?: string;
  isAdmin?: boolean;
  onUpdateOrderTax?: (orderId: string, newTax: number, newTotal: number) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  onClose,
  activeWaiterName = 'Ahmed Ali Nur',
  isAdmin = true,
  onUpdateOrderTax
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!order) return null;

  // Subtotal from items or order property
  const subtotal = order.subtotal || order.items?.reduce((s, it) => s + it.price * it.qty, 0) || order.total;
  const defaultStandardTax = Number((subtotal * 0.05).toFixed(2));
  const initialTax = order.tax !== undefined ? order.tax : defaultStandardTax;
  const deliveryFee = order.deliveryFee || 0;
  const receiptNumber = order.receiptNumber || `RCP-${order.id.replace(/[^0-9]/g, '') || '701'}`;

  // Interactive Tax Adjustment State
  const [taxAmount, setTaxAmount] = useState<number>(initialTax);
  const [inputMode, setInputMode] = useState<'dollar' | 'percent'>('dollar');
  const [customInputVal, setCustomInputVal] = useState<string>(initialTax.toFixed(2));
  const [autoSaveToDatabase, setAutoSaveToDatabase] = useState<boolean>(true);
  const [isSavedFeedback, setIsSavedFeedback] = useState<boolean>(false);
  const [showTaxControls, setShowTaxControls] = useState<boolean>(true);

  // Synchronize initial value if order changes
  useEffect(() => {
    const defaultTax = order.tax !== undefined ? order.tax : Number((subtotal * 0.05).toFixed(2));
    setTaxAmount(defaultTax);
    setCustomInputVal(defaultTax.toFixed(2));
  }, [order.id, order.tax, subtotal]);

  // Derived grand total with live recalculation
  const grandTotal = Number((subtotal + taxAmount + deliveryFee).toFixed(2));
  const taxDifference = Number((taxAmount - defaultStandardTax).toFixed(2));
  const effectiveTaxPercentage = subtotal > 0 ? Number(((taxAmount / subtotal) * 100).toFixed(1)) : 0;

  // Update Tax Amount Handler
  const updateTax = (newVal: number) => {
    const sanitized = Math.max(0, Number(newVal.toFixed(2)));
    setTaxAmount(sanitized);
    setCustomInputVal(inputMode === 'dollar' ? sanitized.toFixed(2) : ((sanitized / (subtotal || 1)) * 100).toFixed(1));
    setIsSavedFeedback(false);
  };

  const handleResetToStandard = () => {
    sounds.playAddChime();
    updateTax(defaultStandardTax);
  };

  const handleCustomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomInputVal(val);
    if (val === '') {
      setTaxAmount(0);
      setIsSavedFeedback(false);
      return;
    }
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed >= 0) {
      if (inputMode === 'dollar') {
        setTaxAmount(Number(parsed.toFixed(2)));
      } else {
        const calculated = Number((subtotal * (parsed / 100)).toFixed(2));
        setTaxAmount(calculated);
      }
      setIsSavedFeedback(false);
    }
  };

  // Save changes explicitly to Firestore / App state
  const handleSaveTax = () => {
    if (onUpdateOrderTax) {
      onUpdateOrderTax(order.id, taxAmount, grandTotal);
      sounds.playAddChime();
      setIsSavedFeedback(true);
      setTimeout(() => setIsSavedFeedback(false), 3000);
    }
  };

  const [isPrinting, setIsPrinting] = useState<boolean>(false);

  // Print Handler (Optimized for POS 80mm thermal and standard paper)
  const handlePrint = () => {
    sounds.playAddChime();
    setIsPrinting(true);

    // Auto sync to database if option is checked
    if (autoSaveToDatabase && onUpdateOrderTax) {
      onUpdateOrderTax(order.id, taxAmount, grandTotal);
    }

    try {
      const itemsHtml = order.items && order.items.length > 0
        ? order.items.map(item => `
          <tr style="border-bottom: 1px dotted #d1d5db;">
            <td style="padding: 5px 0; font-size: 11px; font-weight: 600; text-align: left; max-width: 150px; word-break: break-word;">${item.name}</td>
            <td style="padding: 5px 0; font-size: 11px; text-align: center; white-space: nowrap;">${item.qty} × $${item.price.toFixed(2)}</td>
            <td style="padding: 5px 0; font-size: 11px; font-weight: bold; text-align: right; white-space: nowrap;">$${(item.qty * item.price).toFixed(2)}</td>
          </tr>
        `).join('')
        : `
          <tr>
            <td colspan="3" style="padding: 6px 0; font-size: 11px; text-align: left;">${order.itemsSummary || 'Dalab'}</td>
          </tr>
        `;

      const taxLabel = effectiveTaxPercentage > 0 ? `Tax (${effectiveTaxPercentage}% Canshuur)` : 'Tax (Canshuur)';
      const taxDiffText = taxDifference < 0 ? ' [Dhimis]' : taxDifference > 0 ? ' [Kordhis]' : '';
      const taxHtml = taxAmount === 0
        ? `
          <tr style="color: #15803d;">
            <td style="padding: 4px 0; font-size: 11px;">Canshuur Dhaaf (0% Tax-Free):</td>
            <td></td>
            <td style="padding: 4px 0; font-size: 11px; font-weight: bold; text-align: right;">$0.00</td>
          </tr>
        `
        : `
          <tr>
            <td style="padding: 4px 0; font-size: 11px;">${taxLabel}${taxDiffText}:</td>
            <td></td>
            <td style="padding: 4px 0; font-size: 11px; font-weight: bold; text-align: right;">+$${taxAmount.toFixed(2)}</td>
          </tr>
        `;

      const notesHtml = order.notes ? `
        <div style="margin-top: 8px; padding: 6px 8px; background: #f9fafb; border-radius: 6px; font-size: 10px; font-style: italic; border: 1px solid #e5e7eb;">
          <strong>Xusuusin:</strong> "${order.notes}"
        </div>
      ` : '';

      const printHtml = `
        <!DOCTYPE html>
        <html lang="so">
        <head>
          <meta charset="UTF-8">
          <title>Rasiidka_${receiptNumber}</title>
          <style>
            @page {
              size: 80mm auto;
              margin: 4mm;
            }
            * {
              box-sizing: border-box;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              margin: 0;
              padding: 10px 6px;
              background: #ffffff;
              color: #000000;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Courier New", monospace;
              width: 100%;
              max-width: 320px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              padding-bottom: 8px;
              border-bottom: 1px dashed #000000;
            }
            .title {
              font-size: 13px;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin: 0 0 3px 0;
            }
            .sub {
              font-size: 9px;
              color: #333333;
              margin: 1px 0;
            }
            .badge {
              display: inline-block;
              font-size: 9px;
              font-weight: bold;
              text-transform: uppercase;
              background: #000000;
              color: #ffffff;
              padding: 2px 8px;
              border-radius: 4px;
              margin-top: 6px;
              letter-spacing: 1px;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 4px 6px;
              padding: 8px 0;
              font-size: 10px;
              border-bottom: 1px dashed #000000;
            }
            .meta-label {
              color: #555555;
              font-size: 9px;
              text-transform: uppercase;
              display: block;
            }
            .meta-val {
              font-weight: bold;
            }
            .meta-full {
              grid-column: span 2;
              background: #f3f4f6;
              padding: 4px 6px;
              border-radius: 4px;
              display: flex;
              justify-content: space-between;
              margin-top: 2px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 6px;
            }
            th {
              font-size: 9px;
              text-transform: uppercase;
              border-bottom: 1px solid #000000;
              padding: 4px 0;
            }
            .calc-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 6px;
              border-top: 1px dashed #000000;
              padding-top: 4px;
            }
            .grand-total {
              border-top: 2px solid #000000;
              border-bottom: 2px solid #000000;
              font-size: 13px;
              font-weight: 900;
            }
            .footer {
              text-align: center;
              margin-top: 10px;
              padding-top: 8px;
              border-top: 1px dashed #000000;
              font-size: 9px;
            }
            .barcode {
              margin: 6px auto 2px auto;
              display: flex;
              flex-direction: column;
              align-items: center;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">Grand Luxury Hotel &amp; Restaurant</h1>
            <p class="sub">Lido Beach Ocean Boulevard, Mogadishu</p>
            <p class="sub">Tel: +252 61 888 1234 • Info@grandluxuryhotel.so</p>
            <div class="badge">RASIIDKA DALABKA / GUEST RECEIPT</div>
          </div>

          <div class="meta-grid">
            <div>
              <span class="meta-label">Rasiid No:</span>
              <span class="meta-val" style="font-family: monospace;">${receiptNumber}</span>
            </div>
            <div>
              <span class="meta-label">Dalabka ID:</span>
              <span class="meta-val" style="font-family: monospace;">${order.id}</span>
            </div>
            <div>
              <span class="meta-label">Waqtiga:</span>
              <span class="meta-val">${order.createdAt}</span>
            </div>
            <div>
              <span class="meta-label">Goobta / Location:</span>
              <span class="meta-val">${order.details}</span>
            </div>
            <div>
              <span class="meta-label">Macmiilka:</span>
              <span class="meta-val">${order.customerName}</span>
            </div>
            <div>
              <span class="meta-label">Taleefanka:</span>
              <span class="meta-val">${order.phone}</span>
            </div>
            <div class="meta-full">
              <span>Adeegaha / Waiter:</span>
              <strong>${activeWaiterName}</strong>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Shayga (Item)</th>
                <th style="text-align: center;">Tiro x Qiimo</th>
                <th style="text-align: right;">Isugeyn</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <table class="calc-table">
            <tbody>
              <tr>
                <td style="padding: 3px 0; font-size: 11px;">Subtotal (Qiimaha):</td>
                <td></td>
                <td style="padding: 3px 0; font-size: 11px; font-weight: bold; text-align: right;">$${subtotal.toFixed(2)}</td>
              </tr>
              ${taxHtml}
              <tr>
                <td style="padding: 3px 0; font-size: 11px;">Adeegga Gaarsiinta:</td>
                <td></td>
                <td style="padding: 3px 0; font-size: 11px; text-align: right;">${deliveryFee > 0 ? `$${deliveryFee.toFixed(2)}` : 'Bilaash'}</td>
              </tr>
              <tr class="grand-total">
                <td style="padding: 6px 0;">WADARTA GUUD:</td>
                <td></td>
                <td style="padding: 6px 0; text-align: right; font-family: monospace; font-size: 14px;">$${grandTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          ${notesHtml}

          <div class="footer">
            <div style="font-weight: bold; margin-bottom: 4px;">Status: ${order.status} • Xisaabtu Waa Saxantahay</div>
            <div class="barcode">
              <svg width="180" height="26" viewBox="0 0 200 32" fill="#000000">
                <rect x="0" y="0" width="3" height="32" /><rect x="6" y="0" width="2" height="32" /><rect x="11" y="0" width="4" height="32" /><rect x="18" y="0" width="1" height="32" /><rect x="22" y="0" width="3" height="32" /><rect x="28" y="0" width="5" height="32" /><rect x="36" y="0" width="2" height="32" /><rect x="41" y="0" width="4" height="32" /><rect x="48" y="0" width="2" height="32" /><rect x="53" y="0" width="1" height="32" /><rect x="57" y="0" width="6" height="32" /><rect x="66" y="0" width="2" height="32" /><rect x="71" y="0" width="3" height="32" /><rect x="77" y="0" width="5" height="32" /><rect x="85" y="0" width="2" height="32" /><rect x="90" y="0" width="4" height="32" /><rect x="97" y="0" width="1" height="32" /><rect x="101" y="0" width="3" height="32" /><rect x="107" y="0" width="5" height="32" /><rect x="115" y="0" width="2" height="32" /><rect x="120" y="0" width="4" height="32" /><rect x="127" y="0" width="2" height="32" /><rect x="132" y="0" width="1" height="32" /><rect x="136" y="0" width="6" height="32" /><rect x="145" y="0" width="2" height="32" /><rect x="150" y="0" width="3" height="32" /><rect x="156" y="0" width="5" height="32" /><rect x="164" y="0" width="2" height="32" /><rect x="169" y="0" width="4" height="32" /><rect x="176" y="0" width="2" height="32" /><rect x="181" y="0" width="5" height="32" /><rect x="189" y="0" width="2" height="32" /><rect x="194" y="0" width="3" height="32" />
              </svg>
              <span style="font-family: monospace; font-size: 9px; letter-spacing: 1px; margin-top: 2px;">*${receiptNumber}*</span>
            </div>
            <p style="margin: 4px 0 0 0; font-style: italic; color: #444444;">Mahadsanid! Waad ku mahadsantahay booqashadaada iyo dalabkaaga.</p>
          </div>
        </body>
        </html>
      `;

      // Create isolated hidden iframe for printing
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
        iframeDoc.open();
        iframeDoc.write(printHtml);
        iframeDoc.close();

        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch (err) {
            console.warn('Iframe print failed, falling back to window.print', err);
            window.print();
          } finally {
            setTimeout(() => {
              if (document.body.contains(iframe)) {
                document.body.removeChild(iframe);
              }
              setIsPrinting(false);
            }, 1000);
          }
        }, 300);
      } else {
        window.print();
        setIsPrinting(false);
      }
    } catch (err) {
      console.warn('Printing error, falling back to window.print', err);
      window.print();
      setIsPrinting(false);
    }
  };

  return (
    <div className="receipt-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="receipt-modal-container glass-panel border-2 border-amber-500/40 rounded-3xl w-full max-w-xl bg-stone-950 text-stone-100 shadow-2xl overflow-hidden flex flex-col max-h-[95vh] relative animate-in zoom-in-95 duration-200">
        
        {/* Modal Top Bar (Hidden in Print) */}
        <div className="no-print p-4 sm:p-5 border-b border-stone-800 flex items-center justify-between bg-stone-900/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-inner">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-stone-100">
                  Rasiidka Rasmiga ah (Official Guest Receipt)
                </h3>
                {isAdmin && (
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <Crown className="w-3 h-3 text-amber-400" />
                    <span>Admin Mode</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-400 font-mono mt-0.5">
                {receiptNumber} • Order ID: {order.id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-100 hover:bg-stone-800/80 rounded-xl transition-colors cursor-pointer"
            title="Xir rasiidka"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content Container */}
        <div className="receipt-scroll-container flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 bg-stone-950/70">

          {/* ADMIN TAX EDITING CONTROL PANEL (Hidden in Print) */}
          {isAdmin && (
            <div className="no-print bg-gradient-to-br from-stone-900/95 via-stone-900/80 to-amber-950/30 border-2 border-amber-500/40 rounded-2xl p-4 shadow-xl space-y-3.5">
              
              {/* Header of Tax Controls */}
              <div className="flex items-center justify-between gap-2 border-b border-stone-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-amber-300 flex items-center gap-1.5">
                      <span>Wax Ka Beddel Canshuurta (Admin Tax Controls)</span>
                    </h4>
                    <p className="text-[10px] text-stone-400">
                      Ku dar, ka jar, ama canshuur dhaaf ku samee marka aad daabacayso rasiidka.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTaxControls(!showTaxControls)}
                  className="text-[11px] text-amber-400/90 hover:text-amber-300 font-bold px-2 py-1 bg-stone-950/70 rounded-lg border border-amber-500/30 cursor-pointer transition-all"
                >
                  {showTaxControls ? 'Qari Qalabka' : 'Muuji Qalabka'}
                </button>
              </div>

              {showTaxControls && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  
                  {/* Status Indicator Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-950/80 p-2.5 rounded-xl border border-stone-800">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-stone-400 font-medium">Hadda Canshuurtu Waa:</span>
                      <span className="text-sm font-black font-mono text-amber-400">
                        ${taxAmount.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-stone-900 border border-stone-700 text-stone-300">
                        {effectiveTaxPercentage}%
                      </span>
                    </div>

                    {/* Difference indicator badge */}
                    {taxAmount === 0 ? (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>Canshuur Dhaaf (0% Tax-Free)</span>
                      </span>
                    ) : taxDifference < 0 ? (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        Laga Jaray: -${Math.abs(taxDifference).toFixed(2)}
                      </span>
                    ) : taxDifference > 0 ? (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        Lagu Daray: +${taxDifference.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-stone-400 font-semibold px-2 py-0.5 rounded-lg bg-stone-900 border border-stone-800">
                        5% Standard VAT
                      </span>
                    )}
                  </div>

                  {/* Direct Custom Input Field - Boqolley iyo Dollar Kaliya */}
                  <div className="space-y-1.5 bg-stone-950/90 p-3 rounded-2xl border border-stone-800">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                      <span>Geli Qaddar Gooni ah (Custom):</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setInputMode('dollar');
                            setCustomInputVal(taxAmount.toFixed(2));
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-all ${
                            inputMode === 'dollar' ? 'bg-amber-500 text-stone-950 shadow-sm' : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                          }`}
                        >
                          $ Dollar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInputMode('percent');
                            setCustomInputVal(effectiveTaxPercentage.toString());
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-all ${
                            inputMode === 'percent' ? 'bg-amber-500 text-stone-950 shadow-sm' : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                          }`}
                        >
                          % Boqolkiiba
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 font-mono text-sm font-bold">
                        {inputMode === 'dollar' ? '$' : '%'}
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={customInputVal}
                        onChange={handleCustomInputChange}
                        className="w-full bg-stone-950 border-2 border-amber-500/60 focus:border-amber-400 rounded-xl pl-8 pr-3 py-2 text-sm text-stone-100 font-mono focus:outline-none transition-all shadow-inner"
                        placeholder={inputMode === 'dollar' ? '0.00' : '5.0'}
                      />
                    </div>
                  </div>

                  {/* Actions & Synchronization Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-800/80">
                    <button
                      type="button"
                      onClick={handleResetToStandard}
                      className="px-2.5 py-1.5 rounded-lg bg-stone-950 hover:bg-stone-800 text-stone-400 hover:text-stone-200 text-[11px] font-bold border border-stone-800 flex items-center gap-1.5 cursor-pointer transition-all"
                      title="Ku celi canshuurtii 5% ahayd ee caadiga ahayd"
                    >
                      <RotateCcw className="w-3 h-3 text-stone-400" />
                      <span>Ku Celi Asalkii (Reset 5%)</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 text-[11px] text-stone-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={autoSaveToDatabase}
                          onChange={(e) => setAutoSaveToDatabase(e.target.checked)}
                          className="w-3.5 h-3.5 rounded border-stone-700 bg-stone-900 text-amber-500 focus:ring-0 cursor-pointer"
                        />
                        <span>Auto-kaydi Firebase marka la daabaco</span>
                      </label>

                      {onUpdateOrderTax && (
                        <button
                          type="button"
                          onClick={handleSaveTax}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                            isSavedFeedback
                              ? 'bg-emerald-500 text-stone-950 shadow-md'
                              : 'bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-stone-950 border border-amber-500/40'
                          }`}
                        >
                          {isSavedFeedback ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-stone-950" />
                              <span>Waa La Kaydiyay!</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-3.5 h-3.5" />
                              <span>Kaydi Hadda</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* PRINTABLE RECEIPT CONTAINER (Formatted for screen and paper print) */}
          <div 
            id="printable-receipt"
            ref={receiptRef}
            className="bg-stone-900/90 rounded-2xl p-5 sm:p-6 border border-amber-500/30 shadow-inner space-y-5 text-stone-200 relative overflow-hidden print:bg-white print:text-black print:border-none print:p-0 print:m-0"
          >
            {/* Watermark Logo (Screen only) */}
            <div className="absolute -right-8 -bottom-8 opacity-[0.03] pointer-events-none print:hidden">
              <Crown className="w-56 h-56 text-amber-400" />
            </div>

            {/* Receipt Header */}
            <div className="text-center space-y-1 border-b border-dashed border-stone-700/80 print:border-stone-400 pb-4">
              <div className="inline-flex items-center gap-1 text-amber-400 print:text-stone-900 font-black text-sm tracking-wider uppercase">
                <Crown className="w-4 h-4 fill-amber-400 text-amber-400 print:fill-stone-900 print:text-stone-900" />
                <span>Grand Luxury Hotel & Restaurant</span>
              </div>
              <p className="text-[10px] text-stone-400 print:text-stone-600">
                Lido Beach Ocean Boulevard, Mogadishu, Somalia
              </p>
              <p className="text-[10px] text-stone-400 print:text-stone-600">
                Tel: +252 61 888 1234 • Email: info@grandluxuryhotel.so
              </p>
              <div className="pt-2">
                <span className="text-xs font-mono font-bold tracking-widest px-3 py-1 bg-stone-950 print:bg-stone-100 rounded-lg border border-stone-800 print:border-stone-300 text-amber-300 print:text-stone-900 inline-block uppercase">
                  RASIIDKA DALABKA / GUEST RECEIPT
                </span>
              </div>
            </div>

            {/* Receipt Metadata Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs border-b border-dashed border-stone-700/80 print:border-stone-400 pb-4">
              <div>
                <span className="text-[10px] text-stone-500 print:text-stone-600 uppercase block font-semibold">Rasiid No:</span>
                <span className="font-mono font-bold text-amber-400 print:text-stone-900 text-xs">{receiptNumber}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 print:text-stone-600 uppercase block font-semibold">Dalabka ID:</span>
                <span className="font-mono font-bold text-stone-200 print:text-stone-900 text-xs">{order.id}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 print:text-stone-600 uppercase block font-semibold">Waqtiga:</span>
                <span className="text-[11px] text-stone-300 print:text-stone-800">{order.createdAt}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 print:text-stone-600 uppercase block font-semibold">Adeegga / Location:</span>
                <span className="text-[11px] text-stone-300 print:text-stone-800 truncate block">{order.details}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 print:text-stone-600 uppercase block font-semibold">Macmiilka:</span>
                <span className="text-xs font-bold text-stone-200 print:text-stone-900">{order.customerName}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 print:text-stone-600 uppercase block font-semibold">Taleefanka:</span>
                <span className="text-xs font-mono text-stone-300 print:text-stone-800">{order.phone}</span>
              </div>
              <div className="col-span-2 pt-1 flex items-center justify-between text-[11px] bg-stone-950/60 print:bg-stone-50 px-2.5 py-1.5 rounded-lg border border-stone-800 print:border-stone-300">
                <span className="text-stone-400 print:text-stone-700">Adeegaha / Waiter:</span>
                <span className="font-bold text-amber-400 print:text-stone-900">{activeWaiterName}</span>
              </div>
            </div>

            {/* Order Items Table */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400 print:text-stone-600 block">
                Cuntooyinka / Dalabka (Itemized Details)
              </span>

              {order.items && order.items.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-stone-500 print:text-stone-600 px-1 border-b border-stone-800 print:border-stone-300 pb-1">
                    <span>Shayga (Item)</span>
                    <span>Tirada x Qiimaha</span>
                    <span className="text-right">Isugeyn</span>
                  </div>
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs px-1 py-0.5 print:text-stone-900">
                      <div className="font-medium text-stone-200 print:text-stone-900 truncate pr-2 max-w-[200px]">
                        {item.name}
                      </div>
                      <div className="font-mono text-[11px] text-stone-400 print:text-stone-600 shrink-0">
                        {item.qty} × ${item.price.toFixed(2)}
                      </div>
                      <div className="font-mono font-bold text-stone-100 print:text-stone-900 text-right shrink-0 min-w-[50px]">
                        ${(item.qty * item.price).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-2.5 bg-stone-950/80 print:bg-stone-50 rounded-xl text-xs text-stone-300 print:text-stone-900">
                  {order.itemsSummary}
                </div>
              )}
            </div>

            {/* Financial Calculations (Tax & Totals) */}
            <div className="space-y-2 pt-3 border-t border-dashed border-stone-700/80 print:border-stone-400 text-xs">
              <div className="flex justify-between text-stone-400 print:text-stone-700">
                <span>Subtotal (Qiimaha Cuntooyinka):</span>
                <span className="font-mono font-semibold text-stone-200 print:text-stone-900">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              {/* Dynamic Tax calculation display */}
              {taxAmount === 0 ? (
                <div className="flex justify-between items-center text-emerald-400 print:text-stone-800 bg-emerald-500/10 print:bg-stone-100 px-2 py-1.5 rounded-lg border border-emerald-500/20 print:border-stone-300">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">Tax (Canshuur Dhaaf / 0% Tax-Free):</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 print:bg-stone-200 text-emerald-300 print:text-stone-900 font-mono font-bold">
                      EXEMPT (0%)
                    </span>
                  </div>
                  <span className="font-mono font-bold text-emerald-300 print:text-stone-900">$0.00</span>
                </div>
              ) : (
                <div className="flex justify-between items-center text-amber-300 print:text-stone-800 bg-amber-500/10 print:bg-stone-100 px-2 py-1.5 rounded-lg border border-amber-500/20 print:border-stone-300">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">
                      Tax {effectiveTaxPercentage > 0 ? `(${effectiveTaxPercentage}% Canshuur)` : 'Canshuur'}:
                    </span>
                    {taxDifference !== 0 && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 print:bg-stone-200 text-amber-300 print:text-stone-900 font-mono">
                        {taxDifference < 0 ? 'Dhimis / Discount' : 'Kordhis / Adjusted'}
                      </span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-amber-300 print:text-stone-900">
                    +${taxAmount.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Delivery or In-House service */}
              <div className="flex justify-between text-stone-400 print:text-stone-700">
                <span>Adeegga Gaarsiinta / Service:</span>
                <span className="font-mono text-stone-200 print:text-stone-900">
                  {deliveryFee > 0 ? `$${deliveryFee.toFixed(2)}` : 'Bilaash (Complimentary)'}
                </span>
              </div>

              {/* Grand Total */}
              <div className="flex justify-between items-baseline pt-2 border-t-2 border-amber-500/40 print:border-stone-900 text-base font-black">
                <span className="text-stone-100 print:text-stone-900">Wadarta Guud (Grand Total):</span>
                <span className="text-xl font-black text-amber-400 print:text-stone-900 font-mono">
                  ${grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Order Notes (if any) */}
            {order.notes && (
              <div className="text-[11px] text-stone-400 print:text-stone-700 bg-stone-950/70 print:bg-stone-50 p-2.5 rounded-xl border border-stone-800 print:border-stone-300 italic">
                <span className="font-bold not-italic text-stone-300 print:text-stone-900 block mb-0.5">Xusuusin:</span>
                "{order.notes}"
              </div>
            )}

            {/* Receipt Footer & Barcode Simulation */}
            <div className="text-center pt-2 border-t border-stone-800 print:border-stone-300 space-y-2">
              <div className="flex items-center justify-center gap-1.5 text-emerald-400 print:text-stone-800 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 print:text-stone-800" />
                <span>Status: {order.status} • Xisaabtu Waa Saxantahay</span>
              </div>

              {/* Simulated Barcode */}
              <div className="py-1 flex flex-col items-center justify-center opacity-85 print:opacity-100">
                <svg className="w-48 h-7 text-stone-200 print:text-black" viewBox="0 0 200 32" fill="currentColor">
                  <rect x="0" y="0" width="3" height="32" /><rect x="6" y="0" width="2" height="32" /><rect x="11" y="0" width="4" height="32" /><rect x="18" y="0" width="1" height="32" /><rect x="22" y="0" width="3" height="32" /><rect x="28" y="0" width="5" height="32" /><rect x="36" y="0" width="2" height="32" /><rect x="41" y="0" width="4" height="32" /><rect x="48" y="0" width="2" height="32" /><rect x="53" y="0" width="1" height="32" /><rect x="57" y="0" width="6" height="32" /><rect x="66" y="0" width="2" height="32" /><rect x="71" y="0" width="3" height="32" /><rect x="77" y="0" width="5" height="32" /><rect x="85" y="0" width="2" height="32" /><rect x="90" y="0" width="4" height="32" /><rect x="97" y="0" width="1" height="32" /><rect x="101" y="0" width="3" height="32" /><rect x="107" y="0" width="5" height="32" /><rect x="115" y="0" width="2" height="32" /><rect x="120" y="0" width="4" height="32" /><rect x="127" y="0" width="2" height="32" /><rect x="132" y="0" width="1" height="32" /><rect x="136" y="0" width="6" height="32" /><rect x="145" y="0" width="2" height="32" /><rect x="150" y="0" width="3" height="32" /><rect x="156" y="0" width="5" height="32" /><rect x="164" y="0" width="2" height="32" /><rect x="169" y="0" width="4" height="32" /><rect x="176" y="0" width="2" height="32" /><rect x="181" y="0" width="5" height="32" /><rect x="189" y="0" width="2" height="32" /><rect x="194" y="0" width="3" height="32" />
                </svg>
                <span className="font-mono text-[9px] text-stone-500 print:text-stone-800 tracking-widest mt-0.5">
                  *{receiptNumber}*
                </span>
              </div>

              <p className="text-[10px] text-stone-500 print:text-stone-700 italic">
                Mahadsanid! Waad ku mahadsantahay booqashadaada iyo dalabkaaga.
              </p>
            </div>
          </div>

        </div>

        {/* Modal Actions Footer (Hidden in Print) */}
        <div className="no-print p-4 sm:p-5 border-t border-stone-800 flex items-center justify-between gap-3 bg-stone-900/80 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold transition-all cursor-pointer"
          >
            Xir (Close)
          </button>

          <div className="flex items-center gap-2">
            {isAdmin && onUpdateOrderTax && (
              <button
                type="button"
                onClick={handleSaveTax}
                className="hidden sm:inline-flex px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold transition-all items-center gap-1.5 border border-stone-700 cursor-pointer"
                title="Ku kaydi isbeddelka canshuurta dalabka"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>Kaydi Tax-ka</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 font-black text-xs shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
            >
              {isPrinting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-stone-950" />
                  <span>Daabacaya...</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" />
                  <span>Daabac Rasiidka (Print Receipt)</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
