import React, { useState } from 'react';
import { 
  ShieldCheck, 
  X, 
  KeyRound, 
  AlertCircle, 
  Sparkles, 
  User, 
  Lock, 
  Eye, 
  EyeOff 
} from 'lucide-react';
import { WaiterProfile } from '../types';
import { sounds } from '../utils/audio';
import { 
  verifySuperAdminCredentials, 
  verifyStaffLogin 
} from '../utils/adminAuth';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  waiters: WaiterProfile[];
  onLoginSuccess: (isSuperAdmin: boolean, matchedWaiter?: WaiterProfile) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  waiters,
  onLoginSuccess,
}) => {
  const [selectedRole, setSelectedRole] = useState<'staff' | 'superadmin'>('staff');
  
  // Staff personal ID + Username credentials state
  const [staffLoginId, setStaffLoginId] = useState('');
  const [staffUsername, setStaffUsername] = useState('');
  
  // Super Admin credentials state
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      if (selectedRole === 'staff') {
        const matchedStaff = verifyStaffLogin(staffLoginId, staffUsername, waiters);
        if (matchedStaff) {
          sounds.playAddChime();
          setIsLoading(false);
          setStaffLoginId('');
          setStaffUsername('');
          onLoginSuccess(false, matchedStaff);
          onClose();
        } else {
          setIsLoading(false);
          setError(
            'ID-ga ama Username-ka Shaqaalaha waa qalad! Haddii aad ilowday, fadlan la xiriir Super Admin-ka.'
          );
        }
      } else {
        if (verifySuperAdminCredentials(adminId, adminPassword)) {
          sounds.playAddChime();
          setIsLoading(false);
          setAdminId('');
          setAdminPassword('');
          onLoginSuccess(true);
          onClose();
        } else {
          setIsLoading(false);
          setError(
            'ID-ga ama Password-ka Super Admin-ka (Ahmed Nuur Cali) waa qalad! Fadlan hubi ID-ga iyo Password-kaaga.'
          );
        }
      }
    }, 250);
  };

  const handleSelectRole = (role: 'staff' | 'superadmin') => {
    setSelectedRole(role);
    setError('');
    setStaffLoginId('');
    setStaffUsername('');
    setAdminId('');
    setAdminPassword('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div 
        className="glass-panel w-full max-w-md rounded-3xl p-4 sm:p-7 border border-amber-500/40 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background glow */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-13 h-13 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-stone-100">
                Albaabka Maamulka
              </h2>
              <span className="bg-amber-500 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                Portal
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              Dooro habka aad doonayso inaad nidaamka ku gasho
            </p>
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-stone-900/90 rounded-2xl border border-stone-800 mb-4">
          <button
            type="button"
            onClick={() => handleSelectRole('staff')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
              selectedRole === 'staff'
                ? 'bg-emerald-500 text-stone-950 font-black shadow-md'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span>Shaqaalaha (Waiter)</span>
            </div>
            <span className={`text-[10px] ${selectedRole === 'staff' ? 'text-stone-900 font-semibold' : 'text-stone-500'}`}>
              ID &amp; Username
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectRole('superadmin')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
              selectedRole === 'superadmin'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black shadow-md'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Ahmed Nuur Cali 👑</span>
            </div>
            <span className={`text-[10px] ${selectedRole === 'superadmin' ? 'text-stone-900 font-semibold' : 'text-stone-500'}`}>
              Super Admin (ID &amp; Pass)
            </span>
          </button>
        </div>

        {/* Role Info Banner */}
        <div className={`p-3.5 rounded-2xl border text-xs mb-5 leading-relaxed flex items-start gap-2.5 ${
          selectedRole === 'staff'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
            : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
        }`}>
          {selectedRole === 'staff' ? (
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          )}
          <span>
            {selectedRole === 'staff' ? (
              <>
                <strong>Shaqaalaha:</strong> Ku gal <strong>ID</strong> iyo <strong>Username</strong> uu kuu sameeyay Maamulaha Sare. Shaqadaadu waa aragti iyo aqbalidda dalabaadka kaliya.
              </>
            ) : (
              <>
                <strong>Super Admin (Ahmed Nuur Cali 👑):</strong> Wuxuu leeyahay <strong>ID &amp; Password</strong> u gaar ah. Kaliya isaga ayaa wax ka beddeli kara cuntada, qiimaha, qolalka, hoolalka, iyo ID/Username-ka shaqaalaha.
              </>
            )}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {selectedRole === 'staff' ? (
            /* Staff Personal ID & Username Login */
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                  <span>ID-ga Shaqaalaha (Staff ID):</span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    Aqoonsi Gaar ah
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={40}
                    value={staffLoginId}
                    onChange={(e) => {
                      setStaffLoginId(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Geli ID-gaaga shaqaalenimo"
                    autoFocus
                    autoComplete="off"
                    className="w-full bg-stone-950/90 border border-stone-700 focus:border-emerald-400 rounded-xl px-4 py-3 pl-11 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-400 font-mono uppercase tracking-wider transition-all placeholder:text-stone-600 placeholder:normal-case"
                  />
                  <KeyRound className="w-5 h-5 text-emerald-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                  <span>Username-ka Shaqaalaha:</span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    Magaca Gelitaanka
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={40}
                    value={staffUsername}
                    onChange={(e) => {
                      setStaffUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Geli Username-kaaga"
                    autoComplete="off"
                    className="w-full bg-stone-950/90 border border-stone-700 focus:border-emerald-400 rounded-xl px-4 py-3 pl-11 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-400 font-mono lowercase tracking-wide transition-all placeholder:text-stone-600 placeholder:normal-case"
                  />
                  <User className="w-5 h-5 text-emerald-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <p className="text-[11px] text-stone-400 leading-relaxed">
                Haddii aad ilowdo ID-gaaga ama Username-kaaga, fadlan la xiriir <strong className="text-amber-300">Super Admin-ka</strong> si uu kuugu soo beddelo.
              </p>
            </div>
          ) : (
            /* Super Admin ID & Password Login */
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                  <span>ID-ga Super Admin-ka (Aqoonsiga):</span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    Aqoonsi Gaar ah
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={adminId}
                    onChange={(e) => {
                      setAdminId(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Geli ID-gaaga gaarka ah"
                    autoFocus
                    className="w-full bg-stone-950/90 border border-stone-700 focus:border-amber-400 rounded-xl px-4 py-3 pl-11 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-amber-400 font-mono tracking-wide transition-all placeholder:text-stone-600"
                  />
                  <User className="w-5 h-5 text-amber-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-300 mb-1.5 flex items-center justify-between">
                  <span>Password-ka Super Admin-ka:</span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    Furaha Sirta ah
                  </span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => {
                      setAdminPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Geli Furahaaga sirta ah"
                    className="w-full bg-stone-950/90 border border-stone-700 focus:border-amber-400 rounded-xl px-4 py-3 pl-11 pr-11 text-stone-100 text-sm focus:outline-none focus:ring-1 focus:ring-amber-400 font-mono tracking-wide transition-all placeholder:text-stone-600"
                  />
                  <Lock className="w-5 h-5 text-amber-400 absolute left-3.5 top-3.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-stone-500 hover:text-stone-300 cursor-pointer transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={
              isLoading ||
              (selectedRole === 'staff'
                ? !staffLoginId.trim() || !staffUsername.trim()
                : !adminId.trim() || !adminPassword.trim())
            }
            className={`w-full py-3.5 text-stone-950 font-black rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              selectedRole === 'staff'
                ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/25'
                : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 shadow-amber-500/25'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {isLoading 
                ? 'Hubinayaa...' 
                : selectedRole === 'staff' 
                  ? 'Gal Shaqaale (Staff)' 
                  : 'Gal Ahmed Nuur Cali (Super Admin 👑)'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
