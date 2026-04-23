import { Building2, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

interface NavbarProps {
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onProfileClick: () => void;
}

export function Navbar({ isLoggedIn, onLoginClick, onProfileClick }: NavbarProps) {
  const location = useLocation();
  const currentPath = location.pathname;
  const { t } = useTranslation();

  return (
    <header className="border-b border-gray-border bg-dark-bg">
      <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <Building2 className="w-5 h-5 text-orange-brand" strokeWidth={1.5} />
          <span className="text-sm font-medium tracking-wide text-white-text">
            AURAESTATE AI
          </span>
        </Link>

        <div className="flex items-center gap-8">
          <nav className="flex items-center gap-8">
            <Link to="/" className={`text-xs uppercase tracking-wider transition-colors font-semibold ${currentPath === "/" ? "text-orange-brand" : "text-gray-text hover:text-white-text"}`}>
              {t('nav.home')}
            </Link>
            <Link to="/valuation" className={`text-xs uppercase tracking-wider transition-colors font-semibold ${currentPath === "/valuation" ? "text-orange-brand" : "text-gray-text hover:text-white-text"}`}>
              {t('nav.valuation')}
            </Link>
          </nav>

          {isLoggedIn ? (
            <button 
              onClick={onProfileClick}
              className="w-10 h-10 rounded-full bg-gray-button border border-gray-border flex items-center justify-center hover:border-orange-brand transition-colors cursor-pointer"
            >
              <User className="w-5 h-5 text-white-text" />
            </button>
          ) : (
            <Button onClick={onLoginClick} className="px-6 py-2 text-xs">
              {t('nav.login')}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}