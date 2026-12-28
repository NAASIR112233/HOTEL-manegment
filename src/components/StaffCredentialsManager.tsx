import React, { useState, useMemo } from 'react';
import { WaiterProfile } from '../types';
import {
  Users,
  KeyRound,
  ShieldCheck,
  Search,
  Copy,
  Check,
  Edit3,
  Eye,
  EyeOff,
  AlertTriangle,
  Crown,
  X,
  UserCheck,
  User,
  Trash2,
  Plus,
} from 'lucide-react';
import {
  getEffectiveStaffCredentials,
  normalizeStaffId,
} from '../utils/adminAuth';
import { sounds } from '../utils/audio';

interface StaffCredentialsManagerProps {
  waiters: WaiterProfile[];
  onUpdateStaffCredentials: (
    waiterId: string,
    shiftId: string,
    updatedName?: string
  ) => void;
  onClearStaffCredentials?: (waiterId: string) => void;
  showToast: (title: string, desc: string) => void;
}

export const StaffCredentialsManager: React.FC<StaffCredentialsManagerProps> = ({
  waiters,
  onUpdateStaffCredentials,
  onClearStaffCredentials,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // View / Edit modal state (ONLY Full Name & Shift ID)
  const [activeWaiterId, setActiveWaiterId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'view' | 'edit'>('view');
  const [draftName, setDraftName] = useState('');
  const [draftShiftId, setDraftShiftId] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmClearId, setConfirmClearId] = useState<string | null>(null);

  const allStaff = useMemo(() => {
    const nonAdmins = waiters.filter((w) => !w.isSuperAdmin);
    return nonAdmins.map((waiter) => {
      const { loginId } = getEffectiveStaffCredentials(waiter);
      return {
        waiter,
        shiftId: loginId,
        hasShiftId: Boolean(loginId),
      };
    });
  }, [waiters]);

  const staffList = useMemo(() => {
    if (!searchQuery.trim()) return allStaff;
    const q = searchQuery.trim().toLowerCase();
    return allStaff.filter(
      ({ waiter, shiftId }) =>
        waiter.name.toLowerCase().includes(q) ||
        shiftId.toLowerCase().includes(q)
    );
  }, [allStaff, searchQuery]);

  const activeEntry = useMemo(
    () => allStaff.find((entry) => entry.waiter.id === activeWaiterId) || null,
    [allStaff, activeWaiterId]
  );

  const assignedCount = allStaff.filter((e) => e.hasShiftId).length;

  const openModal = (
    waiter: WaiterProfile,
    currentShiftId: string,
    mode: 'view' | 'edit'
  ) => {
    setActiveWaiterId(waiter.id);
    setModalMode(mode);
    setDraftName(waiter.name);
    setDraftShiftId(currentShiftId);
    setFormError('');
    setConfirmClearId(null);
  };

  const closeModal = () => {
    setActiveWaiterId(null);
    setDraftName('');
    setDraftShiftId('');
    setFormError('');
    setConfirmClearId(null);
  };

  const switchToEditMode = () => {
    if (!activeEntry) return;
    setDraftName(activeEntry.waiter.name);
    setDraftShiftId(activeEntry.shiftId);
    setFormError('');
    setConfirmClearId(null);
    setModalMode('edit');
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeEntry) return;

    const { waiter } = activeEntry;
    setFormError('');

    const cleanName = draftName.trim().replace(/\s+/g, ' ').slice(0, 80);
    const cleanShiftId = normalizeStaffId(draftShiftId);

    if (cleanName.length < 2) {
      setFormError('Magaca buuxa ee shaqaaluhu waa inuu ka koobnaadaa ugu yaraan 2 xaraf.');
      return;
    }
    if (cleanShiftId.length < 3) {
      setFormError('Shift ID waa inuu ka koobnaadaa ugu yaraan 3 xaraf ama nambar.');
      return;
    }

    const otherStaff = allStaff.filter((entry) => entry.waiter.id !== waiter.id);
    const duplicateId = otherStaff.find(
      (entry) => entry.shiftId !== '' && entry.shiftId === cleanShiftId
    );
    if (duplicateId) {
      setFormError(
        `Shift ID-ga "${cleanShiftId}" waxaa hore u isticmaalay ${duplicateId.waiter.name}. Dooro mid kale.`
      );
      return;
    }

    onUpdateStaffCredentials(waiter.id, cleanShiftId, cleanName);
    sounds.playAddChime();
    setRevealedIds((prev) => ({ ...prev, [waiter.id]: true }));
    setModalMode('view');
  };

  const handleClear = (waiterId: string) => {
    if (!onClearStaffCredentials) return;
    onClearStaffCredentials(waiterId);
    setDraftShiftId('');
    setConfirmClearId(null);
    setFormError('');
    setRevealedIds((prev) => ({ ...prev, [waiterId]: false }));
  };

  const handleCopyCredentials = async (waiter: WaiterProfile, shiftId: string) => {
    if (!shiftId) return;
    const text = `Magaca Buuxa: ${waiter.name}\nShift ID: ${shiftId}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(waiter.id);
      sounds.playAddChime();
      showToast(
        'Aqoonsiga Waa La Koobiyeeyay',
        `Magaca iyo Shift ID-ga ${waiter.name} waad u diri kartaa.`
      );
      setTimeout(() => setCopiedId((prev) => (prev === waiter.id ? null : prev)), 2200);
    } catch {
      showToast('Koobiyayntu Ma Shaqayn', `Magaca: ${waiter.name} | Shift ID: ${shiftId}`);
    }
  };

  const toggleReveal = (waiterId: string) => {
    setRevealedIds((prev) => ({ ...prev, [waiterId]: !prev[waiterId] }));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-extrabold text-stone-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              <span>Magaca &amp; Shift ID Shaqaalaha (View &amp; Edit)</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-extrabold text-[10px] border border-amber-500/40 uppercase inline-flex items-center gap-1">
              <Crown className="w-3 h-3" />
              <span>Super Admin Kaliya</span>
            </span>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Shaqaaluhu waxay ku soo galaan kaliya <strong className="text-stone-200">Magaca Buuxa</strong> iyo{' '}
            <strong className="text-amber-300">Shift ID</strong> uu Admin-ku siiyo.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-xs font-bold text-stone-300">
            Shaqaale: <strong className="text-amber-400">{allStaff.length}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-xs font-bold text-stone-300">
            Shift ID Leh: <strong className="text-emerald-400">{assignedCount}/{allStaff.length}</strong>
          </span>
        </div>
      </div>

      {/* Search + Security Note */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 relative">
          <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Raadi shaqaale (magaca buuxa ama Shift ID)..."
            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-400 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-stone-100 placeholder-stone-500 focus:outline-none transition-all"
          />
        </div>
        <div className="lg:col-span-5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Adiga kaliya ayaa siinaya ama beddeli kara <strong>Shift ID</strong>-ga shaqaale kasta — isla markiiba wuxuu ku kaydsamaa Firebase.
          </span>
        </div>
      </div>

      {/* Staff Cards */}
      {staffList.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 border border-stone-800 text-center space-y-2">
          <UserCheck className="w-8 h-8 text-stone-600 mx-auto" />
          <p className="text-sm font-bold text-stone-300">Wax shaqaale ah lama helin.</p>
          <p className="text-xs text-stone-500">
            Hubi raadintaada ama shaqaale cusub ku dar qaybta &ldquo;Maamulka Shaqaalaha&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {staffList.map(({ waiter, shiftId, hasShiftId }) => {
            const isRevealed = !!revealedIds[waiter.id];
            const isCopied = copiedId === waiter.id;

            return (
              <div
                key={waiter.id}
                className={`glass-panel rounded-3xl p-5 sm:p-6 border transition-all space-y-4 ${
                  hasShiftId
                    ? 'border-stone-800 hover:border-amber-500/40'
                    : 'border-amber-500/35 hover:border-amber-400/70'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={waiter.avatar}
                      alt={waiter.name}
                      className="w-12 h-12 rounded-2xl object-cover border-2 border-stone-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm sm:text-base font-black text-stone-100 truncate">
                        {waiter.name}
                      </h4>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          hasShiftId
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {hasShiftId ? 'Shift ID Diyaar' : 'Lama Sameyn'}
                      </span>
                    </div>
                  </div>

                  {hasShiftId && (
                    <button
                      type="button"
                      onClick={() => toggleReveal(waiter.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-[11px] font-bold text-stone-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                    >
                      {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isRevealed ? 'Qari' : 'Muuji'}</span>
                    </button>
                  )}
                </div>

                {/* ONLY TWO FIELDS: Magaca Buuxa & Shift ID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl bg-stone-950/90 border border-stone-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                      <User className="w-3 h-3 text-emerald-400" />
                      <span>Magaca Buuxa</span>
                    </span>
                    <p className="text-sm font-black text-stone-100 truncate">
                      {waiter.name}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-stone-950/90 border border-amber-500/30 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400/80 flex items-center gap-1">
                      <KeyRound className="w-3 h-3 text-amber-400" />
                      <span>Shift ID</span>
                    </span>
                    <p className="font-mono text-sm font-black text-amber-300 tracking-wide truncate">
                      {hasShiftId ? (isRevealed ? shiftId : '••••••') : 'Lama sameyn'}
                    </p>
                  </div>
                </div>

                {/* Card Actions: View / Edit / Copy */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openModal(waiter, shiftId, 'view')}
                    className="flex-1 min-w-[90px] py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openModal(waiter, shiftId, 'edit')}
                    className="flex-1 min-w-[125px] py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md"
                  >
                    {hasShiftId ? <Edit3 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{hasShiftId ? 'Edit' : 'Samee Shift ID'}</span>
                  </button>

                  {hasShiftId && (
                    <button
                      type="button"
                      onClick={() => handleCopyCredentials(waiter, shiftId)}
                      className="py-2.5 px-3.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 hover:border-amber-500/50 text-stone-200 hover:text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                      title="Koobiyee si aad shaqaalaha ugu dirto"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300">La Koobiyeeyay</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-amber-400" />
                          <span>Koobiyee</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW / EDIT MODAL (STRICTLY ONLY: Magaca Buuxa & Shift ID) */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={closeModal}
        >
          <div
            className="glass-panel w-full max-w-md rounded-3xl p-6 border border-amber-500/40 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Xir"
              className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 pr-8">
              <img
                src={activeEntry.waiter.avatar}
                alt={activeEntry.waiter.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400/70 shrink-0"
              />
              <div className="min-w-0">
                <h4 className="text-lg font-black text-stone-100 truncate">
                  {activeEntry.waiter.name}
                </h4>
              </div>
            </div>

            {/* Mode Switcher: View | Edit */}
            <div className="grid grid-cols-2 gap-1.5 bg-stone-950/80 p-1 rounded-2xl border border-stone-800">
              <button
                type="button"
                onClick={() => {
                  setFormError('');
                  setConfirmClearId(null);
                  setModalMode('view');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  modalMode === 'view'
                    ? 'bg-emerald-500 text-stone-950 shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View (Arag)</span>
              </button>
              <button
                type="button"
                onClick={switchToEditMode}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  modalMode === 'edit'
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{activeEntry.hasShiftId ? 'Edit (Beddel)' : 'Samee Shift ID'}</span>
              </button>
            </div>

            {modalMode === 'view' ? (
              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Magaca Buuxa</span>
                    </span>
                    <p className="text-base font-black text-stone-100 break-words">
                      {activeEntry.waiter.name}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-stone-950 border border-amber-500/35 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/80 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                      <span>Shift ID</span>
                    </span>
                    <p className="font-mono text-base font-black text-amber-300 tracking-wide break-all">
                      {activeEntry.shiftId || 'Lama sameyn'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {activeEntry.hasShiftId && (
                    <button
                      type="button"
                      onClick={() => handleCopyCredentials(activeEntry.waiter, activeEntry.shiftId)}
                      className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === activeEntry.waiter.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300">La Koobiyeeyay</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-amber-400" />
                          <span>Koobiyee</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={switchToEditMode}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                  >
                    {activeEntry.hasShiftId ? <Edit3 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{activeEntry.hasShiftId ? 'Beddel' : 'Samee Shift ID'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-300 mb-1">
                    Magaca Buuxa:
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={draftName}
                    onChange={(e) => {
                      setDraftName(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Geli magaca buuxa ee shaqaalaha"
                    className="w-full bg-stone-950 border border-stone-700 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-stone-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-300 mb-1">
                    Shift ID (Admin-ka ayaa siinaya):
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draftShiftId}
                    onChange={(e) => {
                      setDraftShiftId(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Qor Shift ID cusub"
                    autoComplete="off"
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono uppercase text-amber-200 placeholder:normal-case placeholder:text-stone-600 focus:outline-none"
                  />
                  <p className="text-[10px] text-stone-500 mt-1">
                    Ugu yaraan 3 xaraf ama nambar.
                  </p>
                </div>

                {/* Clear / Revoke Existing Shift ID */}
                {activeEntry.hasShiftId && onClearStaffCredentials && (
                  <div className="pt-2 border-t border-stone-800">
                    {confirmClearId === activeEntry.waiter.id ? (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-red-200 font-semibold">
                          Ma hubtaa inaad ka saarto Shift ID-gan?
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmClearId(null)}
                            className="px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-700 text-stone-300 font-bold cursor-pointer"
                          >
                            Maya
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClear(activeEntry.waiter.id)}
                            className="px-3 py-1 rounded-lg bg-red-500 hover:bg-red-400 text-stone-950 font-black cursor-pointer"
                          >
                            Haa, Ka Saar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClearId(activeEntry.waiter.id)}
                        className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Ka saar Shift ID-ga jira</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError('');
                      setConfirmClearId(null);
                      setModalMode('view');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Ka Noqo</span>
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{activeEntry.hasShiftId ? 'Keydi Isbeddelka' : 'Keydi Shift ID'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
