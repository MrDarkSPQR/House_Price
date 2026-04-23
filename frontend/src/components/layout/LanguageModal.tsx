import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { FlagUA, FlagUK } from "@/components/ui/Icons";

interface LanguageModalProps {
  onSelectLanguage: () => void;
}

export function LanguageModal({ onSelectLanguage }: LanguageModalProps) {
  const { t, i18n } = useTranslation();

  const handleLanguageSelect = (lang: "en" | "uk") => {
    i18n.changeLanguage(lang); 
    onSelectLanguage(); 
  };

  return (
    <div className="fixed inset-0 bg-dark-bg/95 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-gray-card border border-gray-border rounded-[15px] p-10 max-w-sm w-full mx-4 shadow-2xl">
        <h2 className="text-xl font-semibold text-white-text text-center mb-8">
          {t('language.select')} 
        </h2>
        
        <div className="flex flex-col gap-4">
          <Button
            onClick={() => handleLanguageSelect("uk")}
            className="w-full flex items-center justify-start gap-4 py-6 bg-gray-button border border-gray-border text-white-text hover:border-orange-brand hover:bg-gray-button hover:shadow-none"
          >
            <FlagUA className="w-8 h-8" />
            <span className="text-base font-medium">Українська</span>
          </Button>
          
          <Button
            onClick={() => handleLanguageSelect("en")}
            className="w-full flex items-center justify-start gap-4 py-6 bg-gray-button border border-gray-border text-white-text hover:border-orange-brand hover:bg-gray-button hover:shadow-none"
          >
            <FlagUK className="w-8 h-8" />
            <span className="text-base font-medium">English</span>
          </Button>
        </div>
      </div>
    </div>
  );
}