import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingAnimation } from "@/features/prediction/LoadingAnimation";

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const propertyData = location.state;

  const [isLoading, setIsLoading] = useState(true);
  const [predictedPrice, setPredictedPrice] = useState(0);
  const [showIcon, setShowIcon] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showPrice, setShowPrice] = useState(false);
  const [visibleRows, setVisibleRows] = useState(0);

  useEffect(() => {
    if (!propertyData) navigate('/valuation');
  }, [propertyData, navigate]);

  useEffect(() => {
    if (!propertyData) return;

    const loadingTimer = setTimeout(() => {
      const basePrice = 30000;
      const areaMultiplier = parseInt(propertyData.area) * 500;
      const roomMultiplier = parseInt(propertyData.rooms) * 5000;
      const floorBonus = parseInt(propertyData.floor) * 1000;
      
      const renovationMultipliers: Record<string, number> = {
        new: 1.3, renovated: 1.15, good: 1.0, "needs-work": 0.85, poor: 0.7,
      };
      
      const renovationFactor = renovationMultipliers[propertyData.renovation] || 1;
      setPredictedPrice(Math.round((basePrice + areaMultiplier + roomMultiplier + floorBonus) * renovationFactor));
      setIsLoading(false);
      
      setTimeout(() => setShowIcon(true), 100);
      setTimeout(() => setShowDetails(true), 500);
    }, 5000);

    return () => clearTimeout(loadingTimer);
  }, [propertyData]);

  useEffect(() => {
    if (showDetails && visibleRows < 5) {
      const timer = setTimeout(() => setVisibleRows((prev) => prev + 1), 200);
      return () => clearTimeout(timer);
    } else if (visibleRows >= 5) {
      setTimeout(() => setShowPrice(true), 300);
    }
  }, [showDetails, visibleRows]);

  if (!propertyData) return null;
  if (isLoading) return <LoadingAnimation />;

  const confidenceLow = Math.round(predictedPrice * 0.92);
  const confidenceHigh = Math.round(predictedPrice * 1.08);

  // Функція для перекладу стану ремонту
  const getRenovationLabel = (val: string) => {
    const map: Record<string, string> = {
      new: t('valuation.renoNew'),
      renovated: t('valuation.renoRenovated'),
      good: t('valuation.renoGood'),
      "needs-work": t('valuation.renoNeedsWork'),
      poor: t('valuation.renoPoor')
    };
    return map[val] || val;
  };

  const propertyDetails = [
    { label: t('valuation.city').split(' ')[0], value: propertyData.city },
    { label: t('valuation.area').split(' ')[0], value: `${propertyData.area} m²` },
    { label: t('valuation.rooms').split(' ')[0], value: propertyData.rooms },
    { label: t('valuation.floor').split(' ')[0], value: propertyData.floor },
    { label: t('valuation.renovation'), value: getRenovationLabel(propertyData.renovation) },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6 py-12">
      <div className="w-full max-w-lg text-center">
        <div className={`flex items-center justify-center mb-8 transition-all duration-500 ${showIcon ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}>
          <Home className="w-16 h-16 text-orange-brand" strokeWidth={1.5} />
        </div>

        <div className="mb-10">
          {propertyDetails.map((detail, index) => (
            <div key={index} className={`flex justify-between items-center py-3 border-b border-gray-border transition-all duration-300 ${visibleRows > index ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
              <span className="text-sm text-gray-text">{detail.label}</span>
              <span className="text-sm text-white-text font-medium">{detail.value}</span>
            </div>
          ))}
        </div>

        <div className={`transition-all duration-700 ${showPrice ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}>
          <p className="text-xs uppercase tracking-wider text-gray-text mb-3">{t('result.estimatedValue')}</p>
          <div className="mb-4">
            <span className="text-6xl font-bold tracking-tight text-white-text">
              $ {predictedPrice.toLocaleString("en-US")}
            </span>
          </div>
          <p className="text-sm text-gray-text mb-10">
            {t('result.confidence')} ${confidenceLow.toLocaleString("en-US")} – ${confidenceHigh.toLocaleString("en-US")}
          </p>

          <Button 
            onClick={() => navigate('/valuation')} 
            className="w-full bg-transparent border border-gray-border text-white-text hover:bg-gray-button hover:text-white-text shadow-none hover:border-orange-brand"
          >
            {t('result.evaluateAnother')}
          </Button>
        </div>
      </div>
    </div>
  );
}