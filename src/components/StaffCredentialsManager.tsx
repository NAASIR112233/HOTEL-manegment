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
  RefreshCw,
  Eye,
  EyeOff,
  AlertTriangle,
  Crown,
  X,
  UserCheck,
  User,
  Phone,
  Clock,
  Briefcase,
} from 'lucide-react';
import {
  getEffectiveStaffCredentials,
  generateNextStaffLoginId,
  normalizeStaffId,
  normalizeStaffUsername,
} from '../utils/adminAuth';
import { sounds } from '../utils/audio';

interface StaffCredentialsManagerProps {
  waiters: WaiterProfile[];
  onUpdateStaffCredentials: (
    waiterId: string,
    loginId: string,
    loginUsername: string,
    updatedName?: string,
    updatedRole?: string
  ) => void;
  showToast: (title: string, desc: string) => void;
}

export const StaffCredentialsManager: React.FC<StaffCredentialsManagerProps> = ({
  waiters,
  onUpdateStaffCredentials,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // View / Edit modal state
  const [activeWaiterId, setActiveWaiterId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'view' | 'edit'>('view');
  const [draftName, setDraftName] = useState('');
  const [draftRole, setDraftRole] = useState('');
  const [draftLoginId, setDraftLoginId] = useState('');
  const [draftUsername, setDraftUsername] = useState('');
  const [formError, setFormError] = useState('');

  const allStaff = useMemo(() => {
    const nonAdmins = waiters.filter((w) => !w.isSuperAdmin);
    return nonAdmins.map((waiter, idx) => ({
      waiter,
      creds: getEffectiveStaffCredentials(waiter, idx + 2),
    }));
  }, [waiters]);

  const staffList = useMemo(() => {
    if (!searchQuery.trim()) return allStaff;
    const q = searchQuery.trim().toLowerCase();
    return allStaff.filter(
      ({ waiter, creds }) =>
        waiter.name.toLowerCase().includes(q) ||
        waiter.role.toLowerCase().includes(q) ||
        waiter.phone.toLowerCase().includes(q) ||
        creds.loginId.toLowerCase().includes(q) ||
        creds.loginUsername.toLowerCase().includes(q)
    );
  }, [allStaff, searchQuery]);

  const activeEntry = useMemo(
    () => allStaff.find((entry) => entry.waiter.id === activeWaiterId) || null,
    [allStaff, activeWaiterId]
  );

  const openModal = (
    waiter: WaiterProfile,
    currentId: string,
    currentUsername: string,
    mode: 'view' | 'edit'
  ) => {
    setActiveWaiterId(waiter.id);
    setModalMode(mode);
    setDraftName(waiter.name);
    setDraftRole(waiter.role);
    setDraftLoginId(currentId);
    setDraftUsername(currentUsername);
    setFormError('');
  };

  const closeModal = () => {
    setActiveWaiterId(null);
    setDraftName('');
    setDraftRole('');
    setDraftLoginId('');
    setDraftUsername('');
    setFormError('');
  };

  const switchToEditMode = () => {
    if (!activeEntry) return;
    setDraftName(activeEntry.waiter.name);
    setDraftRole(activeEntry.waiter.role);
    setDraftLoginId(activeEntry.creds.loginId);
    setDraftUsername(activeEntry.creds.loginUsername);
    setFormError('');
    setModalMode('edit');
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeEntry) return;

    const { waiter } = activeEntry;
    setFormError('');

    const cleanName = draftName.trim().slice(0, 80);
    const cleanRole = draftRole.trim().slice(0, 80);
    const cleanId = normalizeStaffId(draftLoginId);
    const cleanUsername = normalizeStaffUsername(draftUsername);

    if (cleanName.length < 2) {
      setFormError('Magaca shaqaaluhu waa inuu ka koobnaadaa ugu yaraan 2 xaraf.');
      return;
    }
    if (cleanId.length < 3) {
      setFormError('Staff ID waa inuu ka koobnaadaa ugu yaraan 3 xaraf/nambar (tusaale: STF-02).');
      return;
    }
    if (cleanUsername.length < 3) {
      setFormError('Username-ku waa inuu ka koobnaadaa ugu yaraan 3 xaraf (xarfo yaryar ama nambaro).');
      return;
    }

    const otherStaff = allStaff.filter((entry) => entry.waiter.id !== waiter.id);
    const duplicateId = otherStaff.find(
      (entry) => entry.creds.loginId.toUpperCase() === cleanId
    );
    if (duplicateId) {
      setFormError(
        `ID-ga "${cleanId}" waxaa hore u isticmaalay ${duplicateId.waiter.name}. Dooro ID kale.`
      );
      return;
    }

    const duplicateUsername = otherStaff.find(
      (entry) => entry.creds.loginUsername.toLowerCase() === cleanUsername
    );
    if (duplicateUsername) {
      setFormError(
        `Username-ka "${cleanUsername}" waxaa hore u isticmaalay ${duplicateUsername.waiter.name}. Dooro mid kale.`
      );
      return;
    }

    onUpdateStaffCredentials(
      waiter.id,
      cleanId,
      cleanUsername,
      cleanName,
      cleanRole || waiter.role
    );
    sounds.playAddChime();
    setRevealedIds((prev) => ({ ...prev, [waiter.id]: true }));
    setModalMode('view');
  };

  const handleCopyCredentials = async (
    waiter: WaiterProfile,
    loginId: string,
    loginUsername: string
  ) => {
    const text = `${waiter.name}\nStaff ID: ${loginId}\nUsername: ${loginUsername}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(waiter.id);
      sounds.playAddChime();
      showToast(
        'Aqoonsiga Waa La Koobiyeeyay',
        `ID iyo Username-ka ${waiter.name} waad u diri kartaa.`
      );
      setTimeout(() => setCopiedId((prev) => (prev === waiter.id ? null : prev)), 2200);
    } catch {
      showToast('Koobiyayntu Ma Shaqayn', `ID: ${loginId} | Username: ${loginUsername}`);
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
              <span>ID &amp; Username Shaqaalaha (View &amp; Edit)</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-extrabold text-[10px] border border-amber-500/40 uppercase inline-flex items-center gap-1">
              <Crown className="w-3 h-3" />
              <span>Super Admin Kaliya</span>
            </span>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Guji <strong className="text-emerald-300">View</strong> ama{' '}
            <strong className="text-amber-300">Edit</strong> si aad u aragto ama u beddesho{' '}
            <strong className="text-stone-200">Magaca</strong>,{' '}
            <strong className="text-amber-300">Staff ID</strong>, iyo{' '}
            <strong className="text-emerald-300">Username-ka</strong> shaqaale kasta.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-xs font-bold text-stone-300">
            Shaqaale: <strong className="text-amber-400">{allStaff.length}</strong>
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
            placeholder="Raadi shaqaale (magac, xil, taleefan, ID, ama username)..."
            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-400 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-stone-100 placeholder-stone-500 focus:outline-none transition-all"
          />
        </div>
        <div className="lg:col-span-5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Isbeddel kasta oo lagu sameeyo <strong>Magaca</strong>, <strong>ID</strong> ama{' '}
            <strong>Username</strong> isla markiiba wuxuu ku kaydsamaa Firebase.
          </span>
        </div>
      </div>

      {/* Staff Credential Cards */}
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
          {staffList.map(({ waiter, creds }) => {
            const isRevealed = !!revealedIds[waiter.id];
            const isCopied = copiedId === waiter.id;

            return (
              <div
                key={waiter.id}
                className="glass-panel rounded-3xl p-5 sm:p-6 border border-stone-800 hover:border-amber-500/40 transition-all space-y-4"
              >
                {/* Staff Identity Header */}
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
                      <p className="text-xs text-amber-400 font-semibold truncate">{waiter.role}</p>
                      <p className="text-[11px] text-stone-500 truncate">{waiter.phone}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleReveal(waiter.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-[11px] font-bold text-stone-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                  >
                    {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{isRevealed ? 'Qari' : 'Muuji'}</span>
                  </button>
                </div>

                {/* Credentials Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl bg-stone-950/90 border border-stone-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                      <KeyRound className="w-3 h-3 text-amber-400" />
                      <span>Staff ID</span>
                    </span>
                    <p className="font-mono text-sm font-black text-amber-300 tracking-wide">
                      {isRevealed ? creds.loginId : '••••••'}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-stone-950/90 border border-stone-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                      <UserCheck className="w-3 h-3 text-emerald-400" />
                      <span>Username</span>
                    </span>
                    <p className="font-mono text-sm font-black text-emerald-300 tracking-wide truncate">
                      {isRevealed ? creds.loginUsername : '••••••'}
                    </p>
                  </div>
                </div>

                {waiter.credentialsUpdatedAt && (
                  <p className="text-[10px] text-stone-500">
                    Ugu dambayn la beddelay:{' '}
                    {new Date(waiter.credentialsUpdatedAt).toLocaleDateString('en-GB')}
                  </p>
                )}

                {/* Card Actions: View / Edit / Copy */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openModal(waiter, creds.loginId, creds.loginUsername, 'view')}
                    className="flex-1 min-w-[96px] py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openModal(waiter, creds.loginId, creds.loginUsername, 'edit')}
                    className="flex-1 min-w-[110px] py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyCredentials(waiter, creds.loginId, creds.loginUsername)}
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
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW / EDIT MODAL */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={closeModal}
        >
          <div
            className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-amber-500/40 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5 relative"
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
                <p className="text-xs text-amber-400 font-semibold truncate">
                  {activeEntry.waiter.role}
                </p>
              </div>
            </div>

            {/* Mode Switcher: View | Edit */}
            <div className="grid grid-cols-2 gap-1.5 bg-stone-950/80 p-1 rounded-2xl border border-stone-800">
              <button
                type="button"
                onClick={() => {
                  setFormError('');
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
                <span>Edit (Beddel)</span>
              </button>
            </div>

            {modalMode === 'view' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-amber-400" />
                      <span>Magaca Buuxa</span>
                    </span>
                    <p className="text-sm font-black text-stone-100 break-words">
                      {activeEntry.waiter.name}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Xilka (Role)</span>
                    </span>
                    <p className="text-sm font-bold text-stone-200 break-words">
                      {activeEntry.waiter.role}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-stone-950 border border-amber-500/30 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400/80 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                      <span>Staff ID</span>
                    </span>
                    <p className="font-mono text-base font-black text-amber-300 tracking-wide">
                      {activeEntry.creds.loginId}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-stone-950 border border-emerald-500/30 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400/80 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Username</span>
                    </span>
                    <p className="font-mono text-base font-black text-emerald-300 tracking-wide break-all">
                      {activeEntry.creds.loginUsername}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-900/70 border border-stone-800 flex flex-col gap-1.5 text-xs text-stone-300">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>{activeEntry.waiter.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>{activeEntry.waiter.activeShift}</span>
                  </div>
                  {activeEntry.waiter.credentialsUpdatedAt && (
                    <p className="text-[11px] text-stone-500 pt-1 border-t border-stone-800">
                      Ugu dambayn la cusboonaysiiyay:{' '}
                      {new Date(activeEntry.waiter.credentialsUpdatedAt).toLocaleString('en-GB')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCredentials(
                        activeEntry.waiter,
                        activeEntry.creds.loginId,
                        activeEntry.creds.loginUsername
                      )
                    }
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
                  <button
                    type="button"
                    onClick={switchToEditMode}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-stone-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Beddel Magaca, ID &amp; Username</span>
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
                    Magaca Shaqaalaha:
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
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-stone-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-300 mb-1">
                    Xilka (Role):
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={draftRole}
                    onChange={(e) => {
                      setDraftRole(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Tusaale: Senior Waiter"
                    className="w-full bg-stone-950 border border-stone-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-stone-100 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase text-stone-300">
                      Staff ID Cusub:
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const nextId = generateNextStaffLoginId(
                          waiters.filter((w) => w.id !== activeEntry.waiter.id)
                        );
                        setDraftLoginId(nextId);
                        setFormError('');
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Auto-ID</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={40}
                    value={draftLoginId}
                    onChange={(e) => {
                      setDraftLoginId(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Tusaale: STF-02"
                    className="w-full bg-stone-950 border border-stone-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono uppercase text-amber-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-300 mb-1">
                    Username Cusub:
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draftUsername}
                    onChange={(e) => {
                      setDraftUsername(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Tusaale: nimco"
                    className="w-full bg-stone-950 border border-stone-700 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono lowercase text-emerald-200 focus:outline-none"
                  />
                  <p className="text-[10px] text-stone-500 mt-1">
                    Kaliya xarfo yaryar, nambaro, dot (.), underscore (_) ama dash (-).
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError('');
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
                    <span>Keydi Isbeddelka</span>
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
