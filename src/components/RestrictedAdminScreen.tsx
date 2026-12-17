import React from 'react';
import { Lock, ShieldAlert, ArrowLeft, KeyRound } from 'lucide-react';

interface RestrictedAdminScreenProps {
  onOpenLogin: () => void;
  onGoHome: () => void;
}

export const RestrictedAdminScreen: React.FC<RestrictedAdminScreenProps> = ({
  onOpenLogin,
  onGoHome
}) => {
  return (
    <div className="max-w-xl mx-auto py-12 px-4 animate-in fade-in zoom-in-95 duration-300">
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-amber-500/30 shadow-2xl text-center space-y-6 relative overflow-hidden">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-xl shadow-amber-500/20">
          <Lock className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Qeybta Maamulka Oo Kaliya</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-100">
            Aagga Xafidan ee Maamulka
          </h2>
          <p className="text-stone-300 text-sm leading-relaxed max-w-md mx-auto">
            Qeybta <strong>Orders & Waiters</strong> waxaa ku jira xogta xasaasiga ah ee macaamiisha, lambarada taleefannada, iyo shaqada shaqaalaha. Macaamiisha caadiga ah lagama ogola inay arkaan xogtani.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900/90 border border-stone-800 text-xs text-stone-400 text-left space-y-1.5 max-w-sm mx-auto">
          <div className="flex items-center gap-2 text-stone-200 font-semibold">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>Ma tahay Maamule ama Shaqaale?</span>
          </div>
          <p>
            Fadlan geli PIN-ka ama furahaaga sirta ah si aad u gasho nidaamka maamulka.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onOpenLogin}
            className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black rounded-xl text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Gal Maamulka (Admin Login)</span>
          </button>

          <button
            onClick={onGoHome}
            className="w-full sm:w-auto px-6 py-3.5 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-bold rounded-xl text-sm border border-stone-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ku Noqo Bogga Hore</span>
          </button>
        </div>
      </div>
    </div>
  );
};
