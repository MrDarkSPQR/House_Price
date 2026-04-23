import { X, User, Coins, History, Globe, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export function Sidebar({ isOpen, onClose, onLogout }: SidebarProps) {
  const { t, i18n } = useTranslation();

  if (!isOpen) return null;

  const currentLang = i18n.language;

  return (
    <>
      <div 
        className="fixed inset-0 bg-dark-bg/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      <div className="fixed top-0 right-0 h-full w-80 bg-gray-card border-l border-gray-border z-50 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

        <div className="flex items-center justify-between p-6 border-b border-gray-border">
          <h2 className="text-lg font-semibold text-white-text">{t('profile.title')}</h2>
          <button onClick={onClose} className="text-gray-text hover:text-white-text transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex items-center gap-4 border-b border-gray-border bg-dark-bg/30">
          <div className="w-12 h-12 rounded-full bg-orange-brand/20 flex items-center justify-center border border-orange-brand/50">
            <User className="w-6 h-6 text-orange-brand" />
          </div>
          <div>
            <p className="text-sm font-medium text-white-text">Anatoliy</p>
            <p className="text-xs text-gray-text">user@auraestate.ai</p>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-6 flex-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-gray-text">
              <Coins className="w-5 h-5" />
              <span className="text-sm">{t('profile.tokens')}</span>
            </div>
            <span className="text-sm font-semibold text-orange-brand">15 / 20</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-gray-text">
              <History className="w-5 h-5" />
              <span className="text-sm">{t('profile.history')}</span>
            </div>
            <span className="text-sm font-semibold text-white-text">3</span>
          </div>

          <div className="pt-6 mt-2 border-t border-gray-border">
            <div className="flex items-center gap-3 text-gray-text mb-4">
              <Globe className="w-5 h-5" />
              <span className="text-sm">{t('profile.language')}</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => i18n.changeLanguage('uk')}
                className={`flex-1 py-2 text-xs font-medium rounded-[10px] transition-colors cursor-pointer border ${currentLang === 'uk' ? 'bg-orange-brand border-orange-brand text-white-text' : 'bg-transparent border-gray-border text-gray-text hover:text-white-text'}`}
              >
                Українська
              </button>
              <button 
                onClick={() => i18n.changeLanguage('en')}
                className={`flex-1 py-2 text-xs font-medium rounded-[10px] transition-colors cursor-pointer border ${currentLang === 'en' ? 'bg-orange-brand border-orange-brand text-white-text' : 'bg-transparent border-gray-border text-gray-text hover:text-white-text'}`}
              >
                English
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-border">
          <Button 
            onClick={onLogout}
            className="w-full bg-transparent border border-gray-border text-gray-text hover:bg-gray-border hover:text-white-text shadow-none flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            {t('profile.logout')}
          </Button>
        </div>

      </div>
    </>
  );
}