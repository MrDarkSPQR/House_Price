import { Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next"; 
import { Button } from "@/components/ui/Button";

export default function Home() {
  const navigate = useNavigate();
  const { t } = useTranslation(); 

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6">
      <div className="max-w-2xl text-center">
        <div className="flex items-center justify-center mb-8">
          <Building2 className="w-14 h-14 text-orange-brand" strokeWidth={1.5} />
        </div>
        
        <h1 className="text-5xl font-semibold tracking-tight text-white-text mb-6 text-balance">
          {t('home.title')} 
        </h1>
        
        <p className="text-lg text-gray-text leading-relaxed mb-12 max-w-lg mx-auto text-balance">
          {t('home.subtitle')}
        </p>
        
        <Button 
          onClick={() => navigate('/valuation')}
          className="px-10 py-4"
        >
          {t('home.getStarted')}
        </Button>
      </div>
    </div>
  );
}