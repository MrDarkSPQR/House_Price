import { Building2, User, Coins } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

interface NavbarProps {
  isLoggedIn: boolean;
  userTokens: number | null;
  onLoginClick: () => void;
  onProfileClick: () => void;
}

export function Navbar({ isLoggedIn, userTokens, onLoginClick, onProfileClick }: NavbarProps) {
  const location = useLocation();
  const currentPath = location.pathname;
  const { t } = useTranslation();

  return (
    <header className="border-b border-gray-border bg-dark-bg relative z-40">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <Building2 className="w-5 h-5 text-orange-brand" strokeWidth={1.5} />
          <span className="text-sm font-medium tracking-wide text-white-text">
            AURAESTATE AI
          </span>
        </Link>

        <div className="flex items-center gap-8">
          <nav className="flex items-center gap-8">
            <Link to="/" className={`text-xs uppercase tracking-wider transition-colors font-semibold ${currentPath === "/" ? "text-orange-brand" : "text-gray-text hover:text-white-text"}`}>
              {t('nav.home', 'Головна')}
            </Link>
            <Link to="/valuation" className={`text-xs uppercase tracking-wider transition-colors font-semibold ${currentPath === "/valuation" ? "text-orange-brand" : "text-gray-text hover:text-white-text"}`}>
              {t('nav.valuation', 'Оцінка')}
            </Link>
            <Link to="/map" className={`text-xs uppercase tracking-wider transition-colors font-semibold ${currentPath === "/map" ? "text-orange-brand" : "text-gray-text hover:text-white-text"}`}>
              {t('nav.map', 'Карта')}
            </Link>
          </nav>

          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-[#1A1A1A] px-3 py-1.5 rounded-full border border-gray-border">
                <Coins className="w-4 h-4 text-orange-brand" />
                <span className="text-sm font-bold text-white-text">{userTokens}</span>
              </div>
              <button 
                onClick={onProfileClick}
                className="w-10 h-10 rounded-full bg-gray-button border border-gray-border flex items-center justify-center hover:border-orange-brand transition-colors cursor-pointer"
              >
                <User className="w-5 h-5 text-white-text" />
              </button>
            </div>
          ) : (
            <Button onClick={onLoginClick} className="px-6 py-2 text-xs">
              {t('nav.login', 'Увійти')}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}