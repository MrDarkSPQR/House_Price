import { X, User, Coins, History, Globe, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Link } from "react-router-dom";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  userEmail?: string;
  userTokens?: number | null;
  isLoggedIn?: boolean;
}

export function Sidebar({ isOpen, onClose, onLogout, userEmail, userTokens, isLoggedIn }: SidebarProps) {
  const { t, i18n } = useTranslation();

  if (!isOpen) return null;

  const currentLang = i18n.language;
  const userName = userEmail ? userEmail.split('@')[0] : "Користувач";

  return (
    <>
      <div 
        className="fixed inset-0 bg-dark-bg/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      <div className="fixed top-0 right-0 h-full w-80 bg-[#141414] border-l border-gray-border z-50 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

        <div className="flex items-center justify-between p-6 border-b border-gray-border">
          <h2 className="text-lg font-semibold text-white-text">{t('profile.title', 'Профіль')}</h2>
          <button onClick={onClose} className="text-gray-text hover:text-white-text transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoggedIn && (
          <div className="p-6 flex items-center gap-4 border-b border-gray-border bg-[#1A1A1A]">
            <div className="w-12 h-12 rounded-full bg-orange-brand/20 flex items-center justify-center border border-orange-brand/50 shrink-0">
              <User className="w-6 h-6 text-orange-brand" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white-text truncate capitalize">{userName}</p>
              <p className="text-xs text-gray-text truncate">{userEmail || "Завантаження..."}</p>
            </div>
          </div>
        )}

        <div className="p-6 flex flex-col gap-6 flex-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-gray-text">
              <Coins className="w-5 h-5" />
              <span className="text-sm">{t('profile.tokens', 'Баланс токенів')}</span>
            </div>
            <span className="text-sm font-semibold text-orange-brand">{userTokens ?? 0} / 25</span>
          </div>

          <Link to="/history" onClick={onClose} className="flex items-center justify-between hover:bg-[#1A1A1A] p-2 -mx-2 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-gray-border">
            <div className="flex items-center gap-3 text-gray-text">
              <History className="w-5 h-5" />
              <span className="text-sm">{t('profile.history', 'Історія оцінок')}</span>
            </div>
            <span className="text-xs font-semibold bg-orange-brand/10 text-orange-brand px-3 py-1 rounded-lg border border-orange-brand/20">Переглянути</span> 
          </Link>

          <div className="pt-6 mt-2 border-t border-gray-border">
            <div className="flex items-center gap-3 text-gray-text mb-4">
              <Globe className="w-5 h-5" />
              <span className="text-sm">{t('profile.language', 'Мова інтерфейсу')}</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => i18n.changeLanguage('uk')}
                className={`flex-1 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer border ${currentLang === 'uk' ? 'bg-orange-brand border-orange-brand text-white-text' : 'bg-[#1A1A1A] border-gray-border text-gray-text hover:text-white-text hover:border-gray-500'}`}
              >
                Українська
              </button>
              <button 
                onClick={() => i18n.changeLanguage('en')}
                className={`flex-1 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer border ${currentLang === 'en' ? 'bg-orange-brand border-orange-brand text-white-text' : 'bg-[#1A1A1A] border-gray-border text-gray-text hover:text-white-text hover:border-gray-500'}`}
              >
                English
              </button>
            </div>
          </div>
        </div>

        {isLoggedIn && (
          <div className="p-6 border-t border-gray-border bg-[#1A1A1A]">
            <Button 
              onClick={() => { onLogout(); onClose(); }}
              className="w-full bg-transparent border border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-500 shadow-none flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              {t('profile.logout', 'Вийти з акаунта')}
            </Button>
          </div>
        )}

      </div>
    </>
  );
}